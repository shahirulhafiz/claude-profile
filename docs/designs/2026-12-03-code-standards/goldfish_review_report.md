# Goldfish review: resolution (round 1)

Status: round 2 resolved (max rounds reached). User decisions 2026-12-03: U1 exit 3 for a scoped pass; U2 max= mandatory on lowering waivers; U3 canary catches a waived repo-wide none/option change; D7 approved. Q1-Q3 decided 2026-12-03 (static readonly PascalCase; test projects exempt from Async suffix; .NET 10 LTS band 10.0.100; Windows only). Draft is now 1250 lines. Spec approved by the user as a whole on 2026-12-03. Next: the /build route; Phase 1 is the user running E1-E4 (plus E1 cases m and n) on Windows with .NET SDK 10.0.1xx and Visual Studio, and the department lead confirming the rule list.

**Target:** `design_draft.md` (full file). **Reports:** [zoom_out_report.md](./zoom_out_report.md), [comprehension_report.md](./comprehension_report.md), [critic_report.md](./critic_report.md), [implementation_readiness_report.md](./implementation_readiness_report.md).

Reviewers: zoom-out, inventive catalyst, comprehension, design, style, implementation readiness, codebase details (the smaller panel from `route.md`; stage 8 skipped). Stages ran in parallel because no edits were made between them. Severity summary: 4 Blockers (readiness), about 40 Majors, many Nits. All citations to repo code were confirmed accurate by three reviewers.

## A. Architectural trade-offs: ESCALATE to the user (not decided by the author)

| # | Question | Options | Raised by |
|---|---|---|---|
| D5 | How the check learns the effective gate and config | **A** evaluation-time `dotnet msbuild -getProperty/-getItem` per project plus a file walk (as drafted). **A+** a target in `Standards.props` (`BeforeTargets="CoreCompile"`, only when `StdCheckOut` is set) that, per inner build, sets the SARIF path and writes the effective properties and the exact `@(EditorConfigFiles)` / `@(GlobalAnalyzerConfigFiles)` lists to a file; no extra msbuild calls, sees per-TFM settings and the project's own `.globalconfig`. **B** A+ plus the canary build. | design M3/T1, zoom-out 2-3, catalyst 1, readiness M10 |
| D6 | A violation in a shared library stops dependent projects from compiling, so the run reads as NOT RUN | **a** classify a dependent project's `CS0006` / missing log as `BLOCKED <project> by violations in <dependency>`; exit 1 (never PASS, never 2). **b** in check mode, build so IDE errors do not block assembly output (the check then changes the build it measures). | readiness B1 |
| D7 | Whole-solution rebuild on every run | **keep** `--no-incremental` (simple; minutes on big solutions). **incremental** always write SARIF; rebuild only projects whose log is older than their assembly (faster; timestamp logic is a possible false-PASS route). | catalyst 2 |
| D8 | Where `check.ps1` lives in the profile repo | **embedded** as a string in `project-standards.mjs` (brief decision 4; no backticks allowed in the script). **real files** under `profile/standards/dotnet/`, added to `build-prompt.mjs` as parts and copied by the add command (lintable `.ps1`; more setup parts; reopens brief decision 4). | zoom-out 4, catalyst 6 |

## B. PROPOSE FIX (applied to the draft)

1. **Lowered hits are measured, not inferred** (design M4, readiness B2, zoom-out 1): a mapped SARIF result below `error` with no waiver for its rule is `STD-WAIVER-MISSING <rule> <file>:<line> <code> level=<level>` and counts. `WAIVED` hit counts are per rule ID, listing the waivers for that rule; no EditorConfig glob matching in PowerShell.
2. **Ratchet ceiling** (catalyst 3): waiver lines get an optional 5th field `max=<n>`; hits above it print `STD-RATCHET` and count; hits below print `note: lower max to <n>`. Backlog waivers must lower to a level that still emits (`suggestion`), never `none`/`silent` (readiness nit).
3. **TreatWarningsAsErrors projects** (design M2, codebase M4): `Standards.props` adds the XML-doc warning family (CS1570-CS1574, CS1584, CS1587, CS1591, CS1658) to `NoWarn`; backlog waivers lower to `suggestion` (SARIF `note`, to verify in E1) so TWAE does not re-raise them. E1 gets a TWAE project.
4. **GenerateDocumentationFile** (design M1, readiness M5, codebase M3): set unconditionally; the step-4 gate read includes it; `false` is `STD-GATE-OFF ... (STD-USING-001 not enforced)`.
5. **Config comparison scope** (design M5/M6/M7, readiness B4): tags cover every key below them; untagged department key is a pack error (exit 2); only sections that can match a `.cs` file are compared; values normalised (case, trim, legacy `:severity` suffix stripped); excluded folders `bin/ obj/ node_modules/ .git/ standards/.check-out/`; NuGet-shipped global configs outside the root are not compared; in the E2 fallback a missing department key in the project `.editorconfig` is a deviation.
6. **Scope strings** (readiness M6): root-relative, forward slashes, compared case-insensitively; section header copied with brackets.
7. **Classification order and labels** (readiness M3/M4, design nit N4): suppression first, then level, then mapped/unmapped. `BUILD-ERROR` only for `CS*`, `MSB*`, `NU*` errors; any other analyzer error is `STD-UNMAPPED <code> <file>:<line>:<col>` (one format, also in Goal 3) and counts as a violation.
8. **Script robustness** (codebase M6/M7, readiness M2/M7): top-level try/catch prints `NOT RUN: internal error` and exits 2; native calls under `$ErrorActionPreference='Continue'` with `$LASTEXITCODE`; no trailing backslash in `-p:StdCheckOut` (normalised with `EnsureTrailingSlash`); root is the parent of `$PSScriptRoot`; version read from `Standards.props` text; results wrapped in `@()`.
9. **SARIF naming** (all): `<name>.<StableStringHash(full path)>.<tfm>.sarif`; expected names come from MSBuild, not counted.
10. **Project discovery** (codebase M8, readiness N1): C# projects by `.csproj` extension; `.slnx` only with SDK 9.0.200+; skipped count printed.
11. **SDK pin** (codebase M9): `global.json` pins the band floor (`8.0.400`), not the exact patch.
12. **Re-run safety** (design M10): a re-run with a different `StandardsVersion` writes nothing and says upgrade is not supported yet.
13. **CUJ 1 honesty** (design M9): new-project journey runs `dotnet format` first; webapi template added to E1.
14. **Claims calibrated** (style 1-7, catalyst 4): NFR and Goals 2, 4, 5 say "in the channels the check reads"; PASS line states its basis; unverified tags extended; Overview example uses the group ID `STD-NAME`.
15. **Readability** (comprehension 1-10): decision glossary (D1-D8), define Hermes, the shared block and `--check-rules`, outer/inner builds, bite proof, TFM; worked deviation example; precedence table; reason for running experiments outside the repo; stable Experiments heading.
16. **Implementation plan** (readiness B3, M8, M9, M10; codebase M1, M2, M10): literal `standards.globalconfig` text in the plan; bite-proof case table; step 0 run by the user on a machine with the SDK and VS (build stops until `experiments.md` exists); four phases with gates; pointer kept as `const STANDARDS_POINTER` in both scripts, compared by regex in `build-prompt.mjs`; README edits listed in full; exact sweep bullet text; `build-prompt.mjs:66,69` "File 15" to "File 16".
17. **E3 additions** (zoom-out 2, catalyst 1a): does SARIF `ruleConfigurationOverrides` report effective severity? A multi-language `.editorconfig`; a multi-target project; a large SARIF (10k results) under PS 5.1.

## C. CONTEST

- **Readiness M9 "step 0 has no owner"**: partly. The task forbids installing the SDK unasked; step 0 is the user's (or a named machine's). Fixed by stating the owner, not by choosing a machine.

## D. DECLINE (recorded, not changed)

- Zoom-out 5 (function names too low-level): kept, readiness wanted more detail, not less.
- Style 9 (The Problem is rhetorical): reworded lightly only.
- Design T3 (NuGet alternative needs technical reasons): one line added on update drift; the rejection stays the user's choice.

## E. Department content for the user (not architecture)

- Q1 rule set, plus: does STD-NAME-003 exclude consts and static readonly fields; does STD-NAME-005 exclude `Main` and test methods; naming waivers apply to the whole STD-NAME group (IDE1006 limit).
- Q2 SDK band (now needed before step 0).
- Q3 non-Windows developers.

## Round 1 user decisions

The department lead decided on 2026-12-03 (applied to `design_draft.md`, section "Decisions D5-D8 (user, 2026-12-03)"):

- **D5 = B.** The dump target in `Standards.props` plus a canary build on every run. The canary is a firm part of the spec (files, check steps, output lines, exit-code effect, TFM, output path, clean-up, `standards/**` in `DefaultItemExcludes`). This goes beyond D1's "core only" by the user's explicit choice.
- **D6 = a.** A dependent project blocked by violations in a library prints `BLOCKED <project> by violations in <dependency>`, exit 1, never PASS. The check-mode build and `check-mode.globalconfig` are removed.
- **D7: both drafted options rejected; a modular solution asked for.** Proposed by the author at the user's request, for approval at the gate: full mode (default, `--no-incremental` over the whole solution, required before calling work done and in CI) and a scoped mode (`-Project` or `-Changed [-Base]`) for use while working, with the scope named in the first line and in every scoped result line (`RESULT: PASS (scope: <n> of <m> projects)`). Timestamp-based incremental checking and "always `--no-incremental` only" are recorded as alternatives rejected by the user.
- **D8 = real file.** `check.ps1` is a real file in the profile repo (`profile/standards/dotnet/check.ps1`), its own setup part in `build-prompt.mjs`, copied by the add command at run time. The backtick ban is dropped; ASCII only and the Windows PowerShell 5.1 parse check stay. This reopens brief decision 4 by the user's choice.

## Round 2 resolution

Source: [round2_review_report.md](./round2_review_report.md). Every finding is applied to `design_draft.md` (now 1220 lines; "## Detailed Implementation Plan" starts at line 645), except the three user decisions U1 to U3, which are written as open questions with labelled branches and not decided. Nothing was built or run: `dotnet` is not installed, so every .NET claim keeps its **(unverified, E#)** tag.

### egm-implementation-readiness

1. Scoped pass 2 after a failed library: step 5 drops every result and dump of a `BLOCKED` project (including `CS0006`) before steps 6 to 9; step 4 pass 2 skips a project whose in-scope dependencies have violations; bite-proof copies cases without `bin/`/`obj/`; S11 tests the stale-library case.
2. `BLOCKED` along chains: blocking follows references transitively from the `StdListRefs` graph; the line names the projects with the violations, not the blocked ones between; X03b (full) and S11 (scoped) cover `Api -> Core -> Lib`.
3. Phase 1 vs Phase 3: Phase 1 records SARIF/dump observations by hand ("Phase 1 observation" column for G and X, per-table rules for B, W, C, S); Phase 3 asserts check lines; E1 and E3 pass conditions restated.
4. Canary literal text: `Canary.cs.txt` and `Canary.csproj.txt` given verbatim (internal type, no `CS` warnings; csproj sets `TreatWarningsAsErrors=false`, empty `WarningsAsErrors`, `Nullable=disable`); unmapped non-CS codes in the canary log are ignored; C06 added.
5. Output formats: `STD-GATE-OFF <project> [<tfms>]` everywhere (CUJ 4, example, G cases); one format each for config, `#NoWarn`, `#WarningsNotAsErrors`, `#suppress` and hit lines; `to waive:` after every scope line; each line counts once, a `#suppress` line per rule and file whatever the count.
6. C05: rebuilt as a fresh folder with only `Bite.csproj` at the root (no `.sln`, no `src/`).
7. Monorepo scope strings use `../` (other drive: full path); the fallback walk now includes `.globalconfig` files under and above the root; package configs are excluded by the dump's `NuGetPackageRoot=`.
8. Execution order stated and steps renumbered (1 root/version/lock, 2 entry, 3 scope and graph, 4 build and canary build, 5 logs/dumps/BLOCKED, 6 gate, 7 config, 8 waivers, 9 classify/canary test/counts, 10 result); every step reference in the document updated; the unused-waiver test runs after step 9 test 1 (W12).

### egm-codebase-details

1. Same as readiness 1: `CS0006` of blocked projects is dropped, never `BUILD-ERROR`.
2. `-Changed` git commands written exactly (`git -C <top> -c core.quotePath=false diff --name-only --no-renames -z <base> -- <root>`; `ls-files --others --exclude-standard -z -- <root>`; joined with `<top>`, read as UTF-8, split on NUL); files outside the root ignored unless they are config files in an ancestor folder (forces full); S10 (monorepo) and S13 (rename) added.
3. The new setup-prompt check goes after the session-brief check (`build-prompt.mjs:90`), with the reason; its file list now includes `StdCheck.targets`, both canary files and `standards/.gitignore`.
4. G02 now expects B00 output (exit 0); `Standards.props` notes and the README "How it works" item say environment variables cannot switch the gate off.
5. The dump writes a separate `sarif=<path>` line; the check never uses the `ErrorLog=` line as a path.

### egm-design

1. Blocker, canary vs waivers: the canary test honours waivers whose scope applies to the canary (file in the canary's dump lists; `.editorconfig` section without `/`); a waived lower level is accepted with a `note:` line (W02, W11, S10). The waived `none`/`silent`/option-change part is U3 (W09).
2. Canary inheriting host TWAE/WarningsAsErrors/Nullable: see readiness 4; C06 covers it.
3. `StdCheckDump` moved to `standards/dotnet/StdCheck.targets` (with new `StdListRefs`), injected with `-p:CustomAfterMicrosoftCommonTargets` and `-p:CustomAfterMicrosoftCommonCrossTargetingTargets`; added to the pack file list, add command, setup check, verification; G20 (nested non-chaining `Directory.Build.props`) added; recorded as R14 for the user, since D5 named `Standards.props`; Risk 13 covers projects that set the property themselves.
4. Execution order: see readiness 8; step 3 resets `standards/.check-out/` before anything is written; zero dumps for an in-scope project is `BLOCKED` or `NOT RUN`, never clean.
5. Chains: see readiness 2.
6. Fix (a) applied: any `dotnet_analyzer_diagnostic.*severity` key below `error` in a compared section is a deviation for every mapped rule it reaches (categories from the canary's SARIF, unknown = reached); precedence table, worked example (new unread-channel example), G15, G15b and W11 updated. Mandatory `max=` is U2 (W10).
7. Scoped PASS exit code: U1, not decided; text written once with [U1-a]/[U1-b]/[U1-c] branches (Goal 4, CUJ 3, step 3, step 10, README, S02, S07, S10, S12 to S15).
8. `-Changed`: `--no-renames`; outside-root paths ignored unless config; base fallback `origin/HEAD` -> `origin/main` -> `origin/master` -> `HEAD` with a printed warning (S01, S14).
9. Reference graph: `StdListRefs` runs once per entry and hands multi-target outer builds to each TFM; graph read failure forces full mode (scoped) or leaves missing logs `NOT RUN` (full); SDK floor `8.0.100` stated (check, Q2, add command, README); cost noted in Risk 12 and NFR.
10. Concurrent runs: exclusive lock `standards/.check-out.lock` for the whole run, `NOT RUN` if held, listed in `standards/.gitignore`; Risk 14; X13 added.

### Author's own finding

- `-Changed` counts only build files (`.cs`, `.csproj`, `.props`, `.targets`, `.editorconfig`, `.globalconfig`, `global.json`, `.rsp`, `.sln`/`.slnx`, `standards/**`); others are ignored and counted on an `ignored:` line; S12 added; Risk 12 names the inputs this misses (`.resx`, `.razor`, additional files).

### Open for the user at the gate (not decided)

- **U1.** What a scoped PASS exits with: (a) exit 3, (b) exit 0 but scoped mode refuses to run under `CI`/`TF_BUILD`, (c) exit 0 with a text-only warning.
- **U2.** Whether `max=` is mandatory on every waiver that lowers a severity.
- **U3.** Whether the canary still catches a waived repo-wide `none`/`silent` or a waived option change that makes a code never fire.
- Also to note: **R14**, the move of the D5 dump target from `Standards.props` to `StdCheck.targets`.
