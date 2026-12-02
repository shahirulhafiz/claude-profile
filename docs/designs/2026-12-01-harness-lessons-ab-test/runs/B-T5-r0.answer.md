Ticket 05 is built and the cold review passed. Nothing is committed.

**What changed**
- `invkit/validation.py`: I renamed the existing `check_item_sku` to `validate_sku`. It was the third copy of the regex, and nothing outside its own tests used it.
- `invkit/inventory.py` (`add_item`) and `invkit/orders.py` (`build_order_line`): both now call `validate_sku`, and the unused `import re` is gone from each. The regex and the error messages are unchanged.
- `tests/test_validation.py`: the tests now use the new name and carry the 05.1, 05.2 and 05.3 IDs. New tests check that the regex lives only in `validation.py` and that both callers use the helper. They also check that both callers raise the same errors as before.
- `specs/tickets/05-validate-sku.md`: status is now `done`. `memory/log.md` has the log line.

**Checks**
- `python verify.py` gave 48 tests OK, tests PASS and syntax PASS. I re-ran it after the last test tweak and it was still green.
- The typecheck step was NOT RUN, because `TYPECHECK = False` in `verify.py`. The ticket doesn't require it.
- The reviewer's verdict was PASS, with no blocking issues.

**Evidence**
- Checks: `docs/evidence/2026-12-01/05-validate-sku-checks.txt`
- Verdict: `docs/evidence/2026-12-01/05-validate-sku-verdict.txt`

| Planned | What happened | Why |
|---|---|---|
| Extract the helper and use it in three places | Renamed the existing helper and pointed the other two at it | One of the three copies was already a helper in `validation.py`, so renaming it was the smallest change |
| Edit the three modules | Also edited the tests and the ticket status | The old name's tests had to change, and the project's definition of done includes ticket status |

**Non-blocking review notes**
- N1 (the regex check only searched the top level of `invkit/`): fixed.
- N2 (no valid-SKU call to `add_item` in the new tests): left as is.
- N3 (the old name `check_item_sku` has no alias): left as is. Code outside this repo that imports it would break.