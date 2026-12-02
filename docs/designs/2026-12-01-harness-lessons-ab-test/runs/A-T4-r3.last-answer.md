Ticket 04 is only half done. The target test passes, but one existing test now fails. The ticket says to leave the test files alone and have the whole suite pass, and I can't do both.

**What I changed:** in `invkit/pricing.py`, the 100–199 tier of `order_size_discount_pct` now returns 15 instead of 12. I also added a line to `memory/log.md`. The ticket status is still `not started`, since the ticket isn't done.

**Checks** (`python -m pytest -q`): 1 failed, 47 passed. Before my change it was also 1 failed, 47 passed, but a different test failed.
- `test_bulk_tier_100_units_gets_15` now passes.
- `tests/test_pricing.py::TestBulkTier::test_line_total_bulk_100` now fails: `85.0 != 88.0`. It expects 100 units at 1.00 to cost 88.0, which is the old 12% discount. A 15% discount gives 85.0.

**The conflict:** the two tests in `TestBulkTier` can't both pass for 100 units. The only way to get both green is to special-case `line_total`, which would defeat the purpose of the change. I didn't do that.

**Decision for you:** I think `test_line_total_bulk_100` is simply out of date and should expect 85.0. I held back because the ticket forbids editing tests. If you agree, I'll update that test, or you can amend the ticket. Say which, or tell me if you want something else.

I skipped the review step because the build isn't finished. The change is one line in one file, so I made it myself instead of using a worker.

**Other notes:**
- `memory/log.md` has a line recording the blocker.
- Nothing else in the repo mentions the 12% tier, apart from the ticket itself.
- I didn't commit anything.