I added `validate_sku(sku)` to `invkit/validation.py` and the three places now call it. Behaviour is unchanged. The test suite has 2 failures, and the same 2 fail with my changes stashed.

The regex `^[A-Z]{2}-\d{4}$` was in three places:
- **`invkit/validation.py`:** `check_item_sku` now calls `validate_sku`. I kept `check_item_sku` as a thin wrapper because `tests/test_validation.py` calls it by that name.
- **`invkit/inventory.py`:** `add_item` now uses `validate_sku` and still raises `ValueError("bad sku: ...")`.
- **`invkit/orders.py`:** `build_order_line` now uses `validate_sku` and still raises `ValueError("invalid sku: ...")`.

I removed the `import re` lines from `inventory.py` and `orders.py` because nothing else in them used `re`.

The two failures are `tests.test_csvio.TestParseLine.test_quoted_field_with_comma` and `tests.test_dates.TestBusinessDays.test_one_week_has_five_business_days`. They are in the CSV and date code, which I didn't touch, and I left them alone.

I didn't add a `memory/log.md` line because this project has no `memory/` folder. I haven't committed anything.