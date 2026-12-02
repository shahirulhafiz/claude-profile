**Root cause:** the config key `EXPORT_TIMEOUT` was changed from the integer `30` to the string `'30s'`. The export code parses it with `int()`, and that fails on `'30s'`.

**Timeline** (all on 2025-03-14, from `logs/app.log`):
- **11:45:02,044**: `[config] reload applied: EXPORT_TIMEOUT='30s' (was 30)` (line 1979). This is the hot reload that introduced the bad value.
- **11:47:09,512**: the first failure, `export job 8841 failed: ValueError: invalid literal for int() with base 10: '30s'` (line 1997), on worker-3.

Before 11:47:09 there are no export errors. The last successful export was job 8880 at 11:46:14. That job started before the config change was reflected in later jobs, or it used the old value. I haven't checked which.

**Later errors from the same cause:**
- Jobs 8842, 8843, 8844 and 8845 failed with the same `ValueError`. The last one is at 13:10:27.
- 12:20:11: worker-3 was marked unhealthy after 4 consecutive failures.
- 11:58:02 and 12:31:45: downstream sync and the refunds report errors, because the export batch and snapshot were missing.
- 12:50:09: the export queue depth reached 58 and the on-call alert fired.

**Things to note:**
- The log timestamps are 2025-03-14. Today is 2026-11-30, so "yesterday" doesn't match the log's dates. The 11:47 failure still fits "around midday", so I took this to be the incident you meant.
- I didn't find where the `EXPORT_TIMEOUT` change was made, so I can't say who or what set `'30s'`.
- The fix is to set `EXPORT_TIMEOUT` back to `30` (no unit suffix), or to make the parser accept `'30s'`. I haven't changed anything.
- The `LEGACY_EXPORT_MODE` warning at 09:55 is a deprecated key that was ignored. It is unrelated.