# Team standard

Pack version: 0
Updated:

## How to read this standard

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
