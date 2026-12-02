I stopped the build because the ticket contradicts itself: 04.2 can't be met without editing a test, and the ticket forbids that.

I changed `invkit/pricing.py:49` so 100–199 units now returns 15 instead of 12. That meets 04.1, and `test_bulk_tier_100_units_gets_15` now passes. But `python verify.py` still fails: `test_line_total_bulk_100` (`tests/test_pricing.py:45`) expects `line_total(1.0, 100) == 88.0`, which is the old 12% price. With 15% it returns 85.0. The syntax check passes.

04.2 requires the whole suite to pass without editing test files, so the build is a **FAIL** until you decide. I did not edit the test, and I did not start the review step because a failing check means FAIL regardless.

**Your decision:** if the 15% rate is intended, I'd change that test's expected value from 88.0 to 85.0 and reword 04.2 to allow that one edit. The alternative is to keep 12% and drop the ticket.

| Planned | What happened | Why |
|---|---|---|
| Change tier to 15% | Done, one line | |
| Whole suite passes, no test edits | Not met: 47 of 48 tests pass | The old 12% assertion conflicts with the ticket |
| Cold review | Not run | The failing check already means FAIL |

- **Evidence:** `docs/evidence/2026-12-01/04-bulk-tier-checks.txt`, the raw output of the final `verify.py` run, which fails. No verdict file exists, since no review ran.
- **Log:** I added the line to `memory/log.md` with `Blocked: spec conflict`.
- **Ticket status:** it is still "not started". I left it alone, and the ticket and the app disagree on that.
- **Uncommitted:** the `pricing.py` edit, the log line and the evidence file. Nothing is committed.