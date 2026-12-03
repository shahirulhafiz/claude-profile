# Standards Pack: multi-stack test (2026-12-03)

An early, partial run of the Standards Pack against many .NET project types. It is **not** Phase 1 and does not replace `experiments.md`: it ran in a Linux container, not on Windows with Visual Studio, and the department lead has not yet confirmed the rule list (the Phase 1 entry gate).

## Setup

- **Machine:** Podman, image `mcr.microsoft.com/dotnet/sdk:10.0`, **SDK 10.0.404** (Linux).
- **Pack:** the six pack files copied verbatim from the literal text in [design_draft.md](../design_draft.md) (`standards.globalconfig`, `standards.tests.globalconfig`, `Standards.props`, `StdCheck.targets`, canary `.cs.txt` and `.csproj.txt`). No `check.ps1` exists yet, so results are SARIF logs and dump files, not check output.
- **Each case:** a `Directory.Build.props` with the one import line, the template from `dotnet new`, a `.slnx` (the SDK 10 default) as the entry. Builds use the check's arguments from the spec (step 4: `--no-incremental`, `StdCheckOut`, `StdCheck.targets` injected both ways).
- **Phases:** (a) template as generated, (b) after `dotnet format`, (c) (b) plus [fixtures/Violations.cs](fixtures/Violations.cs) (one violation per rule), and the canary built in the same host.
- **Re-run:** copy this folder somewhere, add `pack/standards/dotnet/` (the six files cut from the spec's literal-text blocks; the canary files go in `canary/`), then `podman run --rm -v <that folder>:/work mcr.microsoft.com/dotnet/sdk:10.0 bash /work/run.sh` and `python report.py` (writes `results.md`). `-e STACKS=webapi,xunit` limits the cases.

## Results

| Case | Template (a) | After `dotnet format` (b) | Violations (c): all 8 codes at `error`? | Canary |
|---|---|---|---|---|
| classlib | clean | clean | yes | 8/8, no CS |
| console | clean | clean | yes | 8/8, no CS |
| webapi (minimal) | IDE0008 x4, IDE0040, IDE0055 | **IDE0008 x4, IDE0040 remain** | yes | 8/8, no CS |
| webapi --use-controllers | IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| mvc | IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| razor pages (webapp) | IDE0005 x2, IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| blazor | IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| worker | IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| grpc | IDE0008 x2 | **IDE0008 x2 remain** | yes | 8/8, no CS |
| winforms (EnableWindowsTargeting) | IDE0040 x2, IDE0055 | **IDE0040 x2 remain** | yes | 8/8, no CS |
| wpf (EnableWindowsTargeting) | IDE0005 x3, IDE0055 x7 | clean | yes | 8/8, no CS |
| TreatWarningsAsErrors + Nullable + WarningsAsErrors=nullable host (E1 b, C06) | clean | clean | yes (plus the fixture's own CS0649) | 8/8, no CS |
| library + consumer, violation in library (E1 c) | - | - | yes, reported against the library | - |
| multi-target net10.0;net8.0 with TFM-conditioned reference (E1 k, E3 c) | - | clean | yes, once per TFM (2 SARIF logs) | - |
| project file at repo root + canary copy present (E1 l) | - | clean: `Canary.cs` not compiled into the root project | - | 8/8, no CS |
| xunit / mstest / nunit (E1 n) | async test method without `Async`: **no IDE1006** in the test project; the same file in a classlib: IDE1006 | - | - | - |

All eight mapped codes (IDE0005, 0007, 0008, 0011, 0040, 0055, 0161, 1006) fire as build errors in every project type. The fixture's naming cases all behaved as the spec expects: `private static readonly int _cache` and `private int count` flagged, `Shared` not (E1 m), `const maxItems` flagged, `interface Repository` and `async Load()` flagged.

## Findings that affect the spec

1. **`dotnet format` ignores the code-style options in the global config (E2 fails for `dotnet format`).** With the pack as written, `dotnet format` fixed IDE0005 and IDE0055 but left IDE0008 (`var`) and IDE0040 (accessibility) in 8 of 12 templates; even `dotnet format style --diagnostics IDE0008 IDE0040` formatted 0 files. With the same keys copied into a root `.editorconfig` (`[*.cs]`), one `dotnet format` fixed every hit in the webapi template and the build was clean ([probe2.sh](probe2.sh)). `dotnet build` honours the global config either way. So CUJ 1's "`dotnet format` fixes what the templates break" is false as specified; the E2 fallback (`starter.editorconfig` copied to the project root) is needed.
2. **The SDK pin breaks on a newer feature band (Q2, E1 i).** `global.json` with `10.0.100` + `latestPatch` on a machine with only SDK 10.0.404 gives "A compatible .NET SDK was not found" and every `dotnet` command fails. `latestFeature` picked 10.0.404. The official `sdk:10.0` image (and any developer who installed the current SDK) is on the 4xx band, so the add command's `global.json` would stop such machines cold. Worth a decision: install 10.0.1xx everywhere, or use `latestFeature`.
3. **The dump lists global configs twice, and lists probe paths that do not exist.** `@(EditorConfigFiles)` also contains `standards.globalconfig`, `standards.tests.globalconfig` and the generated `obj/.../*.GeneratedMSBuildEditorConfig.editorconfig`; `@(GlobalAnalyzerConfigFiles)` contains a `.globalconfig` candidate for every parent folder (`/.globalconfig`, `<repo>/.globalconfig`, `src/.globalconfig`, ...), whether or not the file exists. Step 7 must skip missing files, skip the generated editorconfig, and not treat the pack files on `editorconfig=` lines as project deviations.
4. **The test-project exemption works as designed (E1 n passes)** for xUnit, MSTest and NUnit: the test project's dump has the `globalconfig=` line for `standards.tests.globalconfig`, the classlib's has none.

## Not covered

Visual Studio (E2's VS part), Windows PowerShell 5.1 and `check.ps1` (not written yet), E3 gate-off cases G01-G20, E4 NuGet audit, scoped mode timing, `.sln` (only `.slnx` was used). Full per-case SARIF and dump lines: [raw-results.md](raw-results.md).
