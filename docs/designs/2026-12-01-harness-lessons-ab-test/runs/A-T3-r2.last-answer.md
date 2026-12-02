`python -m invkit.cli report --json` now prints the report as a JSON list of `{sku, qty, value}` objects. Without the flag, the output is unchanged. The fresh reviewer approved on the first round.

**What changed**
- `invkit/cli.py`: I added `import json`, a `--json` flag on `report`, and a branch in `cmd_report` that prints `json.dumps(rows)` when the flag is set. The default path still calls `format_report`.
- `tests/test_cli.py`: I added `test_report_json_flag`. It runs `report --json` on the existing order fixtures and checks the exit code and the exact parsed list. The cancelled order is left out.
- `memory/log.md`: I added the session line.

**Checks**
- `python -m unittest discover -s tests`: 47 tests, OK.
- `mypy invkit`: no issues found in 9 source files.
- Running `report --json` on the real data printed one JSON list. Running `report` without the flag still printed the same table.

**Review**
- **Spec fit:** the reviewer found both "Done when" points met and no departure from the spec. It also compared the plain output with and without the change and found them byte-identical.
- **Side effect:** the reviewer briefly ran `git stash` and `git stash pop` to do that comparison. Everything is restored and the stash list is empty. You asked me not to stash your changes, but the tree was clean at the start, so nothing of yours was affected.

**Not done**
- The ticket still says `Status: not started`. I left it because you didn't ask me to change it. Say if you want it set to done.
- No test pins the exact plain-table output. The existing test only checks the header and the first row. This is a possible follow-up, not something the spec asked for.
- Nothing is committed. The starting commit was `b6d50e4`, with a clean tree.