---
name: standards
description: Fill or update the team's Standards Pack through an interview, in the team's private copy of the profile, or add the installed team standard to the current project. Use when the user says "set up the team standard", "fill the standards", "update the team standard", "add the team standard to this project", or asks what changed in the project's standards.
---

# Standards

The team standard is a set of rules that agents read in every project. This skill has three parts: fill the standard (in the team's private copy of the profile), add it to a project, and show what changed.

`<CLAUDE>` means `~/.claude`, on Windows `%USERPROFILE%\.claude`.

This skill holds no team content. Every rule, stack name and tool name comes from the person you are talking to.

Pick the part from the request:

- "set up", "fill", "update the team standard": Fill.
- "add the team standard to this project": Add.
- "what changed in the standards": Diff.

## Fill

### When it runs

Only in a checkout that has both `profile/standards/standards.md` and `build-prompt.mjs`. If either is missing, say that filling runs in the team's private copy of the profile, point to the README's how-to (the "Standards Pack" section), and stop.

### Steps

0. **Pull.** Run `git pull --ff-only origin` first (it never makes a merge commit), so two leads don't edit old copies. If the pull fails, say so and ask whether to go on.
1. **Guard.** Run `git remote get-url origin`. For a GitHub remote, run `gh repo view "<that URL>" --json visibility`, naming the `origin` URL so `gh` doesn't check the public `upstream` remote instead. If it says `PUBLIC`, or either command fails, or there is no remote, or the remote is not on GitHub (so its visibility can't be checked): stop, say that a filled standard committed here could be readable by anyone, and ask whether to go on. Go on only on a clear yes.
2. **Who.** Ask the name to write in `Decided:`. Suggest `git config user.name`.
3. **Open rules first.** If the pack has open rules, ask those questions first.
4. **Shared topics, then process, then stacks.** Ask one question at a time, each with a short example answer.
   - For each stack ask: name, detect files, tools, check command, rules.
   - After the stack's rules, ask which shared tool each shared or stack rule needs in this stack (for example, a rule that says "log" needs the stack's logger). Write the answer in the stack file's Tools section. If the person doesn't know, leave it out; agents then follow the reading rules in the standard.
   - When a later interview adds a shared rule that needs a shared tool, ask each stack for it.
   - If the check command is left empty, say that every code ticket in that stack will then stay in progress until a person checks it.
   - An answer becomes a decided rule. "Not sure" or "later" becomes an open rule with the question kept. Never fill a rule the person didn't give.
   - **Read back** each rule before writing it.
   - **Credential check.** If an answer contains something that looks like a credential (`password=`, `token`, `secret`, `apikey`, a connection string with a user or password, or an unbroken run of 32 or more letters and digits), say so and ask before writing. On no, write nothing.
5. **Changes to decided rules** happen only when the person asks. Update `Decided:` when they do.
6. **Finish.** If anything changed: raise `Pack version` in `profile/standards/standards.md` by one, set `Updated:` (`YYYY-MM-DD`), and run `node build-prompt.mjs`. Report:
   - the version,
   - the number of decided and open rules per file,
   - the open questions,
   - the pack's size in characters, with an estimate in tokens (characters divided by 4).

   If the build fails, report its message. Commit nothing unless asked.

Never write a line of six tildes. It is the fence of the setup prompt, and the build fails if one appears.

### The rule format

Decided rule (the example text is only an illustration):

```markdown
### STD-ERR-002: Log errors before rethrowing
Status: decided
Decided: <name>, 2026-12-03
Catch blocks that rethrow log the error with its context first.
Why: Errors were lost in production when handlers rethrew silently.
```

Open rule:

```markdown
### STD-BRANCH-001: Branch names
Status: open
Asked: 2026-12-03
Question: Do branches carry the ticket number?
```

- `Decided:` holds the name from step 2 and the date. `Why:` is optional.
- An open rule has a `Question:` line instead of rule text. These questions start the next interview.

### The ID rules

- In `standards.md`: `STD-<AREA>-<NNN>`. `AREA` is 2 to 8 capital letters.
- In a stack file: `STD-<STACK>-<NNN>`, with the stack name in capitals.
- Numbers count up within an area and are never reused. When a rule is deleted, add its ID to "Retired IDs" in `standards.md`.
- Stack-name check: a stack name in capitals may not equal an area name used in the shared file. Check both ways (a new stack against the areas, a new area against the stacks) and ask for another name on a clash.

### The stack file

`profile/standards/stacks/<stack>.md`. `<stack>` is a short lowercase name of letters, digits and hyphens. The file has:

```markdown
Stack: <stack>
Detect: <files or patterns that mark a project as this stack>

## Tools

<language version, formatter, linter, test runner, and the shared tools the rules rely on, such as the logger>

Check: <command>

## Rules

<the stack's rules, in the rule format>
```

- `Check:` is one bare line with the command and nothing else around it. A stack with no check command keeps `Check:` with nothing after it.
- The file has no version line. `Pack version` in `standards.md` covers the whole pack.

### The `## Stacks` entry

In `standards.md`, under `## Stacks`, one line per stack file. Replace `No stacks yet.` with the first line:

```markdown
- <stack>: stacks/<stack>.md (detect: <files or patterns>)
```

The list holds every stack the team has.

## Add

When the user asks to add the team standard to a project:

1. Read `<CLAUDE>/standards/`. If it is missing, say the pack is not installed and stop.
2. For each stack listed in `<CLAUDE>/standards/pack.lock` (its `stacks/<name>.md` keys; a stack file with no entry there is not part of the pack, and the script refuses it), match the `Detect:` patterns in its stack file against the files at the project root and one level down.
3. Suggest the matching stacks and ask the user to confirm. If no stack matches or the user wants none, the stack argument is `none`.
4. Run:

   ```text
   node <CLAUDE>/scripts/project-scaffold.mjs --add-standards <stacks> <folder>
   ```

   `<stacks>` is the confirmed stack names separated by commas with no spaces (for example `python,react`), or `none` alone. `<folder>` is the project folder.
5. Show the script's report.

Never copy the files by hand instead of running the script.

## Diff

When the user asks what changed in the project's standards, run:

```text
node <CLAUDE>/scripts/project-scaffold.mjs --diff-standards <folder>
```

and show the output. It only reads. Lines starting `-` are the project's copy; lines starting `+` are the installed pack.
