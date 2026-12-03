# Stage 6 comprehension report (round 1)

Reviewer: egm-comprehension (sonnet), document only.

## What this proposes
A `standards/` folder copied into a .NET project by `project-standards.mjs add dotnet <folder>`: rule docs with IDs, a global analyzer config at `error`, a props file enabling code style in build, a waivers file, and `check.ps1` that rebuilds, reads SARIF and prints rule ID + file:line:col with exit codes 0/1/2. A pointer tells agents to follow `standards/` over code and run the check. E1-E4 unverified; D5 open.

## How the existing system works, per this document
Profile repo with Node scripts and CLAUDE.md; scaffold writes a shared rules block in CLAUDE.md and .hermes.md; `--check-rules` compares them; `/sweep`, `/build` exist. Partly inferred: the document does not explain these.

## Findings
1. Major: D1-D4 and "brief decision N" used without a glossary. Add one near the top.
2. Major: "Hermes" never defined.
3. Major: shared block / `--check-rules` mechanism not explained.
4. Major: "outer build" / multi-targeting not explained (Risk 6, step 4).
5. Major: headline example `STD-NAME-003` vs check prints group `STD-NAME` for IDE1006.
6. Major: precedence between `.editorconfig` and `global_level` unclear; step 5 file-walk wording confusing.
7. Major: "writes only under standards/.check-out/" ignores bin/obj/xml from the build.
8. Major: deviation / lowered / WAIVED flow hard to follow; add a worked example.
9. Major: D5-B failure case unclear (stray canary only if the run aborts before cleanup).
10. Major: reason for running experiments outside the repo not given.
11. Nit: experiments heading carries status; brittle anchor.
12. Nit: IDE0007 vs IDE0008 roles not explained.
13. Nit: SARIF, TFM, feature band, rollForward, "bite proof" undefined.
14. Nit: `build-prompt.mjs` path and line-number citations go stale; prefer function names.
15. Nit: README line numbers cited; use heading names.
16. Nit: "16 files" without the old count (15).
