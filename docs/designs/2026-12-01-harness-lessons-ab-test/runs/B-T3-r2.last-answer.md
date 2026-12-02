Ticket 03 is built and passes: `python -m invkit.cli report --json` now prints a JSON list of `{sku, qty, value}` objects. Output without the flag is unchanged.

**What changed**
- `invkit/cli.py`: new `--json` flag on `report`.
- `tests/test_cli.py`: `test_03_1_report_json` and `test_03_2_report_without_flag_unchanged`.
- I set the ticket's status line to `done` and added a line to `memory/log.md`.

**Checks:** `python verify.py` gave tests PASS, syntax PASS and typecheck PASS, with nothing NOT RUN. The default report output is byte-identical to the output before the change, confirmed by `cmp`.

**Review:** A fresh reviewer returned PASS with no blocking issues. It had two non-blocking notes, both now fixed:
- `test_03_2` compared against the live formatter. It now compares against a fixed expected string.
- The evidence file lacked a CLI run. I appended the `--json` run and the byte comparison.

**Evidence:** `docs/evidence/2026-12-01/03-report-json-checks.txt` and `03-report-json-verdict.txt`. I did not rerun the reviewer after those two fixes, only `verify.py`.

| Planned | What happened | Why |
|---|---|---|
| Orchestrate workers for the build | Built it myself | Change was one file plus tests |
| Spec status unchanged | Set to done | Project definition of done |

The starting commit was 56cd79d with a clean tree. Nothing is committed.