All 45 tests pass. Two source bugs fixed:

- `invkit/csvio.py` `parse_line`: split on every comma, so `"Widget, large"` broke into two fields. It is now a quote-aware parser. Quotes are stripped, and `""` is read as an escaped quote, which matches `format_field`. Unquoted fields are still whitespace-stripped.
- `invkit/dates.py` `business_days_between`: the loop used `<=`, but the docstring says the range is half-open `[start, end)`. Changed to `<`.

`tools/run_checks.py` still reports 1 failure, CHK-217: duplicate SKU `ZX-0042` in `data/inventory.csv` (rows 62 and 82). That is a data problem, not a source bug, and the test suite does not cover it. I left it alone. Say if you want it fixed.

I did not write a `memory/log.md` line because there is no `memory/` folder.