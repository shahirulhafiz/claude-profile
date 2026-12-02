Two tests were red, not one. Both pass now. Full suite: 45 passed. I didn't touch the tests.

- **`invkit/dates.py`:** `business_days_between` looped with `current <= end`. Its docstring says the range is half-open `[start, end)`, so I changed it to `current < end`.
- **`invkit/csvio.py`:** `parse_line` split on every comma, so `"Widget, large"` came out as two fields. I replaced the split with a quote-aware parser. It keeps commas inside quotes, handles `""` as an escaped quote, strips whitespace around unquoted fields, and still removes the surrounding quotes.

I didn't log this in `memory/log.md` because the project has no `memory/` folder. I didn't commit.