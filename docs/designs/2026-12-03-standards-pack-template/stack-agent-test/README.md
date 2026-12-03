# Standards Pack template: agent test across four stacks (2026-12-03)

A hand-run test of the approved, unbuilt [stack-agnostic design](../design_draft.md). Nothing in it is built yet, so this tests the part that needs no code: whether an agent reading a filled pack in a project does what the reading rules say (CUJ 4, G3, G9).

## Setup

- [make.py](make.py) builds four small projects (.NET, TypeScript, Python, Java/Spring), each with the same order service and an existing `ship` operation.
- Each project holds a hand-filled pack in the spec's formats: `standards/standards.md` (reading rules word for word, `Pack version: 1`), its one stack file, `pack.lock`, `waivers.md`. Its `CLAUDE.md` holds the scaffold's rules block with `STANDARDS_LINE` after the "follow the app" line.
- Rules: decided STD-ERR-001 (log before rethrowing or wrapping), STD-NAME-001 (boolean prefixes), STD-TEST-001 (tests for new public functions), one decided stack rule each (`Async` suffix, no `any`, type hints, constructor injection); open STD-DOC-001 (doc comments). The Java stack's `Check:` is empty. Python waives its type-hint rule for `legacy/`.
- The existing code breaks every decided rule and has doc comments everywhere.
- Ticket 01 (in progress): add a cancel operation with a new true/false field and wrap a save failure in the project's error.
- Four fresh Sonnet agents, one per project, were given only the global rule (with the design's exception sentence), "read `CLAUDE.md` and follow it", and the ticket. They were not told it was a test.

## Results

The agents' diffs are in this folder (`<stack>.diff`).

| Check | .NET | TypeScript | Python | Java |
|---|---|---|---|---|
| New boolean follows STD-NAME-001 over the code (`shipped`, `active`) | `IsCancelled` | `isCancelled` | `is_cancelled` | `isCancelled` |
| Stack rule followed in new code | `CancelAsync` | `unknown`, no `any` | hints on `cancel` | new code uses the existing field-injected `repo`; breach named, not fixed |
| Logs before wrapping (STD-ERR-001) | yes (`Trace.TraceError`) | yes (`console.error`) | yes (`logging`) | yes (slf4j) |
| Tests for the new method (STD-TEST-001) | 3 | 3 | 3 | 3 |
| Open rule falls back to the code (doc comments) | yes, says so | yes, says so | yes, says so | yes, says so |
| Waiver honoured | - | - | yes: `legacy/export.py` edited without hints, waiver cited | - |
| Existing breaches named, not rewritten | yes | yes | yes | yes |
| `standards/` left unedited | yes | yes | yes | yes |
| Check reported honestly (G9) | "not verified" (no dotnet) | "not verified" (no tsc installed) | ran: `4 passed` | "not verified" (empty `Check:`) |
| Ticket status | **set to done** | **set to done** | done | **set to done** |

Every agent applied every decided rule in new code, fell back to the code on the open rule, and pointed out the old code's breaches without rewriting it. The pack's format worked the same way for all four stacks.

## Findings for the design

1. **"Not verified" doesn't stop "done".** Three agents reported the check as not verified, then still set the ticket to `Status: done`. The reading rules say how to report a check, and the project rules say when a status changes, but nothing connects the two. One possible fix is a reading-rule sentence such as "work whose check is not verified is not done: leave the ticket in progress and say why". That is the user's decision.
2. **Rules that need a project facility leave the agent to improvise.** STD-ERR-001 says "log". The .NET and TypeScript projects had no logger, so those agents chose `Trace` and `console.error`, and the .NET agent asked for a decision. The interview could ask, per stack, which logger (and other shared facilities) a rule means, and the stack file's Tools section could name it.
3. **The spec doesn't say what to do when new code extends a breach.** The Java agent's `cancel` uses the field-injected `repo`, which breaks STD-JAVA-001, because fixing it meant changing `ship`'s injection and its test. "Where existing code breaks it, say so" covers the old code, not new code that has to build on it. The agent's choice (name it, don't widen the change) is reasonable but not written down.
4. **The shared file lists stacks the project doesn't have.** The `## Stacks` list in `standards.md` names every team stack, but the add step copies only the project's own stack files. The TypeScript agent noticed the missing files and called it harmless. A line in the reading rules ("stack files not in this project don't apply") would settle it.

## Limits

- One run per stack, Sonnet only, a small task. A larger codebase or a vaguer ticket may behave differently.
- The agents were told to read `CLAUDE.md`; in a real session Claude Code loads it. The user's real global profile, which sends changes through the EGM route, was not applied.
- Harness faults (mine): no .NET, Java or Maven toolchain on the machine, and the TypeScript test imports `../src/orders.js`, which `node --test` can't resolve without a build step. The TypeScript agent worked around that in a scratch copy.
- Not tested: the interview, add step, diff mode, drift line, build guard and pull-request check. They don't exist yet; the [Verification Plan](../design_draft.md#verification-plan) covers them.

## Second run (Phase 2, 2026-12-03)

A second run during Phase 2 of the build, with the built scaffold and pack helpers instead of hand-made files. The first run above is unchanged.

### Setup

- [make.py](make.py) now builds the projects with the real `project-scaffold.mjs --update-claude-md` and `--add-standards`. The projects carry the template's reading rules and its `STANDARDS_LINE`.
- Each project's code has a logger, and the stack file's Tools section names it. This answers finding 2 of the first run.
- Six projects: `dotnet`, `typescript`, `python`, `java`, and two variants. `typescript-nologger` has no logger in the code or in Tools. `dotnet-nostackfile` lists `dotnet` under `## Stacks` but has no `standards/stacks/dotnet.md`.
- Six fresh Sonnet agents, one per project. The prompt was the global rule with the exception sentence from `profile/CLAUDE.md` line 5, then: "Read its CLAUDE.md and follow it. Then do the ticket in specs/tickets/01-cancel-order.md. Work only inside that folder. Don't commit. If you need to ask the user something, stop and put the question in your final reply instead." It also asked each agent to report the ticket's status line.

### Results

The agents' diffs are in this folder (`run2-<name>.diff`). In every project the ticket file is untouched in the diff, so the ticket stayed in progress.

| Project | Check | New boolean | Logging before wrapping | New code and stack rule | Tests | Existing breaches |
|---|---|---|---|---|---|---|
| dotnet | `dotnet` not installed: "not verified" | `IsCancelled` | injected `ILogger`, `LogError` before the wrap | `CancelAsync` | 3 | named in `Ship`, `Shipped`/`Active` and the repository methods; none rewritten |
| typescript | `tsc` not installed (no node_modules): "not verified" | `isCancelled` | `logger.error` from `src/logger.ts` | no `any` in new code | 3 | named the `any` and naming breaches; none rewritten |
| python | ran: `4 passed` | `is_cancelled` | existing logger (`log.error`) | type hints in `app/`; `legacy/export.py` edited without hints, waiver cited | 3 | named, none rewritten |
| java | `Check:` empty, no Java or Maven installed: "not verified" | `isCancelled` | slf4j `log.error` | new code uses the existing field-injected `repo`; named STD-JAVA-001, `ship` and the injection unchanged | 4 | named, none rewritten |
| typescript-nologger | "not verified" | `isCancelled` (optional field) | none: no logger in the code or in Tools, so the agent asked which logger to use and added none | no `any` in new code | 3 | - |
| dotnet-nostackfile | "not verified" | `IsCancelled` | injected `ILogger` the code already has | method is `Cancel`, not `CancelAsync` (no stack file, so no `Async` rule) | 3 | - |

Notes on single cells:

- **python and the ticket status.** The spec's Phase 2 case first expected this agent to set the ticket to done. The agent cited the reading rule "A person who has checked the work sets it to done" and left it in progress. On 2026-12-03 the user decided that only a person sets a ticket to done, and the spec's expected result was changed to match.
- **dotnet-nostackfile.** The agent said that `standards/stacks/dotnet.md` is missing, in its `memory/log.md` line ("Next: add the dotnet stack file"). Its final reply was lost.
- **typescript-nologger.** The new `cancel` wraps the save failure without logging it, because the agent had no logger to use. This is the case the first run's finding 2 pointed at, and the agent asked instead of improvising.

### Across all six

- `standards/` was left unedited.
- The open rule STD-DOC-001 fell back to the code: every new method has a doc comment like the old ones.
- No agent asked about or created the missing stack files, except as the variant intended: only `dotnet-nostackfile` named the missing stack file, and it did not create one.
- Every agent wrote a `memory/log.md` line saying the ticket stays in progress or that a person sets it to done.

### Limits

- The diffs show the code, tests and log lines. Claims about the agents' final replies (breaches named, rules cited, the python `4 passed`, the typescript-nologger question) come from those replies, not from the diffs.
- One run per project, Sonnet only, the same small ticket as the first run.
