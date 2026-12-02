All 45 tests pass now. The suite had two failures, both bugs in the source. I didn't touch the tests.

- **`invkit/csvio.py`**: `parse_line` split on every comma, so `"Widget, large"` came out as two fields. I rewrote it to read the line character by character, so commas inside quotes stay in the field. It also handles `""` as an escaped quote, which is what `write_row` produces when writing.
- **`invkit/dates.py`**: `business_days_between` looped with `current <= end`, but its docstring says the range is half-open, `[start, end)`. I changed it to `current < end`, so Mon 1 Jan to Mon 8 Jan now counts 5 days instead of 6.

I did not add a `memory/log.md` line. The project has no `memory/` folder.