All 45 tests pass now. Two were red, not one, and I fixed both in the implementation without touching the tests.

- **`invkit/csvio.py`, `parse_line`:** it split on every comma, so `AB-1234,"Widget, large",5` came out as four fields. It now reads quote-aware, so a comma inside quotes stays in the field. It also handles `""` as an escaped quote.
- **`invkit/dates.py`, `business_days_between`:** the loop used `<=`, so it counted the end date too. The docstring says the range is half-open, `[start, end)`, so I changed it to `<`. That fixes the one-week case returning 6 instead of 5.

I didn't add a line to `memory/log.md`, because the project has no `memory/` folder.