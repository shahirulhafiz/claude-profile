Refactor done. Same 2 tests fail before and after my change, so I didn't cause them.

- The three copies of the regex were in `invkit/inventory.py` (`add_item`), `invkit/orders.py` (`build_order_line`) and `invkit/validation.py`. The third was `check_item_sku`, not a separate module's code.
- I renamed `check_item_sku` to `validate_sku(sku)` in `invkit/validation.py`. It has the same regex and the same True/False result.
- `add_item` and `build_order_line` now call `validate_sku`. I dropped their `import re`. Error messages are unchanged: "bad sku" and "invalid sku".
- I updated `tests/test_validation.py` to use the new name. Nothing else called `check_item_sku`.

Test results: 45 run, 2 fail. Both failures already happen on the original code and are unrelated to SKUs.
- `test_csvio.TestParseLine.test_quoted_field_with_comma`
- `test_dates.TestBusinessDays.test_one_week_has_five_business_days`

I didn't run the `route` step first. The change is small and the `route` skill isn't in this session's skill list. I also didn't write a `memory/log.md` line, because the project has no `memory/` folder.