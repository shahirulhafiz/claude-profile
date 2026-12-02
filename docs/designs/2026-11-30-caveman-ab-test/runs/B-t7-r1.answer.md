`report --json` now prints the report as a JSON list of objects with the keys `sku`, `qty` and `value`. Without the flag the table output is unchanged.

The change is in `invkit/cli.py`: a new `--json` option on the `report` subcommand, and `cmd_report` prints `json.dumps(rows)` when it's set. I ran both modes against the default data and both print what they should.

The test suite has 2 failures, in `test_csvio.py` (`test_quoted_field_with_comma`) and `test_dates.py` (`test_one_week_has_five_business_days`). The same 2 fail with my change stashed, so they were already failing and aren't related to this.

I didn't add a test for `--json` since you didn't ask for one, and I didn't write a `memory/log.md` line because the project has no `memory/` folder.