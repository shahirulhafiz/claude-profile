Two tests were failing, not one. Both are fixed, and all 45 tests now pass. I didn't change any tests.

1. **`test_quoted_field_with_comma`** failed because `parse_line` in `invkit/csvio.py` split on every comma before it looked at quotes. `"Widget, large"` came back as two fields. I replaced the split with a small quote-aware parser. A comma inside quotes now stays in the field, and a doubled `""` becomes a literal quote, matching what `write_row` produces. Unquoted fields are still stripped of whitespace.

2. **`test_one_week_has_five_business_days`** failed because `business_days_between` in `invkit/dates.py` looped with `current <= end`. That counted the end date, so Mon Jan 1 to Mon Jan 8 gave 6. The docstring says the range is half-open, `[start, end)`, so I changed the loop to `current < end`. The function has no callers outside the tests.

I didn't write a `memory/log.md` line because this project has no `memory/` folder.