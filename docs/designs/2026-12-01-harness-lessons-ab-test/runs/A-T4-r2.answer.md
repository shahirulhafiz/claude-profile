Ticket 04 is only partly done: the discount change is in, but one existing test now fails and I stopped there. I skipped the review step because the build is blocked.

**What changed**
- In `invkit/pricing.py:49`, `order_size_discount_pct` now returns 15 instead of 12 for 100 to 199 units. The 200+ tier (18%) and the lower tiers are unchanged.
- I added a line to `memory/log.md`.
- The starting commit was b01491c with a clean tree, and nothing is committed.

**Check results**
`python -m pytest -q` gives 47 passed and 1 failed.
- The target test `test_bulk_tier_100_units_gets_15` passes.
- `tests/test_pricing.py::TestBulkTier::test_line_total_bulk_100` now fails (`85.0 != 88.0`). It expects 100 units at 1.00 to cost 88.0, which is the old 12% rate. At 15% the correct total is 85.0.

**The spec contradicts itself.** "Done when" item 2 says the whole suite must pass and the test files must not be edited. The old 12% test and the new 15% rule can't both hold, so I didn't edit the test or work around it.

**Decision for you:** either allow `test_line_total_bulk_100` to be updated to expect 85.0, which I recommend because it's the stale half of the old rule, or tell me the 12% behaviour should stay for `line_total`. I left the ticket's status line as "not started", since it isn't done.

No other notes or TODOs looked relevant.