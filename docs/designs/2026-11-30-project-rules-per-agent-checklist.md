# Project rules per agent: Lite checklist

Request: the scaffold writes one rules file per agent, `CLAUDE.md` for Claude Code and `.hermes.md` for Hermes Agent. Each must be lean and work on its own for a mixed team (one contributor on Claude, another on Hermes), and the two must stay in sync. Options and reasons: [egm_lite_alternatives.md](egm_lite_alternatives.md) (chosen: A, always both files; S2, shared block plus a check).

Baseline: commit `bdefac0`. Untracked before this task, not part of it: `docs/designs/2026-11-30-caveman-ab-test/` (blind-review/, caveman-stats.txt, run-log.txt, runs/, scripts/, testbed/). Added during critique: `docs/designs/egm_lite_alternatives.md`.

How the two agents load these files (from their docs, read 2026-11-30): Hermes loads the first of `.hermes.md` > `AGENTS.md` > `CLAUDE.md`, so with `.hermes.md` present it ignores `CLAUDE.md`. Claude Code reads `CLAUDE.md` and never `.hermes.md`. Each agent reads only its own file.

## Changes

### [profile/scripts/project-scaffold.mjs](../../profile/scripts/project-scaffold.mjs)

- [x] **Rules text, [lines 19-32](../../profile/scripts/project-scaffold.mjs:19).** Replace `rulesBlock()` with `rulesBlock(agent)`, where `agent` is `'claude'` or `'hermes'`. The result is still wrapped in the existing `<!-- project-scaffold:rules -->` markers, so `--update-claude-md` and older projects keep working. Inside it there is a shared block between `<!-- project-rules:shared -->` and `<!-- /project-rules:shared -->`, then one agent-only line. The exact text:

  Shared block (identical in both files):
  ```
  "The app" is this project as it really is: the code, how it behaves when run, and its git history.

  - If notes, plans or instructions disagree with the app, follow the app and say so. Exception: follow a plan marked "in progress", and set it to done when you finish it.
  - Leave notes, TODOs and plans you weren't asked about alone. List any relevant ones at the end of your reply.
  - Before building a feature that isn't a numbered ticket (`specs/tickets/NN-*`), compare it with `specs/prd.md` and `specs/tickets/`, flag any overlap or conflict, and ask whether to go ahead.
  - Each ticket has one status line: `Status: not started`, `Status: in progress` or `Status: done`. Check the app before changing it.
  - Project memories are OKF v0.3 files in `memory/` (format in `memory/README.md`). Read `memory/index.md` for background. When you add or change a memory, update `memory/index.md` and add a line to `memory/log.md`.
  - Before you end a turn that changed the project, add one line under today's `## YYYY-MM-DD` heading in `memory/log.md` (newest day first): `* **Session**: <what was done>. Next: <next step, or "nothing open">.`
  - This block is the same in `CLAUDE.md` and `.hermes.md`. Add project-specific rules inside it so both agents see them, and make every change in both files.
  ```
  Claude-only line: ``- Never read `archive/`. It holds outdated material that `/sweep` moved out of the way.``

  Hermes-only line: ``- Never read, search or list `archive/`. It holds outdated material, and nothing blocks it for you.``

  The session-log rule moves into the shared block, so a contributor whose machine does not have this profile gets it too. On a machine with the profile, Claude sees it in both the global and the project rules; trimming the global copy is a separate change.
- [x] **Create `.hermes.md`, [lines 166-169](../../profile/scripts/project-scaffold.mjs:166).** Next to the `CLAUDE.md` creation, write `.hermes.md` as `# <name>` plus `rulesBlock('hermes')` when it is missing (`flag: 'wx'`, never overwrite). Because Hermes reads `.hermes.md` before `AGENTS.md` and `CLAUDE.md`, a new `.hermes.md` would hide a project's own rules from Hermes. So create it only when all three hold:
  - `.hermes.md` is missing.
  - There is no `AGENTS.md`.
  - `CLAUDE.md` was created in this run, or contains the `<!-- project-scaffold:rules -->` marker (including after `--update-claude-md` inserted it).

  Otherwise add a note: `.hermes.md not created: it would hide this project's AGENTS.md/CLAUDE.md from Hermes`. An existing `.hermes.md` is never edited.
- [x] **Hook guard, [line 133](../../profile/scripts/project-scaffold.mjs:133): no change.** A project that has only `.hermes.md` (set up by a Hermes contributor) is still scaffolded by the Claude hook. It gets `CLAUDE.md` and any missing parts, and `.hermes.md` is left byte-unchanged.
- [x] **`--check-rules <folder>` mode, in `main()` at [lines 220-231](../../profile/scripts/project-scaffold.mjs:220).** Handle it before the folder loop. It takes exactly one folder, only reads, and returns, so it never scaffolds. Read `CLAUDE.md` and `.hermes.md`. If neither or only one file exists, print nothing. If both exist:
  - Look for the shared block in each file. It counts as present only if there is exactly one opening marker and exactly one closing marker, with the opening one first. Take the text between them, with CRLF normalised to LF and trailing spaces removed.
  - Print one line when the blocks differ, or when either file lacks exactly one well-formed block: `Project rules out of sync: the shared block in CLAUDE.md and .hermes.md differs. Ask the user which version is right, then make both the same.`
  - Otherwise print nothing.
  - Always exit 0, as the rest of the script does.
- [x] **Templates, [lines 59-117](../../profile/scripts/project-scaffold.mjs:59).** Make the wording agent-neutral:
  - `memory/index.md`: "What Claude and the team have learned" becomes "What the agents and the team have learned".
  - `memory/README.md`: `generated: { by: claude-code/<model-id>, ...}` becomes `generated: { by: <agent>/<model-id>, ...}`, plus a line giving the examples `claude-code/…` and `hermes/…`.
  - `archive/INDEX.md`: "Claude is blocked from reading this folder (see `.claude/settings.json`)" becomes "Agents must not read this folder. Claude Code is blocked by `.claude/settings.json`; other agents follow the project rules."
- [x] **Header comment, [lines 1-13](../../profile/scripts/project-scaffold.mjs:1).** Mention `.hermes.md` and the `--check-rules` mode.

### [profile/scripts/session-brief.mjs](../../profile/scripts/session-brief.mjs)

- [x] **Drift warning, after the commits section at [line 68](../../profile/scripts/session-brief.mjs:68).** Run `node project-scaffold.mjs --check-rules <dir>` with the existing `execFileSync`, using the same folder as this script and a 5-second timeout, and ignore errors. If it prints a line, add it to the briefing. It is a separate process because importing `project-scaffold.mjs` would run its `main()` and exit.

### [README.md](../../README.md)

- [x] Update the scaffold rows to mention `.hermes.md`, the sync rule and `--check-rules`:
  - [line 31](../../README.md:31) (What you get)
  - [lines 73-77](../../README.md:73) (rules live in the project's `CLAUDE.md`)
  - [lines 289-306](../../README.md:289) (project tree, including the "Claude is blocked" line about `archive/`)
  - [lines 139-141](../../README.md:139) (The scaffold)
  - [line 334](../../README.md:334) (commands table)
  - [line 439](../../README.md:439) (files table)
- [x] Add a change-log entry.

## Tests (no test suite in this repo; run by hand and report the output)

Run every test in throwaway folders under `C:\scaffold-test\`, which is outside temp, `AppData` and any git repo. The scaffold refuses temp and `AppData` folders in hook mode. Delete `C:\scaffold-test\` afterwards.

1. Run in hook mode on an empty folder, with stdin `{"cwd": "<dir>"}`:
   - Expect `CLAUDE.md`, `.hermes.md` and the other seven parts to be created.
   - Expect the shared blocks to be byte-identical.
   - Record the character count of each file's rules block.
2. Run in manual mode on two folders:
   - (a) A folder whose `CLAUDE.md` has no markers. Expect the missing parts to be created, but not `.hermes.md`, plus the "not created" note. `CLAUDE.md` must be byte-unchanged.
   - (b) A folder with only an `AGENTS.md`. Expect no `.hermes.md`, plus the note.
3. Run in hook mode on a folder that has only `.hermes.md`. Expect `CLAUDE.md` and the missing parts to be created, and `.hermes.md` to be byte-unchanged. Control: an empty folder does get both files (test 1).
4. Test `--check-rules`:
   - Identical blocks: no output.
   - One bullet edited in `.hermes.md`: the warning line.
   - `CLAUDE.md` with CRLF line endings: no output.
   - Only one file present: no output.
   - Old `CLAUDE.md` without markers plus a `.hermes.md`: the warning line.
   - Opening marker without a closing one, or a block appearing twice: the warning line.
   - After every `--check-rules` run, a listing of the folder shows no new or changed files.
5. Run `session-brief.mjs` on a drifted folder from test 4 that has `memory/index.md`. Expect the warning line in the briefing. On an in-sync folder, expect no warning line.
6. Run `--update-claude-md` on a `CLAUDE.md` without markers. Expect the new Claude block, including the shared markers, after the first line.
7. Run `node --check` on both scripts.

## Deferred tests and risks

- `[⏳ ACK]` Hermes actually loads `.hermes.md` from the project root and ignores `CLAUDE.md`. This is documented, but Hermes is not run here. Empirical test: open a scaffolded project in Hermes and ask it to quote its project rules.
- `[⏳ ACK]` The drift warning reaches only Claude users for now. Hermes contributors rely on the written sync rule until the Hermes hook adapter exists (separate work).
- Projects scaffolded before this change keep their old `CLAUDE.md` block, which has the scaffold marker. A manual run adds `.hermes.md`, and `--check-rules` then reports drift until the user replaces the old block. That is intended: it shows the mismatch instead of rewriting the user's file.
- Rules a contributor writes outside the shared block reach only their own agent. The shared block tells them to add project rules inside it.

Spec review (2026-11-30, cold reviewer): 7 findings, all fixed above.

Diff review (2026-11-30, cold reviewer): 1 finding, fixed. `--check-rules` printed an error message (for example when `CLAUDE.md` is a folder), and the briefing passed it on. `session-brief.mjs` now passes on only a line that starts with `Project rules out of sync`. Tested: drift case shows the warning, unreadable-file case and in-sync case show nothing.

## Pre-review exclusions (agreed during critique)

- No `AGENTS.md`, no import-based sharing, no git pre-commit hook (see the alternatives file).
- The global `~/.claude/CLAUDE.md` and the Hermes `SOUL.md` and hook adapter are out of scope.
- Existing projects' rule blocks are not rewritten.

---
### 🔍 Assumption Lifecycle Legend:
- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk accepted and opaque-box empirical test strictly scheduled.
