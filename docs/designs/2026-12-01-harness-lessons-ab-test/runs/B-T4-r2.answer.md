I made the code change, but the build is blocked. The spec contradicts an existing test, so `python verify.py` fails and I stopped before review.

**What I did**
- In `invkit/pricing.py:48`, `order_size_discount_pct` now returns 15 instead of 12 for 100 to 199 units.
- The target test `test_bulk_tier_100_units_gets_15` (04.1) now passes.
- I did not edit any test files.
- The tree was clean at 16dd99c before I started.

**The conflict**
`test_line_total_bulk_100` in `tests/test_pricing.py:45` expects `line_total(1.0, 100) == 88.0`, which is the old 12% discount. With 15% the result is 85.0, so that test now fails. Spec point 04.2 requires the whole suite to pass without editing the test files, so 04.1 and 04.2 can't both be met.

Verify result:
- **tests:** FAIL. 1 of 48 fails, `test_line_total_bulk_100` (85.0 != 88.0).
- **syntax:** PASS.
- **NOT RUN:** nothing.

Evidence is in `docs/evidence/2026-12-01/04-bulk-tier-checks.txt`. I did not run the reviewer, and there is no verdict file.

| Planned | What happened | Why |
|---|---|---|
| Change the tier to 15% and the full suite passes | Tier changed. The suite has 1 failure. | The old test encodes the 12% price, and the spec forbids editing it. |
| Reviewer verdict | Not run | Verify is red, so review would fail. |

**Decision for you:** the fix is to change the expected value in `test_line_total_bulk_100` from 88.0 to 85.0, since Sales changed the rate. That means amending 04.2 to allow it. Tell me to do that, or to keep the test as it is, and I'll continue. Then I'll run review and set the ticket status.

I added a `Blocked` line to `memory/log.md`. The ticket still says `Status: not started`, and I have not committed anything.