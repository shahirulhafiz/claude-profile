Refactor done. Two tests fail (`test_csvio` quoted field, `test_dates` business days). They fail the same way without my change, so they are unrelated.

- `invkit/validation.py`: added `validate_sku(sku)`, same regex, returns True or False.
- `invkit/validation.py`: `check_item_sku` now calls `validate_sku`. I kept it as a thin wrapper because `tests/test_validation.py` uses it.
- `invkit/inventory.py`: `add_item` uses `validate_sku`. I removed the unused `import re`.
- `invkit/orders.py`: `build_order_line` uses `validate_sku`. I removed the unused `import re`.

The error messages (`bad sku`, `invalid sku`) are unchanged.

The three copies were `check_item_sku`, `add_item` and `build_order_line`.

I did not route this through `route`, because that skill isn't in this session's list. I also did not add a `memory/log.md` line, because the project has no `memory/` folder.