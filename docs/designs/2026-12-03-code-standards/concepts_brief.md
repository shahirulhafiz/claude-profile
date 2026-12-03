# Department code standards foundation

* **Author:** Shahirul Hafiz sapri
* **Date:** 2026-12-03 (round 2, after two cold brainstorm reviews)

## Overview

A department-wide code standards foundation, kept in this profile repo, that any project can adopt. The goal: every developer and every agent (Claude Code or Hermes) works to the same standard, and when something is wrong anyone can name the rule that was broken and the file and line where it happened.

The foundation has four layers:

1. **Standards docs.** Plain Markdown under `standards/` in each project. Every rule has a stable ID such as `STD-NAME-003`. These docs are the source of truth for every person and every agent.
2. **A stack pack.** Configs that make the tools enforce the rules. .NET is the first and only pack in this build; the layout lets other stacks be added later.
3. **One check command per project.** It builds the code, reports each problem as `rule ID, file:line`, says when the gate has been switched off, and never reports a pass when it did not run.
4. **A thin agent layer.** One conditional pointer in the shared rules block that Claude Code and Hermes both read.

## Analysis

Round 1 (scope, contradictions, codebase facts) moved stack files out of the session-start hook and made the build the gate. Round 2 read this brief cold and checked it against the code and the .NET docs. What changed:

**The department base and the project's overrides are now separate files.** Round 1 put the tagged severities in `.editorconfig`, which is also the file a project edits to override. Every allowed override would then look like tampering, and a repo with its own `.editorconfig` would get no rule map at all. Now:
- The department severities, each with a `# STD-...` tag, live in `standards/dotnet/standards.globalconfig` (`is_global = true`, with a `global_level` so analyzer packages that ship their own global config do not collide).
- `standards/dotnet/Standards.props` wires that file in (`GlobalAnalyzerConfigFiles`) and turns on `EnforceCodeStyleInBuild`.
- Adoption is one `<Import>` line in the project's own `Directory.Build.props`. The add command creates that file if missing; if it exists, the command prints the line to add instead of editing it. This also works for repos that already have a `Directory.Build.props`, which MSBuild would otherwise stop at.
- The project overrides through its own `.editorconfig` (it wins over a global config for the same key, per Microsoft's analyzer configuration docs) and its own props file. Neither is a department file.

**No blanket "warnings as errors".** `TreatWarningsAsErrors` would also fail builds on nullable warnings, obsolete APIs and NuGet security advisories (on by default since the .NET 8 SDK), so an unchanged commit could stop building the day an advisory is published, and existing projects would fail on day one. Instead, each department rule is set to `error` in the global config. Existing projects adopt with a ratchet: run `dotnet format` to fix what it can, lower each rule that still has hits to `warning`, and record it in the waivers file as adoption backlog with its hit count.

**The build gate can be switched off, so the check watches for that.** A command-line property, a `.csproj` setting or a project props file can turn `EnforceCodeStyleInBuild` off or lower a severity. The check reads the effective values (`dotnet msbuild -getProperty:...`) and reports `STD-GATE-OFF`. It compares lowered severities with the waivers file and reports `STD-WAIVER-MISSING` for any deviation not listed there. So deviations are allowed, but they can't be hidden.

**The check reads structured build output.** It runs `dotnet build --no-incremental` with a SARIF error log, which gives rule code, file, line and column without parsing console text. `--no-incremental` matters: an incremental build doesn't report problems again for projects that weren't recompiled, so the check would pass falsely. With code style enforced in the build, formatting (IDE0055) already reports there, so `dotnet format` is the fixer developers run, not a second check. Duplicates from multi-targeted projects are merged.

**Rule IDs map to tool codes, with stated limits.** The check translates tool codes through the `# STD-...` tags in the global config. One tool code can cover several rules (IDE1006 covers all naming rules and its message does not say which), so such rules share a group ID such as `STD-NAME`. That is the most exact answer the tools allow. A code with no tag prints as `STD-UNMAPPED <code>`, never dropped.

**Same result on every machine.** The pack ships a `global.json` SDK pin, because the set of IDE rules depends on the SDK version. The check prints the SDK version and the standards version on its first line.

**The pack has its own script.** The scaffold's argument parser treats every non-flag argument as a folder (`project-scaffold.mjs:275`) and always runs the full scaffold. So the pack goes into a new `profile/scripts/project-standards.mjs` (`add dotnet <folder>`), which keeps the scaffold's "never overwrites" promise intact. Pack files are embedded as strings in that script, as the scaffold already does (`project-scaffold.mjs:51-136`), so `build-prompt.mjs` needs only one new part. `standards` is added to the scaffold's foreign-folder sentinel (`:166`) so a project's own `standards/` folder is never filled silently.

**The pointer reaches both agents.** The shared block template gains one conditional line: if `standards/` exists, follow it and run its check before calling work done. New projects get it at first run. For existing projects the add command prints the line to paste into both `CLAUDE.md` and `.hermes.md`; it edits neither, so `--check-rules` stays quiet. Judgment rules (no tool can check them) live in `standards/*.md` too, so Hermes sees them through the same pointer.

**Standards and "follow the app".** The shared block and the global `CLAUDE.md` say: when notes disagree with the app, follow the app. `/sweep` applies the same test (`profile/skills/sweep/SKILL.md:25`). For standards that's backwards: code that breaks a standard is a violation, not proof that the standard is out of date. This needs an explicit exception (decision D2).

**Codebase constraints confirmed by both reviews.** `build-prompt.mjs:12-28` is a fixed parts list; `session-brief.mjs:60` only passes lines starting "Project rules out of sync"; the settings merge (`project-scaffold.mjs:221-240`) only merges `permissions.deny` and is skipped when `archive/` is foreign; the briefing needs `memory/index.md` (`session-brief.mjs:68`). The harness-lessons proposal that also adds a check line to the shared block is an unapproved draft (`2026-12-01-harness-lessons-proposal.md:3`), so this design owns the check-command wording and that proposal adopts it if approved later.

## Experiments the draft must run before relying on them

1. **Bite proof:** one deliberate violation per rule group fails `dotnet build` with the pack on, and the check names its rule ID.
2. **Global config reach:** naming rules, option values (`var` preference) and formatting options set only in the global config are honoured by `dotnet build`, `dotnet format` and Visual Studio; then the same keys overridden in `.editorconfig`. If formatting options are ignored outside `.editorconfig`, the fallback is to ship those few options in a starter `.editorconfig` the project owns.
3. **Gate-off detection:** `-p:EnforceCodeStyleInBuild=false` and a lowered severity are both reported.
4. **NuGet audit** does not fail the build under the chosen settings.

## Goals vs. Non-Goals

* **In-Scope Goals (core):**
  - `standards/*.md` with rule IDs, owned by the department, including judgment rules.
  - .NET pack: `standards.globalconfig` with tagged severities, `Standards.props`, `global.json`, waivers file with a fixed line format (rule ID, path scope, reason, date).
  - Check command: SARIF-based, `STD-GATE-OFF`, `STD-WAIVER-MISSING`, `STD-UNMAPPED`, `NOT RUN: <reason>`; fixed exit codes (0 pass, 1 violations, 2 not run); first line shows standards and SDK versions.
  - `project-standards.mjs add dotnet <folder>` for new and existing solution roots.
  - Conditional pointer in the shared block template; paste line printed for existing projects.
  - Standards exception to "follow the app" (if D2 is yes).
* **Deferred (pending decision D1):** hash stamps and the three-state drift report in the briefing, an upgrade command, a format-on-edit hook, path-scoped `.claude/rules`, rule-ID wording in the builder and reviewer agents, an opt-in pre-commit hook.
* **Out-of-Scope Non-Goals:** CI pipelines (the check is ready for one), merging into a project's existing configs, Hermes hook setup, changes to the EGM plugin, packs for other stacks.

## Alternatives Weighed

- **Department NuGet package instead of copied files** (round 1 scope reviewer). Rejected by author for now: the user chose this profile repo. Kept as the upgrade path; `Standards.props` plus one import line is the same shape a package would use, so it doesn't block that move.
- **Stack files added by the session-start hook.** Rejected by author: the hook can't know the stack and can't undo a wrong guess.
- **Pre-commit hook as the gate.** Rejected by author: it can be skipped or never installed. Precedent: `egm_lite_alternatives.md:21` rejected a hook for syncing rules files for the same reason.
- **Tagged severities in a shipped `.editorconfig`.** Rejected by author in round 2: it is also the project's override file (see Analysis).
- **Blanket `TreatWarningsAsErrors`.** Rejected by author in round 2: it fails builds for reasons outside the standard.
- **`dotnet format --verify-no-changes` as a second check.** Rejected by author in round 2: it reports the same problems under other IDs once code style is enforced in the build.
- **`--standards` flag on the scaffold.** Rejected by author in round 2: the scaffold parser and its no-overwrite promise don't fit it.
- **Rules registry that generates docs and configs.** Rejected by author: adds a generator and a "generated file edited by hand" problem; tags in the global config do the job for one stack.
- **Rule IDs only where no tool checks.** Rejected by author: the goal is naming every broken rule in department terms.
- **Node check script.** Rejected by author: forces Node onto .NET developers and future CI.

## Key Decisions & Staging for Next Steps

Settled in round 2 (author):
1. Base in `standards.globalconfig` plus `Standards.props`, imported by one line; project overrides in files the project owns.
2. Per-rule `error` severities, adoption ratchet through waivers; no blanket warnings-as-errors.
3. Check reads SARIF from a non-incremental build, detects a disabled gate and unlisted waivers, and has fixed exit codes.
4. Separate `project-standards.mjs` with embedded templates; scaffold keeps its no-overwrite promise.
5. One conditional pointer for both agents; judgment rules in `standards/*.md`.

Decided by the user, 2026-12-03 ("go with your recommendations"):
- **D1. Core only.** The first build is the core list under Goals. Everything under "Deferred" waits until a second project adopts the pack.
- **D2. Yes, standards override the code.** The shared block, the global `CLAUDE.md` and `/sweep` get an explicit exception: code that breaks `standards/` is a violation, not evidence that the standard is out of date.
- **D3. The check runs as a PowerShell script, compatible with Windows PowerShell 5.1.** It is run as `powershell -NoProfile -ExecutionPolicy Bypass -File standards/check.ps1`. The recommendation was a C# file if the teams are on .NET 10; that is not confirmed, so PowerShell is the safe default. Switching to `dotnet run check.cs` later changes only the entry point.
- **D4. IDE code-style rules only.** CA quality rules (`AnalysisMode`) are a later addition.
