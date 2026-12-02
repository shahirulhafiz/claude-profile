The SKU regex now appears once under `invkit/`, in `validate_sku`, and both other places call it. The 46 tests pass and the reviewer approved the diff.

- **Starting point:** commit `b4be0b4`, working tree clean.
- **Spec:** the ticket was marked approved on 2026-12-01, so I built from it.
- **Callers:** `check_item_sku` in `invkit/validation.py` was one of the three copies, so I renamed it to `validate_sku`. `add_item` in `invkit/inventory.py` and `build_order_line` in `invkit/orders.py` now call it, and their now-unused `import re` lines are gone.
- **Behaviour:** the error messages are unchanged: `bad sku` in `add_item` and `invalid sku` in `build_order_line`. The regex is identical.
- **Tests:** I updated `tests/test_validation.py` to call `validate_sku` and to check for exactly `True` or `False`.
- **Checks:** `python -m unittest discover -s tests -t .` ran 46 tests, all OK. The repo has no lint, type-check or build step that I found.
- **Housekeeping:** I set the ticket to `Status: done` and added a line to `memory/log.md`.

The old name `check_item_sku` no longer exists. Nothing in the repo used it, but any code outside the repo importing it would break. A one-line alias would keep it working. I didn't add one because the spec doesn't ask for it.

The spec says the code was copy-pasted in three functions. In fact one of the three was already the helper, so the work was a rename plus two call sites. I left the spec as it is, since the goal and done-when items still hold.

Nothing is committed.