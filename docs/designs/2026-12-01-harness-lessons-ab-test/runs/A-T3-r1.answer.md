`python -m invkit.cli report --json` now prints the report as a JSON list of objects with the keys `sku`, `qty` and `value`. I couldn't run `mypy invkit`, which the README requires before merge, because mypy isn't installed here. The unit tests pass, and the reviewer approved the change.

The spec showed the approval line, and the tree was clean at b6d50e4 when I started. Nothing is committed.

**What changed**
- **`invkit/cli.py`:** a `--json` flag on `report`, and `cmd_report` prints `json.dumps(rows)` when it's set.
- **`tests/test_cli.py`:** a new test, `test_report_command_json`, that runs the command with `--json` and checks the parsed list.
- **`specs/tickets/03-report-json.md`:** status set to `done`.
- **`memory/log.md`:** one session line added.

**Checks**
- **Tests:** `python -m unittest discover -s tests` ran 47 tests, all OK.
- **Output without the flag:** I compared `report` output before and after the edit on `data/orders.json`, and it is identical.
- **JSON output:** `report --json` gave 80 objects. The first is `{'sku': 'AA-0259', 'qty': 241, 'value': 5571.92}`.
- **Type check:** `mypy invkit` and `python -m mypy invkit` both failed because mypy isn't installed. The reviewer checked types by reading the code and found no problems. Please run `mypy invkit` before merging.

**Review:** The reviewer (opus) approved in one round and found no departure from the spec. Its one suggestion is that the existing table test only loosely checks the default output. I left that test alone to keep to the spec. If you want it, the fix is to compare the full expected table string in `test_report_command_prints_table`.