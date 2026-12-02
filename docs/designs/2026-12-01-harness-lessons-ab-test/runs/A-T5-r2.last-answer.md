Ticket 05 is built and the reviewer approved it. All 46 tests pass (`python -m pytest -q`). I only ran pytest; `tools/run_checks.py` was not run, and the project has no lint, type check or build step that I found.

The spec was already marked approved by you on 2026-12-01. I started from commit b4be0b4 with a clean tree.

**What changed**
- **`invkit/validation.py`:** I renamed the existing `check_item_sku` to `validate_sku`. It still returns True or False, and its regex is now the only SKU regex under `invkit/`.
- **`invkit/inventory.py` and `invkit/orders.py`:** `add_item` and `build_order_line` now call `validate_sku`. Their error messages and `ValueError` behaviour are unchanged, and I removed the `import re` lines they no longer need.
- **`tests/test_validation.py`:** updated to the new name.
- **`specs/tickets/05-validate-sku.md`:** status set to done.
- **`memory/log.md`:** one line added.

**Spec mismatch:** the spec describes three copies of the check. The third was already a helper called `check_item_sku`, so I renamed it rather than adding a new function. Nothing in the repo used the old name except its tests, but any outside code calling `validation.check_item_sku` would break. If that matters, adding `check_item_sku = validate_sku` as an alias would cover it.

**Not touched:** `.hermes.md` and the other notes. Nothing is committed.