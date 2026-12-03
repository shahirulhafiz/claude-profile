# Stage 7 critic report (round 1)

## egm-style (sonnet)
1. Major (l.345): NFR "never PASS unless every deviation has a waiver" overclaims given Risks 2, 3, 6 and D5. Calibrate to "deviations found in the files it reads".
2. Major (l.13-39): Goal 5 "hidden deviations are not allowed" is absolute; calibrate.
3. Major (l.36): Goal 2 states unverified behaviour as fact; mark unverified until E1, note fallback.
4. Major (l.148-152, 193): precedence facts and "MSBuild 17.8" not all tagged unverified.
5. Major (l.13, 28): "stable rule ID" example vs group ID STD-NAME.
6. Major (l.55): "tool-checked" naming rules not distinguishable by the check; say so.
7. Major (l.192): step 3 uses `Language` before step 4 reads it.
8-15. Nits: unsupported generalisations in The Problem; repeated "one command"; repeated "not run" notices; unmeasured "minutes"/"a few seconds"; "works with any answer" overclaim; "Rejected by author" boilerplate without reasons in Alternatives.

## egm-design (opus) - Verdict: REVISE
M1: "GenerateDocumentationFile unless project set it" impossible at props time; csproj false silently disables IDE0005; read it in step 4 and report STD-GATE-OFF.
M2: doc generation adds CS1572/1573/1574/1584/1587/1658 -> NOT RUN under TreatWarningsAsErrors; ratchet `warning` re-raised to error under TWAE. Fix: NoWarn the doc family; ratchet via `suggestion` (verify SARIF `note`) or WarningsNotAsErrors.
M3 [AUTHOR DECIDES]: evaluation-time -getProperty/-getItem is weakest part (project .globalconfig/EditorConfigFiles likely discovered in a target, not at evaluation; TFM empty; per-TFM gates invisible; 1-3 s per project). Fix: a target in Standards.props (BeforeTargets=CoreCompile, only when StdCheckOut set) that sets ErrorLog with StableStringHash+TFM and dumps effective properties and @(EditorConfigFiles)/@(GlobalAnalyzerConfigFiles) per inner build; missing dump = NOT RUN.
M4: lowered mapped hit with no waiver is silently dropped -> must be STD-WAIVER-MISSING; define hit-to-scope matching.
M5: compare only sections that can match .cs; normalise values; else floods.
M6: tags must cover option keys; untagged department key = pack error (exit 2).
M7: E2 fallback likely the main path for formatting; missing department key in project .editorconfig must be a deviation.
M8: trailing backslash quoting.
M9: CUJ 1 false for webapi/console templates (var). Run dotnet format in CUJ 1; add webapi to E1.
M10: re-run after profile update mixes pack versions; refuse when StandardsVersion differs.
M11: large SARIF under PS 5.1 ConvertFrom-Json; add 10k-result case; fallback JavaScriptSerializer.
T1 [AUTHOR DECIDES]: with M3+M4, D5-A+ covers most of D5-B; canary would be picked up by a root-level csproj glob -> add standards/** to DefaultItemExcludes.
T2: IDE1006 waiver granularity is the whole naming group; Q1: STD-NAME-003 excludes consts/static readonly? STD-NAME-005 excludes Main/tests?
T3: NuGet alternative needs technical trade-off (update/drift).
Nits: STD-UNMAPPED format; version read from Standards.props text; slnx needs 9.0.200; non-IDE analyzer errors mislabelled compiler errors; E4 nearly trivial; naming precedence is by specificity, not priority; say pasted pointer overrides old line 40; exclude bin/obj/node_modules.
