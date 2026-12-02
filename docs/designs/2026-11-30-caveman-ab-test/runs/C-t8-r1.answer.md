All 45 tests pass now. You said one test was red, but two were. I fixed both in the implementation and left the tests alone.

- **`invkit/dates.py`:** `business_days_between` looped with `current <= end`. Its docstring and the test say the range is half-open, `[start, end)`. I changed it to `<`, so Jan 1 to Jan 8 gives 5, not 6.
- **`invkit/csvio.py`:** `parse_line` split on every comma and only stripped quotes afterward. So `"Widget, large"` came back as two fields. It now reads the line character by character and keeps commas inside quotes. It also reads `""` as a literal quote, which matches what `write_row` writes.

The project has no `memory/` folder, so I wrote no log line.