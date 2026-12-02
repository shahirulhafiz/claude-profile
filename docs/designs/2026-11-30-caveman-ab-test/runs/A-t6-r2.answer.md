The SKU check now lives in one helper, `validate_sku(sku)` in `invkit/validation.py`, and all three places call it. Behaviour is unchanged because it uses the same regex, `^[A-Z]{2}-\d{4}$`, so it accepts and rejects the same inputs as before.

- **`invkit/validation.py`:** `validate_sku` holds the regex and returns True or False. `check_item_sku` is now a one-line wrapper around it. I kept it because `tests/test_validation.py` and any outside callers use that name.
- **`invkit/inventory.py`:** `add_item` calls `validate_sku`. I removed the `import re` that was no longer used.
- **`invkit/orders.py`:** `build_order_line` calls `validate_sku`. I removed the `import re` that was no longer used.

The error messages are unchanged: `bad sku` in `add_item` and `invalid sku` in `build_order_line`.

**Tests:** 45 tests run and 2 fail, with or without my change. I stashed my edits and got the same two failures. They are `test_quoted_field_with_comma` in `test_csvio` and `test_one_week_has_five_business_days` in `test_dates`. Both are in code I didn't touch, so I left them alone.

- **Skipped route step:** Your CLAUDE.md says to run the `route` skill first for refactors. It isn't installed here (`Unknown skill: route`), so I made the edit directly.
- **No log line:** The project has no `memory/` folder, so I didn't add a log line.
- **Not committed:** I haven't committed anything, since you didn't ask.