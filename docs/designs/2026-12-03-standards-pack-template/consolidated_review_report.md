# Consolidated review, round 1: Standards Pack template

* **Target:** [design_draft.md](./design_draft.md), feature range 1-350, detailed range 351-439.
* **Date:** 2026-12-03. Mode: consolidated (no stops), smaller panel from `route.md`.
* **Reviewers:** Stage 5 zoom-out (Z) and inventive catalyst (I), opus; Stage 6 comprehension (C), sonnet; Stage 7 design critic (D), opus, and style (S), sonnet; Stage 8 skipped per the panel; Stage 9 implementation readiness (R) and codebase details (K), opus.
* **Line references checked:** Z, I, K and D each confirmed every file:line the draft cites.
* **False compromise:** Z found none. I found four Major ones (I1-I4 below).

## Prioritised actions

### 🔴 Blocker

| # | Finding | Sources |
|---|---|---|
| A1 | Setup step 7's failure path says "Go on to the checks" (`build-prompt.mjs:76`), so a failed plugin install skips the new step 8. | K-B1, R6 |

### 🟡 Major

| # | Finding | Sources |
|---|---|---|
| A2 | `--add-standards` collides with `main()`: non-flag arguments become folders (`project-scaffold.mjs:275,282-287`), so `python,react <folder>` runs a full scaffold. The script always exits 0 (`:305-306`), so the planned exit 1 cannot happen. Stack names are not validated (path traversal). | K-M1, K-M2, R3, R4, D3 |
| A3 | Line 40 is edited twice over: the line-40 replace plus `STANDARDS_LINE` both carry the exception. `OLD_APP_LINE`, its test, Risk 5 and a new `.hermes.md` sync drift via `--update-claude-md` all come from it. | Z1, I3, K-M7, R12 |
| A4 | `STANDARDS_LINE` goes into every new project's block, even where nobody opted in (against U-b); `/sweep` would judge the line; two insert paths. | Z2 |
| A5 | `STANDARDS_LINE` is placed after the ticket line in new projects but before the closing marker by the add step; CRLF matching not specified; final literal texts of both lines not written out. | R1, R2, K-M8, D5 |
| A6 | Add step 4: unclear whether it runs on a version mismatch, an unreadable project version, or with no rules files. | R5, D4 |
| A7 | Setup-prompt text changes not written out: step 4 must name File 16; step 8 template; rule counting; stack names; fence language; missing `stacks/` folder; position of the new check before the temp folder is deleted; no check for the always-installed skill. Pack files must go through `parts`. | R6, K-M6, K-M9, D6 |
| A8 | You cannot make a private fork of a public GitHub repo; the design needs "a private copy" (new private repo, push, `upstream` remote) and a note that `SETUP-PROMPT.md` is rebuilt after merging upstream. | D1 |
| A9 | The guard does not cover non-GitHub remotes (Azure DevOps, GitLab, Bitbucket). | D2, C6 |
| A10 | Interview behaviours promised in NFR/Risks (secret refusal, read-back, size report, a "no secrets" reading rule) are not in the reading rules or interview steps; "looks like a secret" is untestable. | D8, S3, C7, Z7 |
| A11 | Version reading: "same regex as the scaffold" cannot be shared by import (scaffold runs `main()` on import); `session-digest.mjs` is import-safe and already exports `claudeDir`. | K-M3, R9 |
| A12 | The drift-only output is described three ways (only that line / with the header / alone); the drift line in folders without `memory/index.md` may not be needed. | K-M4, D10, Z5 |
| A13 | README edits incomplete: TOC anchor (`:19`), worked example (`:142`), rules list (`:74-80`), "never edits .hermes.md" (`:148`), designs list (`:547`), "15 files" (`:583`). | K-M5 |
| A14 | CUJ 2 says a pack with no decided rule is reported as skipped, but the build leaves step 8 out entirely. | D7 |
| A15 | Alternative I says "Rejected by the user" with no decision ID. | D9, S15 |
| A16 | `waivers.md` header text, template headings, secrets line, process-pointer line and Stacks entry format are not written out. | R7 |
| A17 | The cold reader can't decode U-a to U-n, `--check-rules`, setup steps, `/sweep`, "set-up project" or the hook trigger. | C1, C3, C4, C8, C10, S1 |
| A18 | Version semantics: who sets the project copy's version, and what happens with a partial copy. | C5 |
| I1 | False compromise: whole-pack version vs hash. Proposal: a generated `pack.lock` (hash + "changed in" version per file); the build fails when a file changed without a version raise; drift compares only the files a project copied. | I1, D12 |
| I2 | False compromise: hand copies go wrong. Proposal: a read-only `--diff-standards <folder>` that prints a per-file diff and writes nothing. | I2 |
| I3 | Same as A3. | I3 |
| I4 | False compromise: the leak guard runs only at fill time. A pull request from a team's copy back upstream would carry the filled pack. Proposal: the build fails when the remote is the public upstream and a filled pack is present; a contributing note. | I4 |

### 🟢 Nit

| # | Finding | Sources |
|---|---|---|
| N1 | An unreadable `Pack version` silences the drift line; print a "damaged copy" line instead. | I5 |
| N2 | Optional `/sweep` section listing code that breaks decided rules, as a cheap measure of Risk 2. | I6 |
| N3 | Problem 3 overstates sweep (it never reads `standards/`); the real risk is sweep judging the standards line. | Z4 |
| N4 | Code-level detail (regex, `wx`, `path.join`) belongs in the build checklist. | Z6 |
| N5 | Build and add step use two tests for "filled". | Z3 |
| N6 | Two leads raising the version in parallel; tell the lead to pull first. | D11 |
| N7 | Stack name in capitals can collide with an area ID. | D13 |
| N8 | Editing `profile/CLAUDE.md` section 1 makes setup step 1 ask reinstalling users to choose. | D14 |
| N9 | `profile/CLAUDE.md:18` (what the briefing prints) and the scaffold header "Three ways to run" need updating. | K-N2, K-N3 |
| N10 | The skill hard-codes `~/.claude`; use `<CLAUDE>` wording. Skill description and `Detect:` matching not written out. | K-N4, R10 |
| N11 | Verification gaps: missing folder, argument count, CRLF kept, unreadable version, new stack on same version, "16 files", step 7 text. | K-N5, R11 |
| N12 | Plan has a build order but no phases with pass conditions. | R13 |
| N13 | Problem 4 omits the dream lines. | K-N1 |
| N14 | Style: double status of the old design, "pulls the other way", unmeasured token estimate, risks that repeat earlier text, British spelling, "None at this stage", others. | S2, S4-S18, C9, C12, C13 |

## Traceability

Every raw finding maps to one row above: Z1-Z7, I1-I6, C1-C13, D1-D14, S1-S18, R1-R13, K-B1, K-M1-M9, K-N1-N5. The raw reviewer reports were returned to the drafting session and are summarised here; they were not saved separately.
