# Checklist: bring the working process back in sync and cut its token cost

**Task.** An audit on 2026-11-30 checked the whole working process: the global
`CLAUDE.md`, the `route`, `design` and `build` commands, the three worker
types, the hooks, and EGM plugin 0.1.1. The installed copies in `~/.claude`
and `SETUP-PROMPT.md` match the repo. It found 9 gaps: 4 where files disagree,
2 about doing exactly what was asked, and 3 about token cost. This checklist
fixes all 9. The user asked for all 9 on 2026-11-30.

**Baseline.** Starting commit `545d773`. Working tree clean.
None needed.

## Change targets

### Files that disagree

- [x] **1. `build.md` names the lean worker types.**
  [profile/commands/build.md](../../profile/commands/build.md) step 1: use the
  project's own agents in `.claude/agents/` when they fit, otherwise the
  `builder` agent (model sonnet). Step 3: the project's `code-reviewer` if it
  has one, otherwise the `reviewer` agent (model opus). *Why:* the global
  `CLAUDE.md` rule "use the leanest agent type" came after `build.md`, which
  still says "general workers", so builds fall back to the larger
  `general-purpose` agent.
- [x] **2. `route.md` checks existing plans first.**
  [profile/commands/route.md](../../profile/commands/route.md), section 1 (after
  the table): before a Full design or Lite route, if the project has
  `specs/prd.md` or `specs/tickets/` and the request is not a numbered ticket,
  compare it with them, flag any overlap or conflict, and ask whether to go
  ahead. *Why:* the project rules require this check, and the router has no
  step for it.
- [x] **3. Name the agent and model for the Lite route's reviewers.**
  `route.md`, section 2: `egm-lite` spec and diff reviews use the `reviewer`
  agent with model opus. *Why:* the review panel covers `egm-review` stages
  only. The model hook forces a model to be named but not which one, so each
  session picks differently.
- [x] **4. Load the notes-and-plans rules once.**
  [profile/CLAUDE.md](../../profile/CLAUDE.md) "Notes, plans and the app":
  delete the three bullets that the scaffold already writes into every
  project's `CLAUDE.md` (the "in progress" plan rule, the
  `specs/prd.md`/`specs/tickets/` comparison, the ticket status line). Replace
  them with one line: "A set-up project's own `CLAUDE.md` holds the rules for
  its plans, tickets, `memory/` and `archive/`." Keep the "follow the app"
  definition, the "leave notes alone" bullet and the `/sweep` line, so the
  general rule still covers folders that have no scaffold. The scaffold
  ([project-scaffold.mjs](../../profile/scripts/project-scaffold.mjs)) stays as
  it is. *Why:* the text is loaded twice in every set-up project. Trimming the
  global copy fixes every existing project at once. Trimming the scaffold
  would fix only new projects, and teammates who clone a project would lose
  the rules.

### Doing exactly what was asked

- [x] **5. Say what "exceed expectations" means.** `CLAUDE.md` "Finishing
  work": add "Do exactly what was asked. Go further on quality (check it in
  the real app, report the real output of checks, name what is left), never
  on scope." *Why:* the rules block extra scope, but nothing says what doing
  better looks like.
- [x] **6. Limit the design review loop.**
  [profile/commands/design.md](../../profile/commands/design.md) step 4: at
  most 2 review rounds. After that, show the user the open findings and ask
  how to go on. *Why:* "repeat until no blocking finding is left" has no cap,
  while `build.md` stops after 3 rounds.

### Token cost

- [x] **7. Drop the drift check from `build.md`.** Delete step 4
  (`egm-drift-report`) and renumber. Step 3's reviewer also reports any place
  where the code departs from the spec. If the build had to depart, update
  the spec and say so (this sentence moves from step 4 into step 3). *Why:*
  `egm-drift-report` reads every design doc in the folder, plus the code each
  one names, in the main conversation, on every build. The step 3 reviewer has
  already checked the diff against the spec.
- [x] **8. Shorten the global `CLAUDE.md`.**
  - Move the EGM model bullet ("Every EGM agent inherits…") and the whole
    "Review panel" bullet with its sub-bullets from `CLAUDE.md` into
    `route.md` section 2, unchanged. In `CLAUDE.md`, leave one line: "The
    model for each EGM agent and the smaller review panel are in the `route`
    command."
  - `design.md` step 3: point to the review panel in
    `~/.claude/commands/route.md` instead of the global `CLAUDE.md`.
  - Replace the "Project setup" section in `CLAUDE.md` with one line: the hook
    `~/.claude/scripts/project-scaffold.mjs` sets up new project roots, and
    the profile README covers its options. Check that the README already
    describes `--update-claude-md` and `.claude/no-scaffold`; add them there
    if not.
  - *Why:* `CLAUDE.md` is about 12 KB and loads in every session of every
    project. The panel and model list matter only on routed work, when
    `route.md` is loaded anyway.
- [x] **9. Warn about context size earlier.**
  [profile/scripts/context-check.mjs](../../profile/scripts/context-check.mjs):
  `DEFAULT_WARN_TOKENS` from 250000 to 150000, and the header comment to
  match. The note after a break then starts at 90,000 tokens (60%). *Why:* each
  turn re-reads the whole conversation, and 250K is late for that rule.

### Keep the repo in step

- [x] **README.** [README.md](../../README.md): line 93 (250,000 / 150,000
  becomes 150,000 / 90,000), line 127 (the panel is now in `route.md`), line
  333 (default 150000), the `build` route description if it mentions the drift
  check, and a change-log entry for 2026-11-30.
- [x] **Checklist file names.** Rename the old
  `docs/designs/egm_lite_checklist.md` to
  `docs/designs/2026-11-25-egm-setup-checklist.md`, and this file to
  `docs/designs/egm_lite_checklist.md`, as the README convention says (line
  450). Fix any links to the old name.
- [x] **Setup prompt.** Run `node build-prompt.mjs` so `SETUP-PROMPT.md`
  holds the new files.
- [x] **Install.** Copy the changed files from `profile/` to `~/.claude/`
  (`CLAUDE.md`, `commands/route.md`, `commands/design.md`,
  `commands/build.md`, `scripts/context-check.mjs`), so the fixes take effect
  in the next session. Check each copy with `diff --strip-trailing-cr`.

## Tests

- `node --check profile/scripts/context-check.mjs`.
- Feed the hook a sample transcript at 160K tokens and one at 140K. It must
  print the note for the first and nothing for the second.
- `node build-prompt.mjs` runs cleanly, and `git diff SETUP-PROMPT.md` shows
  only the changed files.
- `grep` finds no "Elephant-Goldfish section of the global `CLAUDE.md`" left
  in `design.md`, and no `egm-drift-report` left in `build.md`.

## Exclusions agreed before review

- The scaffold's rules block is not changed (see item 4).
- Projects that are already set up are not edited.
- The EGM plugin's own files are not changed.
- No commit. The user commits.

## Risks

- After item 8, a session that never loads `route.md` does not see the
  review panel. That is the intent: only routed work uses it, and every
  route begins with `route.md`.
- After item 4, a folder with no scaffold loses the ticket rules. Such a
  folder has no `specs/tickets/` for them to apply to.

## Diff review

A fresh reviewer (opus) found 4 problems, none blocking. All 4 were fixed on 2026-11-30 with the user's yes:

- [x] [P2] README still listed the plan and ticket rules as global rules (lines 30, 64-69). They now sit under the project rules.
- [x] [P2] route.md said "If I ask for the full panel". Now "If the user asks".
- [x] [P3] The CLAUDE.md "Project setup" line pointed at a README that is not installed. It now points at the script's header comment.
- [x] [P3] The two bullets moved into route.md got bold labels.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence
  to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk
  accepted and opaque-box empirical test strictly scheduled.
