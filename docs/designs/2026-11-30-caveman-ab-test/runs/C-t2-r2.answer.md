Two bugs fixed in source. All 45 tests pass. I changed no tests.

- `invkit/csvio.py`: `parse_line` split on every comma, so a quoted field like `"Widget, large"` broke into two fields. It now reads quotes properly, and `""` inside a quoted field becomes a literal `"`, matching what `write_row` writes.
- `invkit/dates.py`: `business_days_between` looped with `<=`, so it counted `end`. Its docstring says the range is half-open, `[start, end)`. I changed the loop to `<`.

The first run stopped at the csv failure (`-x`), so I only found the dates failure on the second run.

I skipped the `memory/log.md` entry because this project has no `memory/` folder.