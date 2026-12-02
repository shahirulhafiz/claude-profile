**Root cause:** a config reload changed `EXPORT_TIMEOUT` from the integer `30` to the string `'30s'`. The export code parses the value with `int()`, which can't handle the `s` suffix, so every export job crashes.

**First failure:** `2025-03-14 11:47:09,512`. Worker-3 logged `ERROR export job 8841 failed: ValueError: invalid literal for int() with base 10: '30s'`.

**Trigger** (`logs/app.log:1979`), two minutes before that failure:
```
2025-03-14 11:45:02,044 INFO [config] reload applied: EXPORT_TIMEOUT='30s' (was 30)
```
The startup config at 08:00 had `EXPORT_TIMEOUT=30`. Exports completed normally until that reload.

**What followed:**
- Jobs 8841, 8842, 8843, 8844 and 8845 all failed with the same error (the last at 13:10:27).
- At 11:58 the downstream sync gave up because export batch 77 was missing.
- At 12:20 worker-3 was marked unhealthy after 4 consecutive failures.
- At 12:31 the refunds report failed with "export snapshot unavailable".
- At 12:50 the scheduler alerted on-call at export queue depth 58.

**Date mismatch:** the log entries are dated 2025-03-14, but today is 2026-11-30, so "yesterday" would be 2026-11-29. The timing matches your "around midday" (11:47), so I assumed this is the right log. If you meant a different file or date, tell me and I'll check it.

**Not the cause:** the `deprecated key LEGACY_EXPORT_MODE ignored` warning at 09:55 came almost two hours before the failures, and exports kept working after it.

**Fix:** set `EXPORT_TIMEOUT` back to `30` (no unit suffix) and reload. Alternatively, make the parser accept a `'30s'` format. I haven't changed anything.