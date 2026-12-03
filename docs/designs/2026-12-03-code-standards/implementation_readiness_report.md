# Stage 9 implementation readiness report (round 1)

## egm-codebase-details (opus)
All file:line citations accurate; build-prompt renumbering (16 files) correct. No Blockers.
M1. Pointer consistency: no mechanism. Both scripts declare `const STANDARDS_POINTER = '...'` on one line; rulesBlock interpolates it; build-prompt.mjs regex-extracts both and throws if they differ (cannot import project-scaffold: it runs main() and exits).
M2. README: "five scripts" at :317 and :468; "### The rules" (:64-79) needs pointer + D2 bullets; "What you get" row; tests/ in Files list.
M3. Props evaluated before project body: TargetFramework empty for single-target; "unless project set GenerateDocumentationFile" cannot see project value; project `<NoWarn>X</NoWarn>` drops CS1591. Move ErrorLog/NoWarn/GenerateDocumentationFile to Standards.targets via Directory.Build.targets, or test both in E1.
M4. GenerateDocumentationFile turns on CS1572/1573/1574/1584/1587...; with project TreatWarningsAsErrors these become errors -> NOT RUN. Suppress the doc family or WarningsNotAsErrors; add TWAE project to E1.
M5. Use StableStringHash(MSBuildProjectFullPath) in the log name.
M6. Unhandled PS error exits 1 (= violations). Top-level try/catch -> NOT RUN exit 2; native calls with ErrorActionPreference Continue and $LASTEXITCODE.
M7. Trailing backslash in `-p:StdCheckOut=<folder>\` breaks quoting with spaces; pass without, normalise with EnsureTrailingSlash.
M8. `Language` may be empty in multi-targeted outer evaluation; classify by .csproj extension.
M9. global.json pins exact patch (8.0.404); teammates on 8.0.403 fail. Write band floor (8.0.400).
M10. No phasing; define Phase 1-4 with gates.
M11. D5 conditional left in plan; resolve before approval.
Nits: "(next rule)" wording; load-time assertion vs main try/catch and exit codes; "run again prints nothing new" contradicts repeated print-only notes; parser one-liner quoting; bite-proof node path via $PSScriptRoot; slnx needs SDK 9.0.200; wrap ConvertFrom-Json results in @(); severity none hides hit count (require warning for backlog waivers); egm_lite_alternatives path prefix.

## egm-implementation-readiness (opus) - Verdict: NOT READY
B1 [AUTHOR DECIDES]: IDE errors stop the assembly being written; dependent projects fail with CS0006 or write no log -> run becomes NOT RUN (exit 2) instead of 1 in any multi-project solution. Options: (a) classify CS0006/missing log downstream of a project with violations as "blocked by violations", exit 1, never PASS; (b) check-mode build where IDE errors don't block output (conflicts with "check never changes the gate"). Add a library+consumer case to E1 and bite-proof.
B2: no rule for matching a lowered SARIF hit to a waiver scope; a lowered hit with no explaining deviation must print STD-WAIVER-MISSING (source unknown) and count - this also closes part of the D5 gap.
B3: exact naming config (symbols, accessibilities, modifiers, styles, precedence) and "one statement per line" option unspecified; put the literal globalconfig text in the plan.
B4: (a) tag scope must cover option keys too; naming uses one group tag; (b) only sections that can match *.cs; (c) value normalisation (case, trim, legacy value:severity, duplicates); (d) folder exclusions for the .editorconfig walk; (e) NuGet global configs (level 0, outside root) excluded.
M1: SARIF name with StableStringHash; learn expected path via -getProperty:ErrorLog; TargetFramework empty at props time.
M2: trailing backslash quoting. M3: BUILD-ERROR only for CS*/MSB*/NU* errors; other analyzer errors ignored or STD-UNMAPPED (author decides). M4: classification order. M5: GenerateDocumentationFile=false silently disables IDE0005 -> read it in step 4. M6: scope string normalisation. M7: first line needs root and version before step 4 (read Standards.props by regex). M8: bite-proof case table with expected lines/exit codes, each naming rule separately, plus waiver/compile error/no dotnet/multi-project/non-cs section. M9: step 0 owner and machine; resolve Q2 first; VS availability; phases. M10: D5 open; if B, specify TFM, output path, lines.
Nits: non-C# count location, sln+slnx both, slnx needs 9.0.200; import path forms; exact sweep bullet text; build-prompt "File 15" mentions at :66, :69; pointer assertion by regex; backtick replacements; waiver date meaning; CS1570-1574 under TWAE; STD-UNMAPPED field order; STD-FMT-001 sets only 2 of many formatting options (list full set or blind spot).
