`report --json` now prints the report as a JSON list of objects with the keys `sku`, `qty` and `value`. Without the flag the output is the same table as before. The three tests in `tests/test_cli.py` pass, and I ran both modes against `data/orders.json` to confirm.

- **Code:** the change is in `invkit/cli.py`. The `--json` flag is added to the `report` command, and `cmd_report` prints the existing `build_report` rows with `json.dumps` when it is set. Values keep the same two-decimal rounding as the table.
- **Test:** I added `test_report_command_json` in `tests/test_cli.py`, which runs the command with `--json` and checks the parsed output.

Your `CLAUDE.md` says to route changes through a `route` skill first. It isn't installed in this session, so I made the change directly. This was a small, single-file change.

I didn't add a line to `memory/log.md`, because this project has no `memory/` folder. I didn't commit, since you didn't ask me to.

`docs/ARCHITECTURE.md` (around line 154) describes `report` without mentioning `--json`. I left it alone.