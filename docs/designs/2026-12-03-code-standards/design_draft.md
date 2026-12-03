# Standards Pack: department code standards

* **Author:** Shahirul Hafiz sapri
* **Status:** Approved by the user on 2026-12-03 (round 1 and round 2 review fixes applied; D5 to D8 and U1 to U3 decided by the user on 2026-12-03, D7 approved at the gate; Q1 to Q3, the department content, decided by the user on 2026-12-03). Experiments E1 to E4 are still unrun; they and the department lead's rule-list confirmation are the Phase 1 entry gate.
* **Date:** 2026-12-03
* **Brief:** [concepts_brief.md](./concepts_brief.md) (approved; decisions D1 to D4 are the user's)
* **Starting commit:** `71264a0` (every `file:line` citation in this document is at this commit)

--------------------------------------------------------------------------------

## Overview

This design adds the Standards Pack, a department code standards foundation, to the profile repo. Any .NET project can adopt it with one command. After that, developers and agents (Claude Code or Hermes) work to the same written standard, and the check names each violation it finds by a rule ID and a file and line, for example `STD-NAME src/Orders/OrderService.cs:41:17` (`STD-NAME` is the naming group; see [Rule IDs and tool codes](#rule-ids-and-tool-codes)).

A project that adopts it gets a `standards/` folder with four things:

1. **Standards docs** (`standards/*.md`): the rules in plain words, each with an ID such as `STD-NAME-003`. They are the source of truth for people and agents.
2. **A .NET pack** (`standards/dotnet/`): a global analyzer config that sets each rule's severity to `error`, and a props file that switches on code style checks in the build.
3. **A check** (`standards/check.ps1`): builds the code, prints each problem as rule ID plus `file:line:column`, reports a switched-off gate or an unlisted waiver, and never reports a pass when it did not run. By default it checks the whole solution (full mode); while working, `-Changed` or `-Project` checks only some projects (scoped mode), and its result line says so. A helper targets file, `standards/dotnet/StdCheck.targets`, is injected into the check's own builds only; no project imports it.
4. **A pointer** in the project rules block that both Claude Code and Hermes read: follow `standards/`, run the full check before calling work done.

### Decision glossary

| ID | Decision | Who | Status |
|---|---|---|---|
| D1 | Core only. The first build is the core list under Goals; everything deferred waits until a second project adopts the pack. | User | Decided 2026-12-03 |
| D2 | Standards override the code. The shared block, the global `CLAUDE.md` and `/sweep` get an explicit exception: code that breaks `standards/` is a violation, not evidence that the standard is out of date. | User | Decided 2026-12-03 |
| D3 | The check is a PowerShell script that runs under Windows PowerShell 5.1, run as `powershell -NoProfile -ExecutionPolicy Bypass -File standards/check.ps1`. | User | Decided 2026-12-03 |
| D4 | IDE code-style rules only. CA quality rules (`AnalysisMode`) come later. | User | Decided 2026-12-03 |
| Brief decision 1 | The department base lives in `standards.globalconfig` plus `Standards.props`, imported by one line; project overrides live in files the project owns. | Author, approved with the brief | Settled |
| Brief decision 2 | Per-rule `error` severities and an adoption ratchet through waivers; no blanket warnings-as-errors. | Author, approved with the brief | Settled |
| Brief decision 3 | The check reads SARIF from a non-incremental build, detects a disabled gate and unlisted waivers, and has fixed exit codes. | Author, approved with the brief | Settled. D5 replaces the `-getProperty` reads with a build-time dump (R1); D7 adds a scoped mode that still reads SARIF only from projects rebuilt with `--no-incremental` (R11). |
| Brief decision 4 | A separate `project-standards.mjs` with embedded templates; the scaffold keeps its no-overwrite promise. | Author, approved with the brief | Settled, except that D8 (the user's choice) makes `check.ps1` a real file (R10). |
| Brief decision 5 | One conditional pointer for both agents; judgment rules in `standards/*.md`. | Author, approved with the brief | Settled |
| D5 | The check learns the effective gate and config from a target that writes them during the build, and builds a canary project on every run. | User | Decided 2026-12-03, see [Decisions D5-D8](#decisions-d5-d8-user-2026-12-03). Round 2 moved the target from `Standards.props` to `StdCheck.targets`, injected by the check (R14); for the user to note at the gate. |
| D6 | A project blocked by violations in a library it references is reported as `BLOCKED`, exit 1, never PASS. | User | Decided 2026-12-03 |
| D7 | Full mode (whole solution, `--no-incremental`) by default and before work is called done; a scoped mode (`-Project`, `-Changed`) while working. | Author, at the user's request | Approved by the user 2026-12-03 |
| D8 | `check.ps1` is a real file in the profile repo, its own setup part, copied by the add command. | User | Decided 2026-12-03 |
| U1 | What a scoped PASS exits with. | User | Decided by the user 2026-12-03: exit 3. See [Decisions U1 to U3](#decisions-u1-u3-user-2026-12-03) |
| U2 | Whether `max=` is mandatory on every waiver that lowers a severity. | User | Decided by the user 2026-12-03: mandatory |
| U3 | Whether the canary still catches a waived repo-wide `none`/`silent` (or a waived option change that makes a code never fire). | User | Decided by the user 2026-12-03: catch |

The branches that depended on U1, U2 and U3 were resolved on 2026-12-03; the text below states the decided behaviour.

Q1 to Q3 under [Department content decisions (Q1-Q3)](#department-content-decisions-q1-q3) are department content, not architecture; the user decided them on 2026-12-03. The user approved this spec as a whole on 2026-12-03.

### Terms

- **Hermes (Hermes Agent):** the other coding agent some contributors use. It reads `.hermes.md`, not `CLAUDE.md`.
- **Shared block:** the part of a project's `CLAUDE.md` and `.hermes.md` between `<!-- project-rules:shared -->` and `<!-- /project-rules:shared -->`. The scaffold writes the same text into both files. `node project-scaffold.mjs --check-rules <folder>` prints one warning line when the two blocks differ, and the session briefing shows that warning.
- **SARIF:** a JSON log format. The C# compiler writes one when the MSBuild property `ErrorLog` is set. Each result has a rule code, a level (`error`, `warning`, `note`), a file, a line and a column.
- **TFM (target framework moniker):** a framework name such as `net8.0`. A project can target several (`<TargetFrameworks>`).
- **Outer and inner builds:** a project with several TFMs is built once per TFM. Each of those is an inner build; the outer build only starts them. A property read without a TFM, as `dotnet msbuild -getProperty` does, comes from the outer build, so a setting that applies to one TFM only is not visible there.
- **Feature band:** the hundreds digit of an SDK version. `10.0.104` is in band `10.0.1xx`. `global.json` with `rollForward: latestPatch` accepts any installed patch in the band at or above the pinned version.
- **Bite proof:** a test that adds a deliberate violation and confirms the gate catches it.
- **Gate:** the build settings that make a broken rule fail `dotnet build` (`EnforceCodeStyleInBuild`, analyzers on, the department config imported).
- **Deviation:** any place where a project changes a department value: a lowered severity, a changed option, a suppressed result, a mapped code in `NoWarn`.

## The Problem

The department has several teams and two kinds of agent. There is no shared written definition of "good code" that all of them use:

- Style differs between teams, and reviews cannot cite a rule to settle a disagreement.
- Agents follow the profile's "follow the app" rule. When existing code breaks a convention, an agent can treat that code as the convention and copy it.
- A finding such as "this looks off" gives the author nothing to act on. "`STD-NAME` (naming) at `OrderService.cs:41`" does.
- The compiler's IDE analyzers and `dotnet format` can enforce most style rules, but each project sets them up by hand, and nothing reports when a project turns them off.

The proposed solution: ship the rules, the tool configuration and a check from this profile repo, wire them into a project with one import line, and have the check state what it verified and what it did not.

## Goals

1. A project adopts the standard by running `node ~/.claude/scripts/project-standards.mjs add dotnet <folder>`. The command never overwrites a file.
2. Every tool-checked rule fails `dotnet build` when broken, unless the project has a waiver for it **(unverified, E1; a rule that does not fire is moved to the judgment rules)**.
3. The check prints every violation as `<rule ID> <file>:<line>:<col> <tool code> <message>`. A tool code at `error` with no rule mapping prints as `STD-UNMAPPED <code> <file>:<line>:<col> <message>` and counts; it is never dropped.
4. The check exits 0 (pass), 1 (violations) or 2 (not run). It prints `NOT RUN: <reason>` and exits 2 when the build, an analyzer log, the gate read or the check itself failed, or when another check run holds the lock. A scoped pass exits 3; only a full pass exits 0.
5. In the channels the check reads, a switched-off gate (`STD-GATE-OFF`) and a lowered or changed rule that is not in the waivers file (`STD-WAIVER-MISSING`) are reported as violations. Deviations are allowed if listed. Channels the check does not read are listed under "Known blind spots" in `standards/README.md`.
6. The check's first line names the standards version, the .NET SDK version and the mode (full or scoped).
7. Claude Code and Hermes both see one instruction to follow `standards/` and run the check, and both are told that code which breaks the standard is a violation, not evidence that the standard is out of date (D2).
8. Existing projects can adopt without fixing everything at once: rules with many hits are lowered to `suggestion` and listed as adoption backlog with a maximum hit count. Every check run shows the count and fails if it rises above the maximum.
9. While working, a developer or agent can check only the projects a change touches (`-Changed`); a scoped result never reads as a full pass, and the full check is still required before code work is called done (D7, approved by the user 2026-12-03; a scoped pass exits 3, so a tool that reads only the exit code cannot mistake it for a full pass).

## Non-Goals

- **Deferred by D1 (until a second project adopts the pack):** hash stamps and a drift report in the session briefing, an upgrade command, a format-on-edit hook, path-scoped `.claude/rules`, rule-ID wording in the `builder` and `reviewer` agents, an opt-in pre-commit hook.
- **Beyond D1 by the user's explicit choice (2026-12-03):** the canary build (D5) and the scoped mode (D7, asked for by the user, approved by the user 2026-12-03) are not on the core list D1 chose. They are in this build because the user chose them, not because D1 changed (R13).
- **CA quality rules** (`AnalysisMode`, D4). This build covers IDE code-style rules only.
- **Out of scope:** CI pipelines (the exit codes are suitable for one), merging the pack into a project's existing configs, Hermes hook setup, changes to the EGM plugin, packs for other stacks, VB.NET projects.
- **Tamper-proofing department files.** A project can edit `standards/` itself. Detecting that needs the hash stamps D1 deferred. Until then git history and code review are the control (see Risks).

## Department content decisions (Q1-Q3)

These are department content choices, not architecture; the architecture does not depend on them. The user decided all three on 2026-12-03, and the text below states the decided content.

- **Q1. Rule set.** Decided by the user 2026-12-03: the eleven tool-checked rules and three judgment rules in [Rule set v1](#rule-set-v1), with these points:
  - Private `static readonly` fields are PascalCase, under STD-NAME-001. STD-NAME-003 covers private fields except `const` and `static readonly`: `_camelCase`. A separate naming rule, `private_static_readonly_pascal`, is more specific than `private_fields_underscore` **(unverified, E1 m)**.
  - STD-NAME-005 excludes `Main` (E1 case g) and async test methods. Naming rules cannot select a method by its attribute, so the exemption is per test project: the pack's `standards.tests.globalconfig` turns the `Async` suffix rule off in every project with `IsTestProject` set to `true` **(unverified, E1 n)**. Trade-off: the whole test project is exempt from the `Async` suffix rule, not just its test methods.
  - Constants are under STD-NAME-001 (PascalCase), through the two constant rules.
  - The check cannot tell the five naming rules apart (IDE1006 covers all of them), so it prints `STD-NAME` and a naming waiver covers the whole group. Accepted as is.
  - The department lead may still edit the rule list and the option values before Phase 1: that is a Phase 1 entry gate item (see [Phases and gates](#phases-and-gates)).
- **Q2. SDK band.** Decided by the user 2026-12-03: the department pins one band, .NET 10 LTS, feature band `10.0.1xx`. The add command writes `global.json` with `"version": "10.0.100"` and `rollForward: latestPatch`; it no longer reads the band from `dotnet --version`. Phase 1 runs on SDK 10.0.1xx. The check's own SDK floor stays `8.0.100`: the check prints `NOT RUN: .NET SDK <version> is older than 8.0.100` on an older SDK.
- **Q3. Platforms.** Decided by the user 2026-12-03: Windows only. D3 makes the check a Windows PowerShell 5.1 script, and the pointer keeps its single `powershell` command. PowerShell 7 (`pwsh`) on Linux and macOS is out of scope; it stays listed under "Not verified" in the README.

## Experiments

**Status: none has been run.** `dotnet` is not installed on the machine that wrote this draft (no `dotnet` on `PATH`, no `C:\Program Files\dotnet`, no `%USERPROFILE%\.dotnet`, no Visual Studio). Every claim in this document that depends on .NET behaviour is marked **(unverified, E#)**.

The experiments are step 0 of the build (Phase 1 in the [Detailed Implementation Plan](#detailed-implementation-plan)). No pack file or check is written until `experiments.md` exists with their real output. Each row has a pass condition and a fallback, so a failure changes a known part of the design.

**Owner and machine.** The user runs step 0 (or names a machine and person to run it): a Windows machine with .NET SDK 10.0.1xx (the band pinned by Q2) and Visual Studio installed. The design does not install an SDK on any machine unasked.

**Where.** In a new folder outside this repo and outside the system temp folder, for example `C:\standards-test\`. Outside the repo, because MSBuild and EditorConfig search parent folders for `Directory.Build.props`, `.editorconfig` and `global.json`, and this repo's files must not take part. Before starting, confirm that no parent folder of the test folder holds one of those files. Outside the system temp folder, because routine clean-up can delete it before the results are recorded.

| # | Experiment | Pass condition | If it fails |
|---|---|---|---|
| E1 | **Bite proof.** A solution with a class library. Add the pack. Run every bite-proof case for the eleven rules (see [Bite-proof cases](#bite-proof-cases)), one at a time. Also: (a) a `dotnet new webapi` project, run `dotnet format`, then the check; (b) a project with `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`; (c) a library and a consumer project that references it, with a violation in the library; (d) confirm that a rule lowered to `suggestion` appears in SARIF at level `note`; (e) confirm `$([MSBuild]::StableStringHash(...))` evaluates in `Standards.props`; (f) confirm IDE0005 fires with `GenerateDocumentationFile=true`; (g) confirm whether IDE1006 skips an `async Main`; (h) a private `const` field produces no IDE1006; (i) `global.json` with `10.0.100` and `latestPatch` selects the installed `10.0.1xx` patch; (j) a project `<NoWarn>CS0618</NoWarn>` that does not include `$(NoWarn)`; (k) the reference graph and scoped builds: `dotnet msbuild <entry> -t:StdListRefs` with `StdCheck.targets` injected writes one refs file per project and TFM, including a multi-target project with a reference under a `'$(TargetFramework)' == ...` condition (record the time for the whole test solution); `dotnet build <project> --no-incremental --no-dependencies` after an incremental build recompiles only that project and writes its SARIF log and dump file; MSBuild error lines end in `[<project path>]`; a dependent of a library that fails to compile reports `CS0006` or stops before compiling (record which), with and without an earlier good build of the library in `bin/`; (l) the canary: `standards/**` in `DefaultItemExcludes` keeps a project file at the repo root from compiling `standards/.check-out/canary/Canary.cs`; the canary build reports every mapped code at `error` and no `CS` warning, both in a plain host and in a host whose `Directory.Build.props` sets `TreatWarningsAsErrors`, `WarningsAsErrors=nullable` and `Nullable=enable` (case C06); (m) naming rule order for private `static readonly` fields: `private static readonly int Cache` produces no IDE1006 and `private static readonly int _cache` produces IDE1006, so `private_static_readonly_pascal` wins over `private_fields_underscore` (cases B03c, B03d); (n) the test-project exemption: in an xUnit project (`dotnet new xunit`, which references Microsoft.NET.Test.Sdk) an async test method without the `Async` suffix produces no IDE1006 and the project's dump lists `standards.tests.globalconfig` on a `globalconfig=` line; the same method in a non-test class library produces IDE1006 and its dump has no such line (cases B05c, B05d). Phase 1 writes the pack files by hand from the literal text in this spec and builds with the same arguments the check uses (step 4); it records SARIF and dump observations, not check output (the check is written in Phase 3). | Each case shows the Phase 1 observation listed for it under [Bite-proof cases](#bite-proof-cases): each violation appears in SARIF as an error with the expected code, file, line and column, and each expected dump line is present. | A rule that does not fire in the build moves from "tool-checked" to "judgment" and its severity line is removed. (d) fails: backlog waivers use `warning`, and `Standards.props` adds the department codes to `WarningsNotAsErrors` so TWAE projects do not re-raise them. (e) fails: the log name drops the hash and the check reports `NOT RUN` when two C# projects share a name. (g) fails: the docs say to write async entry points as top-level statements or as a non-async `Main` that calls a `RunAsync` method. (j) shows the pack's `NoWarn` list dropped: move `NoWarn` and `GenerateDocumentationFile` to a `standards/dotnet/Standards.targets` imported from `Directory.Build.targets`. (k) fails: scoped mode builds each scoped project with `--no-incremental` and its dependencies (no `--no-dependencies` pass), and the check reads only the scoped projects' logs; if `StdListRefs` misses references or is too slow, `-Changed` is dropped and only `-Project` stays. (l) fails: the canary needs another location, exclusion or project setting; the spec returns to the user before Phase 2. (m) fails (the underscore rule wins): `private_static_readonly_pascal` is removed and private `static readonly` fields fall back under STD-NAME-003 (`_camelCase`); the user is told at the Phase 1 gate. (n) fails because the test project's dump has no `globalconfig=` line for `standards.tests.globalconfig`: the item moves to a `standards/dotnet/Standards.targets` imported from `Directory.Build.targets` (as for j); because the line is present but the test still reports IDE1006, or because the non-test project does not report it: the exemption is dropped, the docs say to end async test methods in `Async`, and the spec returns to the user before Phase 2. Record each fallback. |
| E2 | **Global config reach.** Naming rules, option values (`csharp_style_var_*`, `csharp_style_namespace_declarations`) and formatting options (every key under STD-FMT-001) set only in `standards.globalconfig`. Check that `dotnet build`, `dotnet format` and Visual Studio honour them. Then set the same keys in the project's `.editorconfig` and check that the `.editorconfig` value wins. | All three tools honour every key from the global config, and `.editorconfig` wins for the same key. | Options a tool ignores in a global config move to `standards/dotnet/starter.editorconfig`. The add command copies it to the project root as `.editorconfig` only when the project has none (otherwise it prints the keys to add). The check then treats those keys as department keys that must be present in the root `.editorconfig`: a missing key or a different value is a deviation. |
| E3 | **Gate-off detection.** Each gate-off case in [Bite-proof cases](#bite-proof-cases) (G01 to G20), one at a time, built by hand with the check's build arguments (step 4). Also, as observations recorded in `experiments.md` (not pass or fail): (a) does SARIF `runs[].invocations[].ruleConfigurationOverrides` report the effective severity of a lowered rule per project and TFM; (b) an `.editorconfig` with sections for several languages; (c) a multi-target project; (d) a SARIF log with 10,000 results read under Windows PowerShell 5.1 (time and memory); (e) whether the compiler includes in-source suppressed results in SARIF with `suppressions`; (f) whether `-p:CustomAfterMicrosoftCommonTargets` makes `StdCheckDump` run in every inner build, whether `@(EditorConfigFiles)` and `@(GlobalAnalyzerConfigFiles)` before `CoreCompile` include the project's own `.globalconfig` and every `.editorconfig` that applies, and whether `ErrorLog` set in the `StdCheckDump` target reaches the compiler; (g) the category each mapped code reports in SARIF `runs[].tool.driver.rules[].properties.category`. | For each G case, the dump line or SARIF result named in its "Phase 1 observation" column is present. The check's own output for these cases is asserted in Phase 3 by the bite proof, where none may pass silently. | A case whose observation is missing is a case the check cannot see: it is listed in `standards/README.md` under "Known blind spots" and in the check's `-Help` text. If (a) shows effective severities, step 7 could shrink to option values; that would be a later change, recorded in `experiments.md`. If (d) fails, the check reads SARIF with `System.Web.Script.Serialization.JavaScriptSerializer` and a raised `MaxJsonLength`. If (f) shows the item lists are incomplete, step 7 adds the folder walk described there. If (f) shows the injected targets do not run, or `ErrorLog` set in the target does not reach the compiler, the spec returns to the user before Phase 2. |
| E4 | **NuGet audit.** Add a package version with a published advisory. Build with the pack. | The build reports `NU190x` as a warning and still succeeds; the check ignores it. | If the pack's settings turn it into an error, remove that setting; the pack must not fail builds for reasons outside the standard. |

Visual Studio's part of E2 needs a Windows machine with Visual Studio; a container cannot cover it.

## Critical User Journeys (CUJs)

### CUJ 1: A new .NET project adopts the standard

* **Given**: a folder with a new solution (`dotnet new sln`, one or more C# projects), the profile installed, no `standards/` and no `Directory.Build.props`.
* **When**: the developer or agent runs `node ~/.claude/scripts/project-standards.mjs add dotnet .`, then `dotnet format`, then the check.
* **Then**: the command creates `standards/` (docs, pack, waivers file, check, `.gitignore`), `Directory.Build.props` with the one import line, and `global.json` if the folder has none. It prints what it created. If the project has `CLAUDE.md` or `.hermes.md` without the standards pointer, it prints the line to paste into the shared block of both. `dotnet format` fixes what the templates break (for example `var` use in the `webapi` template) **(unverified, E1)**. The check then prints `RESULT: PASS ...` and exits 0. If `dotnet format` cannot fix a hit, the check lists it (exit 1) and the developer fixes it by hand.

### CUJ 2: An existing project adopts with a ratchet

* **Given**: an existing solution with its own `Directory.Build.props` and `.editorconfig`, and code that breaks several rules.
* **When**: the developer runs the add command, adds the printed import line to `Directory.Build.props`, runs `dotnet format`, then runs the check.
* **Then**: the add command did not edit the existing `Directory.Build.props`; it printed the line. The first check run reports the remaining violations by rule ID (exit 1), and any `.editorconfig` key that differs from the department value as `STD-WAIVER-MISSING` with the waiver line to paste. For each rule with too many hits to fix now, the developer lowers it to `suggestion` in `.editorconfig` and adds a waiver line with the current count as the maximum: `STD-NAME | .editorconfig#[*.cs] | adoption backlog | 2026-12-03 | max=214`. The next run exits 0 and prints `WAIVED STD-NAME 214 hits (max=214) waivers: .editorconfig#[*.cs]`. The root `.editorconfig` also applies to the canary, which now reports IDE1006 at `note`; the canary test accepts that level because a waiver whose scope applies to the canary allows it (step 9). If the count rises, the run fails with `STD-RATCHET`. If it falls, the run prints `note: lower max for STD-NAME to <n>`.

### CUJ 3: An agent finishes a change

* **Given**: a project with `standards/` and the pointer in its shared rules block. Claude Code or Hermes has just changed code.
* **When**: while working, the agent may run the check with `-Changed`; before it calls the work done, it follows the pointer and runs the full check (no parameters).
* **Then**: a scoped run ends in `RESULT: PASS (scope: <n> of <m> projects) ...` (exit 3), which the agent does not report as done. On exit 1 it fixes each named violation or, if the fix is out of scope, reports the rule ID and `file:line` to the user. It does not change the standard to match the code. On exit 2 it reports `NOT RUN: <reason>` and does not call the work done.

### CUJ 4: Someone switches the gate off

* **Given**: an adopted project.
* **When**: a developer adds `<EnforceCodeStyleInBuild>false</EnforceCodeStyleInBuild>` to a `.csproj`, or `dotnet_diagnostic.IDE1006.severity = none` to `.editorconfig`, without a waiver.
* **Then**: the check prints `STD-GATE-OFF src/Api/Api.csproj [net8.0] EnforceCodeStyleInBuild=false` or `STD-WAIVER-MISSING STD-NAME .editorconfig#[*.cs] dotnet_diagnostic.ide1006.severity=none (department: error)`, and exits 1, even though `dotnet build` itself now passes. For the `.editorconfig` case at the root, the canary also prints `STD-GATE-OFF canary IDE1006 level=missing`, because no waiver allows it.

### CUJ 5: The check cannot run

* **Given**: a machine without the pinned SDK, or a project that does not compile.
* **When**: anyone runs the check.
* **Then**: it prints the standards version line, any standards findings it did collect, then `NOT RUN: <reason>` (for example `NOT RUN: SDK 10.0.1xx from global.json is not installed` or `NOT RUN: 3 compiler errors outside the standard; results are incomplete`), and exits 2. It never prints `RESULT: PASS` in this case.

## Technical Plan (Architecture)

### What lands where

```text
claude-profile repo (this repo)                     adopting project (after "add dotnet")
-------------------------------                     -------------------------------------
profile/scripts/project-standards.mjs  ──writes──▶  standards/README.md          (dept)
  (pack files embedded as strings,                  standards/naming.md          (dept)
   except check.ps1)                                standards/formatting.md      (dept)
profile/standards/dotnet/check.ps1   ──copied by──▶ standards/check.ps1          (dept)
  (real file; installed to                          standards/style.md           (dept)
   ~/.claude/standards/dotnet/check.ps1)            standards/judgment.md        (dept)
profile/scripts/project-scaffold.mjs                standards/dotnet/standards.globalconfig (dept)
  rules block: + standards pointer   ──new projects▶ standards/dotnet/Standards.props       (dept)
                                                    standards/dotnet/StdCheck.targets      (dept)
                                                    standards/dotnet/standards.tests.globalconfig (dept)
profile/CLAUDE.md: + D2 exception                   standards/dotnet/canary/Canary.cs.txt   (dept)
profile/skills/sweep/SKILL.md: skip standards/      standards/dotnet/canary/Canary.csproj.txt (dept)
build-prompt.mjs: + two parts,                      standards/waivers.txt        (project)
  + pointer comparison                              standards/.gitignore         (dept)
tests/standards-dotnet/bite-proof.ps1 (stays here)  Directory.Build.props        (project; one import line)
                                                    global.json                  (project; SDK pin)
                                                    .editorconfig                (project; overrides)
```

`check.ps1` is a real file in this repo (D8): `profile/standards/dotnet/check.ps1`, installed by the setup prompt to `~/.claude/standards/dotnet/check.ps1`, from where the add command copies it into each project. The canary files (D5) ship as `.txt` so nothing builds them except the check. `StdCheck.targets` holds the check's two build targets (`StdCheckDump`, `StdListRefs`); no project imports it, and the check injects it into its own builds with `-p:CustomAfterMicrosoftCommonTargets=<path>` and `-p:CustomAfterMicrosoftCommonCrossTargetingTargets=<path>` (R14). While a check runs it holds `standards/.check-out.lock` (step 1); `standards/.gitignore` lists it.

A file that exists only if an experiment fails:

- **[E2 fallback]** `standards/dotnet/starter.editorconfig` (dept), copied to the project root as `.editorconfig` only when there is none.

"dept" files are the department's: a project changes them only through the waivers file. "project" files belong to the project; the add command creates them only when missing and never edits them.

### How the build enforces the rules

```text
dotnet build
  └─ Directory.Build.props
       └─ <Import Project="standards\dotnet\Standards.props" />
            ├─ StandardsVersion = 1.0.0
            ├─ EnforceCodeStyleInBuild = true
            ├─ GenerateDocumentationFile = true, NoWarn += XML-doc warning family
            ├─ GlobalAnalyzerConfigFiles += standards.globalconfig
            ├─ GlobalAnalyzerConfigFiles += standards.tests.globalconfig  (only when IsTestProject = true)
            └─ DefaultItemExcludes += standards/**  (the canary copy is never compiled into a project)
  └─ check runs only: -p:CustomAfterMicrosoftCommonTargets=standards\dotnet\StdCheck.targets
       ├─ target StdCheckDump (before CoreCompile): SARIF log path + dump file per project and TFM
       └─ target StdListRefs (run on its own before the build): reference list per project and TFM
  └─ compiler + IDE analyzers read:
       standards.globalconfig  (is_global = true, global_level = 10, every dept rule = error)
       standards.tests.globalconfig  (test projects only, global_level = 20, async_suffix = none)
       .editorconfig files     (project overrides; win over the global config for the same key)
```

- **Global config, not `.editorconfig`, for the department base.** `.editorconfig` is the project's override file. Keeping the base in a separate global config means an override is a visible difference between two files, which the check can list.
- **`global_level = 10`.** A global config file that is not named `.globalconfig` has level 0 by default, the same as global configs shipped in NuGet analyzer packages. Two files at the same level that set the same key conflict. Level 10 sits above package configs (0) and below a project's own `.globalconfig` (100), so a project's own file still overrides, and the check reports that override like any other **(unverified, E3)**. The pack's `standards.tests.globalconfig` uses level 20, so in a test project its one key wins over the department file and still loses to the project's own `.globalconfig` **(unverified, E1 n)**.
- **Per-rule `error`, no blanket warnings-as-errors** (brief decision 2). Nullable warnings, obsolete APIs and NuGet advisories stay warnings.
- **`GenerateDocumentationFile = true`, set unconditionally.** The unnecessary-using rule (IDE0005) reports in the build only when XML documentation generation is on **(unverified, E1)**. `Standards.props` is evaluated before the project file, so it cannot see whether the project sets this property; a project that sets it to `false` later wins. The check reads the effective value and reports `false` as `STD-GATE-OFF <project> [<tfm>] GenerateDocumentationFile=false (STD-USING-001 not enforced)`. Side effect: an `.xml` documentation file appears next to each built assembly.
- **XML-doc warnings suppressed.** Documentation generation turns on compiler warnings that are not department rules. A project with `TreatWarningsAsErrors` would turn them into errors and the check would report `NOT RUN`. `Standards.props` adds `CS1570;CS1571;CS1572;CS1573;CS1574;CS1584;CS1587;CS1591;CS1658` to `NoWarn`. A project that sets `<NoWarn>` without `$(NoWarn)` drops this list (Risk 7, E1 case j).
- **Rule tags.** Every key line in `standards.globalconfig` sits under a comment line that names its rule, such as `# STD-STYLE-001: braces on every control block`. A tag covers every key line below it (severity lines and option lines) until the next tag line or a blank line. The tag is on its own line because EditorConfig-style files do not support comments after a value; a trailing `# ...` would become part of the value **(unverified, E1)**. A department key with no tag above it is a pack error: the check prints `NOT RUN: pack error: standards/dotnet/standards.globalconfig:<line> <key> has no STD tag` and exits 2. Only `is_global` and `global_level` may stand untagged.

### Where a severity or option comes from (precedence)

| Source | What it does | Order |
|---|---|---|
| `#pragma warning disable`, `[SuppressMessage]` in source | Suppresses one reported result. | Applies after the severity is set. |
| `.editorconfig` files | Set severities and options for files under their folder. | The closest file to the source file wins; inside one file the last matching section wins. Any `.editorconfig` wins over any global config for the same key **(unverified, E2)**. |
| Global configs (`.globalconfig`, `GlobalAnalyzerConfigFiles`) | Set severities and options for the whole project. | Higher `global_level` wins: project `.globalconfig` 100, `standards.tests.globalconfig` 20 (test projects only), `standards.globalconfig` 10, NuGet package configs 0 by default. Same level and same key is a conflict **(unverified, E3)**. |
| Severity keys of different reach | `dotnet_diagnostic.<code>.severity` (one rule) is more specific than `dotnet_analyzer_diagnostic.category-<cat>.severity` and `dotnet_analyzer_diagnostic.severity` (bulk). | The specific key wins over the bulk keys; how this combines across files is **(unverified, E3)**. Because of that, the check treats any bulk key below `error` in a compared section as a deviation for every mapped rule it reaches (step 7). |
| Naming rules | Several `dotnet_naming_rule.*` entries can match one symbol. | Ordered by how specific they are (accessibility, then modifiers, then symbol kinds), not by file order **(unverified, E1)**. |
| MSBuild properties | `NoWarn` removes a code entirely; `TreatWarningsAsErrors` raises warnings to errors; `WarningsNotAsErrors` exempts codes from that. | Read by the compiler after config files. |

### Rule IDs and tool codes

One rule ID can cover several tool codes: IDE0007 ("use `var`") and IDE0008 ("use an explicit type") are the two directions of one `var` rule, STD-STYLE-002. One tool code can cover several rules: IDE1006 reports every naming rule, and its message does not say which naming rule was broken. The check therefore prints the most exact ID the tools allow: `STD-NAME` (the group) for IDE1006, a full ID such as `STD-STYLE-002` for the others. The standards docs list each rule with its full ID; `STD-NAME` in the check output means "one of STD-NAME-001 to STD-NAME-005; the message says which pattern". Waivers for naming use `STD-NAME` and cover the whole group.

### Rule set v1

Content decided by the user on 2026-12-03 (Q1). The department lead may still edit the list and the option values before Phase 1 (Phase 1 entry gate, [Phases and gates](#phases-and-gates)). The literal config is in [standards.globalconfig](#standardsdotnetstandardsglobalconfig-literal-text); the test-project exemption is in [standards.tests.globalconfig](#standardsdotnetstandardstestsglobalconfig-literal-text). Tool-checked rules (IDE analyzers, enforced in the build):

| Rule ID | Rule | Tool code(s) | Key option values |
|---|---|---|---|
| STD-NAME-001 | Types, methods, properties, events, constants and private `static readonly` fields: PascalCase | IDE1006 | naming rules `types_and_members_pascal`, `constants_pascal`, `private_constants_pascal`, `private_static_readonly_pascal` (E1 m) |
| STD-NAME-002 | Interfaces start with `I` | IDE1006 | naming rule `interfaces_prefix_i` |
| STD-NAME-003 | Private fields except `const` and `static readonly`: `_camelCase` | IDE1006 | naming rule `private_fields_underscore` |
| STD-NAME-004 | Parameters and locals: camelCase | IDE1006 | naming rule `params_locals_camel` |
| STD-NAME-005 | Async methods end in `Async` (except `Main`, E1 case g; test projects are exempt as a whole, E1 case n) | IDE1006 | naming rule `async_suffix`; set to `none` in test projects by `standards.tests.globalconfig` |
| STD-FMT-001 | Formatting: 4-space indent, braces on their own line, one statement per line | IDE0055 | `indent_size = 4`, `csharp_new_line_before_open_brace = all`, `csharp_preserve_single_line_statements = false`, and the other formatting keys in the literal config |
| STD-USING-001 | No unnecessary `using` directives | IDE0005 | none |
| STD-STYLE-001 | Braces on every control block | IDE0011 | `csharp_prefer_braces = true` |
| STD-STYLE-002 | `var` only when the type is apparent | IDE0007, IDE0008 | `csharp_style_var_when_type_is_apparent = true`, `csharp_style_var_for_built_in_types = false`, `csharp_style_var_elsewhere = false` |
| STD-STYLE-003 | File-scoped namespaces | IDE0161 | `csharp_style_namespace_declarations = file_scoped` |
| STD-STYLE-004 | Explicit accessibility modifiers | IDE0040 | `dotnet_style_require_accessibility_modifiers = always` |

The check reports all five naming rules as `STD-NAME`; it cannot tell them apart (see above).

Judgment rules (no tool checks them; in `standards/judgment.md`, read by people and agents through the pointer):

| Rule ID | Rule |
|---|---|
| STD-ERR-001 | Do not swallow exceptions: an empty `catch`, or one that only logs and continues where the caller needs to know, is a violation. |
| STD-SEC-001 | No secrets in source or committed config (connection strings with passwords, keys, tokens). |
| STD-TEST-001 | A change in behaviour comes with a test that fails without it. |

The check does not report judgment rules. Reviewers (people or agents) cite them by ID.

### The check (`standards/check.ps1`)

Run as `powershell -NoProfile -ExecutionPolicy Bypass -File standards/check.ps1 [-Solution <path>] [-Project <path>[,<path>...] | -Changed [-Base <git ref>]] [-Help]`. Windows PowerShell 5.1 syntax only, ASCII only (5.1 reads a file without a byte order mark as ANSI). **SDK floor:** the check needs .NET SDK `8.0.100` or later; an older SDK is `NOT RUN` (step 1). The floor is separate from the band the department pins in `global.json` (`10.0.1xx`, Q2).

**Modes** (D7, approved by the user 2026-12-03):

- **Full mode** (default, no `-Project` or `-Changed`): every C# project of the solution is checked, from one `dotnet build <entry> --no-incremental`. Required before calling work done, and the mode for CI.
- **Scoped mode** (`-Project` or `-Changed`): only the projects in scope are rebuilt with `--no-incremental` and checked. For use while working; its result line always names the scope (step 10), so it never reads as a full pass. A scoped pass exits 3; only a full pass exits 0.

**Script rules.** The whole script body runs inside one top-level `try`/`catch`/`finally`. An error that reaches the `catch` prints `NOT RUN: internal error: <message> (check.ps1 line <n>)` and exits 2, so a bug in the check can never read as exit 1 or 0. The `finally` deletes the canary copies (step 4) and releases the lock (step 1). Script logic runs with `$ErrorActionPreference = 'Stop'`. Native calls (`dotnet`, `git`) run through one helper that sets `$ErrorActionPreference = 'Continue'` for the call, captures output with `2>&1`, and reads `$LASTEXITCODE`. Every pipeline result that is used as a list is wrapped in `@()`, so one result is still a list.

**Execution order.** The steps are numbered in the order they run: root, version and lock (1); build entry (2); scope and reference graph (3); build and canary build (4); logs, dumps and blocked projects (5); gate read (6); config deviations (7); waivers (8); classification, canary test and counts (9); result (10). Step 3 deletes and recreates `standards/.check-out/` before it writes anything there, so every refs file, dump file and log a later step reads comes from this run. A project in scope with zero dump files is never read as clean: it is `BLOCKED` or `NOT RUN` (step 5).

Steps:

1. **Find the root, the version, the lock and the tools.** The root is the parent folder of `$PSScriptRoot`. The standards version is read from the text of `standards/dotnet/Standards.props` with the regex `<StandardsVersion>([^<]+)</StandardsVersion>`; no match is `NOT RUN: standards/dotnet/Standards.props has no StandardsVersion`.
   - **Lock.** The check opens `standards/.check-out.lock` with `[System.IO.File]::Open(<path>, 'OpenOrCreate', 'ReadWrite', 'None')` and keeps the handle open until the end of the run; the `finally` block closes it. If another process holds it, the run prints the first line with `.NET SDK not checked` and `mode: not chosen`, then `NOT RUN: another check is running in <root> (standards/.check-out.lock is held)`, and exits 2 at once, without waiting and without touching `standards/.check-out/`. The lock file sits outside `standards/.check-out/` because step 3 deletes that folder; it stays on disk between runs and `standards/.gitignore` lists it. A lock left by a killed process is released by Windows when the process ends.
   - **Tools.** `dotnet` on `PATH`, else the first line is `standards <version> | .NET SDK not found | <root> | mode: not chosen` and the run ends with `NOT RUN: dotnet not found`. Then `dotnet --version` from the root (it honours `global.json`); if that fails, `NOT RUN: <its error>`. A version below `8.0.100` is `NOT RUN: .NET SDK <version> is older than 8.0.100`.
   - The first line is printed at the end of step 3, when the mode is known: `standards <version> | .NET SDK <sdk> | <root> | mode: <mode>`. A run that ends before then prints it with what it knows and `mode: not chosen`.
2. **Find the build entry.** `-Solution` if given. Else the root must hold exactly one file of the kinds `*.sln`, `*.slnx`, `*.csproj`, counted together; zero or several is `NOT RUN: no single solution or project at <root>; pass -Solution`. A `.slnx` entry needs SDK 9.0.200 or later; an older SDK is `NOT RUN: .slnx needs .NET SDK 9.0.200 or later` **(unverified, E1)**.
3. **List C# projects, read the reference graph and choose the scope.** `dotnet sln <entry> list`, or the single project. A C# project is one whose path ends in `.csproj`. Others are skipped and counted on one line: `skipped: <n> projects that are not C#`. Then delete and recreate `standards/.check-out/`.
   - **Reference graph** (both modes). One call: `dotnet msbuild <entry> -t:StdListRefs -nologo -p:StdCheckOut=<root>\standards\.check-out\refs -p:CustomAfterMicrosoftCommonTargets=<root>\standards\dotnet\StdCheck.targets -p:CustomAfterMicrosoftCommonCrossTargetingTargets=<root>\standards\dotnet\StdCheck.targets`. The `StdListRefs` target (literal text under [StdCheck.targets](#standardsdotnetstdchecktargets-literal-text)) writes one refs file per project and TFM; a multi-target project's outer build hands the target to each TFM, so a `ProjectReference` under a `TargetFramework` condition is listed. The graph is the union over all TFMs; paths are compared case-insensitively. This is one MSBuild run over the entry, not one call per project **(unverified, E1 k)**. If the call fails, or a C# project of the entry has no refs file: in scoped mode the run switches to full mode with mode text `full (forced: reference graph not read)`; in full mode the run continues without a graph, so step 5 cannot report `BLOCKED` and a missing log stays `NOT RUN`.
   - **No `-Project` or `-Changed`:** full mode; every C# project is in scope. Mode text: `full`.
   - **Bad combinations:** `-Project` with `-Changed`, or `-Base` without `-Changed`, is `NOT RUN: <reason>`.
   - **`-Project <path>[,<path>...]`:** each path, resolved against the current folder and compared case-insensitively, must be a C# project of the entry, else `NOT RUN: -Project <path> is not a C# project in <entry>`. The scope is exactly these projects; dependents are not added. Mode text: `scoped -Project (<n> of <m> projects)`.
   - **`-Changed [-Base <git ref>]`:**
     1. **Git.** `git` must be on `PATH`, and `git -C <root> rev-parse --show-toplevel` must print the work-tree top level (`<top>`), else `NOT RUN: -Changed needs git: <reason>` (exit 2). The root can be below `<top>` (a monorepo).
     2. **Base.** `-Base` if given; `git -C <top> rev-parse --verify --quiet <ref>^{commit}` must succeed, else `NOT RUN: -Base <ref> not found`. Without `-Base`, the upstream is the first of these that `git -C <top> rev-parse --verify --quiet <name>^{commit}` resolves: the target of `git -C <top> symbolic-ref --quiet --short refs/remotes/origin/HEAD`, then `origin/main`, then `origin/master`. The base is `git -C <top> merge-base HEAD <upstream>`. If no upstream resolves or `merge-base` fails, the base is `HEAD` and the check prints, right after the first line: `warning: no origin/HEAD, origin/main or origin/master; base is HEAD, so committed changes are not checked`.
     3. **Changed files.** Exactly these two commands, with `<root>` passed as an absolute path:
        - `git -C <top> -c core.quotePath=false diff --name-only --no-renames -z <base> -- <root>` (committed since the base, staged, unstaged and deleted; `--no-renames` lists a rename as its old and its new path)
        - `git -C <top> -c core.quotePath=false ls-files --others --exclude-standard -z -- <root>` (untracked)
        
        Both print paths relative to `<top>`, separated by NUL. The check sets `[Console]::OutputEncoding` to UTF-8 for these calls, splits the output on NUL and joins each path with `<top>`. When the root is below `<top>`, the same two commands run once more with `-- <top>` in place of `-- <root>`; from that output the check keeps only config files (the names in item 5) whose folder is an ancestor of the root, because those apply to the root; every other path outside the root is ignored.
     4. **Build files only.** A changed path counts only if it can affect the build: `*.cs`, `*.csproj`, `*.props`, `*.targets`, `.editorconfig`, `*.globalconfig`, `global.json`, `*.rsp`, `*.sln`, `*.slnx`, or any path under `standards/`. Other paths (for example `README.md`, images, `appsettings.json`) are ignored and counted on one line: `ignored: <k> changed files that do not affect the build`. No counted path: `NOT RUN: no changed build files since <base> (<k> other files ignored); run without -Changed for the full check`.
     5. **Forced full mode.** A counted path under `standards/`, or named `.editorconfig`, `*.globalconfig`, `global.json`, `*.props`, `*.targets`, `*.rsp`, `*.sln` or `*.slnx` (this covers every `Directory.Build.*` file), switches the run to full mode, including such a file above the root from item 3. Mode text: `full (forced: <first such path> changed)`, with the path written as a scope path (`../.editorconfig` for a file above the root).
     6. **Owning project.** Each remaining path (`*.cs`, `*.csproj`) maps to the C# projects in the nearest folder at or above it, up to the root, that holds a `.csproj`; a deleted file maps by its path, skipping folders that no longer exist. A path with no such folder (for example shared source linked into several projects), or whose owning project is not in the entry, forces full mode in the same way.
     7. **Dependents.** From the graph, add every C# project that references a scoped project, directly or through others, until nothing more is added.
     
     Mode text: `scoped -Changed from <base> (<n> of <m> projects)`.
   
   Then print the first line (step 1), and the base warning if there is one. Steps 4 to 10 work on the projects in scope only; in full mode that is every C# project.
   
4. **Build, then build the canary.** Every build in this step passes three properties: `-p:StdCheckOut=<folder>`, `-p:CustomAfterMicrosoftCommonTargets=<root>\standards\dotnet\StdCheck.targets` and `-p:CustomAfterMicrosoftCommonCrossTargetingTargets=<root>\standards\dotnet\StdCheck.targets` (called "the check properties" below). Through them the `StdCheckDump` target writes a SARIF log and a dump file per project and TFM (R14).
   - **Full mode.** `dotnet build <entry> --no-incremental -nologo` with the check properties and `StdCheckOut=<root>\standards\.check-out`. `--no-incremental` makes every project recompile, so every project reports again; an incremental build does not report for projects it did not recompile.
   - **Scoped mode.** Two passes over the projects in scope, in reference order (a project after the projects it references, from the graph in step 3):
     1. `dotnet build <project> -nologo` for each project in scope, without the check properties. This is the incremental build developers run; it brings the dependencies up to date. If it fails, the check finds the failing projects from the `[<project path>]` suffix on MSBuild error lines **(unverified, E1 k)**. A failing project outside the scope is `NOT RUN: <project> is outside the scope and does not build; run the full check`. Failing projects in scope go on to pass 2.
     2. For each project in scope, in reference order: if it references, directly or through others, a project in scope that has violations in its pass-2 log, or that pass 2 skipped, it is skipped too (no build) and step 5 reports it as `BLOCKED`. Otherwise `dotnet build <project> --no-incremental --no-dependencies -nologo` with the check properties and `StdCheckOut=<root>\standards\.check-out`, and the check reads that project's new SARIF logs at once to learn whether it has violations (definition in step 5). Skipping keeps a dependent from compiling against a stale assembly of the library left by an earlier build, which would hide `BLOCKED`, or from failing with `CS` errors caused by the library.
   - **Canary** (both modes, after the build). The check copies `standards/dotnet/canary/Canary.cs.txt` and `Canary.csproj.txt` (literal text under [The canary files](#the-canary-files-literal-text)) into `standards/.check-out/canary/` as `Canary.cs` and `Canary.csproj`. In the copied project file it replaces the placeholder `@@TFM@@` with `net<major>.0`, where `<major>` is the major version of the SDK from step 1 (for SDK `10.0.101`, `net10.0`). The folder is inside the root, so the same `Directory.Build.props`, `.editorconfig` chain, environment variables and `Directory.Build.rsp` apply as for real code. The canary project file sets `TreatWarningsAsErrors` to `false`, `WarningsAsErrors` to empty and `Nullable` to `disable`, and `Canary.cs` produces no `CS` warning, so a host that raises warnings or nullable warnings to errors still compiles it **(unverified, E1 l, case C06)**. It runs `dotnet build standards/.check-out/canary/Canary.csproj --no-incremental -nologo` with the check properties and `StdCheckOut=<root>\standards\.check-out\canary-log`; the canary's `bin/` and `obj/` stay inside `standards/.check-out/canary/`. The build is expected to fail (every mapped code is an error). Its log is read in step 5 and tested in step 9, after the waivers are known.
     - Clean-up: the check deletes `standards/.check-out/canary/` and `canary-log/` at the end of every run, in the `finally` block, so an error does not leave them. A copy left by an aborted run (for example a closed window) is removed at the start of the next run, when step 3 recreates `standards/.check-out/`. `Standards.props` adds `standards/**` to `DefaultItemExcludes`, so a project file at the repo root never compiles the copied `Canary.cs` into itself **(unverified, E1 l)**.
     - The canary results are not counted as hits of any rule and are not part of the scope count.
   
   In every mode: no path property has a trailing backslash, because PowerShell 5.1 wraps an argument that contains a space in quotes and a backslash before the closing quote breaks it; `StdCheck.targets` adds the slash with `EnsureTrailingSlash`. Arguments are passed as an array to the call operator. Keep each build's exit code and the last 30 lines of its output. The check never passes `EnforceCodeStyleInBuild` itself; that would hide a switched-off gate.
5. **Read logs and dumps; find blocked projects.** A project's dump files are the `*.dump.txt` files in `standards/.check-out/` whose `project=` line names it. Expected log names come from MSBuild, not from counting files: the `sarif=` line of each dump (the dump's `ErrorLog=` line carries the compiler's `,version=2.1` suffix and is never used as a path). A project in scope with zero dump files, or with a dump whose `sarif=` file does not exist, has no log. From each result take tool code, level, file, line, column, message and `suppressions`. File URIs (`file:///C:/...`) become root-relative paths with forward slashes. Results with the same (code, file, line, column) from several TFMs are merged; the highest level is kept.
   
   **Violations of a project** (used here and in step 4): at least one result in its logs that is not suppressed, is at level `error`, and has a code that does not start with `CS`, `MSB` or `NU`.
   
   **Blocked projects (D6).** A project in scope is blocked when it has no log, or its only errors are `CS0006` (metadata file not found), or step 4 skipped it, and at least one project it references directly or through others (the graph from step 3) has violations in this run. The line names the projects that have the violations, not the blocked projects between them: `BLOCKED <project> by violations in <project>[, <project>...] (not checked)`, paths root-relative and sorted. For a chain `Api -> Core -> Domain` with violations in `Domain`, the check prints `BLOCKED src/Core/Core.csproj by violations in src/Domain/Domain.csproj (not checked)` and `BLOCKED src/Api/Api.csproj by violations in src/Domain/Domain.csproj (not checked)`. Every result and dump of a blocked project, including its `CS0006` errors, is dropped here, before steps 6 to 9, so none of it becomes a `BUILD-ERROR`, a gate line or a hit. Each `BLOCKED` line counts as one violation; it never makes the run exit 2 on its own and never allows a pass. A project with no log that this rule does not explain (no graph, or no project with violations among its references) is `NOT RUN: no analyzer log from <project> (did it build?)`.
   
   **The canary's log and dump** are read the same way and kept apart: they never enter steps 6 to 8, except that step 7 reads each mapped code's category from the canary's SARIF rule list. No canary log: `NOT RUN: canary build wrote no analyzer log`. A `CS`, `MSB` or `NU` error in the canary: `NOT RUN: pack error: canary does not compile: <code> <message>`. Any other code in the canary log that is not a mapped code is ignored at every level, so a host that raises its own analyzers to `error` does not break the canary.
6. **Read the gate, per project and TFM.** No extra MSBuild calls: the dump files from step 4, for projects in scope that are not blocked. Report `STD-GATE-OFF <project> [<tfms>] <reason>`, one line per project and reason, where `<tfms>` lists, comma-separated, the TFMs the reason applies to (one for most projects: `[net8.0]`). Reasons: `StandardsVersion` empty (`Standards.props not imported`, for example under a nested `Directory.Build.props` that does not import its parent; the dump is still written because the check injects the target, R14); `EnforceCodeStyleInBuild=<value>` when not `true`; `RunAnalyzers=false` or `RunAnalyzersDuringBuild=false`; `GenerateDocumentationFile=<value> (STD-USING-001 not enforced)` when not `true`; `standards.globalconfig not in GlobalAnalyzerConfigFiles`. Example: `STD-GATE-OFF src/Lib/Lib.csproj [net8.0] EnforceCodeStyleInBuild=false`.
   
   A mapped code in `NoWarn` is a deviation with scope `<project>#NoWarn`; in `WarningsNotAsErrors`, scope `<project>#WarningsNotAsErrors`. Both are matched and printed in step 8.
   
   **Environment variables cannot switch the gate off.** `Standards.props` sets `EnforceCodeStyleInBuild` in a property, and a property set in a project file overrides an environment variable of the same name **(unverified, E3, case G02)**. Only a global property (`-p:` on the command line or in `Directory.Build.rsp`) or a project file after the import can switch it off, and the dump shows both.
7. **Collect config deviations.** Read `standards/dotnet/standards.globalconfig` into two maps: key to department value, and tool code to rule ID (from the tags). Then read every file that can override it: the union of the `editorconfig=` and `globalconfig=` lines from the dump files of the projects in scope that are not blocked, minus the department file and the pack's `standards/dotnet/standards.tests.globalconfig`. That pack file is not a project deviation: its line `dotnet_naming_rule.async_suffix.severity = none` is the department's own test-project exemption (Q1) and is never reported as `STD-WAIVER-MISSING`. Any other key line in it, or a different value for that key, is compared like a project file, with scope `standards/dotnet/standards.tests.globalconfig#global`; `is_global`, `global_level` and its tag line are skipped. If E3 (f) shows these lists are incomplete, the check also walks the folders: every `.editorconfig` and every `*.globalconfig` under the root (skipping the folders `bin/`, `obj/`, `node_modules/`, `.git/` and `standards/.check-out/` at any depth), and every `.editorconfig` and `.globalconfig` from the root's parent up to the drive root, stopping after an `.editorconfig` that says `root = true`.
   
   Global configs under the NuGet package folder (the dump's `NuGetPackageRoot=` line) come from packages and are not compared. Config files outside the root that are not under that folder (for example the `.editorconfig` of a monorepo above the root) are compared. Comparison rules:
   - Only sections that can match a `.cs` file are compared. A section is compared when its header's last path part is `*`, `*.*`, `*.cs`, `**.cs`, or a brace list such as `*.{cs,vb}` that contains `cs`. Other sections (`[*.json]`, `[*.vb]`, `[*.{json,yml}]`) are skipped. A header the check cannot read is compared, so an unclear case is reported rather than skipped. A global config has one section, `global`.
   - Keys and values are compared after trimming and lower-casing. A legacy `:<severity>` suffix on an option value (`true:warning`) is removed before comparing. Inside one section, the last line for a key wins.
   - For each department key with a different value in a compared section, record a deviation: rule ID (from the tag), scope, key, project value and department value.
   - **Bulk severity keys.** A `dotnet_analyzer_diagnostic.severity` or `dotnet_analyzer_diagnostic.category-<category>.severity` key with a value other than `error` in a compared section is a deviation for every mapped rule it reaches, with department value `error`. The bare key reaches every mapped rule. A category key reaches each mapped rule that has a code in that category; each code's category comes from the canary's SARIF (`runs[].tool.driver.rules[].properties.category`) **(unverified, E3 g)**, and a code whose category is not found counts as reached. One deviation per rule, scope and key.
   - Any severity line in the department file itself that is not `error` is a deviation with scope `standards/dotnet/standards.globalconfig#global`. This test reads `standards.globalconfig` only, not `standards.tests.globalconfig`.
   - **[E2 fallback]** For each department key that lives in `starter.editorconfig`, the root `.editorconfig` section `[*.cs]` must contain it: a missing key is a deviation printed as `<key> missing (department: <value>)`.
   
   **Scope strings** are paths relative to the root with forward slashes, then `#`, then the section header copied with its brackets: `.editorconfig#[*.cs]`, `src/Legacy/.editorconfig#[*.cs]`, `.globalconfig#global`. A file above the root uses `../` segments (`../.editorconfig#[*.cs]`, `../../.globalconfig#global`); a file on another drive keeps its full path with forward slashes. Scopes are compared case-insensitively. Waiver scopes are normalised the same way (backslashes become forward slashes) before comparing.
8. **Match waivers.** Parse `standards/waivers.txt`. Each non-comment, non-blank line is `<rule ID> | <scope> | <reason> | <YYYY-MM-DD> [| max=<n>]`. The rule ID is the ID the check prints (`STD-NAME` for naming). The date is the day the waiver was added. The optional fifth field sets the most hits the rule may have below `error` (step 9).
   - A deviation with no waiver whose rule ID and scope match prints one line, then an indented `  to waive: <rule ID> | <scope> | <reason> | <today>` line to paste (with ` | max=<n>` added when the deviation lowers a severity to `suggestion` or `warning`; `<n>` is the rule's hit count from step 9, so this line is printed after step 9 has counted). The line formats are:
     - config key: `STD-WAIVER-MISSING <rule ID> <scope> <key>=<value> (department: <value>)`;
     - `NoWarn`: `STD-WAIVER-MISSING <rule ID> <project>#NoWarn <code> (department: not listed)`;
     - `WarningsNotAsErrors`: `STD-WAIVER-MISSING <rule ID> <project>#WarningsNotAsErrors <code> (department: not listed)`;
     - suppressions: printed by step 9, test 1.
     
     Each `STD-WAIVER-MISSING` line is one violation.
   - A malformed line is `STD-WAIVER-INVALID standards/waivers.txt:<line>`.
   - A waiver with `max=` whose matching deviation sets the severity to `none` or `silent`, or puts the code in `NoWarn`, is `STD-WAIVER-INVALID standards/waivers.txt:<line> max= needs a severity that reports (suggestion)`: those channels hide the hits, so the count could not be checked.
   - A waiver without `max=` whose matching deviation lowers a severity to `suggestion` or `warning` (a `dotnet_diagnostic.<code>.severity` key or a bulk key), or whose scope is a `#suppress` scope, is `STD-WAIVER-INVALID standards/waivers.txt:<line> max= is required for a waiver that lowers a severity`. Waivers for option changes, `none`/`silent`, `NoWarn` and `WarningsNotAsErrors` need no `max=`.
   - **Unused waivers** are tested after step 9, test 1, so a waiver that matches only a `#suppress` scope counts as used. A waiver that matches no deviation prints `note: unused waiver at line <n>` and does not fail. Full mode only: in scoped mode a waiver can match a deviation in a project outside the scope, so the note is not printed.
9. **Classify, test the canary and count.** Each merged result from step 5 (blocked projects already dropped) goes through these tests in this order; the first that applies decides:
   1. **Suppressed in source** (`suppressions` present). Mapped code: a deviation with scope `<file>#suppress`, matched against waivers as in step 8. Waived: each suppressed result counts as one hit in that rule's `WAIVED` line. Not waived: one line per rule and file, `STD-WAIVER-MISSING <rule ID> <file>#suppress <code> <k> suppressed (first at <line>:<col>)`, followed by its `to waive:` line; each such line is one violation, whatever `<k>` is. Unmapped code: counted in the `ignored` line.
   2. **Level `error`.** A code starting with `CS`, `MSB` or `NU`: `BUILD-ERROR <code> <file>:<line>:<col> <message>` (makes the run "not run"). A mapped code: `<rule ID> <file>:<line>:<col> <code> <message>` (violation). Any other code (an IDE or analyzer rule the project raised itself, for example a CA rule): `STD-UNMAPPED <code> <file>:<line>:<col> <message>` (violation).
   3. **Level below `error`, mapped code.** If the rule has at least one waiver, the hit counts under that rule. If it has none: `STD-WAIVER-MISSING <rule ID> <file>:<line>:<col> <code> level=<level>`, one violation per line. This measures lowered rules from the build output, so a rule lowered through a channel step 7 does not read is still reported, as long as the hits still reach SARIF.
   4. **Level below `error`, unmapped code.** Counted in one line: `ignored: <n> warnings outside the standard`.
   
   **Canary test.** For each mapped tool code of the department file, take its highest level in the canary's log:
   - `error`: nothing is printed.
   - Below `error` or missing: allowed only by a waiver that applies to the canary. A waiver applies to the canary when step 8 matched it to a deviation of the code's rule whose file is in the canary's dump lists (`editorconfig=` or `globalconfig=`) and, for an `.editorconfig`, whose section header has no `/` (a header with a path, such as `[src/**.cs]`, is treated as not applying, so an unclear case is reported). Scopes `<project>#NoWarn`, `<project>#WarningsNotAsErrors` and `<file>#suppress` never apply to the canary.
     - **Lower level.** Allowed when an applying waived deviation sets this code's severity (by its own key or a bulk key) to exactly that level: `note: canary <code> level=<level> allowed by <scope>`.
     - **Missing.** When an applying waived deviation sets this code's severity to `none` or `silent`, or changes an option of the code's rule (which can stop the code from firing): `STD-GATE-OFF canary <code> level=missing (hidden by waived <scope>)`, a violation: a waiver may lower a rule repo-wide but never hide it, and a waived repo-wide option change that silences a code cannot pass.
     - Otherwise: `STD-GATE-OFF canary <code> level=<level or missing>`, a violation (exit 1).
   
   **Counts.** After all results: for each rule with waivers, print `WAIVED <rule ID> <n> hits[ (max=<m>)] waivers: <scope>, <scope>`. The rule's maximum is the sum of the `max=` values of its waivers; if any of its waivers has no `max=`, the rule has no maximum (only possible for waivers that need no `max=`). Above the maximum: `STD-RATCHET <rule ID> <n> hits, max=<m>` (one violation). Below it: `note: lower max for <rule ID> to <n>`. In scoped mode the counts cover the projects in scope only: `STD-RATCHET` still applies (a partial count above the maximum means the full count is above it too), but the `note: lower max` line is not printed, because a partial count says nothing about the full count.
10. **Result and exit code.** Output order: the first line; `warning:`, `skipped:` and `ignored: <k> changed files` lines; `STD-GATE-OFF` project lines (step 6); `STD-WAIVER-MISSING` and `STD-WAIVER-INVALID` lines for config, `NoWarn` and `WarningsNotAsErrors` deviations, each with its `to waive:` line (step 8); result lines in file order (step 9); `BLOCKED` lines (step 5); canary lines (step 9); `WAIVED`, `STD-RATCHET` and `note:` lines; the `ignored:` warnings line; the result line. In scoped mode every result line carries the suffix ` (scope: <n> of <m> projects)` right after `PASS` or `FAIL`, so a scoped run never prints a bare `RESULT: PASS`. Full mode, including a run forced to full mode, has no suffix.
    - An internal error (see Script rules): `NOT RUN: internal error ...`, exit 2.
    - The lock is held (step 1), or any `BUILD-ERROR`, a missing log that the blocked-project rule does not explain, or a failed build with no error results (restore or MSBuild failure; the last 30 lines are printed): `NOT RUN: <reason>`, exit 2. Standards findings collected so far are printed above it.
    - Else any violation (every `STD-*` line other than `WAIVED`, including `STD-UNMAPPED`, `STD-RATCHET` and the canary's `STD-GATE-OFF`, plus every `BLOCKED` line; each line counts once): `RESULT: FAIL <n> violations`, or in scoped mode `RESULT: FAIL (scope: <n> of <m> projects) <k> violations`, exit 1.
    - Else, full mode: `RESULT: PASS 0 violations | <p> projects, <l> analyzer logs, <c> config files read | <w> rules waived | not checked: see "Known blind spots" in standards/README.md`, exit 0.
    - Else, scoped mode: `RESULT: PASS (scope: <n> of <m> projects) 0 violations | ...` with the same fields. Exit 3 ("passed, partial scope"); only a full pass exits 0.

Example output (full mode):

```text
standards 1.0.0 | .NET SDK 10.0.101 | C:\src\Orders | mode: full
skipped: 0 projects that are not C#
STD-GATE-OFF src/Orders.Api/Orders.Api.csproj [net8.0] EnforceCodeStyleInBuild=false
STD-WAIVER-MISSING STD-STYLE-003 .editorconfig#[*.cs] csharp_style_namespace_declarations=block_scoped (department: file_scoped)
  to waive: STD-STYLE-003 | .editorconfig#[*.cs] | <reason> | 2026-12-03
STD-NAME src/Orders.Core/OrderService.cs:41:17 IDE1006 Naming rule violation: Missing prefix: '_'
STD-STYLE-002 src/Orders.Core/OrderService.cs:57:9 IDE0008 Use explicit type instead of 'var'
STD-GATE-OFF canary IDE0161 level=missing
WAIVED STD-FMT-001 88 hits (max=88) waivers: src/Legacy/.editorconfig#[*.cs]
ignored: 12 warnings outside the standard
RESULT: FAIL 5 violations
```

The root `.editorconfig` change also reaches the canary, so IDE0161 does not fire there; with no waiver, the canary reports it.

A scoped run, after a change in `src/Orders.Core/`, which `src/Orders.Api/` references (the gate in `Orders.Api` is on in this run):

```text
standards 1.0.0 | .NET SDK 10.0.101 | C:\src\Orders | mode: scoped -Changed from 3f2a9c1 (2 of 6 projects)
skipped: 0 projects that are not C#
STD-NAME src/Orders.Core/OrderService.cs:41:17 IDE1006 Naming rule violation: Missing prefix: '_'
BLOCKED src/Orders.Api/Orders.Api.csproj by violations in src/Orders.Core/Orders.Core.csproj (not checked)
RESULT: FAIL (scope: 2 of 6 projects) 2 violations
```

### Worked example: one deviation from start to finish

1. A project has `src/Legacy/` with old formatting. A developer adds `src/Legacy/.editorconfig` with a `[*.cs]` section holding `dotnet_diagnostic.IDE0055.severity = suggestion`.
2. Step 7 finds the department key `dotnet_diagnostic.ide0055.severity` with the value `suggestion` in a compared section. The tag above that key in the department file is `STD-FMT-001`. Deviation: rule `STD-FMT-001`, scope `src/Legacy/.editorconfig#[*.cs]`.
3. Step 8 finds no waiver. Output: `STD-WAIVER-MISSING STD-FMT-001 src/Legacy/.editorconfig#[*.cs] dotnet_diagnostic.ide0055.severity=suggestion (department: error)` and the `to waive:` line. Step 9 also prints each of the 88 hits as `STD-WAIVER-MISSING STD-FMT-001 src/Legacy/Old.cs:<line>:<col> IDE0055 level=note`, because the rule has no waiver. The file `src/Legacy/.editorconfig` is not in the canary's dump lists, so the canary still reports IDE0055 at `error` and prints nothing. Exit 1.
4. The developer pastes the waiver with the count: `STD-FMT-001 | src/Legacy/.editorconfig#[*.cs] | adoption backlog | 2026-12-03 | max=88`.
5. Next run: the deviation matches the waiver. The 88 hits at `note` count under STD-FMT-001: `WAIVED STD-FMT-001 88 hits (max=88) waivers: src/Legacy/.editorconfig#[*.cs]`. Exit 0.
6. Someone adds badly formatted code in `src/Legacy/`: 91 hits. `STD-RATCHET STD-FMT-001 91 hits, max=88`. Exit 1.
7. Someone fixes 10 hits: 78 hits. `note: lower max for STD-FMT-001 to 78`. Exit 0.
8. Someone lowers IDE0055 elsewhere through a channel step 7 does not read, for example a global config shipped in a NuGet analyzer package at a `global_level` above 10 (package configs are not compared). Those hits arrive at `note` and count under the STD-FMT-001 waiver, so the count passes the maximum and the run fails with `STD-RATCHET`. If the rule had no waiver, each hit would print as `STD-WAIVER-MISSING ... level=note`. If the channel set the severity to `none`, the hits would not reach SARIF at all. The canary (built in step 4, tested in step 9) catches that for a setting that also applies to `standards/.check-out/canary/` (for example a package referenced from `Directory.Build.props`); a setting that applies only to some folders or projects stays a known blind spot. A bulk `dotnet_analyzer_diagnostic.*` key in an `.editorconfig` is not such a channel: step 7 reports it as a deviation for every mapped rule it reaches.

### The add command (`project-standards.mjs add dotnet <folder>`)

A separate script, not a scaffold flag (brief decision 4): the scaffold treats every non-flag argument as a folder (`project-scaffold.mjs:275`) and always runs the full scaffold.

1. `<folder>` must exist. Only the stack `dotnet` is accepted; anything else prints the known stacks and exits 1.
2. **Foreign `standards/`.** If `standards/` exists and does not contain `standards/dotnet/Standards.props`, it belongs to the project: print `standards/ already exists with other content; nothing written` and stop.
3. **Re-run.** If `standards/dotnet/Standards.props` exists, read its `StandardsVersion` (same regex as the check). Same version as the pack: create only the missing files. Different version: write nothing and print `standards/ is at version <old>; this pack is <new>. Upgrading is not supported yet; nothing written.`, exit 0.
4. Write each department file under `standards/` with flag `wx` (never overwrite): the docs, `standards/dotnet/standards.globalconfig`, `standards/dotnet/standards.tests.globalconfig`, `standards/dotnet/Standards.props`, `standards/dotnet/StdCheck.targets`, the two canary files under `standards/dotnet/canary/`, `standards/.gitignore` (`.check-out/` and `.check-out.lock`) and `standards/check.ps1`. `standards/check.ps1` is copied from the real file `../standards/dotnet/check.ps1` next to the script's folder (D8); if that file is missing, print `project-standards: <path> not found` and exit 1 before writing anything. Write `standards/waivers.txt` (a header comment with the line format and an example) the same way.
5. **`Directory.Build.props`.** Missing: create it with `<Project>` and the one `<Import Project="$(MSBuildThisFileDirectory)standards\dotnet\Standards.props" />` line. Present and already importing `Standards.props`: nothing. Present without it: print the import line and where to put it; do not edit.
6. **`global.json`.** Missing in `<folder>`: write the department band (Q2, .NET 10 LTS, feature band `10.0.1xx`): `{"sdk": {"version": "10.0.100", "rollForward": "latestPatch"}}`. The band is fixed in the script; the command does not run `dotnet --version` and does not need `dotnet` installed. Present: print the recommended `sdk` block and do not edit. If a `global.json` exists in a parent folder, say that it also applies.
7. **Pointer.** If `CLAUDE.md` or `.hermes.md` exists in `<folder>` and does not contain `standards/check.ps1`, print the pointer line and say to paste it inside the shared block (`<!-- project-rules:shared -->`) of both files, so `--check-rules` stays quiet. Do not edit either file.
8. Print a report in the scaffold's style (`created: ...`, `note: ...`) and the next steps: `dotnet format`, then run the check.

The script exits 0 after a report, 1 on bad arguments or an error. It is ASCII-only Node, no dependencies, like the other profile scripts.

### The agent layer

The project rules block in `project-scaffold.mjs` (`rulesBlock`, lines 36-49) changes in two places. New projects get both at first run. Existing projects keep their block until someone pastes the pointer (add command step 7). Because both files get the same paste, `--check-rules` does not fire. In an existing project the old "follow the app" line stays without the new exception, but the pasted pointer line itself says that `standards/` wins over the code, so the exception still reaches both agents.

1. The "follow the app" line (`:40`) gains the D2 exception (exact text in [the scaffold change](#2-profilescriptsproject-scaffoldmjs-modify)).
2. A new line, the pointer, inside the shared block after the ticket status line (`:43`). Its text is held in one constant, `STANDARDS_POINTER`, in both scripts (exact text in [the add command file](#1-profilescriptsproject-standardsmjs-create)).

The global `profile/CLAUDE.md` gets the same exception in one sentence, and `/sweep` skips `standards/` (exact text in the plan).

The `/build` route needs no change: its step 2 already runs "the project's own checks" named in the project's `CLAUDE.md` (`profile/commands/build.md:15`), and the pointer names the check.

The harness-lessons proposal (`docs/designs/2026-12-01-harness-lessons-proposal.md`) is an unapproved draft that also adds a check line to the shared block. This design owns the check wording; if that proposal is approved later, it adopts this line rather than adding a second one.

### Reconciliation with the brief

Drafting read code and .NET behaviour that the brainstorm did not. Where the draft departs from the brief:

- **R1 (contradiction). "Reads the effective values" for lowered severities.** The brief says the check reads effective values with `dotnet msbuild -getProperty`. That works for MSBuild properties, but MSBuild cannot report an analyzer rule's effective severity: severities live in config files the compiler reads. The draft reads the properties, compares the config files themselves (step 7), and measures lowered hits from SARIF (step 9, test 3). By D5, the `-getProperty` mechanism named in the brief is replaced by a target that writes the values during the build, and a canary build measures the effective severity of every mapped code on each run.
- **R2 (contradiction). Adding `standards` to the scaffold's foreign-folder sentinel (`project-scaffold.mjs:166`).** The scaffold never writes into `standards/`, so a sentinel entry there would guard nothing. The foreign-folder guard lives in the add command instead (step 2).
- **R3 (addition). Tag lines above key lines**, not on the same line (EditorConfig format has no trailing comments). A tag covers option keys as well as severity keys.
- **R4 (addition). `GenerateDocumentationFile` set unconditionally and the XML-doc warning family in `NoWarn`**, so IDE0005 can report in the build and TWAE projects do not fail on documentation warnings.
- **R5 (addition). Compiler, MSBuild and NuGet errors (`CS*`, `MSB*`, `NU*`) make the run "not run" (exit 2)**, because analyzer results from code that does not compile are incomplete. Other analyzer errors are `STD-UNMAPPED` violations.
- **R6 (addition). Config value changes, not just severities, are deviations.** A project that sets `csharp_style_namespace_declarations = block_scoped` has changed STD-STYLE-003 without lowering any severity. The check compares every department key.
- **R7 (addition). A bite-proof script kept in the repo** (`tests/standards-dotnet/bite-proof.ps1`) so E1 and E3 can be re-run whenever the pack or the SDK pin changes.
- **R8 (contradiction). Backlog rules are lowered to `suggestion`, not `warning`.** The brief says "lower each rule that still has hits to `warning`". Under `TreatWarningsAsErrors` a `warning` is raised back to an error. `suggestion` is not **(unverified, E1 d)**. Waiver lines also gain an optional `max=<n>` field so the backlog cannot grow.
- **R9 (addition). `global.json` pins the band floor** (`10.0.100`, the department's .NET 10 LTS band decided under Q2), not the exact patch, so a teammate on another patch in the same band is not blocked.
- **R10 (decided). D8 reopens brief decision 4** ("embedded templates") by the user's choice: `check.ps1` is a real file in the profile repo and its own setup part; the other pack files stay embedded.
- **R11 (addition, approved by the user 2026-12-03). D7 adds a scoped mode.** Brief decision 3 ("reads SARIF from a non-incremental build") still holds: full mode is unchanged, and scoped mode reads SARIF only from projects it has just rebuilt with `--no-incremental`.
- **R12 (addition). D6 adds the `BLOCKED` line**, so a violation in a library reads as exit 1, not as "not run".
- **R13 (addition beyond D1). The canary build and the scoped mode** are not on D1's core list. They are in this build by the user's explicit choice on 2026-12-03 (the scoped mode as asked for by the user and approved by the user 2026-12-03).
- **R14 (change to D5's wording, round 2; for the user to note at the gate).** The user chose D5 as "a target in `Standards.props`". Round 2 showed that a target inside `Standards.props` cannot report `Standards.props` missing: a project that does not import it writes no dump at all. The target now lives in `standards/dotnet/StdCheck.targets`, which no project imports; the check injects it into its own builds with `-p:CustomAfterMicrosoftCommonTargets` and `-p:CustomAfterMicrosoftCommonCrossTargetingTargets`. The same file holds `StdListRefs`, which replaces the per-project `-getItem:ProjectReference` reads. D5's choice (a build-time dump plus the canary) is unchanged. Cost: a project that sets `CustomAfterMicrosoftCommonTargets` itself loses that import in check runs (Risk 13).
- **R15 (addition, round 2). The canary test honours waivers that apply to the canary** (step 9), so a waived repo-wide lowering (CUJ 2) does not fail every run. A waived repo-wide `none`/`silent` or option change is still caught (U3, catch).
- **R16 (addition, round 2). Bulk severity keys are deviations** (step 7) for every mapped rule they reach, and the check holds an exclusive lock for the whole run (step 1).

### Decisions D5-D8 (user, 2026-12-03)

The department lead decided D5, D6 and D8 on 2026-12-03, rejected both drafted options for D7 and asked for a modular solution, which the user approved as D7 below. The options not chosen are deleted from this document.

#### D5: dump target plus a canary build (option B)

- **Choice.** The `StdCheckDump` target writes, per project and TFM during the check build, the effective gate properties, the log path and the exact `@(EditorConfigFiles)` and `@(GlobalAnalyzerConfigFiles)` lists the compiler receives (steps 5, 6 and 7). Round 2 moved it from `Standards.props` to `standards/dotnet/StdCheck.targets`, injected by the check (R14; literal text under [StdCheck.targets](#standardsdotnetstdchecktargets-literal-text)). On every run, in both modes, the check also builds a canary project with one deliberate violation per mapped tool code (step 4) and expects each mapped code at `error`, except where a waiver that applies to the canary allows less (step 9). The canary is a firm part of this spec: two department files (`standards/dotnet/canary/Canary.cs.txt`, `Canary.csproj.txt`, literal text in the plan), the canary build and test and their output lines, `STD-GATE-OFF canary ...` as a violation (exit 1), the TFM from the SDK major version, the output folder `standards/.check-out/canary/`, clean-up in a `finally` block and at the next run's start, and `standards/**` in `DefaultItemExcludes`.
- **Reason.** It measures the effective severity instead of inferring it, sees per-TFM settings, and catches a rule set to `none` by a repo-wide channel that step 7 does not read.
- **Not chosen.** Evaluation-time `-getProperty` reads plus a folder walk (blind to per-TFM settings and to config files added in targets); the dump target without the canary (blind to a repo-wide `none`).
- **Beyond D1.** The canary is not on D1's core list; it is in by the user's explicit choice (R13).

#### D6: report blocked projects (option a)

- **Choice.** A project whose log is missing or whose only errors are `CS0006`, where a project it references directly or through others has violations in this run, prints `BLOCKED <project> by violations in <project with violations> (not checked)`; the line names the projects that have the violations, not the blocked ones between (step 5). Its results, including `CS0006`, are dropped. It counts as a violation: exit 1, never PASS, never exit 2 on its own. In scoped mode, pass 2 skips such a project instead of compiling it against a stale library (step 4).
- **Reason.** The check measures the same build developers run, and a multi-project solution with one library violation reads as "fix these", not as "not run".
- **Not chosen.** A check-mode build that lowers department codes to `warning` so dependents still compile: the check would measure a build developers do not run, and `TreatWarningsAsErrors` would raise the warnings back.
- **Cost.** The blocked project's own code is not checked in that run; its findings appear after the library is fixed, so fixing can take several rounds.

#### D7: full mode by default, scoped mode while working (approved by the user 2026-12-03)

The user rejected both drafted options (a full `--no-incremental` rebuild on every run; always writing SARIF and rebuilding only stale projects by timestamp) and asked for a modular solution.

- **Full mode** (default, no parameters): `dotnet build <entry> --no-incremental` over the whole solution, as before. Required before calling work done, and in CI.
- **Scoped mode:** `-Project <path>[,<path>...]`, or `-Changed [-Base <git ref>]` (default base: the merge base with the first of `origin/HEAD`, `origin/main`, `origin/master` that exists, else `HEAD` with a printed warning). `-Changed` takes the changed files inside the root (`git diff --name-only --no-renames <base>` plus untracked files, exact commands in step 3), keeps only files that can affect the build, maps them to their owning `.csproj` (the nearest parent folder with a `.csproj`), then adds every project in the solution that references them, directly or transitively, from the `StdListRefs` graph. A changed department or config file (`standards/**`, any `.editorconfig`, `*.globalconfig`, `global.json`, `*.props`, `*.targets`, `*.rsp`, `*.sln`, `*.slnx`, including such a file above the root in a monorepo) forces full mode, and so does a changed build file outside any project folder or an unreadable reference graph. Build: first `dotnet build <each scoped project>` (incremental; brings dependencies up to date), then `dotnet build <each scoped project> --no-incremental --no-dependencies`, skipping projects whose in-scope dependencies have violations, so only scoped projects recompile and write fresh SARIF and dump files. The canary still runs. Gate and SARIF checks apply to scoped projects only; a scoped project without a fresh log is `BLOCKED` or `NOT RUN`. Details in steps 3, 4, 5, 9 and 10.
- **Output.** The first line names the mode. The result line is `RESULT: PASS (scope: <n> of <m> projects) ...` or `RESULT: FAIL (scope: <n> of <m> projects) ...`; a scoped run never prints a bare `RESULT: PASS`. A scoped pass exits 3.
- **Pointer.** Agents may run `-Changed` while working but must run the full check before calling code work done (the `STANDARDS_POINTER` text in file 1 and the README bullet in file 7).
- **Reason.** The full check stays the only result that can call work done, while working gets a fast check with no timestamp logic.
- **Risks.** A build file outside any project folder (for example shared source linked into several projects) maps to no project, so it forces full mode. Without git, `-Changed` prints `NOT RUN` (exit 2). A dependency outside the scope that does not build makes the scoped run `NOT RUN`; the full check reports it. Files that are not on the build-file list (for example `.resx`, `.razor`, analyzer additional files) are ignored by `-Changed`; the full check sees their effect (Risk 12).

#### D8: `check.ps1` is a real file

- **Choice.** `profile/standards/dotnet/check.ps1` is a real file in this repo. `build-prompt.mjs` adds it as its own part (`dest: '<CLAUDE>/standards/dotnet/check.ps1'`, `lang: 'powershell'`), and the add command copies it at run time from `path.join(<script folder>, '..', 'standards', 'dotnet', 'check.ps1')`, which is `profile/standards/dotnet/check.ps1` in the repo and `~/.claude/standards/dotnet/check.ps1` when installed. The other pack files stay embedded. The script is ASCII only and must parse under Windows PowerShell 5.1.
- **Reason.** Editors and the PowerShell parser can check the script in the repo, and it needs no rules about which PowerShell characters a JavaScript template can hold.
- **Not chosen.** The script as a string inside `project-standards.mjs`.
- **Cost.** One more setup part (17 files) and install path. If the installed copy is missing (for example after a partial setup), the add command prints `project-standards: <path> not found` and exits 1. Reopens brief decision 4 by the user's choice (R10).

### Decisions U1-U3 (user, 2026-12-03)

Raised by the round 2 review; decided by the user on 2026-12-03. The text that depended on each answer now states the chosen behaviour.

#### U1: what a scoped PASS exits with

- **Decision: exit 3, "passed, partial scope".** Mechanism: a scoped PASS line exits 3; only a full PASS exits 0; 1 and 2 are unchanged. The exit code itself carries the difference, so nothing that reads it can mistake a scoped pass for a full one. Callers must learn a fourth code, and a caller that treats "non-zero" as failure treats a scoped pass as a failure.
- Rejected: exit 0 with scoped mode refused under `CI` or `TF_BUILD`; exit 0 with a text-only warning.

#### U2: is `max=` mandatory on every waiver that lowers a severity?

- **Decision: mandatory.** Mechanism: a waiver whose deviation lowers a severity to `suggestion` or `warning`, or whose scope is `#suppress`, must have `max=`; without it the line is `STD-WAIVER-INVALID ... max= is required for a waiver that lowers a severity`, and the `to waive:` line printed for such a deviation already holds ` | max=<current hits>`. Every lowered rule has a ceiling, so hits from channels the check does not read push it over and fail the run. A permanent waiver must still carry a number and be raised by hand when that code grows. A bulk `dotnet_analyzer_diagnostic.*severity` key in a compared section is a deviation for every mapped rule it reaches (step 7).
- Rejected: `max=` optional on every waiver.

#### U3: should the canary still catch a waived repo-wide `none`/`silent` or option change?

- **Decision: still caught.** Mechanism: a missing canary code prints `STD-GATE-OFF canary <code> level=missing (hidden by waived <scope>)` and counts as a violation even with the waiver. A waived repo-wide lowering to `suggestion` still passes (CUJ 2); a waiver may lower a rule repo-wide but never hide it. A project with an approved reason for a repo-wide option change or `none` moves the setting to narrower sections, or the department changes its file.
- Rejected: accept the waived disappearance with a `note: canary <code> missing, allowed by <scope>` line.

## Alternatives Considered

### Department NuGet package instead of copied files

* **Pros**: one version number per project; updates through normal package tooling; projects cannot drift from the department copy without a visible version change.
* **Cons**: needs a feed every team can reach; the profile repo was chosen as the home. With copied files, projects drift apart as the pack changes, and there is no upgrade command yet (deferred by D1).
* **Reason for Rejection**: Rejected by author: the user chose this profile repo for now. `Standards.props` plus one import line is the shape a package would use, so the move stays open.

### Stack files added by the session-start hook

* **Pros**: no command to remember.
* **Cons**: the hook cannot know the stack and cannot undo a wrong guess.
* **Reason for Rejection**: Rejected by author: guessing at session start writes files the project did not ask for.

### Pre-commit hook as the gate

* **Pros**: catches problems before they are committed.
* **Cons**: can be skipped (`--no-verify`) or never installed.
* **Reason for Rejection**: Rejected by author: a gate that can be silently missing does not enforce anything. Same reasoning as `docs/designs/egm_lite_alternatives.md:21`. An opt-in hook is deferred (D1), not rejected.

### Tagged severities in a shipped `.editorconfig`

* **Pros**: one familiar file.
* **Cons**: it is also the project's override file, so every allowed override looks like tampering, and a repo with its own `.editorconfig` gets no rule map.
* **Reason for Rejection**: Rejected by author in brainstorm round 2: the department base and the project's overrides must be separate files for the check to tell them apart.

### Blanket `TreatWarningsAsErrors`

* **Pros**: one switch.
* **Cons**: fails builds on nullable warnings, obsolete APIs and NuGet advisories, so an unchanged commit can stop building the day an advisory is published.
* **Reason for Rejection**: Rejected by author in brainstorm round 2: it fails builds for reasons outside the standard.

### `dotnet format --verify-no-changes` as a second check

* **Pros**: catches formatting even when the build gate is off.
* **Cons**: reports the same problems under other IDs once code style is enforced in the build; a second runner to keep in sync.
* **Reason for Rejection**: Rejected by author in brainstorm round 2: it duplicates the build's findings. `dotnet format` stays the fixer.

### `--standards` flag on the scaffold

* **Pros**: one script.
* **Cons**: the scaffold's parser treats every non-flag argument as a folder and always runs the full scaffold; its no-overwrite promise does not fit an add-to-existing-project command.
* **Reason for Rejection**: Rejected by author in brainstorm round 2: it would change the scaffold's parser and its promise for one feature.

### A rules registry that generates docs and configs

* **Pros**: one source for docs, configs and the map.
* **Cons**: a generator to maintain, and generated files that get edited by hand.
* **Reason for Rejection**: Rejected by author: tags in the global config give the map for one stack without a generator.

### Rule IDs only where no tool checks

* **Pros**: less to maintain.
* **Cons**: tool findings stay in tool terms (`IDE1006`), which developers and agents do not connect to the department's rules.
* **Reason for Rejection**: Rejected by author: the goal is naming every broken rule in department terms.

### A Node check script

* **Pros**: same language as the profile scripts.
* **Cons**: forces Node onto .NET developers and future CI agents.
* **Reason for Rejection**: Rejected by author: .NET developers should not need Node to run the check. D3 chose PowerShell 5.1; a `dotnet run check.cs` entry point is the later option now that the department pins .NET 10 (Q2).

### Measuring effective severity through MSBuild alone

* **Pros**: would match the brief's wording.
* **Cons**: MSBuild exposes properties and items, not the severities the compiler computes from config files.
* **Reason for Rejection**: Rejected by author while drafting (R1): not possible with the tools. SARIF hit levels (step 9) and the canary build (step 4, tested in step 9) are the measuring alternatives.

### Incremental check with timestamp comparison

* **Pros**: faster repeat runs: `Standards.props` writes SARIF on every build, and the check rebuilds only projects whose log is missing or older than their assembly.
* **Cons**: relies on a config change always making the compiler run again **(unverified)**; wrong file times (clock change, files restored from an archive) or a build that writes the assembly but not the log would reuse an old log; developer builds also write logs into `standards/.check-out/`.
* **Reason for Rejection**: Rejected by the user, 2026-12-03: timestamp logic is a false-PASS route. The scoped mode (D7) gets the speed without it.

### Always `--no-incremental` only

* **Pros**: simple; every project reports on every run.
* **Cons**: a full rebuild per run (time not measured; likely minutes on a large solution), which may lead developers to skip the check.
* **Reason for Rejection**: Rejected by the user, 2026-12-03: too slow while working. It stays as the full mode, required before calling work done.

--------------------------------------------------------------------------------

## Non-Functional Requirements

- **Honesty of the check.** The check never prints `RESULT: PASS` unless: the run held the lock; the build ran; every C# project produced every expected analyzer log (a project with no dump file is never read as clean); the gate read found the gate on in every project; the canary reported every mapped code at the level the waivers allow; and every deviation found in the channels the check reads has a waiver. The PASS line states what it was based on and points to the known blind spots.
- **Build time.** Full mode rebuilds the whole solution on every run (time not measured). While working, developers and agents run `dotnet build` (incremental, same errors for the code it recompiles) or the check with `-Changed`, which rebuilds with `--no-incremental` only the changed projects and their dependents, plus the canary. The full check runs before work is called done. Every run, in both modes, adds one MSBuild run for the reference graph (`StdListRefs`) and one small canary build (time not measured).
- **Rollout.** Adoption is per project and opt-in through the add command. Removing it is deleting `standards/` and the import line. Projects that never run the command see only the new conditional line in newly scaffolded rules blocks, which does nothing without `standards/`.
- **Security.** The check runs `dotnet build` on the project's own code, which can run arbitrary MSBuild tasks: the same trust as building the project. Besides the normal build output (`bin/`, `obj/`, and the `.xml` documentation files the pack turns on), it writes only under `standards/.check-out/` and the lock file `standards/.check-out.lock`.

## Risks

1. **Every .NET claim is unverified** until E1 to E4 run. Each has a fallback in the Experiments table; the build stops after Phase 1 and returns to the user if a fallback changes a goal.
2. **Department files can be edited by the project.** Lowering a severity inside `standards.globalconfig` itself is reported (step 7), but deleting a severity line and its tag, or editing `check.ps1`, is not. Hash stamps were deferred by D1. Control until then: git history and review.
3. **Naming rules can be bypassed by adding a different naming rule.** A project `.editorconfig` can add a more specific naming rule for the same symbols instead of changing a department key. The key comparison does not see it, and the hits it allows never appear. The canary sees it only where the new rule applies to the canary file.
4. **`StableStringHash` may not be available** in the pinned SDK's MSBuild **(unverified, E1 e)**. Fallback: the log name drops the hash and the check reports `NOT RUN` when two C# projects share a name.
5. **A project that sets its own `ErrorLog`.** The `StdCheckDump` target replaces it in check runs, so the project's own log is not written during a check run **(unverified, E3 f)**.
6. **Multi-targeting.** The dump target runs in each inner build, so a gate switched off for one TFM only is reported with that TFM. If E3 (f) shows the item lists before `CoreCompile` are incomplete, the folder walk in step 7 covers `.editorconfig` and `.globalconfig` files but not every per-TFM global config added by a target.
7. **`GenerateDocumentationFile` side effects.** Projects that did not generate XML docs now get an `.xml` file next to each assembly. A project that sets `<NoWarn>` without `$(NoWarn)` drops the pack's XML-doc list; under `TreatWarningsAsErrors` that turns documentation warnings into `CS` errors and the check reports `NOT RUN` (exit 2). E1 case (j) tests this; the fallback is a `Standards.targets` file imported from `Directory.Build.targets`.
8. **Shared libraries block dependents.** A dependent's own code is not checked until the library is fixed (D6), so fixing can take several rounds.
9. **Large SARIF logs under PowerShell 5.1.** `ConvertFrom-Json` in 5.1 may be slow or fail on large files **(unverified, E3 d)**; fallback in E3.
10. **Windows only (Q3, decided by the user 2026-12-03).** The check and the pointer target Windows PowerShell 5.1. PowerShell 7 (`pwsh`) on Linux or macOS is out of scope and stays under "Not verified" in the README.
11. **The canary.** It sees repo-wide settings only: a per-project or per-path override that applies to real code but not to `standards/.check-out/canary/` still relies on steps 6, 7 and 9. A waiver whose scope applies to the canary changes what the canary test accepts (step 9). If a run aborts between copying and deleting the canary, a tool that globs every `*.csproj` under the root can pick up the stray copy until the next run deletes it.
12. **Scoped mode can miss what the full check sees** (D7). It checks only the projects in scope, so a scoped PASS says nothing about the rest; its result line names the scope, and the pointer requires the full check before work is called done. A build file outside any project folder forces full mode; without git, `-Changed` is `NOT RUN`. A dependency outside the scope that does not build makes the scoped run `NOT RUN`. `-Changed` counts only build files (step 3); a change to another input (`.resx`, `.razor`, analyzer additional files) is ignored there and seen only by the full check. With no `origin` remote the base is `HEAD`, so committed changes are not checked; the run prints a warning. The reference graph costs one MSBuild run over the entry per run **(unverified, E1 k)**. A scoped pass exits 3, so it does not read as a full pass in the exit code either.
13. **`CustomAfterMicrosoftCommonTargets` is taken over in check runs** (R14). A project that sets this property itself (or its cross-targeting twin) does not import its own file during a check run, so the check builds something slightly different from the developer build. Rare in practice; the bite proof does not cover it. If a team needs it, `StdCheck.targets` can import the project's file in a later version.
14. **One check at a time per root.** The lock (step 1) makes a second run print `NOT RUN` instead of waiting; two agents working in the same folder must take turns. Different clones or work trees have different roots and do not share the lock.
15. **The test-project exemption is per project** (Q1). `standards.tests.globalconfig` switches the `Async` suffix rule off for every async method in a test project, not only for test methods. A non-test project that sets `IsTestProject` to `true` itself gets the same exemption, and the check does not report it **(unverified, E1 n)**.

--------------------------------------------------------------------------------

### Additional Resources

- [concepts_brief.md](./concepts_brief.md): decisions D1 to D4, brief decisions 1 to 5, and the brainstorm reviews.
- Review reports for this draft: [goldfish_review_report.md](./goldfish_review_report.md), [zoom_out_report.md](./zoom_out_report.md), [comprehension_report.md](./comprehension_report.md), [critic_report.md](./critic_report.md), [implementation_readiness_report.md](./implementation_readiness_report.md), [round2_review_report.md](./round2_review_report.md).
- `profile/scripts/project-scaffold.mjs`: `rulesBlock` (`:36-49`), the foreign-folder sentinel (`:166`), argument parsing (`:272-288`).
- `build-prompt.mjs`: the `parts` list (`:12-28`) and the `instructions` text (`:37-94`).
- `profile/skills/sweep/SKILL.md`: "## Rules" and "## Step 1: Collect candidates".
- `docs/designs/2026-12-01-harness-lessons-proposal.md`: unapproved, overlaps the check wording.
- Microsoft docs: "Configuration files for code analysis rules" (global config, `global_level`, precedence), "Code-style rules: enable on build", "Naming rules" (rule order), IDE0005 build requirement.

### Future Improvements

- Everything deferred by D1, once a second project adopts the pack.
- CA quality rules through `AnalysisMode` (D4).
- A `dotnet run standards/check.cs` entry point (possible now that the department pins .NET 10, Q2).
- A department NuGet package in place of copied files.
- The D5 to D8 options not chosen (see [Decisions D5-D8](#decisions-d5-d8-user-2026-12-03)) stay available as later changes.
- If E3 (a) shows SARIF reports effective severities, a smaller step 7.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Phases and gates

Each phase ends at a gate. The next phase does not start until the gate is met. D5 to D8 and U1 to U3 were decided by the user on 2026-12-03 (D7, the scoped mode, approved at the gate), and Q1 to Q3 on 2026-12-03; R14 is for the user to note at the gate. **Phase 1 entry gate:** the user approves this spec as a whole, and the rule list is confirmed by the department lead; changes are made in `standards.globalconfig` and the rule table before experiments run.

| Phase | Work | Who | Gate |
|---|---|---|---|
| 1. Experiments (step 0) | Entry: the rule list confirmed by the department lead (see above). Run E1 to E4 on .NET SDK 10.0.1xx (Q2) as in [Experiments](#experiments). The check does not exist yet, so Phase 1 asserts no check output: it writes the pack files by hand from the literal text in this spec, applies each bite-proof case's setup, builds with the check's build arguments (step 4, written out under [Bite-proof cases](#bite-proof-cases)) and records the **Phase 1 observation** for the case (SARIF results and dump lines). Cases marked "Phase 3 only" are skipped here. Write `docs/designs/2026-12-03-code-standards/experiments.md` with commands, exit codes, SARIF and dump excerpts and pass or fail per row. Correct the line, column and level values in the bite-proof table from the real output. | The user, or a person and machine the user names (Windows, .NET SDK 10.0.1xx, Visual Studio). | `experiments.md` exists with real output. Any failed row has its fallback applied to this spec, marked, and approved by the user. |
| 2. Node side | Files 1 to 5 below: `project-standards.mjs` with every embedded file, the scaffold change, `profile/CLAUDE.md`, the sweep skill, `build-prompt.mjs`. | Builder (no `dotnet` needed). Until Phase 3, `profile/standards/dotnet/check.ps1` is a one-line placeholder comment so the add command has a file to copy. | `node --check` passes for both scripts; the add-command checks in the Verification Plan pass; `--check-rules` prints nothing on a fresh scaffold; `node build-prompt.mjs` succeeds with the pointer comparison. |
| 3. The check and the bite proof | `profile/standards/dotnet/check.ps1` (replacing the placeholder) and `tests/standards-dotnet/bite-proof.ps1`. | Builder writes; the person from Phase 1 runs the bite proof on the same machine. | `check.ps1` parses with 0 errors under Windows PowerShell 5.1 and is ASCII only; `bite-proof.ps1` asserts the "Expected line(s)" and "Exit" columns and reports PASS for every case in the table. |
| 4. Docs and setup prompt | `README.md` edits, regenerate `SETUP-PROMPT.md`, final review. | Builder, then a fresh reviewer. | Every README edit below is present; `node build-prompt.mjs` reports 17 files; the review finds no Blocker. |

### Target Files to Create/Modify

#### 1. `profile/scripts/project-standards.mjs` (Create)

* **Type / Scope**: Node script, no dependencies.
* **Proposed Changes**: header comment in the scaffold's style (purpose, usage, the "never overwrites" promise). `main()` parses `add <stack> <folder>`. A `packs` object maps `dotnet` to a function `(name) => ({ relPath: content })` holding every department file listed in [What lands where](#what-lands-where) except `check.ps1` as strings, like `files()` in `project-scaffold.mjs:51-136`. `check.ps1` is read from `path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'standards', 'dotnet', 'check.ps1')` (D8) before any file is written, and written like the other files; a missing file is the `not found` error in add command step 4. Functions: `addDotnet(dir, opts)` implementing steps 1 to 8 of [The add command](#the-add-command-project-standardsmjs-add-dotnet-folder); `report()` in the scaffold's format. `main()` is wrapped in `try`/`catch` and prints `project-standards: <message>` on error, then exits 1, like the scaffold.
* **The pointer constant.** One line, single-quoted, exactly this text, in both this script and `project-scaffold.mjs`:

```js
const STANDARDS_POINTER = '- If `standards/` exists, it is the department code standard and it wins over the code: code that breaks it is a violation to fix, or to list in `standards/waivers.txt`, never a reason to change the standard. While you work you may run `powershell -NoProfile -ExecutionPolicy Bypass -File standards/check.ps1 -Changed`, which checks only the changed projects. Before you call code work done, run the full check (the same command without `-Changed`) and report its last line; a result with `(scope:` in it is not the full check. Exit code 2 means the check did not run, which is not a pass.';
```

  The text contains no single quote and no backslash. The add command prints `STANDARDS_POINTER` as the line to paste. The text tells agents to read the `(scope:` text, not the exit code.
* Embedded files and their content:
  - `standards/README.md`: what the folder is; ownership table (dept vs project files); how to run the check and what the exit codes mean; the rule index (every rule ID with title, tool codes, and the doc that holds it); how to waive (line format, scope strings, `max=`, the ratchet procedure from CUJ 2, lower to `suggestion` never `none` or `silent`); the precedence table; "Known blind spots" (Risks 2, 3, 11, 12, 13 and 15, the per-path `none` case from the worked example, and any E3 failures); the two modes (full before work is called done, `-Changed` or `-Project` while working, what the `(scope: ...)` suffix means, which changed files `-Changed` counts, and the base fallback); what a scoped pass exits with (exit 3; only a full pass exits 0); a note that environment variables cannot switch the gate off, because `Standards.props` sets `EnforceCodeStyleInBuild` in the project and only `-p:` arguments, `Directory.Build.rsp` or a project file can override it (case G02); the lock (`standards/.check-out.lock`, one run at a time, a second run prints `NOT RUN`); the SDK floor `8.0.100` and the pinned band `10.0.1xx` (Q2); the test-project exemption from STD-NAME-005 (`standards/dotnet/standards.tests.globalconfig`, which applies to a whole test project, not just its test methods); the standards version.
  - `standards/naming.md`, `standards/formatting.md`, `standards/style.md`: one section per rule from [Rule set v1](#rule-set-v1): ID, the rule in one sentence, a short good and bad C# example, the tool code(s).
  - `standards/judgment.md`: the three judgment rules in the same shape, with "no tool checks this; reviewers cite it by ID".
  - `standards/dotnet/standards.globalconfig`: the literal text below.
  - `standards/dotnet/standards.tests.globalconfig`: the literal text below (test-project exemption, Q1).
  - `standards/dotnet/Standards.props`: the literal text below.
  - `standards/dotnet/StdCheck.targets`: the literal text below.
  - `standards/check.ps1` (copied from the real file, not embedded; file 10): as in [The check](#the-check-standardscheckps1). Parameters: `-Solution <path>`, `-Project <string[]>`, `-Changed`, `-Base <ref>`, `-Help`. Functions, in the order the steps run: `Enter-StdLock` and `Exit-StdLock` (step 1 and the outer `finally`), `Get-StdTagMap` (department file to code-to-rule map and key/value map; pack-error test), `Get-StdScope` (step 3: `.check-out` reset, reference graph from `StdListRefs`, mode, changed files, owning projects), `Invoke-StdBuild` (step 4, both modes, including the pass-2 skip), `Invoke-StdCanaryBuild` (step 4, with its clean-up in `finally`), `Read-StdSarif` (step 5: dumps, logs, blocked projects, canary log), `Get-StdGate` (step 6), `Get-StdConfigDeviations` (step 7), `Read-StdWaivers` (step 8), `Write-StdResult` (step 9 classification, canary test and counts; step 10), `Invoke-StdNative` (the native-call helper). Reads files with `Get-Content -Raw -Encoding UTF8`. Windows PowerShell 5.1 syntax only: no `&&`, `||`, `??`, `?.` or ternaries.
  - `standards/waivers.txt`: comment header with the line format, the meaning of the date and of `max=`, the scope forms (`<file>#[<section>]`, `<file>#global`, `<project>#NoWarn`, `<project>#WarningsNotAsErrors`, `<file>#suppress`, `standards/dotnet/standards.globalconfig#global`, `standards/dotnet/standards.tests.globalconfig#global`) and one commented example.
  - `standards/.gitignore`: two lines, `.check-out/` and `.check-out.lock`.
  - `standards/dotnet/canary/Canary.cs.txt` and `standards/dotnet/canary/Canary.csproj.txt`: the literal text under [The canary files](#the-canary-files-literal-text). Kept in step with the department file: a mapped code with no violation in the canary is a pack error that the bite proof (case C01) catches.
  - **[E2 fallback]** `standards/dotnet/starter.editorconfig`: `root = true`, a `[*.cs]` section with the keys E2 shows a tool ignores in a global config.

##### `standards/dotnet/standards.globalconfig` (literal text)

The layout matters: each block starts with a tag line, has no blank line inside, and ends with one blank line. Naming rule names come from the rule table. The values are those decided under Q1; the department lead may still change them at the Phase 1 entry gate.

```ini
# Department code standards for .NET: analyzer severities and options.
# Department file: do not edit it in a project. To deviate, set the key in the project's
# own .editorconfig and add a line to standards/waivers.txt.
# Each "# STD-..." line tags every key line below it, up to the next tag line or blank line.
is_global = true
global_level = 10

# STD-NAME: naming (STD-NAME-001 to STD-NAME-005)
dotnet_diagnostic.IDE1006.severity = error
dotnet_naming_style.std_pascal.capitalization = pascal_case
dotnet_naming_style.std_prefix_i.capitalization = pascal_case
dotnet_naming_style.std_prefix_i.required_prefix = I
dotnet_naming_style.std_underscore_camel.capitalization = camel_case
dotnet_naming_style.std_underscore_camel.required_prefix = _
dotnet_naming_style.std_camel.capitalization = camel_case
dotnet_naming_style.std_async_suffix.capitalization = pascal_case
dotnet_naming_style.std_async_suffix.required_suffix = Async
dotnet_naming_symbols.std_interfaces.applicable_kinds = interface
dotnet_naming_symbols.std_interfaces.applicable_accessibilities = *
dotnet_naming_symbols.std_async_methods.applicable_kinds = method
dotnet_naming_symbols.std_async_methods.applicable_accessibilities = *
dotnet_naming_symbols.std_async_methods.required_modifiers = async
dotnet_naming_symbols.std_private_constants.applicable_kinds = field
dotnet_naming_symbols.std_private_constants.applicable_accessibilities = private
dotnet_naming_symbols.std_private_constants.required_modifiers = const
dotnet_naming_symbols.std_constants.applicable_kinds = field
dotnet_naming_symbols.std_constants.applicable_accessibilities = *
dotnet_naming_symbols.std_constants.required_modifiers = const
dotnet_naming_symbols.std_private_static_readonly.applicable_kinds = field
dotnet_naming_symbols.std_private_static_readonly.applicable_accessibilities = private
dotnet_naming_symbols.std_private_static_readonly.required_modifiers = static, readonly
dotnet_naming_symbols.std_private_fields.applicable_kinds = field
dotnet_naming_symbols.std_private_fields.applicable_accessibilities = private
dotnet_naming_symbols.std_params_locals.applicable_kinds = parameter, local
dotnet_naming_symbols.std_params_locals.applicable_accessibilities = *
dotnet_naming_symbols.std_types_and_members.applicable_kinds = class, struct, interface, enum, delegate, method, property, event
dotnet_naming_symbols.std_types_and_members.applicable_accessibilities = *
dotnet_naming_rule.interfaces_prefix_i.symbols = std_interfaces
dotnet_naming_rule.interfaces_prefix_i.style = std_prefix_i
dotnet_naming_rule.interfaces_prefix_i.severity = error
dotnet_naming_rule.async_suffix.symbols = std_async_methods
dotnet_naming_rule.async_suffix.style = std_async_suffix
dotnet_naming_rule.async_suffix.severity = error
dotnet_naming_rule.private_constants_pascal.symbols = std_private_constants
dotnet_naming_rule.private_constants_pascal.style = std_pascal
dotnet_naming_rule.private_constants_pascal.severity = error
dotnet_naming_rule.constants_pascal.symbols = std_constants
dotnet_naming_rule.constants_pascal.style = std_pascal
dotnet_naming_rule.constants_pascal.severity = error
dotnet_naming_rule.private_static_readonly_pascal.symbols = std_private_static_readonly
dotnet_naming_rule.private_static_readonly_pascal.style = std_pascal
dotnet_naming_rule.private_static_readonly_pascal.severity = error
dotnet_naming_rule.private_fields_underscore.symbols = std_private_fields
dotnet_naming_rule.private_fields_underscore.style = std_underscore_camel
dotnet_naming_rule.private_fields_underscore.severity = error
dotnet_naming_rule.params_locals_camel.symbols = std_params_locals
dotnet_naming_rule.params_locals_camel.style = std_camel
dotnet_naming_rule.params_locals_camel.severity = error
dotnet_naming_rule.types_and_members_pascal.symbols = std_types_and_members
dotnet_naming_rule.types_and_members_pascal.style = std_pascal
dotnet_naming_rule.types_and_members_pascal.severity = error

# STD-FMT-001: formatting (4-space indent, braces on their own line, one statement per line)
dotnet_diagnostic.IDE0055.severity = error
indent_style = space
indent_size = 4
tab_width = 4
dotnet_sort_system_directives_first = true
dotnet_separate_import_directive_groups = false
csharp_new_line_before_open_brace = all
csharp_new_line_before_else = true
csharp_new_line_before_catch = true
csharp_new_line_before_finally = true
csharp_new_line_before_members_in_object_initializers = true
csharp_new_line_before_members_in_anonymous_types = true
csharp_new_line_between_query_expression_clauses = true
csharp_indent_block_contents = true
csharp_indent_braces = false
csharp_indent_case_contents = true
csharp_indent_case_contents_when_block = true
csharp_indent_switch_labels = true
csharp_indent_labels = one_less_than_current
csharp_space_after_cast = false
csharp_space_after_keywords_in_control_flow_statements = true
csharp_space_between_parentheses = false
csharp_space_before_colon_in_inheritance_clause = true
csharp_space_after_colon_in_inheritance_clause = true
csharp_space_around_binary_operators = before_and_after
csharp_space_between_method_declaration_parameter_list_parentheses = false
csharp_space_between_method_declaration_empty_parameter_list_parentheses = false
csharp_space_between_method_declaration_name_and_open_parenthesis = false
csharp_space_between_method_call_parameter_list_parentheses = false
csharp_space_between_method_call_empty_parameter_list_parentheses = false
csharp_space_between_method_call_name_and_opening_parenthesis = false
csharp_space_after_comma = true
csharp_space_before_comma = false
csharp_space_after_dot = false
csharp_space_before_dot = false
csharp_space_after_semicolon_in_for_statement = true
csharp_space_before_semicolon_in_for_statement = false
csharp_space_around_declaration_statements = false
csharp_space_before_open_square_brackets = false
csharp_space_between_empty_square_brackets = false
csharp_space_between_square_brackets = false
csharp_preserve_single_line_statements = false
csharp_preserve_single_line_blocks = true

# STD-USING-001: no unnecessary using directives
dotnet_diagnostic.IDE0005.severity = error

# STD-STYLE-001: braces on every control block
csharp_prefer_braces = true
dotnet_diagnostic.IDE0011.severity = error

# STD-STYLE-002: var only when the type is apparent
csharp_style_var_for_built_in_types = false
csharp_style_var_when_type_is_apparent = true
csharp_style_var_elsewhere = false
dotnet_diagnostic.IDE0007.severity = error
dotnet_diagnostic.IDE0008.severity = error

# STD-STYLE-003: file-scoped namespaces
csharp_style_namespace_declarations = file_scoped
dotnet_diagnostic.IDE0161.severity = error

# STD-STYLE-004: explicit accessibility modifiers
dotnet_style_require_accessibility_modifiers = always
dotnet_diagnostic.IDE0040.severity = error
```

Notes on the values (Q1, decided by the user 2026-12-03):

- **STD-NAME-003** applies to private fields only. `const` fields are excluded by the two constant rules, which are more specific (same or narrower accessibility, plus the `const` modifier) and put constants under STD-NAME-001 (PascalCase). Private `static readonly` fields are excluded by `private_static_readonly_pascal`, which is more specific for the same reason (same accessibility, plus the `static` and `readonly` modifiers) and puts them under STD-NAME-001 (PascalCase) **(unverified, E1 m)**. Non-private, non-const fields have no naming rule.
- **STD-NAME-005** applies to methods declared `async`. `Main` is meant to be excluded; whether IDE1006 skips the entry point by itself is E1 case (g), with its fallback in the Experiments table. Async test methods are excluded per test project, not per method: naming rules cannot select by attribute, so `standards.tests.globalconfig` sets `async_suffix` to `none` in every project with `IsTestProject=true` (see [standards.tests.globalconfig](#standardsdotnetstandardstestsglobalconfig-literal-text)). The whole test project is exempt from the `Async` suffix rule, not just its test methods.
- **Rule order.** The naming rules are written from most to least specific, so the result is the same whether the tools order them by specificity or by file order **(unverified, E1 h for the constant rules, E1 m for `private_static_readonly_pascal`)**.
- **Formatting.** The STD-FMT-001 keys are the formatting options the check compares. A formatting option not listed here is not a department value and is not compared. Whether `indent_style`, `indent_size` and `tab_width` take effect from a global config is part of E2.

##### `standards/dotnet/Standards.props` (literal text)

```xml
<Project>
  <!-- Department file: standards/dotnet/Standards.props. Imported from the project's Directory.Build.props. -->
  <PropertyGroup>
    <StandardsVersion>1.0.0</StandardsVersion>
    <EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>
    <GenerateDocumentationFile>true</GenerateDocumentationFile>
    <NoWarn>$(NoWarn);CS1570;CS1571;CS1572;CS1573;CS1574;CS1584;CS1587;CS1591;CS1658</NoWarn>
    <!-- Keeps the check's canary copy (standards/.check-out/canary/) out of a project at the repo root. -->
    <DefaultItemExcludes>$(DefaultItemExcludes);standards/**</DefaultItemExcludes>
  </PropertyGroup>
  <ItemGroup>
    <GlobalAnalyzerConfigFiles Include="$(MSBuildThisFileDirectory)standards.globalconfig" />
  </ItemGroup>
  <!-- Test projects only: switches off the Async suffix rule (STD-NAME-005) for the whole project. -->
  <ItemGroup Condition="'$(IsTestProject)' == 'true'">
    <GlobalAnalyzerConfigFiles Include="$(MSBuildThisFileDirectory)standards.tests.globalconfig" />
  </ItemGroup>
</Project>
```

- `DefaultItemExcludes` is a path pattern relative to each project's folder, so `standards/**` matters only for a project file at the repo root; the SDK's own default-items file appends to it later rather than replacing it **(unverified, E1 l)**.
- The file holds no target. The check's targets live in `StdCheck.targets` (R14), so a project that does not import this file still writes a dump, with `StandardsVersion=` empty (case G20).
- Because `EnforceCodeStyleInBuild` is set here as a property, an environment variable of the same name does not override it **(unverified, E3, case G02)**.
- **Test-project item, evaluation stage.** `IsTestProject` is set by the Microsoft.NET.Test.Sdk package (or by the test project file), both of which MSBuild reads after `Directory.Build.props`. The item still sits in this props file, not in a targets file: MSBuild evaluates every property of the project, in all imports, before it evaluates any item, so the item condition sees the final `IsTestProject` value, and the pack needs no `Directory.Build.targets` import **(unverified, E1 n)**. If E1 (n) shows the condition does not see it, the item moves to a `standards/dotnet/Standards.targets` imported from `Directory.Build.targets` (the E1 j fallback file).

##### `standards/dotnet/standards.tests.globalconfig` (literal text)

Added to `GlobalAnalyzerConfigFiles` by `Standards.props` only when `IsTestProject` is `true` (Q1). It holds one key. Its level, 20, is above the department file (10), so the key wins over `async_suffix = error`, and below a project's own `.globalconfig` (100) **(unverified, E1 n)**.

```ini
# Department file: test-project exemption from STD-NAME-005 (Q1, decided 2026-12-03).
# Standards.props adds it only when IsTestProject is true. Do not edit it in a project.
is_global = true
global_level = 20

# STD-NAME: async test methods need no Async suffix; applies to the whole test project
dotnet_naming_rule.async_suffix.severity = none
```

- Step 7 does not report this key as a deviation: the file belongs to the pack, not to the project. Any other key in it is compared like a project file (step 7).
- The canary is not a test project (`Canary.csproj.txt` sets `IsTestProject` to `false`), so this file never reaches it, and the canary test is unchanged.
- Trade-off: every async method in a test project, including helpers, is exempt from the `Async` suffix rule. Non-test projects still require it.

##### `standards/dotnet/StdCheck.targets` (literal text)

```xml
<Project>
  <!-- Department file: standards/dotnet/StdCheck.targets. No project imports it.
       standards/check.ps1 injects it into its own builds only, with
       -p:CustomAfterMicrosoftCommonTargets=<this file> and
       -p:CustomAfterMicrosoftCommonCrossTargetingTargets=<this file>.
       Both targets do nothing unless StdCheckOut is set. -->

  <!-- Per project and TFM, before the compiler runs: the SARIF log path and a dump file. -->
  <Target Name="StdCheckDump" BeforeTargets="CoreCompile" Condition="'$(StdCheckOut)' != ''">
    <PropertyGroup>
      <_StdOut>$([MSBuild]::EnsureTrailingSlash('$(StdCheckOut)'))</_StdOut>
      <_StdId>$(MSBuildProjectName).$([MSBuild]::StableStringHash('$(MSBuildProjectFullPath)')).$(TargetFramework)</_StdId>
      <_StdSarif>$(_StdOut)$(_StdId).sarif</_StdSarif>
      <ErrorLog>$(_StdSarif),version=2.1</ErrorLog>
    </PropertyGroup>
    <ItemGroup>
      <_StdLine Include="project=$(MSBuildProjectFullPath)" />
      <_StdLine Include="tfm=$(TargetFramework)" />
      <_StdLine Include="sarif=$(_StdSarif)" />
      <_StdLine Include="StandardsVersion=$(StandardsVersion)" />
      <_StdLine Include="EnforceCodeStyleInBuild=$(EnforceCodeStyleInBuild)" />
      <_StdLine Include="RunAnalyzers=$(RunAnalyzers)" />
      <_StdLine Include="RunAnalyzersDuringBuild=$(RunAnalyzersDuringBuild)" />
      <_StdLine Include="GenerateDocumentationFile=$(GenerateDocumentationFile)" />
      <_StdLine Include="TreatWarningsAsErrors=$(TreatWarningsAsErrors)" />
      <_StdLine Include="NoWarn=$(NoWarn.Replace(';', ','))" />
      <_StdLine Include="WarningsNotAsErrors=$(WarningsNotAsErrors.Replace(';', ','))" />
      <_StdLine Include="TargetPath=$(TargetPath)" />
      <_StdLine Include="ErrorLog=$(ErrorLog)" />
      <_StdLine Include="NuGetPackageRoot=$(NuGetPackageRoot)" />
      <_StdLine Include="@(EditorConfigFiles->'editorconfig=%(FullPath)')" />
      <_StdLine Include="@(GlobalAnalyzerConfigFiles->'globalconfig=%(FullPath)')" />
    </ItemGroup>
    <WriteLinesToFile File="$(_StdOut)$(_StdId).dump.txt" Lines="@(_StdLine)" Overwrite="true" />
  </Target>

  <!-- Reference graph: one refs file per project and TFM. The outer build of a
       multi-target project runs this target again once per TFM, so references
       under a TargetFramework condition are listed. -->
  <Target Name="StdListRefs" Condition="'$(StdCheckOut)' != ''">
    <ItemGroup Condition="'$(TargetFramework)' == ''">
      <_StdTfm Include="$(TargetFrameworks)" />
    </ItemGroup>
    <MSBuild Condition="'@(_StdTfm)' != ''" Projects="$(MSBuildProjectFullPath)" Targets="StdListRefs" Properties="TargetFramework=%(_StdTfm.Identity)" />
    <PropertyGroup Condition="'@(_StdTfm)' == ''">
      <_StdOut>$([MSBuild]::EnsureTrailingSlash('$(StdCheckOut)'))</_StdOut>
      <_StdId>$(MSBuildProjectName).$([MSBuild]::StableStringHash('$(MSBuildProjectFullPath)')).$(TargetFramework)</_StdId>
    </PropertyGroup>
    <ItemGroup Condition="'@(_StdTfm)' == ''">
      <_StdRef Include="project=$(MSBuildProjectFullPath)" />
      <_StdRef Include="tfm=$(TargetFramework)" />
      <_StdRef Include="@(ProjectReference->'ref=%(FullPath)')" />
    </ItemGroup>
    <WriteLinesToFile Condition="'@(_StdTfm)' == ''" File="$(_StdOut)$(_StdId).refs.txt" Lines="@(_StdRef)" Overwrite="true" />
  </Target>
</Project>
```

- Whether the injected file is imported in every inner build (`CustomAfterMicrosoftCommonTargets`) and in the outer build of a multi-target project (`CustomAfterMicrosoftCommonCrossTargetingTargets`), whether `ErrorLog` set in a target before `CoreCompile` reaches the compiler, and whether both item lists are complete at that point, is **(unverified, E3 f)**. Whether `StdListRefs` runs on a solution entry without a restore and lists every reference is **(unverified, E1 k)**.
- The check reads the log path from the `sarif=` line. The `ErrorLog=` line holds the compiler's `,version=2.1` suffix and is kept only as a record.
- `NuGetPackageRoot=` tells step 7 which global configs come from packages.
- The canary inherits `Standards.props` through `Directory.Build.props` like any project and gets this file from the check's build arguments. Its log goes to the separate `canary-log/` folder the check passes as `StdCheckOut`, so it is never mistaken for a project in scope.

##### The canary files (literal text)

`standards/dotnet/canary/Canary.cs.txt`. One deliberate violation per mapped tool code, and no `CS` warning with `Nullable` disabled: the type is `internal`, so no XML-doc warning (CS1591) can appear even if a host drops the pack's `NoWarn` list, and every local and parameter is used **(unverified, E1 l)**.

```csharp
// Department file: the check's canary (standards/check.ps1 copies it to
// standards/.check-out/canary/Canary.cs). One deliberate violation per mapped tool code:
//   IDE0005 STD-USING-001  unnecessary using directive (System.Text)
//   IDE0161 STD-STYLE-003  block-scoped namespace
//   IDE0040 STD-STYLE-004  class without an accessibility modifier
//   IDE1006 STD-NAME       method name in camelCase (counter)
//   IDE0011 STD-STYLE-001  if without braces
//   IDE0008 STD-STYLE-002  var where the type is not apparent
//   IDE0007 STD-STYLE-002  explicit type where the type is apparent
//   IDE0055 STD-FMT-001    return statement indented 8 extra spaces
using System.Text;

namespace StdCanary
{
    class Canary
    {
        internal static int counter(int x)
        {
            if (x < 0)
                return -x;
            var n = x.GetHashCode();
            System.Collections.Generic.List<int> list = new System.Collections.Generic.List<int>();
            list.Add(n);
                    return list.Count;
        }
    }
}
```

`standards/dotnet/canary/Canary.csproj.txt`. The four settings after `OutputType` are set in the project file, so they win over a host's `Directory.Build.props` (which is imported before it). A host that raises warnings to errors through a global property (`-p:` in `Directory.Build.rsp`) or in a `Directory.Build.targets` wins over them, but then meets a file with no `CS` warnings **(unverified, E1 l, case C06)**. `IsTestProject` is `false` so that the canary never receives `standards.tests.globalconfig`: its dump has no `globalconfig=` line for that file, and the department file's `async_suffix = error` applies to it like any non-test project (the canary test reads IDE1006 as one code, so it shows that the code fires, not which naming rule fired) **(unverified, E1 n)**. Everything else is inherited like real code. The check replaces `@@TFM@@` (step 4).

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <!-- Department file: the check's canary project. Built only by standards/check.ps1. -->
  <PropertyGroup>
    <TargetFramework>@@TFM@@</TargetFramework>
    <OutputType>Library</OutputType>
    <TreatWarningsAsErrors>false</TreatWarningsAsErrors>
    <WarningsAsErrors></WarningsAsErrors>
    <Nullable>disable</Nullable>
    <IsTestProject>false</IsTestProject>
  </PropertyGroup>
</Project>
```

The canary log is read in step 5: a `CS`, `MSB` or `NU` error is a pack error (`NOT RUN`); any other code that is not mapped (for example a CA rule a host raised to `error`) is ignored. A mapped code with no violation in this file is a pack error that case C01 catches.

#### 2. `profile/scripts/project-scaffold.mjs` (Modify)

* **Type / Scope**: rules block template.
* **Proposed Changes**:
  - Add the `STANDARDS_POINTER` line (exact text in file 1) after the `DRIFT_WARNING` constant.
  - In `rulesBlock` (`:36-49`), replace line `:40` with this line (backticks escaped as the template literal needs):
    `- If notes, plans or instructions disagree with the app, follow the app and say so. Exceptions: follow a plan marked "in progress", and set it to done when you finish it; and if \`standards/\` exists, follow it over the code (see the standards line below).`
  - After the ticket status line (`:43`), add a line holding `${STANDARDS_POINTER}`.
  - Add one sentence to the header comment: the shared block includes a standards line that applies only when the project has `standards/` (see `project-standards.mjs`).
  - No change to the sentinel at `:166` (R2), to argument parsing, or to `--check-rules`.

#### 3. `profile/CLAUDE.md` (Modify)

* **Type / Scope**: global rules.
* **Proposed Changes**: under "# Notes, plans and the app", after line 5 add exactly:
  ``- Exception: a project's `standards/` folder is the department code standard. Code that breaks it is a violation, not proof that the standard is out of date.``

#### 4. `profile/skills/sweep/SKILL.md` (Modify)

* **Type / Scope**: skill.
* **Proposed Changes**:
  - In "## Rules", after the `archive/` bullet (`:17`), add exactly:
    ``- `standards/` is the department code standard, not a note. Never list its files as candidates. Code that breaks a standard is a violation for the project's check (`standards/check.ps1`), not proof that the standard is out of date.``
  - In "## Step 1: Collect candidates" (`:21`), change the skip sentence to exactly:
    ``Skip `archive/`, `standards/`, `node_modules/`, build output and vendored code.``

#### 5. `build-prompt.mjs` (Modify)

* **Type / Scope**: setup prompt generator.
* **Proposed Changes**:
  - **Parts.** Add `{ src: 'profile/scripts/project-standards.mjs', dest: '<CLAUDE>/scripts/project-standards.mjs', lang: 'javascript' },` after the `context-check.mjs` part (`:18`), and `{ src: 'profile/standards/dotnet/check.ps1', dest: '<CLAUDE>/standards/dotnet/check.ps1', lang: 'powershell' },` after the `build.md` part (`:26`) (D8). New numbering: File 1 rules, Files 2 to 7 scripts, Files 8 to 10 worker types, Files 11 and 12 skills, Files 13 to 15 commands, File 16 the standards check, File 17 hooks.
  - **Instruction text** (`instructions`, `:37-94`):
    - `:43`: the language words become `@@markdown@@, @@javascript@@, @@powershell@@ or @@json@@`, and "step 7" becomes "step 8".
    - `:58`: `2. **Files 2 to 7, scripts.** Write them to @@<CLAUDE>/scripts/@@ as @@project-scaffold.mjs@@, @@session-digest.mjs@@, @@session-brief.mjs@@, @@require-agent-model.mjs@@, @@context-check.mjs@@ and @@project-standards.mjs@@.`
    - `:60`: `Files 7, 8 and 9` becomes `Files 8, 9 and 10`.
    - `:62`: `Files 10 and 11` becomes `Files 11 and 12`.
    - `:64`: `Files 12, 13 and 14` becomes `Files 13, 14 and 15`.
    - A new step after `:64`: `6. **File 16, the standards check.** Write it to @@<CLAUDE>/standards/dotnet/check.ps1@@. Create the folders if they are missing.` The hooks step and the plugin step renumber to 7 and 8, and the text "step 7" in `:86` becomes "step 8".
    - `:66`: `6. **File 15, hooks.**` becomes `7. **File 17, hooks.**`.
    - `:69`: `File 15 has three lists.` becomes `File 17 has three lists.`.
    - `:81`: `for each of the five scripts` becomes `for each of the six scripts`.
    - New check after the session-brief check (`:90`), not between `:89` and `:90`: the session-brief check at `:90` uses "that folder" from the scaffold check at `:89`, so nothing may stand between them. Text: `- Run @@node <CLAUDE>/scripts/project-standards.mjs add dotnet <a new empty folder in the system temp folder>@@. It must create @@standards/README.md@@, @@standards/check.ps1@@, @@standards/dotnet/standards.globalconfig@@, @@standards/dotnet/standards.tests.globalconfig@@, @@standards/dotnet/Standards.props@@, @@standards/dotnet/StdCheck.targets@@, @@standards/dotnet/canary/Canary.cs.txt@@, @@standards/dotnet/canary/Canary.csproj.txt@@, @@standards/waivers.txt@@, @@standards/.gitignore@@, @@Directory.Build.props@@ and @@global.json@@. Delete the folder afterwards.`
  - **Pointer comparison.** Before `blocks` is built, add:

```js
const pointerIn = (rel) => {
  const m = read(rel).match(/^const STANDARDS_POINTER = '(.*)';$/m);
  if (!m) throw new Error(`${rel} has no one-line STANDARDS_POINTER constant`);
  return m[1];
};
if (pointerIn('profile/scripts/project-scaffold.mjs') !== pointerIn('profile/scripts/project-standards.mjs')) {
  throw new Error('STANDARDS_POINTER differs between project-scaffold.mjs and project-standards.mjs');
}
```

  (`build-prompt.mjs` cannot import `project-scaffold.mjs`: that script runs `main()` and exits.)
  - The existing six-tilde fence check (`:32`) covers the new parts.

#### 6. `SETUP-PROMPT.md` (Regenerate)

* **Type / Scope**: generated file.
* **Proposed Changes**: run `node build-prompt.mjs`. Not edited by hand.

#### 7. `README.md` (Modify)

* **Type / Scope**: docs. Every edit, by heading:
  1. **"## Set up a machine", step 1 (`:317`):** `five scripts` becomes `six scripts, the standards check`.
  2. **"## Change the profile", step 1 (`:468`):** `the five scripts` becomes `the six scripts, \`~/.claude/standards/dotnet/check.ps1\``.
  3. **"## What you get" table:** a new row after "Routed changes":
     `| Code standards for .NET | \`project-standards.mjs add dotnet <folder>\` copies the department rules, an analyzer config and a check into \`standards/\`. The build then fails on a broken rule, and the check names it by rule ID and \`file:line\`. | When you run the add command; the check before code work is called done |`
  4. **"### The rules", global list:** a new bullet after "The app wins over notes":
     `- **Standards win over the code.** A project's \`standards/\` folder is the department code standard. Code that breaks it is a violation, not proof that the standard is out of date.`
  5. **"### The rules", project list:** a new bullet after "Ticket status":
     `- **Code standards.** If the project has \`standards/\`, the agent follows it over the code. While working it may run \`standards/check.ps1 -Changed\`, which checks only the changed projects; before calling code work done it runs the full check (no parameters). A result line with \`(scope: ...)\` is not the full check. Exit code 2 means the check did not run.`
  6. **"## How it works":** a new "### Code standards" section after "### Sweeping": what a project gets (the four parts from the Overview, and that `StdCheck.targets` is injected only into check builds), the add command, the check, its full and scoped modes and its exit codes (a scoped pass exits 3), the canary, waivers and the ratchet (`max=`, mandatory on a lowering), the pointer, the D2 exception, the test-project exemption from STD-NAME-005 (`standards/dotnet/standards.tests.globalconfig`, added only when `IsTestProject` is `true`; the whole test project is exempt from the `Async` suffix rule), one sentence saying that environment variables cannot switch the gate off (only `-p:` arguments, `Directory.Build.rsp` or project files can, and the check reports those), the SDK floor `8.0.100` and the pinned band `10.0.1xx`, and a link to this design.
  7. **"## Day-to-day commands" table:** two rows:
     `| Add the department code standards to a .NET project | \`node ~/.claude/scripts/project-standards.mjs add dotnet <folder>\` (creates only missing files; prints what to add to existing ones) |`
     `| Check a project against its standards | \`powershell -NoProfile -ExecutionPolicy Bypass -File standards/check.ps1\` (whole solution; exit 0 pass, 1 violations, 2 not run; add \`-Changed\` while working to check only the changed projects) |`
     The closing `)` of that second cell is `; a scoped pass exits 3)`.
  8. **"## Files in this repository" table:** rows for `profile/scripts/project-standards.mjs` (goes to `~/.claude/scripts/`; adds the Standards Pack to a project), `tests/standards-dotnet/bite-proof.ps1` (stays here; re-runs the bite proof when the pack or the SDK pin changes), and `profile/standards/dotnet/check.ps1` (goes to `~/.claude/standards/dotnet/`; the add command copies it into each project). The `docs/designs/` row gains: `The newest design is 2026-12-03-code-standards/, with experiments.md`.
  9. **"### Verified" and "### Not verified":** each E1 to E4 result from Phase 1 becomes a row in "### Verified" with the machine and date. New rows in "### Not verified": the check under PowerShell 7 on Linux or macOS (out of scope: Windows only, Q3); adoption by a second, real project; any E1 to E4 part that Phase 1 skipped, with the reason.
  10. **"## Change log":** a new entry at the top, `### <build date>`, with bullets: the add command and what it writes; the check and its exit codes; the pointer in the shared block and the D2 exception in the global rules and `/sweep`; the setup prompt now holds 17 files, six scripts and the standards check.

#### 8. `tests/standards-dotnet/bite-proof.ps1` (Create)

* **Type / Scope**: repeatable bite proof (R7), written and run in Phase 3.
* **Proposed Changes**: Windows PowerShell 5.1 script taking `-WorkDir <folder outside the repo>`. It finds the add command at `Join-Path $PSScriptRoot '..\..\profile\scripts\project-standards.mjs'`. It builds a base solution once: `dotnet new sln -n Bite`, `dotnet new classlib -n Lib -o src/Lib`, `dotnet sln add`, delete `Class1.cs`, run the add command, write `src/Lib/Case.cs` from template T below. For each case in the table it copies the base to a new case folder **without any `bin/` or `obj/` folder** (so no case reads an assembly left by another), applies the setup, runs the check, and asserts the exit code and that each expected line appears. Lines are matched up to and including the tool code; the message text after it comes from the SDK and is not asserted. It prints `PASS <case>` or `FAIL <case>: <what differed>` and exits non-zero on any failure. The scoped-mode cases (S01 to S14) need `git` on `PATH`; without it the script prints `SKIP S<nn>: git not found` and exits non-zero, so a run without git is never reported as a full pass. Case X13 starts a second PowerShell process. Run when the pack or the SDK pin changes.

##### Bite-proof cases

**Two phases, two kinds of assertion.** The check does not exist in Phase 1, so Phase 1 cannot assert check output. In Phase 1 (E1, E3, by hand) each case's setup is applied and the code is built with the check's build arguments:

```text
dotnet msbuild <entry> -t:StdListRefs -nologo -p:StdCheckOut=<case>\standards\.check-out\refs <props>
dotnet build <entry> --no-incremental -nologo -p:StdCheckOut=<case>\standards\.check-out <props>
<props> = -p:CustomAfterMicrosoftCommonTargets=<case>\standards\dotnet\StdCheck.targets
          -p:CustomAfterMicrosoftCommonCrossTargetingTargets=<case>\standards\dotnet\StdCheck.targets
```

plus, for C cases, the canary build from step 4. Phase 1 records the **Phase 1 observation**: the SARIF results and dump lines the check will read. In Phase 3 the bite-proof script asserts the "Expected line(s)" and "Exit" columns against the real check. Phase 1 observations by table:

- **B (rules):** each expected rule line has a SARIF result with that code at level `error` at that file, line and column; B03b, B03d, B05b and B05c have no IDE1006 result for the named file; the B05c test project's dump has a `globalconfig=` line for `standards/dotnet/standards.tests.globalconfig`, and the B05d project's dump has none.
- **G (gate-off):** the "Phase 1 observation" column.
- **W (waivers):** W01 to W04: IDE0055 at level `note` in the project log and in the canary log. W05 to W12 are Phase 3 only (they test the check's waiver logic).
- **X (other):** the "Phase 1 observation" column.
- **C (canary):** the canary built by hand: C01 and C06 have every mapped code at `error` and no `CS` result; C02 has no IDE0040 result; C05 has no result in `Canary.cs` in the root project's log and no duplicate-type error. C03 and C04 are Phase 3 only.
- **S (scoped):** Phase 3 only. Their Phase 1 part is E1 (k).

Template T (`src/Lib/Case.cs`, the clean file every case starts from):

```csharp
namespace Lib;

public class Case
{
    public int Id { get; set; }
}
```

"Line 3" and "line 5" below mean those lines of T. "Method M" means line 5 is replaced by the lines given, so the following line numbers count from the new text. Line, column and level values are expected values **(unverified, E1)**; Phase 1 corrects them from the real output before the script is written. Project `STD-GATE-OFF` lines carry the TFM list after the project path (`[net10.0]`). Every case runs in full mode unless it names `-Changed` or `-Project`, and every case also builds the canary (step 4) and tests it (step 9); a case that changes a root-level setting therefore also expects a canary line.

**The base and the eleven rules**

| # | Case | Setup | Expected line(s) | Exit |
|---|---|---|---|---|
| B00 | Clean base | none | `RESULT: PASS 0 violations` | 0 |
| B01 | STD-NAME-001 | line 3: `public class orderService` | `STD-NAME src/Lib/Case.cs:3:14 IDE1006` | 1 |
| B02 | STD-NAME-002 | line 3: `public interface Repository`; delete line 5 | `STD-NAME src/Lib/Case.cs:3:18 IDE1006` | 1 |
| B03 | STD-NAME-003 | line 5: `    private int count;` | `STD-NAME src/Lib/Case.cs:5:17 IDE1006` | 1 |
| B03b | STD-NAME-003, const excluded | line 5: `    private const int MaxCount = 1;` | no `STD-NAME` line; `RESULT: PASS` | 0 |
| B03c | STD-NAME-001, private `static readonly` is PascalCase (Q1, E1 m) | line 5: `    private static readonly int _cache = 1;` | `STD-NAME src/Lib/Case.cs:5:33 IDE1006` | 1 |
| B03d | STD-NAME-003 does not apply to private `static readonly` (Q1, E1 m) | line 5: `    private static readonly int Cache = 1;` | no `STD-NAME` line; `RESULT: PASS` | 0 |
| B04 | STD-NAME-004 | line 5: `    public int Twice(int Value) => Value * 2;` | `STD-NAME src/Lib/Case.cs:5:26 IDE1006` | 1 |
| B05 | STD-NAME-005 | line 5: `    public async System.Threading.Tasks.Task Load() => await System.Threading.Tasks.Task.Yield();` | `STD-NAME src/Lib/Case.cs:5:46 IDE1006` | 1 |
| B05b | STD-NAME-005, `Main` excluded | add console project `src/App` with `Program.cs` holding `internal static class Program` and `private static async System.Threading.Tasks.Task Main()` | no `STD-NAME` line for `Program.cs` | 0 |
| B05c | STD-NAME-005, test project exempt (Q1, E1 n) | add `dotnet new xunit -o tests/Lib.Tests` to the solution; delete its `UnitTest1.cs`; add `tests/Lib.Tests/LoadTests.cs`: `namespace Lib.Tests;` / (blank) / `public class LoadTests` / `{` / `    [Xunit.Fact]` / `    public async System.Threading.Tasks.Task Loads() => await System.Threading.Tasks.Task.Yield();` / `}` | no `STD-NAME` line for `LoadTests.cs`; `RESULT: PASS` (if the template leaves other hits, Phase 1 records them and the setup removes them) | 0 |
| B05d | STD-NAME-005, same method in a non-test project fails (Q1, E1 n) | add `dotnet new classlib -o src/NotTests` to the solution, delete its `Class1.cs`, add a `PackageReference` to `xunit` (not Microsoft.NET.Test.Sdk, so `IsTestProject` stays unset), and add `src/NotTests/LoadTests.cs` with the B05c text and `namespace NotTests;` | `STD-NAME src/NotTests/LoadTests.cs:6:46 IDE1006` | 1 |
| B06 | STD-FMT-001 | line 5 indented 8 spaces instead of 4 | `STD-FMT-001 src/Lib/Case.cs:5:1 IDE0055` | 1 |
| B07 | STD-USING-001 | insert `using System.Text;` and a blank line above line 1 | `STD-USING-001 src/Lib/Case.cs:1:1 IDE0005` | 1 |
| B08 | STD-STYLE-001 | method M: `    public int Abs(int x)` / `    {` / `        if (x < 0)` / `            return -x;` / `        return x;` / `    }` | `STD-STYLE-001 src/Lib/Case.cs:7:9 IDE0011` | 1 |
| B09 | STD-STYLE-002, IDE0008 | method M: `    public int One()` / `    {` / `        var n = 1;` / `        return n;` / `    }` | `STD-STYLE-002 src/Lib/Case.cs:7:9 IDE0008` | 1 |
| B09b | STD-STYLE-002, IDE0007 | method M: `    public int Len()` / `    {` / `        System.Text.StringBuilder b = new System.Text.StringBuilder();` / `        return b.Length;` / `    }` | `STD-STYLE-002 src/Lib/Case.cs:7:9 IDE0007` | 1 |
| B10 | STD-STYLE-003 | whole file: `namespace Lib` / `{` / `    public class Case` / `    {` / `    }` / `}` | `STD-STYLE-003 src/Lib/Case.cs:1:1 IDE0161` | 1 |
| B11 | STD-STYLE-004 | line 3: `class Case` | `STD-STYLE-004 src/Lib/Case.cs:3:7 IDE0040` | 1 |

**Gate-off cases (E3)**

| # | Case | Setup | Phase 1 observation | Expected line(s) (Phase 3) | Exit |
|---|---|---|---|---|---|
| G01 | Gate off in `.csproj` | `src/Lib/Lib.csproj`: `<EnforceCodeStyleInBuild>false</EnforceCodeStyleInBuild>` | dump: `EnforceCodeStyleInBuild=false` | `STD-GATE-OFF src/Lib/Lib.csproj [net10.0] EnforceCodeStyleInBuild=false` | 1 |
| G02 | Environment variable cannot switch the gate off | `$env:EnforceCodeStyleInBuild = 'false'` for the check run | dump: `EnforceCodeStyleInBuild=true` (the property in `Standards.props` overrides the environment) | as B00: `RESULT: PASS 0 violations`, no `STD-GATE-OFF` line. If Phase 1 shows `false`, the expected line becomes as G01 and README item 6 drops its sentence | 0 |
| G03 | Gate off in `Directory.Build.rsp` | root `Directory.Build.rsp`: `-p:EnforceCodeStyleInBuild=false` | dump: `EnforceCodeStyleInBuild=false` | as G01 | 1 |
| G04 | `RunAnalyzersDuringBuild=false` | in `Lib.csproj` | dump: `RunAnalyzersDuringBuild=false` | `STD-GATE-OFF src/Lib/Lib.csproj [net10.0] RunAnalyzersDuringBuild=false` | 1 |
| G05 | `RunAnalyzers=false` | in `Lib.csproj` | dump: `RunAnalyzers=false` | `STD-GATE-OFF src/Lib/Lib.csproj [net10.0] RunAnalyzers=false` | 1 |
| G06 | Mapped code in `NoWarn` | `Lib.csproj`: `<NoWarn>$(NoWarn);IDE1006</NoWarn>` | dump: `NoWarn=` holds `IDE1006` | `STD-WAIVER-MISSING STD-NAME src/Lib/Lib.csproj#NoWarn IDE1006 (department: not listed)`; `  to waive: STD-NAME \| src/Lib/Lib.csproj#NoWarn \|` | 1 |
| G07 | Mapped code in `WarningsNotAsErrors` | `Lib.csproj`: `<WarningsNotAsErrors>IDE0011</WarningsNotAsErrors>` | dump: `WarningsNotAsErrors=IDE0011` | `STD-WAIVER-MISSING STD-STYLE-001 src/Lib/Lib.csproj#WarningsNotAsErrors IDE0011 (department: not listed)` | 1 |
| G08 | Severity lowered in `.editorconfig` | root `.editorconfig`: `[*.cs]` / `dotnet_diagnostic.IDE1006.severity = warning` | dump: an `editorconfig=` line for the root `.editorconfig`, in the project's and the canary's dump; canary log: IDE1006 at `warning` | `STD-WAIVER-MISSING STD-NAME .editorconfig#[*.cs] dotnet_diagnostic.ide1006.severity=warning`; `STD-GATE-OFF canary IDE1006 level=warning` | 1 |
| G09 | Severity lowered in project `.globalconfig` | `src/Lib/.globalconfig`: `is_global = true` / `dotnet_diagnostic.IDE1006.severity = warning` | dump: a `globalconfig=` line for `src/Lib/.globalconfig` (E3 f) | `STD-WAIVER-MISSING STD-NAME src/Lib/.globalconfig#global dotnet_diagnostic.ide1006.severity=warning`; no canary line | 1 |
| G10 | `#pragma` suppression | B01 code with `#pragma warning disable IDE1006` above line 3 | SARIF: IDE1006 at 3:14 with `suppressions` (E3 e) | `STD-WAIVER-MISSING STD-NAME src/Lib/Case.cs#suppress IDE1006 1 suppressed (first at 4:14)` (line moves down by the pragma line); `  to waive: STD-NAME \| src/Lib/Case.cs#suppress \|` | 1 |
| G11 | `[SuppressMessage]` suppression | B01 code with `[System.Diagnostics.CodeAnalysis.SuppressMessage("Style", "IDE1006")]` above line 3 | as G10 | `STD-WAIVER-MISSING STD-NAME src/Lib/Case.cs#suppress IDE1006 1 suppressed` | 1 |
| G12 | `GenerateDocumentationFile=false` | in `Lib.csproj` | dump: `GenerateDocumentationFile=false` | `STD-GATE-OFF src/Lib/Lib.csproj [net10.0] GenerateDocumentationFile=false (STD-USING-001 not enforced)` | 1 |
| G13 | Option value changed | root `.editorconfig`: `[*.cs]` / `csharp_style_namespace_declarations = block_scoped` | dump lists the root `.editorconfig`; canary log: no IDE0161 | `STD-WAIVER-MISSING STD-STYLE-003 .editorconfig#[*.cs] csharp_style_namespace_declarations=block_scoped`; `STD-GATE-OFF canary IDE0161 level=missing` | 1 |
| G14 | Department file edited | in `standards/dotnet/standards.globalconfig`: `dotnet_diagnostic.IDE0011.severity = warning` | canary log: IDE0011 at `warning` | `STD-WAIVER-MISSING STD-STYLE-001 standards/dotnet/standards.globalconfig#global dotnet_diagnostic.ide0011.severity=warning`; `STD-GATE-OFF canary IDE0011 level=warning` | 1 |
| G15 | Bulk key lowers rules | B08 code; root `.editorconfig`: `[*.cs]` / `dotnet_analyzer_diagnostic.category-Style.severity = suggestion` | SARIF: level of IDE0011 at 7:9 (`note` if the bulk key won, `error` if the specific key won; record which); canary log: levels of all mapped codes; each mapped code's category (E3 g) | one `STD-WAIVER-MISSING <rule> .editorconfig#[*.cs] dotnet_analyzer_diagnostic.category-style.severity=suggestion` line per mapped rule the key reaches (at least `STD-STYLE-001`); then either `STD-WAIVER-MISSING STD-STYLE-001 src/Lib/Case.cs:7:9 IDE0011 level=note` or `STD-STYLE-001 src/Lib/Case.cs:7:9 IDE0011`; a `STD-GATE-OFF canary <code> level=note` line for each code the canary shows lowered | 1 |
| G15b | Bulk key hides rules | as G15 with `= none` | canary log: no IDE0011 | the G15 deviation lines with `=none`; `STD-GATE-OFF canary IDE0011 level=missing` | 1 |
| G16 | Gate off for one TFM | `Lib.csproj` with `<TargetFrameworks>net10.0;net8.0</TargetFrameworks>` (two TFMs the pinned SDK can build) and `<PropertyGroup Condition="'$(TargetFramework)' == 'net8.0'"><EnforceCodeStyleInBuild>false</EnforceCodeStyleInBuild></PropertyGroup>`; clean code | two dumps: `tfm=net8.0` with `EnforceCodeStyleInBuild=false`, `tfm=net10.0` with `true` | `STD-GATE-OFF src/Lib/Lib.csproj [net8.0] EnforceCodeStyleInBuild=false` | 1 |
| G17 | Multi-target, violation in both | as G16 without the condition; B01 code | two SARIF logs, each with IDE1006 at 3:14 | one `STD-NAME src/Lib/Case.cs:3:14 IDE1006` line (merged) | 1 |
| G18 | Multi-language `.editorconfig` | root `.editorconfig`: `[*.json]` / `indent_size = 2` / `[*.{cs,vb}]` / `indent_size = 2` | dump lists the root `.editorconfig` | one `STD-WAIVER-MISSING STD-FMT-001 .editorconfig#[*.{cs,vb}] indent_size=2` line; none for `[*.json]` | 1 |
| G19 | Large SARIF | 100 files, each with 100 IDE0008 violations (10,000 results) | time and memory to read the log with `ConvertFrom-Json` under 5.1 (E3 d) | 10,000 `STD-STYLE-002` lines; `RESULT: FAIL 10000 violations`; time and memory recorded | 1 |
| G20 | Nested `Directory.Build.props` that does not chain | `src/Lib/Directory.Build.props` holding only `<Project></Project>` (it hides the root file, which imports `Standards.props`) | dump for `Lib`: `StandardsVersion=` empty, `EnforceCodeStyleInBuild=` empty, no `globalconfig=` line for `standards.globalconfig` | `STD-GATE-OFF src/Lib/Lib.csproj [net10.0] Standards.props not imported` (other `STD-GATE-OFF` lines for the same project may follow; record them) | 1 |

**Waivers and the ratchet**

| # | Case | Setup | Expected line(s) | Exit |
|---|---|---|---|---|
| W01 | Lowered rule, no waiver | B06 code; root `.editorconfig`: `[*.cs]` / `dotnet_diagnostic.IDE0055.severity = suggestion` | `STD-WAIVER-MISSING STD-FMT-001 .editorconfig#[*.cs] dotnet_diagnostic.ide0055.severity=suggestion`; `  to waive: STD-FMT-001 \| .editorconfig#[*.cs] \|`; `STD-WAIVER-MISSING STD-FMT-001 src/Lib/Case.cs:5:1 IDE0055 level=note`; `STD-GATE-OFF canary IDE0055 level=note` | 1 |
| W02 | Waiver path (the waived root-level lowering also reaches the canary) | W01 plus waiver `STD-FMT-001 \| .editorconfig#[*.cs] \| adoption backlog \| 2026-12-03 \| max=1` | `WAIVED STD-FMT-001 1 hits (max=1) waivers: .editorconfig#[*.cs]`; `note: canary IDE0055 level=note allowed by .editorconfig#[*.cs]`; no `STD-GATE-OFF canary` line; `RESULT: PASS` | 0 |
| W03 | Ratchet above max | W02 plus a second line indented 8 spaces | `STD-RATCHET STD-FMT-001 2 hits, max=1` | 1 |
| W04 | Ratchet below max | W02 with `max=5` | `note: lower max for STD-FMT-001 to 1`; `RESULT: PASS` | 0 |
| W05 | Unused waiver | B00 plus waiver for `STD-STYLE-003 \| .editorconfig#[*.cs]` | `note: unused waiver at line <n>`; `RESULT: PASS` | 0 |
| W06 | Malformed waiver | B00 plus line `STD-FMT-001 \| .editorconfig#[*.cs]` | `STD-WAIVER-INVALID standards/waivers.txt:<n>` | 1 |
| W07 | `max=` with a hiding severity | W02 with `= none` in `.editorconfig` | `STD-WAIVER-INVALID standards/waivers.txt:<n> max= needs a severity that reports (suggestion)` (canary line as W09's branches) | 1 |
| W08 | Scope normalisation | W02 with the waiver scope written `.EditorConfig#[*.cs]`; and a second run with `src\Lib\.editorconfig#[*.cs]` against a deviation in `src/Lib/.editorconfig` | both match; `RESULT: PASS` | 0 |
| W09 | Waived root-level option change (U3, catch) | root `.editorconfig`: `[*.cs]` / `csharp_style_namespace_declarations = block_scoped`; waiver `STD-STYLE-003 \| .editorconfig#[*.cs] \| team choice \| 2026-12-03` | no `STD-WAIVER-MISSING` line. `STD-GATE-OFF canary IDE0161 level=missing (hidden by waived .editorconfig#[*.cs])`; `RESULT: FAIL 1 violations`. | 1 |
| W10 | Waiver without `max=` for a lowering (U2) | W02 without ` \| max=1` | `STD-WAIVER-INVALID standards/waivers.txt:<n> max= is required for a waiver that lowers a severity`. | 1 |
| W11 | Waived bulk key | G15 setup with the B08 code fixed; one waiver per rule printed by G15, each `\| .editorconfig#[*.cs] \| bulk \| 2026-12-03 \| max=0` | `WAIVED` lines with `0 hits (max=0)` for those rules; a `note: canary <code> level=note allowed by .editorconfig#[*.cs]` line per lowered canary code; `RESULT: PASS` | 0 |
| W12 | A waiver used only by a suppression is not "unused" | G10 setup plus waiver `STD-NAME \| src/Lib/Case.cs#suppress \| generated name \| 2026-12-03 \| max=1` | `WAIVED STD-NAME 1 hits (max=1) waivers: src/Lib/Case.cs#suppress`; no `note: unused waiver` line; `RESULT: PASS` | 0 |

**Other cases**

| # | Case | Setup | Phase 1 observation | Expected line(s) (Phase 3) | Exit |
|---|---|---|---|---|---|
| X01 | Compile error | line 5: `    public int Id { get; set; ` (missing `}`) | SARIF or build output: `CS1513` error | `BUILD-ERROR CS1513 src/Lib/Case.cs:`; `NOT RUN: 1 compiler errors outside the standard; results are incomplete` | 2 |
| X02 | No `dotnet` on `PATH` | run the check with `PATH` stripped of the dotnet folder | Phase 3 only | `standards 1.0.0 \| .NET SDK not found \|`; `NOT RUN: dotnet not found` | 2 |
| X03 | Library and consumer (D6) | add classlib `src/App` with a `ProjectReference` to `src/Lib`; B01 code in Lib | refs file for `App` lists `Lib`; no dump or SARIF for `App`; `App`'s build output shows `CS0006` or no compile (record which) | `STD-NAME src/Lib/Case.cs:3:14 IDE1006` and `BLOCKED src/App/App.csproj by violations in src/Lib/Lib.csproj (not checked)`; no `NOT RUN` and no `BUILD-ERROR CS0006` line | 1 |
| X03b | Three-project chain | add classlibs `src/Core` (`ProjectReference` to `src/Lib`) and `src/Api` (`ProjectReference` to `src/Core` only); B01 code in Lib | refs files: `Api -> Core`, `Core -> Lib`; no dump for `Core` or `Api` | `STD-NAME src/Lib/Case.cs:3:14 IDE1006`; `BLOCKED src/Core/Core.csproj by violations in src/Lib/Lib.csproj (not checked)`; `BLOCKED src/Api/Api.csproj by violations in src/Lib/Lib.csproj (not checked)`; `RESULT: FAIL 3 violations` | 1 |
| X04 | `TreatWarningsAsErrors` project with backlog waiver | W02 setup plus `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>` in `Lib.csproj` | SARIF: IDE0055 at `note`; no `CS1591` result | `WAIVED STD-FMT-001 1 hits (max=1)`; no `BUILD-ERROR` for `CS1591` or other XML-doc codes; `RESULT: PASS` | 0 |
| X04b | TWAE project that drops the pack's `NoWarn` | X04 plus `<NoWarn>CS0618</NoWarn>` (no `$(NoWarn)`) | SARIF: `CS1591` error | `BUILD-ERROR CS1591 src/Lib/Case.cs:`; `NOT RUN:` (Risk 7; if Phase 1 applied the `Standards.targets` fallback, expected is as X04) | 2 |
| X05 | Path with a space | the base built under `<WorkDir>\with space\`; run B00 and B01 there | the B00 and B01 observations, with dumps and logs written under the spaced path | same lines as B00 and B01 | 0, 1 |
| X06 | Unmapped IDE code raised by the project | root `.editorconfig`: `[*.cs]` / `dotnet_diagnostic.IDE0003.severity = error`; line 5 plus a method that uses `this.Id` | SARIF: IDE0003 at `error` | `STD-UNMAPPED IDE0003 src/Lib/Case.cs:`; no canary line for IDE0003 (unmapped codes in the canary are ignored) | 1 |
| X07 | Non-IDE analyzer error | root `.editorconfig`: `[*.cs]` / `dotnet_diagnostic.CA1822.severity = error`; an instance method that uses no instance data | SARIF: CA1822 at `error` | `STD-UNMAPPED CA1822 src/Lib/Case.cs:` | 1 |
| X08 | NuGet audit (E4) | a package version with a published advisory | build output: `NU190x` warning | `ignored: <n> warnings outside the standard`; `RESULT: PASS` | 0 |
| X09 | `webapi` template (CUJ 1) | add `dotnet new webapi -o src/Api`, run `dotnet format` | SARIF for `Api`: mapped results left after `dotnet format` | `RESULT: PASS` (if not, record which hits `dotnet format` left; CUJ 1 is corrected) | 0 |
| X10 | Project sets its own `ErrorLog` | `Lib.csproj`: `<ErrorLog>own.sarif</ErrorLog>` | the log exists at the dump's `sarif=` path; `own.sarif` is not written | as B00 (the dump target replaces the project's `ErrorLog` in the check run) | 0 |
| X11 | Non-`.cs` section only | root `.editorconfig`: `[*.json]` / `indent_size = 2` | Phase 3 only | no `STD-WAIVER-MISSING` line; `RESULT: PASS` | 0 |
| X12 | Two projects with the same name | `src/A/Lib/Lib.csproj` and `src/B/Lib/Lib.csproj`, B01 code in the second | two SARIF logs with different hashes in their names | `STD-NAME src/B/Lib/Case.cs:3:14 IDE1006`; two logs with different hashes | 1 |
| X13 | Concurrent runs | B00; start one check in a second PowerShell process; once `standards/.check-out.lock` is held (the script polls by trying to open it), run a second check in the same folder | Phase 3 only | second run: `NOT RUN: another check is running in <case> (standards/.check-out.lock is held)`, exit 2, and `standards/.check-out/` is not touched by it; first run: as B00, exit 0 | 2, then 0 |

**The canary**

| # | Case | Setup | Expected line(s) | Exit |
|---|---|---|---|---|
| C01 | Canary covers every mapped code | B00 | no `STD-GATE-OFF canary` line (a mapped code with no violation in `Canary.cs.txt` would print `level=missing`); `RESULT: PASS` | 0 |
| C02 | Severity lowered for the whole repo | root `.editorconfig`: `[*]` / `dotnet_diagnostic.IDE0040.severity = none` | `STD-WAIVER-MISSING STD-STYLE-004 .editorconfig#[*] dotnet_diagnostic.ide0040.severity=none` and `STD-GATE-OFF canary IDE0040 level=missing` | 1 |
| C03 | Clean-up | B00 | after the run, `standards/.check-out/canary/` and `standards/.check-out/canary-log/` do not exist | 0 |
| C04 | Stray copy from an aborted run | B00 plus a leftover `standards/.check-out/canary/Canary.csproj` and `Canary.cs` holding a compile error, created before the run | as B00; the leftover is gone after the run | 0 |
| C05 | Project file at the repo root | a new case folder, not the base: an empty folder, `dotnet new classlib -n Bite -o .`, delete `Class1.cs`, template T as `Case.cs` at the root, then the add command. The root holds exactly one entry file, `Bite.csproj` (no `.sln`, no `src/`), so step 2 picks it | as B00: no duplicate type and no `Canary.cs` result in the root project's log (`DefaultItemExcludes`); `RESULT: PASS` | 0 |
| C06 | Host raises warnings to errors | B00; the case folder's `Directory.Build.props` gains, after the import, `<PropertyGroup><TreatWarningsAsErrors>true</TreatWarningsAsErrors><WarningsAsErrors>nullable</WarningsAsErrors><Nullable>enable</Nullable></PropertyGroup>`; a second run adds a root `Directory.Build.rsp` with `-p:TreatWarningsAsErrors=true` | both runs as B00: no `NOT RUN: pack error: canary does not compile` line and no `STD-GATE-OFF canary` line | 0 |

**Scoped mode (D7)**

Setup for S cases (unless the row says otherwise): the base plus classlib `src/App` with a `ProjectReference` to `src/Lib` and an unrelated classlib `src/Other`, all in the solution; `git init`, then commit everything. No `origin` exists, so the base is `HEAD` and every `-Changed` run prints `warning: no origin/HEAD, origin/main or origin/master; base is HEAD, so committed changes are not checked` after the first line (asserted in S01; S14 covers the case with an `origin`). These cases are Phase 3 only. A scoped pass exits 3 (U1).

| # | Case | Setup | Expected line(s) | Exit |
|---|---|---|---|---|
| S01 | Change in a library scopes the library and its consumer | B01 code in `src/Lib/Case.cs` (not committed); run with `-Changed` | first line ends in `mode: scoped -Changed from <sha> (2 of 3 projects)`; `warning: no origin/HEAD, origin/main or origin/master; base is HEAD, so committed changes are not checked`; `STD-NAME src/Lib/Case.cs:3:14 IDE1006`; `BLOCKED src/App/App.csproj by violations in src/Lib/Lib.csproj (not checked)`; `RESULT: FAIL (scope: 2 of 3 projects) 2 violations`; no line for `src/Other` | 1 |
| S02 | Scoped PASS line format | a clean change in `src/App/` (add a public property); run with `-Changed` | `RESULT: PASS (scope: 1 of 3 projects) 0 violations \|`; no line starting `RESULT: PASS 0 violations` | 3 |
| S03 | Config change forces full mode | B01 code in `src/Lib/Case.cs` and a new root `.editorconfig` with one `[*.json]` section; run with `-Changed` | first line ends in `mode: full (forced: .editorconfig changed)`; `RESULT: FAIL 2 violations` (no scope suffix) | 1 |
| S04 | Build file outside every project forces full mode | a new `Shared/Common.cs` at the root, linked into `src/Lib` with `<Compile Include="..\..\Shared\Common.cs" />` committed beforehand, then changed; run with `-Changed` | first line ends in `mode: full (forced: Shared/Common.cs changed)` | 0 |
| S05 | `-Changed` without git | S02 setup; run with `PATH` stripped of the git folder | `NOT RUN: -Changed needs git:` | 2 |
| S06 | `-Changed` with nothing changed | the committed setup; run with `-Changed` | `NOT RUN: no changed build files since` | 2 |
| S07 | `-Project` names exactly one project | B01 code in `src/Lib/Case.cs`; run with `-Project src/Other/Other.csproj` | `RESULT: PASS (scope: 1 of 3 projects) 0 violations \|` (Lib is not in scope) | 3 |
| S08 | The canary runs in scoped mode | commit a root `.editorconfig` holding the C02 lines, then make a clean change in `src/Other/`; run with `-Changed` | `STD-WAIVER-MISSING STD-STYLE-004 .editorconfig#[*] dotnet_diagnostic.ide0040.severity=none`; `STD-GATE-OFF canary IDE0040 level=missing`; `RESULT: FAIL (scope: 1 of 3 projects) 2 violations` | 1 |
| S09 | Bad parameters | `-Project src/Lib/Lib.csproj -Changed`; then `-Base HEAD` alone | `NOT RUN:` in both runs | 2 |
| S10 | Monorepo: root below the git top level | a case folder `repo/` with `git init`; the base solution goes into `repo/app/` (the root is `repo/app/`); `repo/.editorconfig` holds `[*.cs]` / `dotnet_diagnostic.IDE0040.severity = suggestion`; `repo/app/standards/waivers.txt` holds `STD-STYLE-004 \| ../.editorconfig#[*.cs] \| monorepo default \| 2026-12-03 \| max=0`; commit everything. Run 1: full check. Run 2: change `repo/docs/notes.md` and `repo/tools/Tool.cs` (outside the root) and add a public property in `repo/app/src/Lib/Case.cs`; run with `-Changed`. Run 3: commit, then add a comment line to `repo/.editorconfig`; run with `-Changed` | run 1: `WAIVED STD-STYLE-004 0 hits (max=0) waivers: ../.editorconfig#[*.cs]`, `note: canary IDE0040 level=note allowed by ../.editorconfig#[*.cs]`, `RESULT: PASS`, exit 0. Run 2: first line ends in `(1 of 1 projects)`; no line for `repo/docs` or `repo/tools`; scoped PASS line. Run 3: first line ends in `mode: full (forced: ../.editorconfig changed)`, exit 0 | 0; run 2 as S02 (exit 3); 0 |
| S11 | Chain in scoped mode with a stale library | X03b setup committed with clean code; run `dotnet build` once, so `bin/` holds a good `Lib.dll`; then B01 code in `src/Lib/Case.cs`; run with `-Changed` | first line ends in `(3 of 3 projects)`; `STD-NAME src/Lib/Case.cs:3:14 IDE1006`; `BLOCKED src/Core/Core.csproj by violations in src/Lib/Lib.csproj (not checked)`; `BLOCKED src/Api/Api.csproj by violations in src/Lib/Lib.csproj (not checked)`; no `BUILD-ERROR` and no `NOT RUN` line; `RESULT: FAIL (scope: 3 of 3 projects) 3 violations` | 1 |
| S12 | Only build files count | run 1: change only the root `README.md` (committed beforehand); run 2: also add a public property in `src/Other/` | run 1: `ignored: 1 changed files that do not affect the build`; `NOT RUN: no changed build files since`; exit 2. Run 2: the same `ignored:` line; first line ends in `scoped -Changed from <sha> (1 of 3 projects)` (not forced to full) | 2; run 2 as S02 (exit 3) |
| S13 | A rename is two paths | `git mv src/Lib/Case.cs src/Other/Case.cs` (not committed); run with `-Changed` | first line ends in `(3 of 3 projects)` (old path in `Lib`, new path in `Other`, `App` as a dependent of `Lib`) | as S02 (exit 3) |
| S14 | Base from `origin/main` | a bare repo as `origin`; `git push origin HEAD:main`; `git fetch` (so `origin/main` exists and `origin/HEAD` does not); then commit a clean change in `src/Other/` locally; run with `-Changed` | no `warning:` line; first line ends in `scoped -Changed from <sha of the pushed commit> (1 of 3 projects)` | as S02 (exit 3) |

#### 9. `docs/designs/2026-12-03-code-standards/experiments.md` (Create)

* **Type / Scope**: evidence.
* **Proposed Changes**: written in Phase 1 with the real output of E1 to E4 and the Phase 1 observation of every bite-proof case that is not marked Phase 3 only (SARIF and dump excerpts, not check output), including the corrected line, column and level values and the E3 observations (a) to (g). Phase 3 appends the bite-proof script's output.

#### 10. `profile/standards/dotnet/check.ps1` (Create)

* **Type / Scope**: the check as a real file (D8). Installed to `~/.claude/standards/dotnet/check.ps1` by the setup prompt; copied into each project as `standards/check.ps1` by the add command.
* **Proposed Changes**: as in [The check](#the-check-standardscheckps1), with the parameters and functions listed under file 1. ASCII only; Windows PowerShell 5.1 syntax; must parse with 0 errors under 5.1. Phase 2 creates it as a one-line placeholder comment; Phase 3 replaces it.

### Verification Plan

* **Experiments**: Phase 1, E1 to E4, real output recorded in `experiments.md`.
* **Syntax**: `node --check profile/scripts/project-standards.mjs` and `node --check profile/scripts/project-scaffold.mjs`. Take `profile/standards/dotnet/check.ps1` and parse it with Windows PowerShell 5.1: `powershell -NoProfile -Command "$e = $null; $null = [System.Management.Automation.Language.Parser]::ParseFile('<path>', [ref]$null, [ref]$e); $e.Count"` must print `0`. Confirm the file is ASCII only.
* **Add command**: on a new empty folder, creates every file listed in file 1 (including `standards/dotnet/StdCheck.targets`, `standards/dotnet/standards.tests.globalconfig`, both canary files and `standards/.gitignore` with its two lines) and prints next steps. Run again: creates nothing and prints no `created:` line. Run with a `Standards.props` whose `StandardsVersion` is changed to `0.9.0`: writes nothing and prints the "upgrading is not supported yet" line. On a folder with a foreign `standards/`: writes nothing. On a folder with an existing `Directory.Build.props`, `global.json`, `CLAUDE.md` and `.hermes.md`: edits none of them, prints the import line, the SDK block and the pointer line. On a new folder, `global.json` holds `"version": "10.0.100"` and `"rollForward": "latestPatch"`, also on a machine without `dotnet`.
* **Pointer consistency**: `node build-prompt.mjs` throws if the two `STANDARDS_POINTER` lines differ; confirm by changing one character in a copy and seeing the error.
* **Scaffold**: scaffold a new empty folder; `CLAUDE.md` and `.hermes.md` both contain the pointer inside the shared block; `node project-scaffold.mjs --check-rules <folder>` prints nothing.
* **Check, end to end**: Phase 1 records the Phase 1 observation of each bite-proof case by hand; Phase 3 runs `tests/standards-dotnet/bite-proof.ps1`, which must report PASS for every case in [Bite-proof cases](#bite-proof-cases) (with the U1 to U3 decisions), on the Phase 1 machine.
* **Setup prompt**: `node build-prompt.mjs` succeeds and reports 17 files, with `check.ps1` as File 16.

--------------------------------------------------------------------------------

*Drafted with EGM*
