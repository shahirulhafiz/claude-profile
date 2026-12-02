Ticket 05 is built and the cold review passed. The spec carried an approval line dated 2026-12-01. The tree was clean at `4f67fcb` when I started, and nothing is committed.

**What changed**
- **Helper:** `validation.validate_sku(sku)` is the old `check_item_sku` renamed, with the same regex and the same True/False return.
- **Callers:** `inventory.add_item` and `orders.build_order_line` now call it. Their error messages are unchanged, and I removed their unused `import re`.
- **Tests:** in `tests/test_validation.py` I renamed the existing SKU tests to the new name and added three, with the Done-when IDs in their names (05.1 and 05.2).
- **Bookkeeping:** I set the ticket to `Status: done` and added the log line to `memory/log.md`.

**Checks** (`python verify.py`, 49 tests)
- Tests PASS.
- Syntax PASS.
- Typecheck NOT RUN: it is switched off in `verify.py` and is not a required check.
- I did not see the new tests fail before the change, which the project's own rule asks for.

Output is in `docs/evidence/2026-12-01/05-validate-sku-checks.txt` and the verdict is in `docs/evidence/2026-12-01/05-validate-sku-verdict.txt`. `docs/evidence/` is git-ignored, so these files will not be committed unless you change that.

**Review verdict: PASS**, with no blocking points.
- **Fixed after review:** the 05.2 test only passed from the repo root. It now builds its path from the test file, and I re-ran it from another folder.
- **Left as is:** the caller test shows behaviour is unchanged, not that the helper is used. The regex-once test and the diff prove the helper is used.

| Planned | What happened | Why |
|---|---|---|
| Three copies of the regex in three modules, three callers | Two inline copies (inventory, orders) plus `check_item_sku` in validation.py itself | The spec's count was off. I renamed the third copy to `validate_sku`; nothing else used the old name. I did not edit the spec wording. |