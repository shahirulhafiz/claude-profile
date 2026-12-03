# Stage 5 zoom-out report (round 1)

## egm-inventive-catalyst (opus, REVIEW)
1. Major [AUTHOR DECIDES]: D5 framed as either/or; both leave Risks 3 and 6 open. Proposals: (a) E3 tests whether Roslyn SARIF 2.1 `runs[].invocations[].ruleConfigurationOverrides` reports effective severity per project/TFM (unverified); (b) per-project canary added as a Compile item when StdCheckOut is set (needs OutDir/IntermediateOutputPath redirect; canary may not compile under unusual settings).
2. Major [AUTHOR DECIDES]: `--no-incremental` cost. Alternative: always write ErrorLog, run incremental, rebuild only projects whose SARIF is older than their assembly. Liabilities: timestamp fragility (a false-PASS route), new unverified claim that config changes trigger recompile.
3. Major: the "ratchet" does not ratchet: whole-repo waivers let new violations in. Proposal: `max=<n>` field on waiver lines, `STD-RATCHET` when hits exceed it, prefer path-scoped waivers.
4. Major: PASS honesty claim vs D5-A blind spots. Narrow the PASS claim (state the basis), reword the NFR to "channels the check reads".
5. Nit: SARIF name collision: use `$([MSBuild]::StableStringHash($(MSBuildProjectFullPath)))` (version unconfirmed).
6. Nit: backtick ban from String.raw embedding makes check.ps1 harder to write; alternative: ship check.ps1 as its own setup part. Pointer duplication: shared constant/module.

## egm-zoom-out (opus)
No Blockers. Citations checked accurate (scaffold :36-49, :40, :166, :275; build-prompt 5 scripts so 16 files; build.md:15; sweep :21).
1. Major: per-waiver-scope hit counts need EditorConfig glob semantics in PS 5.1. Count lowered hits per rule ID and list the waivers for that rule; scope matching stays exact-string in step 6.
2. Major (verify in E1/E3): SARIF `ruleConfigurationOverrides` may already report effective severity; add an experiment row; if yes, step 5 shrinks to option values and D5 falls away.
3. Major [AUTHOR DECIDES]: D5-B adds mechanism beyond D1's core scope; recommends D5-A now, D5-B to Future Improvements.
4. Major [AUTHOR DECIDES]: check.ps1 embedded as String.raw (backtick ban, no real .ps1 to lint) vs real files under profile/standards/dotnet/ embedded by build-prompt as parts.
5. Nit: function names and operator ban list are too low-level for the spec.
6. Nit: Risk 4: StableStringHash exists (MSBuild 16.9+), or report NOT RUN on duplicate project names (simpler).
7. Nit: tests/ is a new folder; add to README file list, or fold into experiments.md.
8. Nit: pointer duplicated in two scripts; acceptable.
