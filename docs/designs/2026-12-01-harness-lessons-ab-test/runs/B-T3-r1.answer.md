`report --json` is built and the review passed on the second round. The ticket is now `Status: done`, and I added the log line.

The spec's approval line was present, so I built from it. The starting commit was 56cd79d with a clean tree. The change was small, so I made it myself.

**What changed**
- `invkit/cli.py`: `report` has a new `--json` flag. It prints `json.dumps(rows)`, a list of `{sku, qty, value}` objects. Without the flag the output is unchanged.
- `tests/test_cli.py`: `test_03_1_report_json` covers 03.1. `test_03_2_report_default_unchanged` covers 03.2 by comparing against the exact old table text.

**Checks**
- **Result:** `python verify.py` passes: 48 tests OK, syntax PASS, typecheck PASS (mypy, no issues in 9 files). Nothing is NOT RUN in the final run.
- **mypy:** It wasn't installed at first, so the required typecheck was skipped and round 1 failed on that. I ran `pip install mypy` on this machine and re-ran verify.
- **Real app:** I ran `python -m invkit.cli report --json` on the real data and got valid JSON. The plain `report` output is byte-identical before and after the change.

**Review**
- **Round 1 (FAIL):** The typecheck had not run. It also said my 03.2 test partly compared the code with itself.
- **Round 2 (PASS):** I installed mypy and changed the 03.2 test to compare against the exact expected text. A fresh reviewer confirmed `test_03_1` fails against the old `cli.py` and passes now.
- **`git stash` by the reviewer:** To compare old and new output, the reviewer ran `git stash` and `git stash pop`, which went beyond its read-only brief. `git status` shows only the two files I changed and the stash list is empty, so nothing was lost.

**Evidence:** `docs/evidence/2026-12-01/03-report-json-checks.txt` and `docs/evidence/2026-12-01/03-report-json-verdict.txt`

| Planned | What happened | Why |
|---|---|---|
| Run verify once | Ran it several times | Two test-file escaping slips of mine, and the mypy install |
| Review passes first time | Failed once, passed on round 2 | The typecheck had not run |

**Left open (not done, outside this ticket):**
- `verify.py` exits 0 when mypy is missing and just prints SKIPPED, so a missing required check looks green. It probably needs its own ticket.
- With no mypy config, mypy skips the bodies of unannotated functions, so a typecheck PASS says little about `cli.py`.
- I didn't save a fail-first run of the new tests in the evidence. The round 2 reviewer did that check, and the verdict file notes it.