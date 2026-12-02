All 45 tests pass now. The suite had two failures, and I fixed both in the source without touching the tests. The diff is confined to the two files below.

- **`invkit/dates.py`:** `business_days_between` loops with `while current <= end`, but its docstring says the range is half-open, `[start, end)`. That counted the end date as well, so one full week gave 6 instead of 5. I changed it to `<`.
- **`invkit/csvio.py`:** `parse_line` split on every comma, so `"Widget, large"` became two fields. I replaced it with a small quote-aware parser:
  - Commas inside double quotes are kept in the field.
  - The surrounding quotes are removed.
  - `""` inside a quoted field becomes `"`.
  - Unquoted fields are still stripped of surrounding whitespace, and trailing `\r\n` is still removed.

I didn't add a `memory/log.md` line because this project has no `memory/` folder.