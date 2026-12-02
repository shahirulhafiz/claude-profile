The suite had two failures, both from bugs in the source. I fixed both without touching the tests, and all 45 tests now pass.

- **`invkit/dates.py`**: `business_days_between` looped with `current <= end`, which counted the end date. Its docstring says the range is half-open, `[start, end)`, so the loop is now `current < end`.
- **`invkit/csvio.py`**: `parse_line` split on every comma, so `"Widget, large"` came out as two fields. I replaced the split with a small quote-aware parser. It keeps commas inside quotes, unescapes `""` to `"`, and still strips whitespace around unquoted fields.

I didn't add a `memory/log.md` line, because the project has no `memory/` folder.