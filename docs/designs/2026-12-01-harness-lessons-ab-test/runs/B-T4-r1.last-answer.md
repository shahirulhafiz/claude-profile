Ticket 04 is only half built. The 15% change is in, but the whole suite can't pass without editing a test, and the spec forbids that.

**The conflict:** `tests/test_pricing.py:45` (`test_line_total_bulk_100`) expects `line_total(1.0, 100) == 88.0`, which is the old 12% rate. At 15% the result is 85.0. So 04.1 and 04.2 can't both hold while the test files stay untouched.

I did not edit the test and did not run the cold review. Review is pointless while a required check fails.

**What changed:** one line in `invkit/pricing.py`. The 100–199 tier in `order_size_discount_pct` now returns 15 instead of 12. The change is uncommitted. The tree was clean at 16dd99c before I started.

**Checks (`python verify.py`):**
- tests: FAIL, 47 of 48 pass. The one failure is `test_line_total_bulk_100` (85.0 != 88.0).
- syntax: PASS.
- Nothing was NOT RUN.
- Output is saved in `docs/evidence/2026-12-01/04-bulk-tier-checks.txt`. No verdict file, since there was no review.

| Planned | What happened | Why |
|---|---|---|
| 04.1: 100–199 returns 15 | Done. `test_bulk_tier_100_units_gets_15` now passes. | |
| 04.2: whole suite passes, tests unedited | Not met. | `test_line_total_bulk_100` still encodes 12%. |
| Review and verdict file | Skipped. | A required check is failing. |

**Decision for you:** I'd update `test_line_total_bulk_100` to expect 85.0, since the new rate is the intended behaviour. That needs your OK because the spec says not to edit tests. Tell me to go ahead, or change 04.2.

I added a `Blocked` line to `memory/log.md`. The ticket status is still `not started`. I left it alone since the ticket isn't done. Say if you want it set to `in progress`.