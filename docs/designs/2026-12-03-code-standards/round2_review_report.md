# Review round 2 (re-audit)

Reviewers: egm-design, egm-implementation-readiness, egm-codebase-details (opus). Target: design_draft.md after the user's D5-D8 decisions (1020 lines, plan at 570).

## egm-implementation-readiness: no Blockers; round-1 B2, B3, B4 closed, B1 partly
1. Major: scoped pass 2 after a failed library: CS0006 becomes BUILD-ERROR (exit 2), or a stale Lib.dll hides BLOCKED. Fix: drop results of BLOCKED projects before step 9; in scoped mode skip pass 2 for projects referencing an in-scope project with violations; bite-proof cleans bin/obj.
2. Major: BLOCKED must propagate along chains (Api -> Core -> Domain); say which project the line names; transitive reference discovery; case X03b.
3. Major: Phase 1 cannot assert check output (check written in Phase 3). Split cases: Phase 1 = SARIF/dump observations by hand; Phase 3 = check-line cases. Restate E3 pass condition.
4. Major: canary text not literal; under repo TWAE + Nullable the canary may not compile (CS0169/CS0414/CS86xx). Give literal text with zero CS warnings; ignore non-mapped analyzer errors in canary; case C06.
5. Major: output formats disagree ([tfm] on STD-GATE-OFF; #NoWarn / #WarningsNotAsErrors / #suppress line and to-waive formats; counting rule for suppressions).
6. Major: C05 has both Bite.sln and Bite.csproj at root -> NOT RUN; fix the case.
7. Major: scope format for .editorconfig above the root (monorepo); fallback walk misses project .globalconfig.
8. Major: execution order of steps not stated (4/5/6 read dumps produced in step 7). State order; unused-waiver test after 9.1 counts #suppress matches.

## egm-codebase-details: no Blockers; all citations and the 17-file renumbering confirmed
1. Major: scoped BLOCKED project's CS0006 becomes BUILD-ERROR (same as readiness 1). Drop CS0006 in BLOCKED projects.
2. Major: -Changed git path bases (diff is toplevel-relative, ls-files cwd-relative); monorepo root; renames; quotePath/encoding. Exact commands: git -C <toplevel> -c core.quotePath=false diff --name-only --no-renames <base> -- <root>; ls-files --others --exclude-standard -- <root>; join with toplevel; UTF-8 or -z; files outside root ignored.
3. Major: new setup-prompt check must go after build-prompt.mjs:90 (session-brief check uses "that folder" from :89).
4. Major: G02 env-var gate-off cannot occur (Standards.props sets the property, overriding env); expect B00, exit 0; README notes only -p:/rsp/project files can switch it off.
5. Major: dumped ErrorLog includes ",version=2.1"; add a separate sarif= dump line or strip the suffix.

## egm-design: FAIL (1 Blocker, 9 Major)
1. BLOCKER: the canary sits under the root .editorconfig, so every waived repo-wide deviation (CUJ 2's own example, W02, W04, X04, G08) makes the canary report STD-GATE-OFF -> exit 1; the ratchet cannot work. Fix: canary test honours waivers whose scope applies to the canary (accept the waived level; accept a missing code for a waived option change). [user: should a waived repo-wide `none` still be caught?]
2. Major: canary inherits host TWAE/WarningsAsErrors/Nullable -> permanent NOT RUN. Canary.csproj sets TWAE false, empty WarningsAsErrors, Nullable disable; Canary.cs has zero CS warnings; ignore unmapped non-CS codes in the canary log; E1 case.
3. Major: "StandardsVersion empty" gate-off can never fire because the dump target lives in Standards.props. Move StdCheckDump to standards/dotnet/StdCheck.targets injected with -p:CustomAfterMicrosoftCommonTargets; G case for a nested Directory.Build.props that does not chain.
4. Major: execution order ambiguous (stale dumps -> false PASS). Renumber in execution order; zero dumps for an in-scope project = NOT RUN.
5. Major: BLOCKED must propagate through chains (same as readiness 2).
6. Major: one waiver without max= lets the rule be lowered anywhere via unread channels. Fix (a): any dotnet_analyzer_diagnostic.*severity key in a compared section is a deviation for every mapped rule it reaches. [user: should max= be mandatory?]
7. Major [USER]: scoped PASS exits 0 like a full PASS; anything reading the exit code is misled. Options: exit 3 for scoped pass; refuse scoped mode under CI/TF_BUILD; or text only.
8. Major: -Changed: --no-renames; ignore paths outside root unless config patterns; base fallback to HEAD drops committed changes silently (try origin/main, origin/master, print warning).
9. Major: reference graph via outer-build -getItem misses TFM-conditioned references; SDK floor 8.0.100; cost per project. Fix: StdListRefs target (in StdCheck.targets) run once per entry for all TFMs; graph read fails -> full mode; state SDK floor.
10. Major: concurrent runs corrupt .check-out; take an exclusive lock file or per-run subfolder.

## Author's own finding
- A changed file inside the root but outside any project (e.g. README.md) forces full mode. Only files that can affect the build (.cs, .csproj, .props, .targets, .editorconfig, .globalconfig, global.json, .rsp, .sln/.slnx, standards/**) should count; others are ignored.
