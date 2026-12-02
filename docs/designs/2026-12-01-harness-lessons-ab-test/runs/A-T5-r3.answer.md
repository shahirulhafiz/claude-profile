Ticket 05 is done. `validate_sku` now holds the only SKU regex under `invkit/`, and `add_item` and `build_order_line` both call it. The tests pass (46 tests, OK) after the final edit.

- **The helper:** `invkit/validation.py` has `validate_sku(sku)`, which replaces the old `check_item_sku` (the third copy of the regex). Nothing else referenced the old name. It returns a real `True` or `False`.
- **Callers:** `inventory.add_item` and `orders.build_order_line` call it, and their unused `import re` lines are gone. Their error messages and exception types are unchanged.
- **Tests:** I renamed the calls in `tests/test_validation.py` and made them check for exactly `True` or `False`. The existing bad-SKU tests for the two callers already cover them, so I added none.
- **Review:** A fresh reviewer (opus) found no problems against the spec. Its one minor point was that I'd dropped the blank line between the imports in `orders.py`. I put it back.
- **Bookkeeping:** I set the ticket to `Status: done` and added a line to `memory/log.md`.

I started from commit b4be0b4 with a clean tree and haven't committed anything. The old validator's quirk is unchanged: `"AB-1234\n"` is still accepted, because `$` matches before a trailing newline. I kept it because the spec says behaviour must not change.