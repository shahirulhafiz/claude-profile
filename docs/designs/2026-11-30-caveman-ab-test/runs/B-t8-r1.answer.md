Two tests were red, not one. Both are fixed in the implementation, and all 45 tests now pass. I didn't touch the tests.

- **`test_quoted_field_with_comma`** (`invkit/csvio.py`): `parse_line` split on every comma, so `"Widget, large"` became two fields. It now reads the line character by character and ignores commas inside quotes. It also treats `""` inside a quoted field as a literal quote, which matches what `format_field` writes. Fields are still stripped of surrounding whitespace.
- **`test_one_week_has_five_business_days`** (`invkit/dates.py`): the docstring says the range is half-open, `[start, end)`. The loop used `current <= end`, so it counted the end date too. Mon Jan 1 to Mon Jan 8 gave 6. I changed it to `current < end`.

My first attempt rewrote both files with CRLF line endings and left a broken string literal. I restored them from git and redid the edit. The final diff is only the two intended changes, with the original LF endings.

I didn't add a `memory/log.md` line because this project has no `memory/` folder.