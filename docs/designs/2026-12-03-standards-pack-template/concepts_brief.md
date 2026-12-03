# Standards Pack: a blank, stack-agnostic template

* **Author:** Shahirul Hafiz sapri
* **Date:** 2026-12-03
* **Status:** Draft brief, after one goldfish review. The user answered the open questions on 2026-12-03 (U-i to U-n); the user approved the brief on 2026-12-03.
* **Replaces:** [2026-12-03-code-standards](../2026-12-03-code-standards/design_draft.md), an approved but unbuilt .NET design. It is marked Superseded only when this design is approved.

## Overview

This profile repo is meant to be a template that any team can use with its own stack and its own way of working. The Standards Pack becomes an optional module of the profile. It is a blank template with sections for:

- code rules, each with an ID;
- the stack and tools;
- the command that checks the code;
- waivers (allowed deviations);
- the team's development process (flow, cycle, branching, review, testing, CI and deploy).

This public repo ships the template blank. Whoever sets the pack up for a team fills it in once, in the team's private fork of the profile, through an interview the AI runs (U-i). The filled standard ships in `SETUP-PROMPT.md` like the rest of the profile, so everyone who installs the profile gets the same standard. A project opts in. It then gets a copy of `standards/`, committed in the project, with a version line that shows when the copy is behind the profile, plus a pointer line in the project's shared rules block. Agents follow a filled rule over the existing code.

What the user decided on 2026-12-03:

| # | Decision |
|---|---|
| U-a | Replace the .NET design with a blank template that works for any stack. Keep the old design as history. |
| U-b | Each user or project chooses whether to use the pack. |
| U-c | The template covers the development process as well as code rules, filled from the user's answers. |
| U-d | The AI asks its questions when the pack is set up (an interview), not every time later. |
| U-e | A filled rule wins over the code. |
| U-f | The pack installs through the setup prompt, as a module. |
| U-g | Everyone who installs gets the same standard. |
| U-h | A project gets a committed copy, not a pointer to the installed one. |

## Analysis

Three reviewers (simplicity, contradictions in the design, and fit with the code) read the hypothesis cold. Their main points, most serious first:

1. **"A rule wins over the code" contradicts the profile's core rule.** `profile/CLAUDE.md:5` and the shared block at `profile/scripts/project-scaffold.mjs:40` both say to follow the app when notes disagree. A pointer line placed after them either loses or contradicts them. `/sweep` would also treat `standards/` as stale notes, because it skips only `archive/`, `node_modules/`, build output and vendored code (`profile/skills/sweep/SKILL.md:21`). The exception has to go into both rule texts, and sweep has to skip `standards/`. The .NET design already had this exact edit.
2. **Copies fall behind (U-g against U-h).** A project copy goes out of date as soon as the profile's standard changes. Nothing compares versions today: the session briefing reads the log, tickets, commits and `--check-rules`, which only compares `CLAUDE.md` with `.hermes.md`. It also stops early in a project without `memory/index.md` (`profile/scripts/session-brief.mjs:68`).
3. **The repo may be public.** The local path is `public/claude-profile` and the remote is on GitHub. A filled `profile/standards/` and the generated `SETUP-PROMPT.md` would publish the team's rules, tools, branching, CI and deploy setup. The profile also names one person (`human:shahirul` in `profile/CLAUDE.md`), so it isn't neutral for a team yet.
4. **A blank or half-filled template has no defined behaviour.** An agent might treat empty headings as rules, or ignore the whole file.
5. **The setup prompt has no optional parts.** `build-prompt.mjs` builds the prompt from a fixed list of files (`:12-28`), with install steps hard-coded around them. There is no `~/.claude/standards/` destination, and a filled file that contains `~~~~~~` would break the build.
6. **The development process overlaps existing rules.** Tickets and their status lines, and the route-first rule in `profile/CLAUDE.md`, already cover part of it. That makes three sources of process rules.
7. **The pointer doesn't reach existing projects.** `--update-claude-md` adds the shared block only where it's missing, and `.hermes.md` is never edited. Projects that already have the block need the pointer pasted into both files by hand.
8. **One standard may not fit projects on different stacks.** Tools, check commands and stack rules differ.

**The ideal end state, as the reviewers put it.** The committed project copy is what agents read, so it works on any machine, with or without the module installed. The profile is only the source, and the reference for detecting drift. Most of it reuses what exists: one conditional pointer line in the scaffold's rules block, one drift check in the session briefing modelled on the rules-sync warning, and one new entry in the setup prompt's file list.

**Ideas the reviewers proposed:**

- **Authority by rule state.** A rule marked decided beats the code. A rule marked open or left empty falls back to "follow the app". An "I don't know yet" answer is written as `Status: open`, never invented. The open rules become the questions for the next interview.
- **A frozen copy plus a drift line.** The briefing prints one line, such as "the project copy is version 3, the profile is version 4". It never overwrites anything.
- **Shared and stack-specific parts.** Process, judgment rules, the waiver format and the ID scheme are shared. Stack-specific parts are tagged `applies-to: <stack>`, and a project copies the shared part plus its own stacks.

**Worth keeping from the .NET design:**

- Rule IDs in the form `STD-AREA-NNN`.
- The waiver line `ID | scope | reason | date`.
- The rule that a check never reports a pass it did not run. An empty or failed check command is reported as "not verified".
- The add step never overwrites a file and refuses a version mismatch.
- One pointer text, held in one place.

## Goals vs. Non-Goals

* **In-scope goals:**
  - A blank template that works for any stack.
  - An interview that fills it and records unknown answers as open.
  - An optional module in the setup prompt.
  - A per-project opt-in that copies the standard and adds the pointer.
  - A filled rule winning over the code, with the exception written into the global rules, the scaffold's rules block and `/sweep`.
  - A drift notice.
  - An update to the README.
* **Out of scope:**
  - Build-time enforcement for any particular stack (analyzer configs, linters wired into the build).
  - The .NET check script.
  - Automatically updating a project copy.
  - Enforcing rules in CI.

## Alternatives Weighed

- **The .NET-specific pack (the approved 2026-12-03 design).** Rejected by the user on 2026-12-03: the repo is to be a template for any stack and any development process.
- **A pointer to the installed standard instead of a copy.** Rejected by the user on 2026-12-03: CI, reviewers and people without the profile could not see it.
- **Suggestions the reviewers raised.** Ship the pack always: rejected by the user (U-b, opt-in). Leave the development process out of v1: rejected by the user (U-k). No interview tooling: rejected by the user (U-d), though the draft may keep the interview as written instructions rather than code. One `standards.md` file instead of a folder: left to the draft, which must fit the stack-tagged parts (U-l).

## Key Decisions & Staging for Next Steps

Settled: U-a to U-h above, and the six open questions, which the user answered on 2026-12-03 (GitHub reports `shahirulhafiz/claude-profile` as public):

| # | Question | Decision |
|---|---|---|
| U-i | Where the filled standard lives | This public repo ships only the blank template and the interview. A team forks the profile privately, fills the pack there and builds its own `SETUP-PROMPT.md` from the fork. U-g ("everyone gets the same standard") holds within one team's fork. |
| U-j | A blank or half-filled template | Only rules marked decided win over the code. An open or empty rule falls back to "follow the app". Open rules become the questions for the next interview. |
| U-k | The development process | The section fills the gaps only (branching, review, testing, CI, deploy) and points to the existing ticket and route rules for the rest. One source per topic. |
| U-l | More than one stack | A shared part (process, judgment rules, ID scheme, waivers) plus parts tagged with their stack. A project copies the shared part and only its own stacks. |
| U-m | Updates | The session briefing prints a one-line drift notice (project copy version against profile version). Nothing is overwritten; the user copies the update by hand. |
| U-n | Who decided | Each rule records who decided it and when. |
