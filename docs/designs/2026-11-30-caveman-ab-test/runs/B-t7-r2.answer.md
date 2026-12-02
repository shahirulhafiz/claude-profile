`invkit report --json` now prints the report as a JSON list of `{"sku", "qty", "value"}` objects. Without the flag the table output is the same as before. The CLI tests pass, and I ran both modes against the real `data/orders.json` and got JSON and the table as expected.

- **Change:** in `invkit/cli.py`, `--json` is a new flag on the `report` command, and `cmd_report` prints `json.dumps(rows)` when it's set. The rows come from the existing `build_report`, so cancelled orders are skipped and values are rounded to 2 decimals in both modes.
- **Test:** I added `test_report_command_json` to `tests/test_cli.py`.

I skipped the routing step because this was a one-flag change. The project has no `memory/` folder, so I wrote no log line.