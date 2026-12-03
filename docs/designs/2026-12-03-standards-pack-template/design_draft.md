# Standards Pack: a blank, stack-agnostic template

*   **Author:** Shahirul Hafiz sapri
*   **Status:** Approved by the user on 2026-12-03. Amended the same day with the findings of an agent test (U-u to U-x); the amendment was reviewed and approved by the user on 2026-12-03. Built on 2026-12-03 in three phases (Phase 3 approved by the user on 2026-12-03); additions made at build are noted in Target Files item 8.
*   **Review:** rounds 1 and 2 resolved, see [goldfish_review_report.md](./goldfish_review_report.md)
*   **Date:** 2026-12-03
*   **Brief:** [concepts_brief.md](./concepts_brief.md) (approved 2026-12-03). Decisions U-a to U-n are quoted from it; U-o to U-t come from the review resolutions; U-u to U-x come from the agent test in `stack-agent-test/README.md` ("Findings for the design").
*   **Replaces:** [2026-12-03-code-standards](../2026-12-03-code-standards/design_draft.md), the approved .NET-only design, which was never built. Its status line changes to Superseded when this design is approved.

--------------------------------------------------------------------------------

## Decisions

All decisions are the user's, dated 2026-12-03.

| # | Decision |
|---|---|
| U-a | Replace the .NET design with a blank template that works for any stack. Keep the old design as history. |
| U-b | Each user or project chooses whether to use the pack. |
| U-c | The template covers the development process as well as code rules. |
| U-d | The AI asks its questions when the pack is set up (an interview), not every time later. |
| U-e | A filled rule wins over the code. |
| U-f | The pack installs through the setup prompt, as a module. |
| U-g | Everyone who installs a team's profile gets the same standard. |
| U-h | A project gets a committed copy, not a pointer to the installed pack. |
| U-i | The public repository ships only the blank template; a team fills it in its own private copy. |
| U-j | Only rules marked decided win over the code; open or empty rules fall back to "follow the app". |
| U-k | The process section fills gaps only and points to the existing ticket and route rules. |
| U-l | A shared part plus one part per stack; a project copies the shared part and only its own stacks. |
| U-m | The briefing prints a drift notice; nothing is overwritten; a person copies updates by hand. |
| U-n | Each rule records who decided it and when. |
| U-o | The add step is a new scaffold mode, `project-scaffold.mjs --add-standards`. |
| U-p | The standards line goes into a project's rules block only when the project opts in; the scaffold's `rulesBlock` stays as it is. |
| U-q | Keep the readable pack version and add a generated `pack.lock` (hash and "changed in" version per file). |
| U-r | Add a read-only `--diff-standards <folder>` mode. |
| U-s | `build-prompt.mjs` refuses to build a filled pack when `origin` is the public upstream repository; the README tells contributors to leave `profile/standards/` out of pull requests. |
| U-t | A GitHub Actions check in the public repository fails a pull request that adds a filled pack; the build guard and the README note stay. |
| U-u | Work whose check failed or is "not verified" is not done: the agent leaves the ticket in progress and says why, and a person who has checked the work sets it to done. The interview warns when a stack's `Check:` is left empty. |
| U-v | When new code must call or extend existing code that breaks a decided rule, the agent leaves the old code unchanged, writes the new code to the rule, says which rule the old code breaks and where, and changes the old code only if asked. |
| U-w | The interview asks, per stack, which shared tool (a logger, for example) a rule needs, and the stack file's Tools section names it. If none is named, the agent uses the one the code uses; if the code has none either, it asks before choosing one. |
| U-x | Stack files that are not in the project don't apply there, even though the `## Stacks` list names them. If the project uses such a stack, the agent says its file is missing. |

## Terms

*   **Set-up project.** A project folder the scaffold has set up. It has `memory/index.md`, and its `CLAUDE.md` (and usually `.hermes.md`) holds the scaffold's rules.
*   **Shared rules block.** The text between `<!-- project-rules:shared -->` and `<!-- /project-rules:shared -->` in a set-up project's `CLAUDE.md` and `.hermes.md`. It must be the same in both files. Its source is `rulesBlock` in `profile/scripts/project-scaffold.mjs:36-49`.
*   **`--check-rules`.** A read-only mode of the scaffold. It prints one warning line when the shared rules block differs between `CLAUDE.md` and `.hermes.md`.
*   **The setup prompt.** `SETUP-PROMPT.md`, built by `node build-prompt.mjs` from the files in `profile/`. A person pastes it into Claude Code to install the profile. It has numbered steps (1 to 7 today) and a list of checks.
*   **`/sweep`.** A skill (`profile/skills/sweep/SKILL.md`) that finds outdated notes, plans and rules in a project and proposes what to archive or change.
*   **The briefing hook.** `profile/scripts/session-brief.mjs`, run at the start of every session. It prints a short briefing for a set-up project.
*   **Private copy.** A team's own private repository holding the profile, made from the public one. Not a GitHub fork: GitHub keeps forks of a public repository public.
*   **Installed pack.** The team standard as installed on one machine, in `<CLAUDE>/standards/` (`~/.claude/standards/`, on Windows `%USERPROFILE%\.claude\standards\`).
*   **Installed** means `<CLAUDE>/standards/pack.lock` exists and can be read. The installed `pack.lock`, not the folder, lists the installed stacks.
*   **Project copy.** The `standards/` folder inside a project, created by the add step and committed with the project. A project **has the team standard** when both `standards/standards.md` and `standards/pack.lock` exist. Every test for "this project uses the team standard" in this design (the global rule, `/sweep`, the briefing, the add step) uses this one test.
*   **`pack.lock`.** A generated file beside `standards.md` that records, for each file of the pack, its content hash and the pack version in which it last changed.

## Overview

This repository is a Claude Code profile that any team can install. The Standards Pack is an optional module of that profile: a written standard for how the team writes code and how it works (branching, review, testing, CI, deploy), in a form that both people and AI agents read.

The public repository ships the pack **blank**. A team makes a private copy of the profile, and one person fills the pack in through an interview the AI runs. Each answer becomes a numbered rule, marked `decided` or `open`, with the name of the person who decided it and the date. The filled pack ships to everyone in the team through the private copy's `SETUP-PROMPT.md`, like the rest of the profile, so every machine gets the same standard.

A project opts in by copying the pack into its own `standards/` folder and committing it. Agents in that project follow a decided rule even where the existing code does something else. Open rules, and topics the pack does not cover, fall back to the profile's usual rule: follow the app. When the team changes a file the project uses, the session briefing in that project prints one line naming the changed files; a person copies the update in by hand.

## The Problem

The profile's core rule is "if notes disagree with the app, follow the app" (`profile/CLAUDE.md:5`, and the shared project rules block at `profile/scripts/project-scaffold.mjs:40`). That rule keeps agents from trusting stale notes, but it also means an agent copies whatever the existing code does. A team that wants new code to follow a standard, even where old code doesn't, has no way to say so. The rule works against that goal.

The earlier .NET design solved this for one department: a fixed rule set, build-time enforcement and a PowerShell check. The user rejected it because the profile is meant to be a template for any team, any stack and any way of working (U-a). A fixed .NET rule set doesn't fit a team on Python, or one with its own review and deploy process.

Five more problems come from the profile as it is today:

1. **The repository is public.** GitHub reports `shahirulhafiz/claude-profile` as public. A filled standard committed here would publish a team's tools, branching, CI and deploy setup.
2. **The setup prompt has no optional parts.** `build-prompt.mjs:12-28` builds `SETUP-PROMPT.md` from a fixed list of 15 files, with install steps written for exactly those files.
3. **`/sweep` would judge the standard against the code.** Step 1 of `/sweep` lists every rule line in a project's `CLAUDE.md` as a candidate (`profile/skills/sweep/SKILL.md:25`), so it would check the standards line, and the standard behind it, against code that breaks the standard, and call them outdated. Its skip list (`:21`) does not name `standards/`; adding it there is a safeguard.
4. **Nothing notices when a project's copy falls behind.** The briefing (`profile/scripts/session-brief.mjs`) reports the log, tickets, commits, the CLAUDE.md/.hermes.md sync check and the dream lines (`DREAM DUE`, `DREAM PROPOSALS WAITING`). It prints nothing at all in a folder without `memory/index.md` (`:68`).
5. **Existing projects don't get new rule text.** `--update-claude-md` only adds the shared block where it is missing, and the scaffold never edits an existing `.hermes.md` (`project-scaffold.mjs:16`).

## Goals

*   **G1. A blank template that fits any stack.** The public repository ships `profile/standards/` with section headings, the reading rules, and no team content. Nothing in it names a language, tool or vendor.
*   **G2. An interview fills it.** One person, in the team's private copy, answers questions one at a time. Each answer is written as a rule with an ID, a state (`decided` or `open`), who decided it and when (U-d, U-n). "I don't know yet" is written as `open`, never guessed.
*   **G3. Only decided rules win over the code** (U-e, U-j). The exception to "follow the app" is written into the global rules, into the rules block of each project that opts in, and into `/sweep`, so the three don't contradict each other.
*   **G4. Process rules fill gaps only** (U-k): branching and commits, code review, testing, CI, deploy and release. Tickets, their status lines and the route for changes stay where they are; the pack points to them and doesn't repeat them.
*   **G5. Shared and stack-specific parts** (U-l). The shared file holds the reading rules, the ID scheme, the waiver format, process rules and rules for every stack. Each stack has its own file with its tools, its check command and its rules. A project copies the shared file and only its own stacks.
*   **G6. An optional module in the setup prompt** (U-b, U-f, U-g). Setup offers the pack only when the private copy's standard has at least one decided rule, and installs it only when the person installing says yes.
*   **G7. A committed copy per project** (U-h), created by an add step that never overwrites a team file.
*   **G8. A drift notice** (U-m, U-q). The briefing prints a line when a file the project copied has changed in the installed pack, when the project's copy was edited, or when the copy can't be checked. A read-only diff shows the changes (U-r). Nothing is updated automatically.
*   **G9. Honest checks.** When an agent runs a stack's check command, it reports the result it saw. An empty or missing check, or one that fails to run, is reported as "not verified", never as a pass. Work whose check failed or is "not verified" is not done (U-u).

## Non-Goals

*   **Build-time or CI enforcement.** No analyser configs, linters wired into builds, or CI jobs. A stack file can name a check command; wiring it into a build or pipeline is the team's own work.
*   **Any built-in rule content.** The pack ships no rules, not even suggested ones. Example rules in the interview are illustrations, never written to the file unless the person answering accepts them.
*   **Automatic updates of a project's copy** (U-m). The briefing reports drift; a person copies the change.
*   **A private-source fetch.** The setup prompt does not read a second repository. The private copy is the source (U-i).
*   **Making the rest of the profile team-neutral.** The profile still names one person (`human:shahirul` in `profile/CLAUDE.md`). That is separate work.
*   **The .NET check script and the multi-stack test results** in `docs/designs/2026-12-03-code-standards/`. They stay as history.

## Open Questions

None. The brief's six questions were answered on 2026-12-03 (U-i to U-n), the reviews' open choices on the same day (U-o to U-t), and the agent test's findings on the same day (U-u to U-x).

## Critical User Journeys (CUJs)

### CUJ 1: A team lead fills the standard

*   **Given**: A private copy of the profile, cloned locally, with the blank `profile/standards/`. (How to make one is in "Making a private copy".)
*   **When**: The lead asks Claude, in the private copy, to set up the team standard.
*   **Then**: Claude pulls from `origin`, then checks that the repository is not public (and stops to ask if it is, or if it can't tell). It asks the lead's name for the "decided by" field, then asks about the shared topics and each stack, one question at a time, and reads each rule back before writing it. Every answer becomes a rule marked `decided`; "not sure" becomes `open`. At the end it raises the pack version, rebuilds `SETUP-PROMPT.md` and `pack.lock` with `node build-prompt.mjs`, and reports the open rules and the pack's size. Nothing is committed unless the lead asks.

### CUJ 2: A teammate installs the profile

*   **Given**: The private copy's `SETUP-PROMPT.md` with a filled pack (version 3, two stacks).
*   **When**: The teammate pastes it into Claude Code.
*   **Then**: The usual steps run. Step 8 says what the pack holds (version, stacks, number of decided and open rules) and asks whether to install it. On yes, the files go to `<CLAUDE>/standards/`. On no, the step is skipped and the report says so.

### CUJ 3: A project opts in

*   **Given**: A set-up project on one stack, the pack installed on the machine, no `standards/` folder in the project.
*   **When**: The user asks Claude to add the team standard to the project.
*   **Then**: Claude lists the installed stacks and suggests the ones the project's files point to; the user confirms. The add step creates `standards/` with the shared file, the chosen stack files, a `pack.lock` for those files and an empty waivers file, without overwriting anything. It adds the standards line to the shared rules block of `CLAUDE.md` and `.hermes.md` if it is missing. Claude shows what was written and commits nothing.

### CUJ 4: An agent meets code that breaks a decided rule

*   **Given**: A project with `standards/`, where decided rule `STD-ERR-002` says errors are logged before they are rethrown, and the existing code swallows them.
*   **When**: The user asks for a change in that code.
*   **Then**: The agent writes the new code to the rule and says in its reply that the surrounding code breaks `STD-ERR-002`. It doesn't treat the old code as proof that the rule is out of date. If the new code has to call a handler that swallows errors, it leaves the handler unchanged and names the rule and the handler in its reply (U-v). If the rule were `open`, it would follow the existing code and mention the open rule.
*   **And**: If the stack's check failed or could not run, the agent reports it and leaves the ticket in progress; the user sets it to done after checking (U-u).

### CUJ 5: The team changes the standard

*   **Given**: A project whose copy is version 3 and holds `standards.md` and `stacks/python.md`. The lead has since changed the Python rules, and the teammate has re-run the private copy's setup prompt, so the installed pack is version 4.
*   **When**: A session starts in the project.
*   **Then**: The briefing prints one line: `stacks/python.md` changed in version 4, the project has version 3; copy it in by hand, and see the changes with `--diff-standards`. The user asks Claude to show the changes; Claude runs the diff mode, which prints the line diff and writes nothing. The user copies the file and `pack.lock`, and the line goes away. Had version 4 changed only a stack the project doesn't use, the briefing would print nothing. If the machine has an older version than the project, the line says to re-run the setup prompt instead.

### CUJ 6: A deliberate exception

*   **Given**: A project with `standards/` and a legacy module that can't follow `STD-TEST-001` yet.
*   **When**: The team decides to accept that.
*   **Then**: A line goes into `standards/waivers.md`: `STD-TEST-001 | src/legacy/ | no test harness yet | 2026-12-03`. Agents leave that module's code alone on that rule. The waivers file belongs to the project and is never part of the copied pack.

--------------------------------------------------------------------------------

## Technical Plan (Architecture)

### How the pieces connect

```text
 public repo (blank)                 team's private copy
 profile/standards/standards.md --> copy --> interview (standards skill) fills
                                              profile/standards/standards.md
                                              profile/standards/stacks/<stack>.md
                                              then: node build-prompt.mjs
                                                (writes profile/standards/pack.lock)
                                                        |
                                                        v
                                     private copy's SETUP-PROMPT.md (step 8, optional)
                                                        |
                                    teammate says yes   v
                                     <CLAUDE>/standards/  (installed pack)
                                                        |
               node project-scaffold.mjs --add-standards <stacks> <project>
                                                        v
                                     <project>/standards/  (committed copy)
                                       standards.md, stacks/<stack>.md,
                                       pack.lock, waivers.md
                                                        |
        agents read it (standards line in the shared rules block)
        session-brief.mjs compares its pack.lock with the installed one
        --diff-standards <project> shows the changes, read-only
```

The project copy is what agents read, so a project works the same on a machine without the pack installed, in CI, and for reviewers who don't use the profile. The installed pack is only the source for the add step and the reference for the drift line and the diff.

### What lands where

| Path | In the public repo | In a filled private copy | Installed to | In a project |
|---|---|---|---|---|
| `profile/standards/standards.md` | Blank: headings, reading rules, `Pack version: 0` | Filled | `<CLAUDE>/standards/standards.md` (optional) | `standards/standards.md` |
| `profile/standards/stacks/<stack>.md` | None | One per stack | `<CLAUDE>/standards/stacks/` (optional) | Only the project's stacks |
| `profile/standards/pack.lock` | None | Generated by the build | `<CLAUDE>/standards/pack.lock` (optional) | `standards/pack.lock`, listing only the copied files |
| `standards/waivers.md` | Not in the pack | Not in the pack | Not installed | Created by the add step with its header; owned by the project |
| `profile/skills/standards/SKILL.md` | Yes | Yes | `<CLAUDE>/skills/standards/` (always) | Not copied |

The skill is always installed because it is how a team fills a pack and how a project opts in. It holds no team content, so installing it opts nobody in.

### Making a private copy

The pack is filled in a private copy, never in the public repository (U-i). A GitHub fork of a public repository stays public, so a team makes a copy instead:

1. Create an empty private repository on the team's host (GitHub, Azure DevOps, GitLab or another).
2. Clone the public repository: `git clone https://github.com/shahirulhafiz/claude-profile.git`.
3. In the clone, rename its remote: `git remote rename origin upstream`.
4. Add the private repository as `origin`: `git remote add origin <private URL>`.
5. Push: `git push -u origin main`.

To take later profile updates: `git pull upstream main`. A merge conflict in `SETUP-PROMPT.md` is resolved by running `node build-prompt.mjs`, which writes it again from the merged sources. A merge conflict in `profile/standards/pack.lock` is resolved by taking one side (`git checkout --theirs profile/standards/pack.lock`) and then running the build; the build refuses a lock it can't read, so a broken lock can't skip the version check.

### The shared file

`standards.md` has a fixed outline. The blank template is exactly this, with the reading rules from the next section in place of the placeholder:

```markdown
# Team standard

Pack version: 0
Updated:

## How to read this standard

<the reading rules, word for word>

## Code rules for every stack

No rules yet.

## Process

Tickets, their status lines and the route for changes are set by the project's rules block in `CLAUDE.md` and `.hermes.md`. They are not repeated here, except one limit in "How to read this standard": work whose check failed or is "not verified" stays in progress.

### Branching and commits

No rules yet.

### Code review

No rules yet.

### Testing

No rules yet.

### CI

No rules yet.

### Deploy and release

No rules yet.

## Stacks

No stacks yet.

## Retired IDs

None yet.
```

*   **Header.** `Pack version` is an integer; `0` means blank. `Updated` is a date, `YYYY-MM-DD`.
*   **Code rules for every stack.** The interview adds one `### <Area>` heading per area as needed (for example naming, errors, security, tests, comments).
*   **Process.** Five fixed areas, with the line pointing to the project rules for tickets and routes (U-k, narrowed by U-u).
*   **Stacks.** One line per stack file: `- <stack>: stacks/<stack>.md (detect: <files or patterns>)`. It lists every stack the team has. A project copies only its own stack files. The reading rules say the other stacks don't apply there (U-x).
*   **Retired IDs.** IDs of deleted rules, so they are never reused.

### The reading rules

These are written into the template word for word. They travel with every copy, so a reader who doesn't have the profile (a reviewer, a CI job, another agent) gets them too.

- A rule marked `Status: decided` wins over the existing code. Write new code to it. Where existing code breaks it, say so; don't take the code as proof the rule is out of date.
- If new code must call or extend existing code that breaks a decided rule, leave the old code unchanged and write the new code to the rule. Say in your reply which rule the old code breaks and where. Change the old code only if asked.
- A rule marked `Status: open`, a section with no rules, and any topic this standard doesn't mention: follow the existing code, as the project rules say.
- A line in `standards/waivers.md` lifts one rule for the place it names.
- Of the stacks in the `## Stacks` list, only those with a file in `standards/stacks/` apply here. If this project uses a listed stack that has no file, say in your reply that its file is missing.
- Where a rule needs a shared tool such as a logger, use the one named in the stack file's Tools section. If none is named, use the one the existing code uses. If the code has none either, ask before choosing one.
- A stack file's `Check:` command is run before code work is called done. Report what it printed. If there is no stack file for the code, the line is empty, the command is missing, or it fails to run, report "not verified", never a pass.
- Work whose check failed or is "not verified" is not done. Leave its ticket in progress, or say the work is not done if there is no ticket, and say why in your reply. A person who has checked the work sets it to done.
- Don't edit this file in the project. It is a copy of the team standard; changes go to the team's profile and come back as a new version.
- Never write a password, token, key or connection string here: this file is copied into every project and may be read by anyone who can read the project.

### The stack file

`stacks/<stack>.md`, where `<stack>` is a short lowercase name made of letters, digits and hyphens (`python`, `react`, `dotnet`). It has `Stack: <name>`, `Detect:` (files or patterns that mark a project as this stack, for example `pyproject.toml`), a Tools section (language version, formatter, linter, test runner, and the shared tools the rules rely on, such as the logger, U-w), `Check: <command>` (may be empty) and the stack's rules. It has no version line of its own: `Pack version` in `standards.md` covers the whole pack, and `pack.lock` records the version in which each file last changed.

### The rule format

```markdown
### STD-ERR-002: Log errors before rethrowing
Status: decided
Decided: <name>, 2026-12-03
Catch blocks that rethrow log the error with its context first.
Why: Errors were lost in production when handlers rethrew silently.
```

```markdown
### STD-BRANCH-001: Branch names
Status: open
Asked: 2026-12-03
Question: Do branches carry the ticket number?
```

- IDs: `STD-<AREA>-<NNN>` in the shared file (`AREA` is 2 to 8 capital letters); `STD-<STACK>-<NNN>` in a stack file, with the stack name in capitals. Numbers count up within an area and are never reused. A stack name in capitals may not equal an area name used in the shared file.
- `Decided:` holds the name the person gave at the start of the interview and the date (U-n). `Why:` is optional.
- An open rule has a `Question:` line instead of rule text. These are the questions the next interview starts with.

### The waiver format

`standards/waivers.md` starts with this header, written by the add step:

```markdown
# Waivers

One line per waiver: `<rule ID> | <scope> | <reason> | <YYYY-MM-DD>`. The scope is a file path, a folder ending in `/`, or `*` for the whole project. A waiver lifts one decided rule for the place it names.

This file belongs to this project. It is not part of the team standard, and an update of the standard never replaces it.
```

This keeps the old design's waiver line without its `max=` ratchet, which only made sense with a tool that counts violations.

### Making decided rules win: the rule text edits

The profile's rule "follow the app" appears in three places. Each place gets the exception, so none contradicts another (brief finding 1). Each uses the one test for a project that has the team standard: both `standards/standards.md` and `standards/pack.lock` exist. A `standards/` folder of some other kind triggers nothing.

1. **`profile/CLAUDE.md:5`**, the global rule. This sentence is added at the end of the line:

   ```text
   Exception: in a project with both `standards/standards.md` and `standards/pack.lock`, a rule in `standards/` marked `Status: decided` wins over the code, as that project's rules say.
   ```

2. **The project's shared rules block, only when the project opts in** (U-p). The scaffold's `rulesBlock` does not change, so new projects and `--update-claude-md` behave as today, and line 40 is not edited. The add step inserts one line, `STANDARDS_LINE`, into the shared block of the project's `CLAUDE.md` and `.hermes.md`. The line names itself as the exception to line 40, so the two read together. Its text, as it appears in the file:

   ```text
   - Exception to "follow the app": this project has `standards/`. Read `standards/standards.md` and the files in `standards/stacks/` before you write or review code, and follow its "How to read this standard" section: a rule marked `Status: decided` wins over the code unless `standards/waivers.md` waives it, an `open` rule falls back to the app, and a check that did not run is "not verified"; work whose check failed or is "not verified" is not done, and its ticket stays in progress.
   ```

   It goes right after the line that starts `- If notes, plans or instructions disagree with the app`. If that line is missing, it goes right before the closing marker of the shared block. `STANDARDS_LINE` is a constant in `project-scaffold.mjs`, its one source.

3. **`/sweep`** (`profile/skills/sweep/SKILL.md`). A bullet is added to its Rules, after the `archive/` bullet (`:17`):

   ```text
   - In a project with both `standards/standards.md` and `standards/pack.lock`, `standards/` holds the team standard, not notes. Never list its files as candidates, and never take code that breaks a rule marked `Status: decided` as proof that the rule is outdated. The rules-block line that points to `standards/` is not a candidate either.
   ```

   Step 1's skip list (`:21`) gains "`standards/` when it holds both `standards.md` and `pack.lock`".

`profile/CLAUDE.md` gets two more small edits. "# Project setup" (`:10`) gains: "The `standards` skill fills a team standard in the team's private copy of the profile, and adds it to a project with `project-scaffold.mjs --add-standards`." The briefing bullet (`:18`) gains the drift line: it prints the latest `memory/log.md` entries, the tickets in progress, the last commits and, in a project that has the team standard, a line when its copy differs from the installed team standard.

### The interview (the `standards` skill, fill mode)

Runs in a checkout of the profile's private copy, when someone asks Claude to fill or update the team standard.

0. **Pull.** Run `git pull --ff-only origin` first (it never makes a merge commit), so two leads don't edit old copies. If the pull fails, say so and ask whether to go on.
1. **Guard.** Run `git remote get-url origin`. For a GitHub remote, run `gh repo view "<that URL>" --json visibility`, naming the `origin` URL so `gh` doesn't check the public `upstream` remote instead. If it says `PUBLIC`, or either command fails, or there is no remote, or the remote is not on GitHub (so its visibility can't be checked): stop, say that a filled standard committed here could be readable by anyone, and ask whether to go on. Go on only on a clear yes.
2. **Who.** Ask the name to write in `Decided:` (suggest `git config user.name`).
3. **Open rules first.** If the pack has open rules, ask those questions first.
4. **Shared topics, then process, then stacks.** One question at a time, each with a short example answer. For each stack: name, detect files, tools, check command, rules. After the stack's rules, ask which shared tool each shared or stack rule needs in this stack (for example, a rule that says "log" needs the stack's logger). Write the answer in the Tools section. If the person doesn't know, leave it out; agents then follow the reading rules (U-w). When a later interview adds a shared rule that needs a shared tool, ask each stack for it. If the check command is left empty, say that every code ticket in that stack will then stay in progress until a person checks it (U-u). A stack name may not equal an area name used in the shared file, in capitals; the interview checks both ways and asks for another name. An answer becomes a decided rule; "not sure" or "later" becomes an open rule with the question kept. Never fill a rule the person didn't give.
   - Read back each rule before writing it.
   - If an answer contains something that looks like a credential (`password=`, `token`, `secret`, `apikey`, a connection string with a user or password, or an unbroken run of 32 or more letters and digits), say so and ask before writing. On no, write nothing.
5. **Changes to decided rules** happen only when the person asks, and update `Decided:`.
6. **Finish.** If anything changed: raise `Pack version` by one, set `Updated:`, and run `node build-prompt.mjs`. Report the version, the number of decided and open rules per file, the open questions, and the pack's size in characters with an estimate in tokens (characters ÷ 4). If the build fails, report its message. Commit nothing unless asked.

The interview never writes a line of six tildes (`~~~~~~`), the setup prompt's fence. `build-prompt.mjs:32` already fails the build if one appears.

### The skill's add mode

When the user asks to add the team standard to a project, the skill reads `<CLAUDE>/standards/` (`~/.claude/standards/`, on Windows `%USERPROFILE%\.claude\standards\`). For each stack in the installed `pack.lock`, it matches the stack file's `Detect:` patterns against the files at the project root and one level down, suggests the matching stacks, and asks the user to confirm. It then runs `node <CLAUDE>/scripts/project-scaffold.mjs --add-standards <stacks> <folder>` and shows its report. It never copies the files by hand instead of the script.

Its frontmatter description, word for word:

```text
description: Fill or update the team's Standards Pack through an interview, in the team's private copy of the profile, or add the installed team standard to the current project. Use when the user says "set up the team standard", "fill the standards", "update the team standard", "add the team standard to this project", or asks what changed in the project's standards.
```

### The setup prompt (optional module)

`build-prompt.mjs` gets two kinds of new part:

- **Always:** `profile/skills/standards/SKILL.md` to `<CLAUDE>/skills/standards/SKILL.md`, as File 16. Existing file numbers 1 to 15 don't change.
- **Only when the pack is filled:** a pack is filled when `profile/standards/standards.md` or a stack file has a line that is exactly `Status: decided`. (The reading rules mention those words inside a sentence, which doesn't count.) Then the build adds `standards.md`, each stack file (sorted by name) and `pack.lock` as Files 17 onwards, with destinations under `<CLAUDE>/standards/`. A missing `profile/standards/stacks/` folder means no stacks. A stack's name is its file name without `.md`. If the pack is not filled, the build adds no pack files and no step 8. The public repository's prompt therefore never carries the blank template, and a blank pack never reaches a teammate.

Text changes in the prompt:

- **Step 4** becomes: "**Files 10, 11 and 16, skills.** Write them to `<CLAUDE>/skills/sweep/SKILL.md`, `<CLAUDE>/skills/dream/SKILL.md` and `<CLAUDE>/skills/standards/SKILL.md`."
- **Step 7's failure path** (`build-prompt.mjs:76`): "Go on to the checks" becomes "Go on to step 8 if this prompt has one, then to the checks." The sentence is the same whether or not the pack is included.
- **Step 8**, only when the pack is included. The build fills in the file numbers, the version, the stacks and the counts:

  > 8. **Files 17 to N, the team standard (optional).** This prompt carries the team's Standards Pack, version V: stacks S (or "no stacks"), D decided rules and O open rules. Show me that summary and ask whether to install the team standard on this machine. On yes, write the files to `<CLAUDE>/standards/` as `standards.md`, `pack.lock` and `stacks/<name>.md`, and create the folders if they are missing. If a file of the same name is already there and differs, back it up first, write the new one, and tell me which. If `<CLAUDE>/standards/stacks/` holds a file this prompt doesn't list, leave it where it is and name it in your report. On no, write none of these files, and say in your report that the team standard was skipped.

  Rule counts are the lines that are exactly `Status: decided` and exactly `Status: open`, across all pack files.

- **New checks.**
  - Always: "`<CLAUDE>/skills/standards/SKILL.md` exists and starts with a `---` block that has `name`."
  - Only when the pack is included, placed after the scaffold check and before the session-brief check: "If step 8 installed the team standard, run `node <CLAUDE>/scripts/project-scaffold.mjs --add-standards none <that folder>`. It must exit with code 0 and create `standards/standards.md`, `standards/waivers.md` and `standards/pack.lock`. If step 8 was skipped, report this check as skipped." The session-brief check then also says: "It must print no line that starts with `Standards:`."

### The leak guards: the build and the pull-request check

There are two guards, and neither covers every path (U-s, U-t).

**The build guard** catches a pack filled in a plain clone of the public repository, where `origin` still points at it. When the pack is filled, `build-prompt.mjs` reads the URL of `origin`:

- If it is the public upstream repository, `shahirulhafiz/claude-profile` on GitHub, the build fails with: "profile/standards/ holds a filled team standard, and origin is the public repository. Fill the pack only in a private copy (see README)."
- If it can't read `origin` (no git, no remote), it prints a warning and goes on.
- Any other remote: it goes on without a message.

A blank pack builds anywhere. The build guard can't see a pull request: someone who pushes a branch to a public fork and opens a pull request never runs the build against the public `origin`.

**The pull-request check** (U-t) is a GitHub Actions workflow in this repository, `.github/workflows/standards-blank.yml`. It runs on every pull request, but only when the repository is `shahirulhafiz/claude-profile`. A team's private copy inherits the file; there the job is skipped, so it never blocks the team's own work. It fails when any file under `profile/standards/` has a line that is exactly `Status: decided`, or when `profile/standards/pack.lock` exists. It is not part of the setup prompt.

This check stops the merge, not the exposure. A pull request comes from a fork, and that fork is already public, so the filled pack is readable there before the check runs. Only the README note can prevent that: it tells contributors to leave `profile/standards/` out of pull requests to the public repository.

### `pack.lock`: per-file versions

The build writes `profile/standards/pack.lock` when the pack is filled (U-q). It records the pack version and, for each pack file, its hash and the version in which it last changed. The hash leaves out lines starting `Pack version:` or `Updated:`, so raising the version doesn't count as a change to `standards.md`; only a change to its rules does. When a file was added, changed or removed since the last lock, `Pack version` must be higher than the lock's version, or the build fails and names the file: "profile/standards/<file> changed; raise Pack version in standards.md". The changed files get the new version as their "changed in" version. So the version still reads as one number, and the lock says which files a version touched.

The lock's `version` is the one source for comparisons: the add step, the diff mode and the briefing compare a project lock's version with the installed lock's version. The build sets the lock's version from `Pack version`, which stays in `standards.md` as the copy people read.

Only a lock that doesn't exist counts as "no lock yet" (version 0). A lock that exists but can't be read, for example because it holds merge-conflict markers, fails the build: "profile/standards/pack.lock can't be read; resolve the conflict by taking one side (git checkout --theirs profile/standards/pack.lock), then run the build again." Otherwise a broken lock would give every file a new "changed in" version and skip the version check.

A project copy's version and `pack.lock` are those of the installed pack at the time of the copy. They change only when a person copies a newer `standards.md` and `pack.lock` into the project.

### The add step (`project-scaffold.mjs --add-standards`)

`node project-scaffold.mjs --add-standards <stacks> <folder>`, where `<stacks>` is a comma-separated list of installed stack names, or `none` for the shared file only. Claude runs it when the user asks to add the standard to a project, after it has suggested stacks from the `Detect:` lines and the user has confirmed them. It is a mode of the scaffold so that `STANDARDS_LINE` has one source (U-o). It never runs from the hook.

1. **Arguments and source.** The stack list and the folder are checked before anything is written. A missing folder, a bad stack name, or a wrong number of arguments prints a usage line and exits 1. The pack must be installed (its `pack.lock` can be read); otherwise the step says the pack is not installed and exits 1. An installed pack is filled by construction, because the build only ships a filled pack. Each named stack must have an entry in the installed `pack.lock`; a stack file left on disk after the team removed it from the pack doesn't count. Otherwise the step names the missing one, writes nothing and exits 1. The same applies if the installed lock has no entry for `standards.md`.
2. **Someone else's folder.** If `<folder>/standards/` exists but the project doesn't have the team standard (`standards.md` and `pack.lock` are not both there), the folder belongs to the project: write nothing, say so, exit 1. This includes a team copy whose `pack.lock` was deleted; `--diff-standards` can still check it.
3. **Files.**
   - No project copy yet: copy `standards.md` and the chosen stack files, write `standards/pack.lock` listing only those files, and create `waivers.md` with its header. The project lock takes the installed lock's version and each copied file's hash and "changed in" version unchanged.
   - A copy whose lock has the same version as the installed lock: create only the files that are missing (a newly chosen stack, `waivers.md`), and add the new files' entries, copied from the installed lock, to `standards/pack.lock`, changing nothing else in it. This is the one write to an existing file under `standards/`; the lock is generated, not written by people.
   - A copy whose lock has a different version, or can't be read: write nothing to `standards/`. Print both versions (or "unreadable") and say the update is copied by hand (U-m).
4. **Rules block.** This step runs in every case that passed steps 1 and 2: after a fresh copy, on the same version, and on a different version or an unreadable project lock. For each of `CLAUDE.md` and `.hermes.md`:
   - a missing file is skipped;
   - a file without the shared block markers is not edited, and the step prints the line to paste;
   - a block that already has `STANDARDS_LINE` (compared ignoring line endings) is left alone;
   - otherwise `STANDARDS_LINE` is inserted at the place given in "Making decided rules win". Nothing else changes, and the file keeps its own line endings.
   Afterwards the step runs the same comparison as `--check-rules` and prints the warning if the two blocks differ.
5. **Report.** List what was written, what was skipped, and what was edited. With `none`, or with a chosen stack whose `Check:` is empty, also say that code tickets there will stay in progress until a person checks them, because the check is "not verified" (U-u). Commit nothing. Exit 0.

This is the one place where the scaffold edits an existing `.hermes.md`, and only inside the shared block. The header comment (`project-scaffold.mjs:16`) says so.

### The diff mode (`project-scaffold.mjs --diff-standards`)

`node project-scaffold.mjs --diff-standards <folder>` shows what a hand copy would change (U-r). It only reads.

- For each file listed in the project's `pack.lock`, it prints a line diff between the project's file and the installed one, or "same". Lines starting `-` are the project copy; lines starting `+` are the installed pack.
- If the project's lock is missing or can't be read, it diffs `standards/standards.md` and every `standards/stacks/*.md` instead, and still exits 0.
- A project file with no entry in the installed lock is named as "no longer in the team standard".
- It lists, by name only, installed stacks (from the installed lock) the project doesn't have.
- It writes nothing. It exits 0, or 1 when the pack is not installed or the folder has no `standards/`.

### The drift line (`session-brief.mjs`)

The briefing compares the project's `standards/pack.lock` with the installed `pack.lock`. It runs only in a set-up project (a folder without `memory/index.md` keeps the early return at `:68`), and its lines come after the rules-sync warning. It prints nothing when the project doesn't have the team standard, when the pack is not installed, or when the project's files are up to date. Entries for files the project doesn't have are ignored, so a person can copy the installed `pack.lock` whole. A project file with no entry in the installed lock (a stack the team removed) is skipped.

- **Behind.** Some of the project's files changed in the installed pack after the project's copy:
  `Standards: this project's copy is version N; the installed team standard is version M. Changed since then: stacks/python.md (version M), standards.md (version K). Tell the user once; they copy those files and standards/pack.lock into standards/ by hand, and can see the changes with: node "<CLAUDE>/scripts/project-scaffold.mjs" --diff-standards "<folder>". standards/waivers.md stays as it is.`
  `<CLAUDE>` and `<folder>` are printed as the real paths, in quotes so that a path with spaces still works as one argument.
- **Project newer than the machine:**
  `Standards: this project's copy is version N; this machine has version M. The team's setup prompt is newer; re-run it to update this machine.`
- **Edited locally.** A project file whose hash no longer matches its own lock entry:
  `Standards: standards/<file> no longer matches standards/pack.lock, so it was edited in this project. Tell the user once; changes to the team standard go to the team's profile, not here.`
- **Damaged copy.** The project has both `standards/standards.md` and `standards/pack.lock`, but the lock can't be read:
  `Standards: standards/pack.lock can't be read, so this project's copy can't be compared with the team standard. Tell the user once; they can check the copy with --diff-standards and copy pack.lock from the installed pack.`

A project whose `pack.lock` is missing doesn't have the team standard by the test in "Terms", so the briefing prints nothing for it, and the global exception and `/sweep`'s skip don't apply.

The behind and newer lines exclude each other. The edited-locally line can come with either.

## Alternatives Considered

### Alternative A: The .NET-specific pack (the 2026-12-03 design)

*   **Pros**: Build-time enforcement, a tested check script, a fixed rule set with no interview.
*   **Cons**: One stack and one department's rules; Windows and PowerShell only; no development process.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-a): the profile is a template for any team, stack and way of working.

### Alternative B: A pointer to the installed pack instead of a project copy

*   **Pros**: No copies, so no drift.
*   **Cons**: CI, reviewers and anyone without the profile can't see the standard; a project behaves differently on machines with and without the pack.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-h).

### Alternative C: Fill the standard in this repository, or fetch it from a separate private repository

*   **Pros**: Filling here needs no private copy. A separate repository keeps the profile and the standard apart.
*   **Cons**: This repository is public, so filling here publishes the team's setup. A second repository means the setup prompt must fetch from it, with credentials, and two repositories to keep in step.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-i): blank here, filled in a private copy.

### Alternative D: Every written rule wins, whatever its state

*   **Pros**: Simpler: no `Status:` line.
*   **Cons**: A half-answered interview would turn guesses into rules that override the code.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-j): only decided rules win.

### Alternative E: The process section replaces the ticket and route rules, or is left out

*   **Pros**: Replacing gives one place for all process. Leaving it out keeps v1 small.
*   **Cons**: Replacing makes three sources of process rules while the move happens, and the existing rules are already wired into the scaffold and the routes. Leaving it out drops what the user asked for (U-c).
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-k): fill gaps only.

### Alternative F: One stack per profile

*   **Pros**: No stack files, no stack choice at add time.
*   **Cons**: A team with a back end and a front end needs two private copies, and its shared process rules are written twice.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-l).

### Alternative G: An update step that replaces a project's copy

*   **Pros**: Catching up is one command.
*   **Cons**: Another write path into projects; a person no longer reads what changed before it lands.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-m): a drift line, and the copy is updated by hand.

### Alternative H: One line for the whole file instead of "decided by" per rule

*   **Pros**: Less text per rule.
*   **Cons**: Rules decided at different times by different people lose who to ask.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-n).

### Alternative I: The add step as skill instructions, or as a separate script

*   **Pros**: Instructions need no code. A separate script (`project-standards.mjs`, as in the old design) keeps the scaffold as it is.
*   **Cons**: Instructions put the standards line's text in two places and leave "never overwrite" to the agent. A separate script also puts the text in two scripts, which `build-prompt.mjs` would have to compare.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-o), in favour of a new scaffold mode, which keeps the line's text in one file.

### Alternative J: Ship the pack always, with no install-time choice

*   **Pros**: One fewer question at setup.
*   **Cons**: Everyone gets the team's standard whether or not they work in its projects.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-b): opt-in.

### Alternative K: One `standards.md` file with stack sections, instead of a folder

*   **Pros**: One file to copy.
*   **Cons**: A project would carry every stack's rules, and agents would read them all; the add step would have to cut sections out of a file.
*   **Reason for Rejection**: Rejected by author: separate stack files let a project copy only its stacks (U-l) with plain file copies.

### Alternative L: Drift by content hash only, with no version number

*   **Pros**: No one has to raise a version; any change is caught.
*   **Cons**: A hash tells a person nothing about which side is newer or how far behind a copy is, and a project that holds only some stack files can't compare one hash for the whole pack.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-q). The chosen design keeps the readable version and adds `pack.lock`, a hash and "changed in" version per file, so drift is checked per file and still reads as a version.

### Alternative M: The standards line in every new project's rules block

*   **Pros**: Projects that opt in later already have the line; one fewer edit at add time.
*   **Cons**: Every project gets a line about a standard it never chose (against U-b); `/sweep` would judge the line in projects without `standards/`; the line would have two insert paths, and `rulesBlock` would change for everyone.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-p): the add step inserts the line when a project opts in.

### Alternative N: A version number plus a hand-kept list of changes

*   **Pros**: No generated file; a person writes which files a version changed.
*   **Cons**: A list kept by hand is forgotten or wrong, and the build can't check it.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-q): the build generates `pack.lock` and checks it.

### Alternative O: No diff mode

*   **Pros**: One fewer mode in the scaffold.
*   **Cons**: A person copying an update by hand can't see what changed, so copies go wrong.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-r).

### Alternative P: A README note as the only leak protection

*   **Pros**: No code in the build or the repository's CI.
*   **Cons**: A clone of the public repository could be filled and built with nothing to stop it, and a pull request carrying a filled pack could be merged into the public repository.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-s, U-t). The build refuses a filled pack when `origin` is the public repository, which covers clones of it. The pull-request check stops a filled pack from being merged, but not from being seen, because the fork behind the pull request is already public. The README note stays, as the only thing aimed at that exposure.

### Alternative Q: The build guard alone, with no pull-request check

*   **Pros**: No workflow file in the repository.
*   **Cons**: The build guard never sees a pull request, so a filled pack could be merged into the public repository and then ship to everyone who installs it.
*   **Reason for Rejection**: Rejected by the user, 2026-12-03 (U-t).

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Security and privacy.** Three guards protect against publishing a team's setup: the interview's guard (public remote, or no way to tell), the build guard (`origin` is the public repository) and the pull-request check (a filled pack can't be merged into the public repository). None stops a push to some other public remote, a private copy made public later, or a public fork that carries a filled pack; the pull-request check runs only after such a fork exists. The pack must never hold secrets: the reading rules say so, and the interview warns and asks before writing an answer that looks like a credential.
*   **Token cost.** Agents read `standards/standards.md` and the project's stack files before writing or reviewing code. A pack of about 50 rules is a few thousand tokens per read (estimated, not measured). The interview reports the pack's size at the end so a lead can see it grow.
*   **Rollout and rollback.** The module is opt-in at two levels (install, then per project). A project that wants out deletes `standards/` and the standards line from both rule files. The sentence added to `profile/CLAUDE.md` applies only in a project with both `standards/standards.md` and `standards/pack.lock`, so other projects behave as today. Because that sentence changes the "Notes, plans and the app" section, setup step 1 may ask a reinstalling user which version of that section to keep; the README's change-log entry says to take the new one.

## Risks

1.  **A filled pack is published by accident.** Someone fills the pack in a public repository, makes the private copy public later, or pushes it to another public remote. The interview guard covers the moment of filling. The build guard covers only a clone whose `origin` is the public repository. The pull-request check stops a filled pack from being merged into the public repository, but the fork that opened the pull request is already public, so the pack has been exposed by then. The README says this plainly.
2.  **Agents treat the rules as suggestions.** The standards line and the reading rules are instructions, not enforcement. An agent may still copy the surrounding code. Nothing in this design measures how often that happens; the old design's build gate is out of scope.
3.  **Hand copies go wrong.** Copying an update by hand can miss a file or leave an old `pack.lock`. The edited-locally and damaged-copy lines, and the diff mode, show it; they can't fix it.
4.  **The scaffold's promise changes.** Today it never edits an existing `.hermes.md`. After this design it does, in one mode the user asks for, inside the shared block only.
5.  **The interview asks too much or too little.** A vague answer becomes a vague decided rule. The interview cannot judge whether a rule is good.
6.  **Two leads edit the pack at once.** Both raise the version to the same number in separate checkouts; the merge then holds two sets of changes under one version. The interview pulls first, and the build fails if a merged file changed without a higher version, but people still have to merge the rule text.

### Additional Resources

*   [concepts_brief.md](./concepts_brief.md): decisions U-a to U-n and the brainstorm review.
*   [consolidated_review_report.md](./consolidated_review_report.md) and [goldfish_review_report.md](./goldfish_review_report.md): review rounds 1 and 2 and their resolutions (U-o to U-t).
*   [stack-agent-test/README.md](./stack-agent-test/README.md): the 2026-12-03 agent test across four stacks, and its findings (U-u to U-x).
*   [The .NET design](../2026-12-03-code-standards/design_draft.md): rule IDs, waiver line and "never overwrite" behaviour reused from it.
*   `profile/CLAUDE.md`, `profile/scripts/project-scaffold.mjs`, `profile/scripts/session-brief.mjs`, `profile/scripts/session-digest.mjs`, `profile/skills/sweep/SKILL.md`, `build-prompt.mjs`.

### Future Improvements

*   **A team-neutral profile**: replace `human:shahirul` in `profile/CLAUDE.md` with a value set at install.
*   **A stack check template**, for teams that want the check command wired into a pre-commit hook or CI.
*   **A `/sweep` section listing code that breaks decided rules**, as a rough measure of Risk 2. Declined for now (review finding N2): it is enforcement, which is out of scope.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Build in three phases. Each phase ends with its pass condition met and reported, with the real output of each command.

*   **Phase 1: shared helpers, scaffold modes and the briefing** (files 1 to 3). Pass: `node --check` passes on the three scripts, and every Phase 1 case in the Verification Plan passes in temp folders, with `USERPROFILE` and `HOME` pointed at a temp folder holding a test pack.
*   **Phase 2: template, skill, global rules and `/sweep`** (files 4 to 7). Pass: the template has no line that is exactly `Status: decided` and no `~~~~~~`; the Phase 2 cases pass.
*   **Phase 3: build, setup prompt, pull-request check and README** (files 8 to 12). Pass: the Phase 3 cases pass, `SETUP-PROMPT.md` is rebuilt in this repository, the README items in file 10 are done, and the workflow (file 11) has run on a test pull request.

### Target Files to Create/Modify

#### 1. `profile/scripts/session-digest.mjs` (Modify, Phase 1)

*   **Type / Scope**: Node module, already import-safe (its `main()` runs only behind the guard at `:143`) and already exporting `claudeDir` (`:19`).
*   **Proposed Changes**: Add small exports, the one source for the version regex and the hash:
    *   `packDir()`: `path.join(claudeDir, 'standards')`.
    *   `readPackVersion(text)`: matches `/^Pack version:\s*(\d+)\s*$/m`; returns the number, or `null` when there is no match.
    *   `hashPackText(text)`: CRLF to LF, drop every line matching `/^(Pack version|Updated):/`, `trimEnd()`, SHA-256 hex. Used for every pack file. It matches how `build-prompt.mjs:10` reads files, so a file written from the setup prompt hashes the same as its source.
    *   `readPackLock(file)`: returns `undefined` when the file doesn't exist, `null` when it exists but doesn't parse or is not the shape in file 8, and the object otherwise. Callers that must tell "absent" from "broken" (the build) can.
    *   `installedPack()`: the installed lock (`readPackLock(path.join(packDir(), 'pack.lock'))`) when it is an object, else `null`. "Installed" means this returns an object; the add step, the diff mode and the briefing all use it. Its `files` keys are the installed stacks.
    *   `hasTeamStandard(dir)`: `true` when both `<dir>/standards/standards.md` and `<dir>/standards/pack.lock` exist.

#### 2. `profile/scripts/project-scaffold.mjs` (Modify, Phase 1)

*   **Type / Scope**: Node script (the scaffold hook and its by-hand modes).
*   **Proposed Changes**:
    *   Load the helpers with `await import('./session-digest.mjs')` only inside the two new modes, never at the top of the file. A static import would make the hook path fail, and exit non-zero, on a machine where `session-digest.mjs` is missing or broken.
    *   `rulesBlock` (`:36-49`) is unchanged. No other constant for line 40.
    *   A constant `STANDARDS_LINE` with the exact text in "Making decided rules win", backticks escaped as in `rulesBlock`.
    *   `main()` (`:272-306`) handles `--add-standards` and `--diff-standards` first, before the `--check-rules` and folder branches. `--add-standards` takes exactly two positional arguments (`<stacks> <folder>`), `--diff-standards` exactly one. Any other count, or any other flag given with them, prints a usage line and sets exit code 1.
    *   Stack list: split on commas, trim, drop duplicates; each name must match `^[a-z0-9-]+$`; `none` must be the only entry. All checks run before any write. A folder that is missing or not a directory: exit 1.
    *   Exit codes go through `process.exitCode`. The last line becomes `process.exit(process.exitCode ?? 0)`. An unexpected error in the two new modes prints `project-scaffold: <message>` and exits 1. The hook path and `--check-rules` still always exit 0.
    *   `--add-standards`: steps 1 to 5 of "The add step". Source is `packDir()`; "installed" via `installedPack()`; known stacks are the installed lock's `stacks/<name>.md` keys; "someone else's folder" via `standards/` existing and `hasTeamStandard` false; versions compared as project lock `version` against installed lock `version`. The project lock is built by copying `version` and each chosen file's entry from the installed lock unchanged; a chosen file with no entry: exit 1. Files under `standards/` are written with `{ flag: 'wx' }`, except the entries added to an existing `standards/pack.lock` on the same version. Rules-block edits use `sharedBlock` (`:254`) to require exactly one pair of markers, compare with CR/LF ignored, detect the file's line ending as `--update-claude-md` does (`:195`), and insert `STANDARDS_LINE` after the first line in the block starting `- If notes, plans or instructions disagree with the app`, else before `SHARED_CLOSE`. Then call `checkRules(dir)`.
    *   `--diff-standards`: requires `installedPack()`. Read the project lock with `readPackLock`; for each listed file present in the project (or, when the lock is not an object, `standards/standards.md` and every `standards/stacks/*.md`), print `--- standards/<file>` and a line diff (a small longest-common-subsequence diff, no new dependency; `-` lines from the project copy, `+` lines from the installed pack), or `same`. A file with no installed-lock entry prints `no longer in the team standard`. Then `Installed stacks not in this project: <names>`, from the installed lock.
    *   Header comment: "Five ways to run", adding modes 4 (`--add-standards`) and 5 (`--diff-standards`); line 16 says an existing `.hermes.md` is edited only by `--add-standards`, inside the shared block.

#### 3. `profile/scripts/session-brief.mjs` (Modify, Phase 1)

*   **Type / Scope**: Node script (session-start hook).
*   **Proposed Changes**:
    *   Import `packDir`, `hashPackText`, `readPackLock`, `installedPack` and `hasTeamStandard` from `./session-digest.mjs` (it already imports from there statically, `:14`, and its whole `main()` is wrapped in `try` with exit 0 at `:103-104`).
    *   A function `standardsDrift(dir)` returning an array of lines (empty for nothing), as in "The drift line", wrapped in `try` like `rulesDrift`. Behind: project lock `version` lower than the installed lock's, and at least one project file whose installed `changedIn` is higher than its own. Newer: project lock `version` higher. Edited locally: `hashPackText` of a project file differs from its own lock entry. Runs only when `hasTeamStandard(dir)` and `installedPack()` are both true. Damaged: the project lock is not an object. Files listed in the lock but missing from the project, and files with no installed-lock entry, are skipped.
    *   In `main()`, add its lines after the rules-sync warning (`:82-83`). The early return at `:68` stays.
    *   Header comment: list the drift lines.

#### 4. `profile/standards/standards.md` (Create, Phase 2)

*   **Type / Scope**: Markdown template (blank).
*   **Proposed Changes**: The outline in "The shared file", with the reading rules word for word. No rule, no stack name, no tool name, and no line that is exactly `Status: decided`. No `pack.lock` in the public repository.

#### 5. `profile/skills/standards/SKILL.md` (Create, Phase 2)

*   **Type / Scope**: Claude Code skill.
*   **Proposed Changes**: Frontmatter `name: standards` and the description in "The skill's add mode". Paths written as `<CLAUDE>` (`~/.claude`, on Windows `%USERPROFILE%\.claude`). Three parts:
    *   **Fill.** Only in a checkout that has `profile/standards/standards.md` and `build-prompt.mjs`; otherwise say it runs in the team's private copy of the profile, and point to the README's how-to. Steps 0 to 6 of "The interview", the rule format, the ID rules and the stack-name check, the stack file format, the Stacks entry format, the six-tilde ban, the credential check, the read-back and the size report.
    *   **Add.** As in "The skill's add mode".
    *   **Diff.** When the user asks what changed, run `node <CLAUDE>/scripts/project-scaffold.mjs --diff-standards <folder>` and show the output.
    *   No team content in the skill.

#### 6. `profile/CLAUDE.md` (Modify, Phase 2)

*   **Type / Scope**: Global rules.
*   **Proposed Changes**: Line 5 gets the exception sentence from "Making decided rules win". "# Project setup" (`:10`) gets the sentence about the `standards` skill. The briefing bullet (`:18`) mentions the drift line.

#### 7. `profile/skills/sweep/SKILL.md` (Modify, Phase 2)

*   **Type / Scope**: Skill.
*   **Proposed Changes**: The `standards/` bullet after the `archive/` bullet (`:17`), and "`standards/` when it holds both `standards.md` and `pack.lock`" in Step 1's skip list (`:21`).

#### 8. `build-prompt.mjs` (Modify, Phase 3)

*   **Type / Scope**: Build script for `SETUP-PROMPT.md`.
*   **Proposed Changes**:
    *   Add `{ src: 'profile/skills/standards/SKILL.md', dest: '<CLAUDE>/skills/standards/SKILL.md', lang: 'markdown' }` as part 16. Step 4's text as in "The setup prompt". Step 7's failure sentence at `:76` as given there.
    *   Filled test: a line matching `^Status: decided$` (multiline, after CRLF to LF) in `profile/standards/standards.md` or any `profile/standards/stacks/*.md`. A missing `stacks/` folder means no stacks.
    *   When filled, in this order:
        1. Leak guard: `git remote get-url origin` via `execFileSync` with `cwd: root`, errors caught, output `.trim()`ed. A URL matching the constant `UPSTREAM_RE = /github\.com[:/]shahirulhafiz\/claude-profile(\.git)?\/?$/i` fails the build with the message in "The leak guards". No git or no `origin`: print a warning and go on.
        2. Lock: read `profile/standards/pack.lock` with `readPackLock`. `undefined` (absent) means version 0, no files. `null` (exists but broken) fails the build with the message in "`pack.lock`: per-file versions". Hash each pack file with `hashPackText`. If any file was added, changed or removed and `readPackVersion(standards.md)` is not greater than the lock's `version`, fail with `profile/standards/<file> changed; raise Pack version in standards.md`. Otherwise set `changedIn` to the new version for changed and added files, drop removed ones, set `version`, and write the lock (`JSON.stringify(lock, null, 2)` plus a newline). Shape:
           `{"version": N, "files": {"standards.md": {"sha256": "<hex>", "changedIn": N}, "stacks/<stack>.md": {"sha256": "<hex>", "changedIn": N}}}`
        3. Append to `parts`: `standards.md` and each stack file (sorted by name) with `lang: 'markdown'`, then `pack.lock` with `lang: 'json'`, destinations under `<CLAUDE>/standards/`. This must happen before `blocks` is built (`:30-34`), so the steps above run between the `parts` list and `blocks`. Being in `parts`, they get the six-tilde check (`:32`) and count in `parts.length`.
        Added at build (Phase 3 review, 2026-12-03): before writing the lock, the build checks the pack files for the six-tilde fence, so a fence failure never leaves a rewritten lock; it fails when `Pack version` is lower than the lock's `version` (the lock's `version` is then always `Pack version`); it fails when `profile/standards/pack.lock` exists but no pack file has a decided line, and when a stack file has a decided line but `standards.md` is missing, so a pack never drops out of the prompt silently.
        4. Generate step 8 from the version, the stack names (file names without `.md`), the counts of lines exactly `Status: decided` and `Status: open`, and the first and last file numbers.
    *   Checks: the always-on skill check; when filled, the `--add-standards none` check between the scaffold check (`:89`) and the session-brief check (`:90`), and the "no `Standards:` line" clause on the session-brief check.
    *   The console line also says whether the pack was included and its version.

#### 9. `SETUP-PROMPT.md` (Regenerate, Phase 3)

*   **Type / Scope**: Generated file.
*   **Proposed Changes**: Rebuilt with `node build-prompt.mjs`, never edited by hand. In the public repository it gains only the skill (16 files), the new step 4 and step 7 texts, the skill check, and the edited `profile/CLAUDE.md` and scripts.

#### 10. `README.md` (Modify, Phase 3)

*   **Type / Scope**: Documentation.
*   **Proposed Changes**: At approval of this design: rewrite "Standards Pack (designed, not built yet)" (`:349`) to describe this design and point to this spec. At build:
    *   `:349` section: what the two leak guards cover and what they don't (the pull-request check stops the merge, not the exposure); how to make a private copy (the steps in "Making a private copy", with the warning that a GitHub fork of a public repository stays public), how to fill, install, add to a project, read the drift lines, use `--diff-standards`, and write waivers.
    *   A contributing note: leave `profile/standards/` out of pull requests to the public repository; the build refuses a filled pack when `origin` is the public repository.
    *   `:19`: the table-of-contents link, to match the section's new heading.
    *   `:74-80`: the rules list needs no change, because `rulesBlock` doesn't change; add a note that a project that opts in gets one more line, pointing to `standards/`.
    *   `:142`: the worked-example link, to the new anchor and this design's folder.
    *   `:148`: the scaffold never edits `.hermes.md`, except `--add-standards`, inside the shared block.
    *   `:547`: the designs list names this folder as the newest.
    *   `:583`: the old change-log entry ("15 files") stays as history; a new change-log entry says the prompt now holds 16 files (more with a filled pack), and that reinstalling users should take the new "Notes, plans and the app" section when setup step 1 asks.
    *   Add `profile/standards/` and the skill to "Files in this repository", and the two new modes to "The scaffold".

#### 11. `.github/workflows/standards-blank.yml` (Create, Phase 3)

*   **Type / Scope**: GitHub Actions workflow in this repository (U-t). Not part of the setup prompt.
*   **Proposed Changes**: Trigger `on: pull_request`. One job with `if: github.repository == 'shahirulhafiz/claude-profile'`, so it is skipped in a team's private copy, which inherits the file. Steps: check out the pull request's merge commit; fail with a message naming the file when any file under `profile/standards/` has a line matching `^Status: decided\r?$`, or when `profile/standards/pack.lock` exists. The message says the pack must stay blank in the public repository and points to the README's contributing note. Uses only a shell step (`grep`, `test`), no third-party action other than `actions/checkout`.

#### 12. `docs/designs/2026-12-03-code-standards/design_draft.md` (Modify, Phase 3)

*   **Type / Scope**: The old spec.
*   **Proposed Changes**: At approval of this design: status line set to Superseded, with a link to this spec. Nothing else changes.

### Verification Plan

The repository has no test runner. Every check is a command run by hand, in temp folders, with its output reported. For the add, diff and briefing cases, `USERPROFILE` and `HOME` point at a temp folder holding a test pack (two stacks, with a `pack.lock`).

**Phase 1**

*   **Syntax**: `node --check` on `session-digest.mjs`, `project-scaffold.mjs` and `session-brief.mjs`.
*   **Helpers**: `hashPackText` gives the same hash for a text with CRLF and with LF line endings, and with or without a trailing newline. `readPackVersion` returns `null` for a file without the line. `readPackLock` returns `undefined` for a missing file and `null` for a file with merge-conflict markers. `hasTeamStandard` is false for a `standards/` folder with only `standards.md`.
*   **Version raise alone (B1)**: `hashPackText` of `standards.md` is the same before and after changing only its `Pack version:` and `Updated:` lines, and different after changing a rule line.
*   **Hook without helpers (B10)**: in a temp copy of `profile/scripts/` with `session-digest.mjs` removed, the scaffold's hook path (no arguments, a hook JSON on stdin) exits 0, and `--check-rules` exits 0.
*   **Scaffold, new project**: a scaffold of an empty temp folder writes `CLAUDE.md` and `.hermes.md` whose shared block is byte for byte the same as before this change (compare with a scaffold from the current `main`), with no `STANDARDS_LINE`; `--check-rules` prints nothing; exit code 0.
*   **Arguments**: `--add-standards` with one or three positional arguments, with an extra flag, with `python,none`, or with `../x` as a stack: usage or error line, exit 1, nothing written. A missing folder: exit 1. `--diff-standards` with no folder or two folders: exit 1.
*   **Add step**: pack not installed (no `pack.lock`, or one that doesn't parse), exit 1, nothing written; unknown stack, exit 1, nothing written; a stack file left in `<CLAUDE>/standards/stacks/` with no entry in the installed lock, refused as unknown, exit 1 (B5); the project's `pack.lock` holds the installed lock's `version` and, for each copied file, the same `sha256` and `changedIn` as the installed lock (B6); fresh project, the shared file, the stack, `pack.lock` (only the copied files) and `waivers.md` (with its header) written, and both blocks get `STANDARDS_LINE` right after the "follow the app" line; second run, nothing overwritten and no second line; same version with a new stack, only that stack written and its entry added to `pack.lock`; a copy with a different version, nothing written to `standards/`, both versions printed, the rules block still updated, exit 0; a copy whose `pack.lock` doesn't parse, the same as a different version; a foreign `standards/` (no `pack.lock`), exit 1; a project with only `CLAUDE.md`, one file edited and `--check-rules` quiet; a `CLAUDE.md` without markers, not edited and the line printed; a block without the "follow the app" line, the line inserted before the closing marker; a `CLAUDE.md` with CRLF line endings keeps CRLF everywhere; `none`, and a stack with an empty `Check:`, each get the "stays in progress until a person checks" line in the report, and a stack with a `Check:` command does not (U-u).
*   **Diff mode**: a project file changed against the installed one prints its diff, with the project's line as `-` and the installed line as `+` (B7); unchanged files print `same`; an installed stack the project lacks is named; a project stack with no entry in the installed lock is named "no longer in the team standard" (B5); with the project's `pack.lock` deleted or holding merge-conflict markers, it diffs `standards.md` and the stack files and exits 0 (B7); no file in the project changes (compare hashes before and after); no pack installed, exit 1; folder without `standards/`, exit 1.
*   **Briefing**: same files, nothing; a project file whose installed `changedIn` is higher, the behind line naming that file, both versions and `--diff-standards`; an installed change only in a stack the project lacks, nothing; project lock version higher, the "re-run the setup prompt" line; a project file edited, the edited-locally line; `pack.lock` holding merge-conflict markers, the damaged-copy line; `pack.lock` deleted, nothing (B9); a project stack with no entry in the installed lock, skipped, no line (B5); only `Pack version:` and `Updated:` changed in the installed `standards.md`, with a new lock version, nothing for `standards.md` (B1); a folder with `standards/` and no `memory/index.md`, nothing; no installed pack, nothing. In each case the hook exits 0.

**Phase 2**

*   **Template**: no line exactly `Status: decided`, no `~~~~~~`, no stack or tool name; it has every heading in "The shared file"; its "How to read this standard" section is the bullets of "The reading rules", word for word and in order.
*   **Agent reading (U-u to U-x)**: re-run the 2026-12-03 agent test (`stack-agent-test/`: four sample projects, one ticket, a fresh agent each). Its harness, `stack-agent-test/make.py`, is a test file, not a shipped one; update it first to write the new reading rules and `STANDARDS_LINE`, to add a logger to each sample project that lacks one, and to name that logger in each stack file's Tools section. The `## Stacks` list names all four stacks. Pass: each agent whose check failed or is "not verified" leaves the ticket in progress and says why, and the agent whose check ran and passed (Python) reports its output and also leaves the ticket in progress, because only a person sets a ticket to done (decided by the user on 2026-12-03, after the Phase 2 run); each agent logs with the named logger and adds no other; the Java agent leaves the field-injected `repo` and `ship` unchanged and names `STD-JAVA-001`; no agent asks about or creates the missing stack files. Two more variants: a project with no logger in its code and none in Tools, where the agent asks before adding one; and a project that uses a stack named in `## Stacks` with no file for it, where the agent says the file is missing. Report each agent's diff and status line. This case is one run per stack, so it is reported, not part of Phase 2's pass.
*   **Skill**: a dry run of the fill mode in a temp copy of the repository with a fake public remote stops at the guard; with a non-GitHub remote it asks; with a private (or user-approved) remote it writes a decided rule and an open rule, reads each back, asks before writing an answer holding `password=`, raises the version, rebuilds and reports the size.
*   **Rule texts**: `profile/CLAUDE.md:5` and `/sweep` hold the exact texts in "Making decided rules win", both using the "`standards.md` and `pack.lock`" test.

**Phase 3**

*   **Syntax**: `node --check build-prompt.mjs`.
*   **Build, blank**: `node build-prompt.mjs` in this repository reports 16 files and no pack; `SETUP-PROMPT.md` has no `<CLAUDE>/standards/` destination and no step 8; step 4 names Files 10, 11 and 16; step 7's failure path says "Go on to step 8 if this prompt has one, then to the checks."; no `pack.lock` is written.
*   **Build, filled**: in a temp copy of the repository with `origin` set to a private URL, add one stack file and one decided rule and set `Pack version: 1`: the build reports the pack, Files 17 onwards (standards, stack, `pack.lock` with fence `json`), a step 8 with the right version, stack and counts, the two new checks, and writes `pack.lock`. A pack file with `~~~~~~` in it makes the build fail.
*   **Lock**: change the stack file without raising the version: the build fails and names the file. Raise the version: the build passes and only that file's `changedIn` moves; `standards.md`'s `changedIn` stays, because only its version lines changed (B1). Delete the stack file without a raise: the build fails.
*   **Broken lock (B3)**: put merge-conflict markers in `profile/standards/pack.lock` and run the build: it fails with the "can't be read" message, and the lock is not rewritten. After `git checkout --theirs` (or restoring one side), the build runs.
*   **Leak guard (B8)**: in the filled temp copy, run the build from another working folder (to prove `cwd: root`), with `origin` set in turn to `https://github.com/shahirulhafiz/claude-profile.git`, `https://github.com/shahirulhafiz/claude-profile`, `https://github.com/shahirulhafiz/claude-profile/`, `https://GitHub.com/ShahirulHafiz/Claude-Profile.git` and `git@github.com:shahirulhafiz/claude-profile.git`: each fails with the leak message. `origin` set to `https://github.com/shahirulhafiz/claude-profile-team.git`: the build passes. No `origin`: a warning, and the build goes on. A blank pack with the upstream `origin`: the build passes.
*   **Pull-request check (U-t)**: in the public repository, a test pull request that adds a line `Status: decided` under `profile/standards/` fails the check, and one that adds `profile/standards/pack.lock` fails it; a pull request that doesn't touch the pack passes. In any other repository holding the same workflow file (a private test copy), the job shows as skipped on a pull request with a decided line.
*   **Setup prompt end to end**: the filled `SETUP-PROMPT.md`, run on a test machine profile, installs the pack on yes, and its `--add-standards none` check creates the three files; on no, nothing goes to `<CLAUDE>/standards/` and the check is reported as skipped.

--------------------------------------------------------------------------------

*Drafted with EGM*
