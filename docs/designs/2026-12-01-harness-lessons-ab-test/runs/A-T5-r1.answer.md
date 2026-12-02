Ticket 05 is built and reviewed. The SKU regex now appears once under `invkit/`, in `validate_sku`, and the full suite passes. Nothing is committed.

The spec was marked approved by the user on 2026-12-01. The tree was clean at `b4be0b4` when I started.

**What changed**
- `invkit/validation.py`: renamed `check_item_sku` to `validate_sku`. It was already the third copy of the check, and the regex is unchanged.
- `invkit/inventory.py` and `invkit/orders.py`: `add_item` and `build_order_line` now call `validate_sku`, and I removed their unused `import re`. I kept their different error messages ("bad sku" vs "invalid sku").
- `tests/test_validation.py`: the tests now call `validate_sku`.
- I set the ticket's status to `done` and added a line to `memory/log.md`.

**Checks**
- `python -m unittest discover -s tests` ran 46 tests, all OK.
- A grep for the regex under `invkit/` finds only `invkit/validation.py:10`.
- A fresh reviewer (opus) judged the diff against the spec and gave APPROVE, with no findings.

**Mismatch with the spec**
It says "three functions across three modules" need extracting. The third copy was `check_item_sku` itself, so the work was a rename plus two call-site changes.

**Not done / for you to decide**
- I did not keep `check_item_sku` as an alias. Nothing in the repo used it besides the tests. Outside code that called it would break, and adding an alias is a one-line change.
- I did not run `tools/run_checks.py`. It checks data and configuration, not this code.