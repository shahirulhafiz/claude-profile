`report --json` now prints the report as a JSON list of objects with the keys `sku`, `qty` and `value`. Without the flag, the table output is the same as before. The CLI tests pass, including a new one for the flag. I also ran both modes against the real `data/orders.json`, and the JSON and the table both came out as expected.

The change is in `invkit/cli.py`. `cmd_report` prints `json.dumps(rows)` when the flag is set. The new test is `test_report_command_json` in `tests/test_cli.py`.

- **Routing step skipped:** your instructions say to route code changes through a `route` skill first. That skill doesn't exist in this session (`Unknown skill: route`), so I made the change directly. It was small and self-contained.
- **No log line or commit:** I didn't add a line to `memory/log.md` because this project has no `memory/` folder. I didn't commit, since you didn't ask for one.
- **Compact JSON:** the JSON is printed on one line with no indentation. Say if you want it pretty-printed.