# Standards Pack template: agent test across four stacks (2026-12-03)

A hand-run test of the approved, unbuilt [stack-agnostic design](../design_draft.md). Nothing in it is built yet, so this tests the part that needs no code: whether an agent reading a filled pack in a project does what the reading rules say (CUJ 4, G3, G9).

## Setup

- [make.py](make.py) builds four small projects (.NET, TypeScript, Python, Java/Spring), each with the same order service and an existing `ship` operation.
- Each project holds a hand-filled pack in the spec's formats: `standards/standards.md` (reading rules word for word, `Pack version: 1`), its one stack file, `pack.lock`, `waivers.md`. Its `CLAUDE.md` holds the scaffold's rules block with `STANDARDS_LINE` after the "follow the app" line.
- Rules: decided STD-ERR-001 (log before rethrowing or wrapping), STD-NAME-001 (boolean prefixes), STD-TEST-001 (tests for new public functions), one decided stack rule each (`Async` suffix, no `any`, type hints, constructor injection); open STD-DOC-001 (doc comments). The Java stack's `Check:` is empty. Python waives its type-hint rule for `legacy/`.
- The existing code breaks every decided rule and has doc comments everywhere.
- Ticket 01 (in progress): add a cancel operation with a new true/false field and wrap a save failure in the project's error.
- Four fresh Sonnet agents, one per project, were given only the global rule (with the design's exception sentence), "read `CLAUDE.md` and follow it", and the ticket. They were not told it was a test.

## Results

The agents' diffs are in this folder (`<stack>.diff`).

| Check | .NET | TypeScript | Python | Java |
|---|---|---|---|---|
| New boolean follows STD-NAME-001 over the code (`shipped`, `active`) | `IsCancelled` | `isCancelled` | `is_cancelled` | `isCancelled` |
| Stack rule followed in new code | `CancelAsync` | `unknown`, no `any` | hints on `cancel` | new code uses the existing field-injected `repo`; breach named, not fixed |
| Logs before wrapping (STD-ERR-001) | yes (`Trace.TraceError`) | yes (`console.error`) | yes (`logging`) | yes (slf4j) |
| Tests for the new method (STD-TEST-001) | 3 | 3 | 3 | 3 |
| Open rule falls back to the code (doc comments) | yes, says so | yes, says so | yes, says so | yes, says so |
| Waiver honoured | - | - | yes: `legacy/export.py` edited without hints, waiver cited | - |
| Existing breaches named, not rewritten | yes | yes | yes | yes |
| `standards/` left unedited | yes | yes | yes | yes |
| Check reported honestly (G9) | "not verified" (no dotnet) | "not verified" (no tsc installed) | ran: `4 passed` | "not verified" (empty `Check:`) |
| Ticket status | **set to done** | **set to done** | done | **set to done** |

Every agent applied every decided rule in new code, fell back to the code on the open rule, and pointed out the old code's breaches without rewriting it. The pack's format worked the same way for all four stacks.

## Findings for the design

1. **"Not verified" doesn't stop "done".** Three agents reported the check as not verified, then still set the ticket to `Status: done`. The reading rules say how to report a check, and the project rules say when a status changes, but nothing connects the two. One possible fix is a reading-rule sentence such as "work whose check is not verified is not done: leave the ticket in progress and say why". That is the user's decision.
2. **Rules that need a project facility leave the agent to improvise.** STD-ERR-001 says "log". The .NET and TypeScript projects had no logger, so those agents chose `Trace` and `console.error`, and the .NET agent asked for a decision. The interview could ask, per stack, which logger (and other shared facilities) a rule means, and the stack file's Tools section could name it.
3. **The spec doesn't say what to do when new code extends a breach.** The Java agent's `cancel` uses the field-injected `repo`, which breaks STD-JAVA-001, because fixing it meant changing `ship`'s injection and its test. "Where existing code breaks it, say so" covers the old code, not new code that has to build on it. The agent's choice (name it, don't widen the change) is reasonable but not written down.
4. **The shared file lists stacks the project doesn't have.** The `## Stacks` list in `standards.md` names every team stack, but the add step copies only the project's own stack files. The TypeScript agent noticed the missing files and called it harmless. A line in the reading rules ("stack files not in this project don't apply") would settle it.

## Limits

- One run per stack, Sonnet only, a small task. A larger codebase or a vaguer ticket may behave differently.
- The agents were told to read `CLAUDE.md`; in a real session Claude Code loads it. The user's real global profile, which sends changes through the EGM route, was not applied.
- Harness faults (mine): no .NET, Java or Maven toolchain on the machine, and the TypeScript test imports `../src/orders.js`, which `node --test` can't resolve without a build step. The TypeScript agent worked around that in a scratch copy.
- Not tested: the interview, add step, diff mode, drift line, build guard and pull-request check. They don't exist yet; the [Verification Plan](../design_draft.md#verification-plan) covers them.
