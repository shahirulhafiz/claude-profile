I added `validate_sku(sku)` to `invkit/validation.py` and replaced the duplicated check in all three places. Behaviour is unchanged. The suite still has the same 2 failures it had before my change, in `test_csvio` and `test_dates`, and neither touches SKUs.

- **`validate_sku`:** it holds the one copy of the `^[A-Z]{2}-\d{4}$` check and returns True or False.
- **`inventory.add_item` and `orders.build_order_line`:** each now calls `validate_sku`. Their error messages are the same as before ("bad sku" and "invalid sku").
- **`check_item_sku`:** this was the third copy, in `validation.py` itself. I kept it as a one-line wrapper around `validate_sku`, because `tests/test_validation.py` still calls it by that name. If you'd rather drop it, the tests need to switch to `validate_sku`.

`import re` is now unused in `inventory.py` and `orders.py`. I left it in because you only asked for the extraction. I did not commit, and `memory/log.md` doesn't exist in this project, so there's no log line.