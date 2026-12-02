All 45 tests pass now. Two tests were failing, not one, so I fixed both implementation bugs. I didn't change any tests.

- **`invkit/dates.py`**: `business_days_between` looped with `while current <= end`, but its docstring and the tests say the range is half-open, `[start, end)`. I changed it to `<`. This fixes `test_one_week_has_five_business_days`, which was returning 6 instead of 5.
- **`invkit/csvio.py`**: `parse_line` split on every comma and only then removed quotes, so `"Widget, large"` became two fields. I rewrote it as a small quote-aware parser. It keeps commas inside quotes and handles `""` as an escaped quote, matching what `write_row` produces. This fixes `test_quoted_field_with_comma`.

I haven't added a `memory/log.md` line because the project has no `memory/` folder.