# Proposal: what the profile should take from the .NET harness

Status: DRAFT proposal, not approved. If approved, build it through the `/design` route.
Date: 2026-12-01
Compared with: `msb-aicoe/dotnet-harness-test-repo` at `1e74b90` (2026-11-26)

## 1. The two setups in one line each

- **claude-profile**: a light, stack-neutral layer that controls *how Claude works*. It covers continuity (briefing, log), stale notes (`/sweep`), lessons (`/dream`), cost (named models, lean workers, context check) and cold design and diff reviews (EGM route) behind user approvals.
- **dotnet harness**: a heavy, stack-specific layer that controls *what counts as done*. It has one gate runner with 14 machine-checked gates, stored evidence per run, a cold verifier with a PASS/FAIL verdict, acceptance-criteria IDs traced to tests, STRIDE and performance review at spec time, and registers for deviations and amendments.

## 2. Pros and cons

### claude-profile

| Pros | Cons |
|---|---|
| Works for any stack and any project; the scaffold adds only `specs/`, `memory/`, `archive/` and the rules files | "Done" is soft: build runs "the project's own checks" with no threshold, and nothing says a check that is missing or was skipped is not a pass |
| Continuity between sessions: briefing, `memory/log.md`, OKF memory with provenance | No evidence is stored. Check output lives only in the chat and disappears with it |
| Fights staleness by proving claims against the app (`/sweep`, "the app wins") | The cold `reviewer` judges the diff, but no verdict format exists and no role checks each "Done when" against a test |
| Lessons are found automatically from past sessions (`/dream`) with evidence and per-item approval | "Done when" points have no IDs, so nothing traces them to tests |
| Cost is controlled: named models (enforced by hook), lean workers, small sessions | No security or performance lens in the design panel |
| Review is kept apart from drafting (Elephant-Goldfish), with capped rounds | Hard stops cover review rounds only. A test that keeps failing has no stop rule |
| Approval before anything is built | Most rules are soft. Only the model check is enforced by a hook. No CI, no branch or PR convention |

### dotnet harness

| Pros | Cons |
|---|---|
| One command, identical for a person, an agent and CI. Green or not, with no judgement needed | Locked to .NET, SQL Server, Docker and Stryker. The rules ban specific libraries |
| "A gate that is not wired is never reported as passed" and "a check is trusted only once seen failing" (bite proofs) | Very heavy: a 329-line rules file, 6 doc folders, 3 registers, a manifest, a council and a challenger per slice |
| Evidence stored per run, so the verifier and later readers can check claims | Its own docs went stale anyway: the README says S7 is not delivered (it is merged), the counts are out of date, and PR links point at the wrong GitHub owner. A manifest did not prevent that |
| The cold verifier caught real gaps: 3 of 6 slices with reports failed first, then passed after fixes | A green runner can still exit 0 with gates deferred. G-9 proves an ID is claimed, not that the behaviour is tested (S1 shows this) |
| Security by design: STRIDE per trust boundary at spec time, controls checked again at plan time | Brittle environment: OneDrive file locks crashed 4 baseline runs; Docker networking and memory caused G-11 failures |
| Acceptance-criteria IDs traced to tests; plan-vs-reality table; "hidden gap = FAIL" | Lessons are mostly "seen 1x, watching". Promotion is manual by a "harness master" |
| Clear hard stops (5 fix attempts, then escalate) and a written definition of done | High token and time cost per slice (mutation alone took about 13 minutes in S5) |

**Summary:** the profile is strong on *process hygiene*; the harness is strong on *proof*. The harness's proof ideas carry over to any stack. Its machinery does not.

## 3. Proposed enhancements (stack-neutral)

Design principle: **the profile defines the contract; the project supplies the commands.** The profile never names a language, test framework or tool. Every item is opt-in per project, and a project without it behaves as today.

### Phase 1: make "done" provable (high value, low cost)

**E1. A project verify contract.** The scaffold adds a `## Checks` section to the project rules block:

```markdown
## Checks
Verify command: <one command that runs every check, e.g. `npm run verify`, `make verify`, `pytest && ruff check`>
| Check | Command or "part of verify" | Required? | Threshold | Why deferred / n-a |
```

Generic check kinds (projects pick what applies): build, format/lint, tests, coverage, secrets scan, dependency audit, migrations/schema in sync, API contract, smoke run.

Rules:
- Build runs the verify command once, before review. Targeted tests are for the build loop.
- **A check that is not wired, or did not run, is reported as NOT RUN, never as passed.** A deferred check needs a written reason.
- A check is trusted only once it has been seen failing at least once (one bite proof when it is added).
- If the project has no verify command yet, build says so in its report instead of implying it is green.

**E2. Evidence on disk.** Build saves the raw verify output to `docs/evidence/<YYYY-MM-DD>/<ticket-or-slug>-checks.txt`, and the review verdict next to it. The final report links the files. Projects may gitignore the folder; the default is committed.

**E3. A verdict format for the cold review.** The `reviewer` used in build ends with a fixed block:

```
Verdict: PASS | FAIL
Done when: each point → test or evidence that proves it, or "not proven"
Checks: verify result file, anything NOT RUN and why
Blocking: B1..Bn   Non-blocking: N1..Nn
Plan vs reality: gaps found that the build report did not mention
```

FAIL if any "Done when" point is unproven, any required check failed or did not run, or there is an unreported gap. This replaces the free-form REVISE. The existing 3-round cap stays.

**E4. A written definition of done** in the project rules block (a short list): every "Done when" point proven; verify green with no unexplained NOT RUN; cold review PASS; evidence saved; ticket status and log line updated.

**E5. Hard stop on repeated failure.** If the same test or check fails after 3 fix attempts, stop and report what was tried, rather than continuing to patch. This matches the existing review cap.

### Phase 2: traceability and learning

**E6. IDs on "Done when" points.** The ticket template numbers them (`07.1`, `07.2`). A test names the ID in its name or a comment, in whatever syntax the language uses. The reviewer checks the mapping with a search. Any stack can do this.

**E7. Plan vs reality feeds `/dream`.** The build report ends with a short table: planned → what actually happened → why. A gap that is hidden counts as a FAIL (E3). `/dream` already reads past sessions; these tables give it clean evidence, so repeated gaps become memory proposals. This is the harness's lessons loop, with the promotion step `/dream` already has.

### Phase 3: risk-scaled review and records

**E8. Risk tier picks the design panel.** A spec states `Risk: low | medium | high` (personal data, money, auth, public endpoints raise it).
- Low: today's smaller panel.
- Medium: add a **security lens** (trust boundaries plus STRIDE, each threat: mitigate, eliminate, transfer, or the user accepts it) and a **performance lens** (data volume, unbounded lists, queries in loops, missing indexes, wording kept generic).
- High: also add a cold **challenger** that returns at most 10 questions for the user.

These can be plain prompts run by the existing `reviewer` agent, so no new plugin dependency is needed.

**E9. Decisions and amendments.** `specs/decisions.md`: one dated line per decision or approved departure from a rule, with its reason. An approved spec changes only by a dated amendment line the user approved. `/sweep` already checks such lines against the app.

**E10. Branch and PR conventions (optional).** Branch per ticket (`<type>/<ticket-id>-<slug>`); commit messages name the ticket ID; the PR body copies the "Done when" points and links the evidence; Claude never merges. CI, if the project has it, runs the same verify command (E1). The profile ships no CI file, because that would be stack- and host-specific.

### Deliberately not adopted

- **A document manifest.** The harness's manifest went stale itself. The profile's "the app wins" plus `/sweep` handles authority with less upkeep.
- **Stack bans and a long rules file.** Project-specific bans belong in each project's own rules block.
- **Fixed thresholds** (85% coverage, 95% mutation). Each project sets its own in E1; the profile only requires that a threshold, if set, is enforced.
- **Six doc folders and three registers.** `specs/`, `docs/designs`, `docs/evidence` and `specs/decisions.md` cover the same need.
- **Pinning a model** for one reviewer. The existing model rule applies.

## 4. What it changes in the profile

| File | Change |
|---|---|
| `profile/scripts/project-scaffold.mjs` | Rules block gets `## Checks`, a definition of done and the hard-stop line; ticket template numbers "Done when"; adds `specs/decisions.md` |
| `profile/commands/build.md` | Run verify once; save evidence; PASS/FAIL verdict; plan-vs-reality table; 3-attempt stop |
| `profile/agents/reviewer.md` | Verdict block (E3) |
| `profile/commands/route.md` / `design.md` | Risk tier picks the panel (E8) |
| `profile/skills/dream/SKILL.md` | Read plan-vs-reality tables as evidence (E7) |
| `README.md` | Document all of the above; add to "not verified" until tested |

Existing projects get the new rules block only through `--update-claude-md`, by choice.

## 5a. Counters to the weak points, after a cold fact-check (2026-12-01)

A fresh `reviewer` (opus) checked 14 claims against the code. These positions are corrected where the check found gaps:

- **Token cost.** The verdict replaces `/build`'s existing review: one reviewer per round, at most 3 rounds (`profile/commands/build.md:16`). If the project has its own `code-reviewer`, the verdict format is passed to it in the brief. Lenses are prompt files for the existing `reviewer`, which accepts drafts as well as diffs (`profile/agents/reviewer.md:3-4`) and starts at about 11K tokens against 66-70K for a general-purpose agent (`README.md:383`). At medium risk the security lens takes the **`egm:egm-style` seat at stage 7**. `route.md` must then allow one non-EGM seat in the panel and in the synthesizer brief. The model is named per call; the `require-agent-model` hook already makes that mandatory.
- **Lite.** egm-lite fixes a review contract: `[✅ LGTM]` only on zero findings, otherwise findings tagged [P0] to [P3] (`egm-lite/SKILL.md:208-209, 329-334`). Its next step depends on that token. The verdict block is therefore **added after** the contract and never replaces it: PASS = `[✅ LGTM]`, FAIL = any finding. No plugin edit is needed.
- **E1 silence.** Nothing in `build.md` depends on a `## Checks` section today (`build.md:15`), so leaving it out changes nothing.
- **Where the one-time answer lives.** The answer "this project has no check command" is a project fact, so per the OKF rule it is a `memory/` file (with index and log entries), not a line in `specs/decisions.md`. `specs/decisions.md` keeps only decisions and approved departures. `/sweep` already reads it as "other plan files in `specs/`" (`sweep/SKILL.md:24`). Sweep must never archive a decision that is still in force, because archived files are read-denied (`project-scaffold.mjs:222-226`); it may only mark the decision replaced.
- **Evidence out of git.** The scaffold does not touch `.gitignore` today. The default lives in the folder itself: the scaffold creates `docs/evidence/.gitignore` containing `*`. That follows its rule of creating only what is missing and never editing existing files. Evidence is never committed unless the user asks.
- **Continuity.** The briefing prints log lines word for word (last 3 days, up to 25 lines, each cut at 400 characters; `session-brief.mjs:19-31`). The log-line format gains an optional tail, `Verdict: PASS|FAIL, NOT RUN: n, evidence: <path>`, kept short. Because `memory/log.md` is in git, this reaches every machine. The format change goes in `profile/CLAUDE.md:19` **and** the shared rules block. "Last verdict per in-progress ticket" needs a small `session-brief.mjs` change: match the ticket number in log lines. `Blocked:` is added to the shared rules block, because today only the global file has it and Hermes is never told. The briefing should also flag `Blocked:` lines so they stand out.
- **Rollout to existing projects.** A template change reaches only new projects; the scaffold never edits an existing `CLAUDE.md` or `.hermes.md` (`project-scaffold.mjs:16, 193-219`). The design must include an update path for both files together, or the drift check will flag the pair.
- **Measuring.** Before-and-after build token figures go in the README's Measured table (`README.md:385-392`). Note: the caveman test measured an outside tool and dropped it. It is a precedent for measuring before adopting, not for removing profile pieces.

## 5. Open questions for the user

1. Commit evidence files by default, or gitignore them?
2. Should E8's security and performance lenses run on the existing `reviewer` (no new dependency) or as new EGM-style agents?
3. Phase 1 alone first, or all three phases in one design?
