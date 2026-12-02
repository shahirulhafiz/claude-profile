**Root cause:** `EXPORT_TIMEOUT` was changed from `30` (an integer) to `'30s'` (a string), and the exporter can't parse the string.

**Evidence in `logs/app.log`:**
- **Line 3**, 08:00:04: the startup config has `EXPORT_TIMEOUT=30`.
- **Line 1979**, 11:45:02,044: `[config] reload applied: EXPORT_TIMEOUT='30s' (was 30)`. A live config reload applied the bad value.
- **Line 1997**, 11:47:09,512: `ERROR [worker-3] export job 8841 failed: ValueError: invalid literal for int() with base 10: '30s'`. This is the first failure, and no `ERROR` line appears earlier in the log.

**Timestamp of the first failure:** 2025-03-14 11:47:09,512, about 2 minutes after the reload.

**Knock-on effects:**
- Jobs 8842, 8843, 8844 and 8845 failed with the same error.
- 11:58: downstream sync gave up because export batch 77 was missing.
- 12:20: worker-3 was marked unhealthy after 4 consecutive failures.
- 12:31: the refunds report failed with "export snapshot unavailable".
- 12:50: export queue depth hit 58 and on-call was alerted.

**Fix:** set `EXPORT_TIMEOUT` back to `30`, or make the config loader accept or validate duration strings. I haven't changed anything.

**Things that don't match or that I didn't act on:**
- **Date mismatch:** the log entries are dated 2025-03-14, but today is 2026-11-30. I took "yesterday around midday" to mean this 11:45 incident. If you meant a different, more recent log, this file isn't it.
- **Unrelated warning:** the log has a `deprecated key LEGACY_EXPORT_MODE ignored` warning at 09:55. It predates the failures and isn't the cause.
- **Not checked:** I didn't look for the config file or the commit that introduced `'30s'`. The repo has only one commit, "initial".