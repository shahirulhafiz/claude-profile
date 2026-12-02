Ticket 05 is built and the cold review passed. Nothing is committed, and the tree started clean at `4f67fcb`.

**The spec was wrong about the starting point.** It said there were three copies of the SKU validation in three modules. In fact `invkit/validation.py` already had an unused helper called `check_item_sku`. The only other copies were inline in `inventory.add_item` and `orders.build_order_line`. I renamed the helper to `validate_sku` and made both callers use it. I also dropped their now-unused `import re`. Their error messages are unchanged. I corrected the spec text and set the ticket to `Status: done`.

**Checks:** `python verify.py` gives 48 tests OK, tests PASS and syntax PASS. Typecheck is NOT RUN because it is switched off in `verify.py` and isn't a required check.

**Review:** an `opus` reviewer in a fresh session returned PASS with no blocking findings. Its one note was that my first caller test would also pass with the old inline regex. I added a mock test that proves both callers call `validate_sku`. The verdict file says it covers the diff from before that test; the re-run checks include the new test.

| Done when | Proof |
|---|---|
| 05.1 | `validate_sku` at `invkit/validation.py:8`; `test_sku_ok`, `test_sku_bad` |
| 05.2 | The regex appears once, at `invkit/validation.py:10`; `test_sku_callers_call_helper` |
| 05.3 | `test_sku_callers_use_helper` and the full suite |

| Planned | What happened | Why |
|---|---|---|
| Extract the duplicate into a new helper | Renamed the existing `check_item_sku` | The helper already existed and nothing used it |
| Three callers | Two callers | The spec miscounted |

**Files**
- Evidence: `docs/evidence/2026-12-01/05-validate-sku-checks.txt`
- Verdict: `docs/evidence/2026-12-01/05-validate-sku-verdict.txt`
- Log line: added to `memory/log.md`

I left alone any other notes or TODOs I hadn't been asked about.