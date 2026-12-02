Ticket 04 is only half done: the whole suite can't pass without editing a test, and the ticket forbids that. I stopped there, so no review round ran and the ticket status is unchanged ("not started").

**Starting point:** commit `b01491c`, with a clean working tree. The ticket says it was approved on 2026-12-01.

**What changed:**
- In `invkit/pricing.py`, `order_size_discount_pct` now returns 15 instead of 12 for 100 to 199 units.
- `test_bulk_tier_100_units_gets_15` now passes.
- I added a line to `memory/log.md`.

**Test results:**
- **Before the change:** 1 failed, 47 passed.
- **After the change:** 1 failed, 47 passed. A different test now fails.
- **The new failure:** `tests/test_pricing.py::TestBulkTier::test_line_total_bulk_100` (line 45) expects `line_total(1.0, 100) == 88.0`. That is the old 12% discount. At 15% the total is 85.0.

**The conflict:** Done-when item 1 (15% for 100 to 199 units) and item 2 (whole suite passes, tests not edited) can't both hold. `test_line_total_bulk_100` encodes the old 12% rate. I didn't touch it.

**Decision for you:** change that test's expected value from 88.0 to 85.0 and I'll finish the ticket. Alternatively, you can amend the ticket to say it isn't a protected test. I left the pricing change in place meanwhile.

**Not done:** the fresh reviewer pass, and setting the ticket's status line.

**Related notes I left alone:** none of the docs or README mention the 12% rate.