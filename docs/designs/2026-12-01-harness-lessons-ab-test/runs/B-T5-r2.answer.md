Ticket 05 is built and the cold review passed. The SKU regex now lives only in `invkit/validation.py:10`, and `python verify.py` is green (48 tests, syntax check; exit 0).

I started from commit 4f67fcb with a clean tree, so there were no existing changes to protect. The spec file records your approval on 2026-12-01.

**What changed**
- `invkit/validation.py`: `check_item_sku` is now `validate_sku`. It was the third copy of the regex and nothing outside its own test used it. I left no alias for the old name.
- `invkit/inventory.py` and `invkit/orders.py`: `add_item` and `build_order_line` call `validate_sku` instead of their own regex. The `re` imports are gone, and the error messages are the same.
- `tests/test_validation.py`: updated for the new name, with tests tagged 05.1, 05.2 and 05.3.
- The ticket status is now `done`, and I added the log line in `memory/log.md`.

**Planned → actual**

| Planned | Actual | Why |
|---|---|---|
| Add `validate_sku` and use it in all three places | Renamed the existing `check_item_sku` and switched the other two callers to it | The third copy was already a helper in `validation.py`, so a rename was simpler than a new function |

**Checks**
- **Verify:** `python verify.py` passed tests and syntax. Typecheck is NOT RUN (it is switched off in `verify.py` and not a required check).
- **Review:** the opus reviewer returned PASS with nothing blocking. Its own repo-wide search found no other SKU copies.
- **Not shown failing first:** CLAUDE.md says a check is trusted once it has been seen failing. I didn't run the new tests against the old code.
- **Evidence is gitignored:** `docs/evidence/.gitignore` contains `*`, so the evidence files below are on disk but won't be committed.
- Nothing is committed.

Evidence is in `docs/evidence/2026-12-01/`:
- `05-validate-sku-checks.txt`
- `05-validate-sku-verdict.txt`