# Resolution of review round 1

* **Findings:** [consolidated_review_report.md](./consolidated_review_report.md).
* **Date:** 2026-12-03. Every row is applied to [design_draft.md](./design_draft.md) unless marked DECLINE.

## User decisions on the review (record in the draft as U-o to U-s)

| # | Decision (the user, 2026-12-03) | Resolves |
|---|---|---|
| U-o | The add step is a new scaffold mode, `project-scaffold.mjs --add-standards`, chosen from three options (skill instructions, separate script, scaffold mode) during drafting. | A15 |
| U-p | The standards line goes into a project's rules block only when the project opts in (the add step inserts it). The scaffold's `rulesBlock` stays as it is. | A4 |
| U-q | Keep the readable pack version and add a generated `pack.lock` (hash and "changed in" version per file). The build fails when a file changed without a version raise. Drift compares only the files a project copied. | I1, D12, N1 |
| U-r | Add a read-only `--diff-standards <folder>` mode. | I2 |
| U-s | `build-prompt.mjs` refuses to build a filled pack when `origin` is the public upstream repository (warns and goes on if it can't tell); the README tells contributors to leave `profile/standards/` out of pull requests. | I4 |

## Resolutions

| # | Action | Resolution (what the draft must say) |
|---|---|---|
| A1 | FIX | Setup step 7's failure sentence becomes "Go on to step 8 if this prompt has one, then to the checks." (always, so no conditional text). |
| A2 | FIX | `main()` handles `--add-standards` and `--diff-standards` first, before the folder/scaffold branch. `--add-standards` takes exactly two positional arguments (`<stacks> <folder>`), `--diff-standards` exactly one; any other count, or any other flag with them, prints a usage line and exits 1. Stack list: split on commas, trim, drop duplicates, each must match `^[a-z0-9-]+$`; `none` must be the only entry; all checks before any write. Missing folder: exit 1. Exit codes come from `process.exitCode`; the last line becomes `process.exit(process.exitCode ?? 0)`; an unexpected error in these two modes prints `project-scaffold: <message>` and exits 1. The hook path and `--check-rules` still always exit 0. |
| A3 | FIX | Line 40 of the rules block is not edited. No `OLD_APP_LINE`, no replace branch, no Risk 5, no "reworded block" test. `STANDARDS_LINE` names itself as the exception. Old Risk 5 and the `--update-claude-md` sync drift (K-M7, R12) disappear because `rulesBlock` doesn't change. |
| A4 | FIX | Per U-p. |
| A5 | FIX | Literal `STANDARDS_LINE` (as it appears in the file): ``- Exception to "follow the app": this project has `standards/`. Read `standards/standards.md` and the files in `standards/stacks/` before you write or review code, and follow its "How to read this standard" section: a rule marked `Status: decided` wins over the code unless `standards/waivers.md` waives it, an `open` rule falls back to the app, and a check that did not run is "not verified".`` Position: right after the line that starts `- If notes, plans or instructions disagree with the app`; if that line is missing, right before the closing marker. A block that already has the line (compared ignoring CR/LF) is left alone. The file keeps its own line endings. |
| A6 | FIX | Step 4 (rules block) runs whenever the source and stacks pass the checks and `standards/` is not someone else's folder: after a fresh copy, on the same version, on a different or unreadable version. A missing rules file is skipped; a rules file without the markers is not edited and the line to paste is printed. An unreadable project version is treated like a different version for files: nothing written to `standards/`. |
| A7 | FIX | Write out literally: step 4 becomes "Files 10, 11 and 16, skills" with `<CLAUDE>/skills/standards/SKILL.md`; the step 8 paragraph (template given in the draft); the new checks. Pack files are appended to `parts` (fence `markdown`, `pack.lock` fence `json`), so the six-tilde check and the file count cover them. A missing `profile/standards/stacks/` means no stacks. Stack name = file name without `.md`. Rule counts = lines exactly `Status: decided` / `Status: open`. New checks: `<CLAUDE>/skills/standards/SKILL.md` exists with `name` in its frontmatter (always); when step 8 installed the pack, run `--add-standards none` on the scaffold test folder after the scaffold check and before the session-brief check; it must create `standards/standards.md`, `standards/waivers.md` and `standards/pack.lock`, and the session-brief check must then print no `Standards:` line. |
| A8 | FIX | "Private fork" becomes "private copy" throughout: GitHub keeps forks of a public repository public. How: create an empty private repository, clone the public one, rename its remote to `upstream`, add the private one as `origin`, push. Taking profile updates: `git pull upstream main`; a conflict in `SETUP-PROMPT.md` is resolved by running `node build-prompt.mjs`, and `pack.lock` by the same build. |
| A9 | FIX | A remote not on GitHub counts as "can't tell": the guard asks for an explicit yes. |
| A10 | FIX | Reading rules gain: "Never write a password, token, key or connection string here: this file is copied into every project and may be read by anyone who can read the project." Interview step 4: read back each rule before writing it; if an answer contains something that looks like a credential (`password=`, `token`, `secret`, `apikey`, a connection string with a user or password, or an unbroken run of 32 or more letters and digits), say so and ask before writing; write nothing on no. Step 6 reports the pack's size in characters and an estimate in tokens (characters ÷ 4). The NFR text is changed to match ("warns and asks", not "refuses"). |
| A11 | FIX | `profile/scripts/session-digest.mjs` (import-safe; already exports `claudeDir`) gains small exports used by the scaffold, the briefing and `build-prompt.mjs`: `packDir()` (`<claudeDir>/standards`), `readPackVersion(text)`, `hashPackText(text)` (CRLF→LF, `trimEnd`, SHA-256 hex), `readPackLock(file)`. One source for the regex and the hash. |
| A12 | FIX | Drop the drift line for folders without `memory/index.md` (Z5): it follows the normal early return. In a set-up project it comes after the rules-sync warning. Header comment updated. |
| A13 | FIX | Item 9 lists README lines `:19` (TOC anchor), `:74-80` (rules list: no change now, since `rulesBlock` doesn't change; add a note that opted-in projects get one more line), `:142`, `:148`, `:547`, `:583`, plus the section at `:349`. |
| A14 | FIX | CUJ 2: remove "or if the pack has no decided rule"; a blank pack never reaches the prompt. |
| A15 | FIX | Alternative I cites U-o. |
| A16 | FIX | Draft gives literal texts: the `waivers.md` header; the template's headings; the Stacks entry `- <stack>: stacks/<stack>.md (detect: <files or patterns>)`. |
| A17 | FIX | Add a short "Decisions" table (U-a to U-s, one line each) and a "Terms" list (set-up project, shared rules block, `--check-rules`, the setup prompt and its steps, `/sweep`, the briefing hook, project copy, installed pack). Body text states each decision in words, with the ID as a trailing reference. |
| A18 | FIX | A project copy's version and `pack.lock` are those of the installed pack at copy time; they change only when a person copies a newer `standards.md` and `pack.lock`. |
| I1 | FIX | Per U-q. `profile/standards/pack.lock` is JSON: `{"version": N, "files": {"standards.md": {"sha256": "…", "changedIn": N}, "stacks/<stack>.md": {…}}}`. The build writes it only when the pack is filled: for each file whose hash differs from the lock, `Pack version` must be greater than the lock's version, else the build fails with "profile/standards/<file> changed; raise Pack version in standards.md"; then it sets `changedIn` to the new version. The add step writes `standards/pack.lock` holding only the copied files. Drift: for each file in the project lock, compare with the installed lock; list files whose installed `changedIn` is newer; flag a project file whose hash no longer matches its own lock entry (edited locally); flag a missing or unreadable project lock (damaged copy). |
| I2 | FIX | Per U-r: `--diff-standards <folder>` prints, for each file in the project lock, a line diff against the installed file; lists installed stacks the project doesn't have by name only; writes nothing; exit 0, or 1 when the pack is not installed or the folder has no `standards/`. The drift line names it. |
| I4 | FIX | Per U-s. Upstream match: `origin` URL matching `github.com[:/]shahirulhafiz/claude-profile(\.git)?$`, held as one constant. |
| N1 | FIX | Covered by I1 (damaged copy line). |
| N2 | DECLINE | Listing code that breaks decided rules in `/sweep` is enforcement, which the user put out of scope; added to Future Improvements. |
| N3 | FIX | Problem 3 reworded: the risk is `/sweep` judging the standards line and the files against the code; `standards/` in the skip list is defensive. |
| N4 | FIX | Code-level detail stays in the Detailed Implementation Plan only. |
| N5 | FIX | The add step states that an installed pack is filled by construction; its `Pack version` ≥ 1 test only checks that one is installed. |
| N6 | FIX | Interview step 0: pull from `origin` before starting. Risk added for parallel edits. |
| N7 | FIX | A stack name may not equal an area name used in the shared file; the interview checks. |
| N8 | FIX | Rollout notes that setup step 1 may ask reinstalling users about the changed "Notes, plans and the app" section. |
| N9 | FIX | `profile/CLAUDE.md:18` mentions the standards drift line; scaffold header says "Five ways to run". |
| N10 | FIX | Skill uses `<CLAUDE>` wording (`~/.claude`, on Windows `%USERPROFILE%\.claude`); literal skill description; `Detect:` matched by the agent at the project root and one level down. |
| N11 | FIX | Verification gains the listed cases plus the lock, diff and leak-guard cases. |
| N12 | FIX | Three phases with pass conditions. |
| N13 | FIX | Problem 4 mentions the dream lines. |
| N14 | FIX | Style fixes: one status for the old design; "works against that goal"; "estimated, not measured"; drop risks that repeat earlier text; US spelling (the repo uses "behavior"? check and match); "None. The brief's six questions …". |

## Round 2 (re-audit: design D2, readiness R2, codebase K2), 2026-12-03

User decision: **U-t** — add a GitHub Actions check in the public repository that fails a pull request adding a filled pack; keep the build guard (it catches a fill in a clone of the public repository) and the README note. Resolves D2-F2.

| # | Finding | Action | Resolution |
|---|---|---|---|
| B1 | R2 Blocker: `standards.md` holds `Pack version:` and `Updated:`, so its hash and `changedIn` move on every release and every project shows "behind". | FIX | `hashPackText` drops lines starting `Pack version:` or `Updated:` before hashing (all pack files). CUJ 5 and the verification case then hold. |
| B2 | R2: two version sources (`Pack version` vs lock `version`). | FIX | The lock is the one source for comparisons: the add step and the briefing compare project lock `version` with installed lock `version`. The build sets lock `version` from `Pack version`, which stays as the human-readable copy. |
| B3 | D2-F1, R2, K2-3: an unreadable `pack.lock` (merge-conflict markers) is read as missing, so every file gets a new `changedIn` and the version check is bypassed. | FIX | Build: a lock that exists but can't be parsed fails with "profile/standards/pack.lock can't be read; resolve the conflict by taking one side (git checkout --theirs profile/standards/pack.lock), then run the build again." Only an absent lock counts as version 0. Line 191 says the same. |
| B4 | R2, K2-3: "installed" is undefined. | FIX | One helper `installedPack()` in `session-digest.mjs`: installed means `<CLAUDE>/standards/pack.lock` parses. The add step, the diff mode and the briefing all use it. |
| B5 | D2-F4, R2: stacks removed from the pack stay on disk. | FIX | The installed lock, not the folder, lists the installed stacks. The add step refuses a stack with no installed-lock entry. Briefing: a project file with no installed-lock entry is skipped. Diff mode: names it as "no longer in the team standard". |
| B6 | R2, K2-2: where the project lock's entries come from. | FIX | The add step copies `version` and each chosen file's `sha256`/`changedIn` from the installed lock unchanged; exit 1 if the installed lock lacks an entry for a chosen file. |
| B7 | R2: diff mode with an unreadable project lock; sides of the diff. | FIX | With no readable project lock, diff `standards/standards.md` and `standards/stacks/*.md`; exit 0. `-` lines are the project copy, `+` lines the installed pack. |
| B8 | R2, K2-1: the leak-guard regex never matches (`$` before the trailing newline; case). | FIX | Run git with `cwd: root`, `.trim()` the output, match case-insensitively, allow an optional trailing `/`. Tests: mixed-case URL, trailing slash, `.git` suffix, SSH form. |
| B9 | D2-F3: any `standards/` folder triggers the global exception, `/sweep`'s skip and the briefing. | FIX | A project has the team standard when both `standards/standards.md` and `standards/pack.lock` exist. The global sentence, the `/sweep` bullet and skip, the briefing and the add step's "someone else's folder" test all use this. |
| B10 | K2-4: a static import of `session-digest.mjs` can make the scaffold hook exit non-zero. | FIX | The scaffold loads the helpers with `await import('./session-digest.mjs')` only inside the two new modes. Phase 1 check: the hook path exits 0 with `session-digest.mjs` absent. |
| B11 | D2-F2: the build guard can't see the pull-request path. | FIX | Per U-t: new file `.github/workflows/standards-blank.yml` in this repository. On `pull_request`, only when `github.repository == 'shahirulhafiz/claude-profile'` (so a team's private copy, which inherits the file, is not blocked), fail if any file under `profile/standards/` has a line exactly `Status: decided`, or `profile/standards/pack.lock` exists. Not part of the setup prompt. The draft states plainly that the fork behind such a pull request is already public: the check stops the merge, not the exposure. |
| B12 | K2: "# Project setup" is at `profile/CLAUDE.md:10`, not `:13`. Pack parts must be appended before `blocks` is built (`build-prompt.mjs:30-34`). | FIX | Correct both. |
