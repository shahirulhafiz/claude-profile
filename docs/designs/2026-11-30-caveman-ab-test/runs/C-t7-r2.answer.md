`report --json` now works. It prints the rows as a JSON list of `{sku, qty, value}` objects. Without the flag the table output is unchanged. The new test and the existing CLI tests pass (3 tests), and a manual `python -m invkit.cli report --json` run printed valid JSON.

- **Code:** `invkit/cli.py` has the new flag; `cmd_report` prints `json.dumps(rows)` when it is set.
- **Test:** I added `test_report_command_json` to `tests/test_cli.py`.

Mismatch: the `route` skill named in CLAUDE.md doesn't exist here ("Unknown skill: route"). I skipped routing and made the small change directly.

I wrote no log line because the project has no `memory/` folder. I didn't commit.