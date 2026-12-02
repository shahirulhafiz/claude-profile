---
description: Build route. Implements a spec the user has approved, using worker agents, then tests and reviews it.
argument-hint: <path to the approved spec>
---

Implement: $ARGUMENTS

Before anything else, confirm the user approved this spec. If you cannot tell, ask; do not build from an unapproved draft.

Before the first edit, note the starting commit and any uncommitted changes. Leave the user's existing changes as they are: no stash, reset, restore, clean or commit of them.

You are the orchestrator: you brief the workers and check their results, they do the work. Give each worker the spec path, the files or area it owns, the constraints, and what done looks like.

1. **Implement** — use the project's own developer agents in `.claude/agents/` when it has ones that fit the work; otherwise use the `builder` agent (model sonnet). Run workers in parallel only when they touch different files. For a change of a file or two, make it yourself.
2. **Test** — add or update tests for the change, following the project's test conventions (a `test-author` agent if the project has one). Name the "Done when" ID (for example `07.1`) in each test's name or in a comment. Use targeted tests while you build. **Hard stop:** if the same test or check still fails after 3 fix attempts, stop patching and report what you tried, with `Blocked: <why>`.
3. **Verify** — once, before review, run the verify command from the `## Checks` section of the project's `CLAUDE.md`. If there is no such section, run the project's own checks (the ones its README, `CLAUDE.md` or package scripts name). Save the raw output to `docs/evidence/<YYYY-MM-DD>/<ticket-or-slug>-checks.txt`. A check that is not wired, or did not run, is reported as NOT RUN, never as passed; a deferred check needs a written reason. If the project has no verify command, say so in the report instead of implying it is green.
4. **Review** — a fresh reviewer (the project's `code-reviewer` agent if it has one, otherwise the `reviewer` agent with model opus) judges the diff against the spec, without this conversation. Give it the spec path, the evidence file, and this verdict block, which it must end with:

   ```
   Verdict: PASS | FAIL
   Done when: each point → test or evidence that proves it, or "not proven"
   Checks: verify result file, anything NOT RUN and why
   Blocking: B1..Bn   Non-blocking: N1..Nn
   Plan vs reality: gaps found that the build report did not mention
   ```

   FAIL if any "Done when" point is unproven, any required check failed or did not run, or there is an unreported gap. Save the verdict next to the evidence as `<ticket-or-slug>-verdict.txt`. If the build had to depart from the spec, update the spec and say so. On FAIL, fix and review again, at most 3 rounds; after that, stop and report what is still open.
5. **Report** — what changed; the real output of the checks, with anything NOT RUN; links to the evidence and verdict files; anything not done; and a short table: planned → what actually happened → why. A gap that is hidden counts as a FAIL. End the log line with `Verdict: PASS|FAIL, NOT RUN: n, evidence: <path>`.
