I fixed two bugs in the source, and all 45 tests now pass. I didn't touch the tests.

1. **`invkit/dates.py`, `business_days_between`:** the loop used `current <= end`, but the docstring says the range is half-open, `[start, end)`. It counted the end date, so Jan 1 to Jan 8 gave 6 instead of 5. I changed it to `current < end`.
2. **`invkit/csvio.py`, `parse_line`:** it split on every comma before looking at quotes, so `"Widget, large"` came out as two fields. I replaced it with a small quote-aware parser. It keeps commas inside quotes and turns `""` into a literal quote. That matches what `format_field` writes, so `write_row` output now round-trips. Unquoted fields are still whitespace-stripped, as before.

I didn't add the `memory/log.md` line, because this project has no `memory/` folder.

The Read tool showed `...` in place of the function bodies in both files. I read them with `cat` instead, and the edits are against the real contents.