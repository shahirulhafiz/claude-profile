**Root cause:** the config key `EXPORT_TIMEOUT` was changed from `30` (an integer) to `'30s'` (a string with a unit suffix). The export code parses it with `int()`, which can't handle `'30s'`.

**Timeline** (all from `logs/app.log`):
- **11:45:02,044**: `[config] reload applied: EXPORT_TIMEOUT='30s' (was 30)`. This is a hot reload, so no restart was needed and the bad value took effect immediately.
- **11:47:09,512**: first failure. `export job 8841 failed: ValueError: invalid literal for int() with base 10: '30s'` on worker-3.

**First failure timestamp: 2025-03-14 11:47:09,512.**

**What followed:**
- Export jobs 8842, 8843, 8844 and 8845 failed with the same error.
- At 12:20:11, worker-3 was marked unhealthy after 4 consecutive failures.
- Downstream effects:
  - 11:58: the downstream sync gave up on export batch 77.
  - 12:31: the refunds report couldn't get its export snapshot.
  - 12:50: the export queue reached depth 58 and on-call was alerted.

**Date mismatch:** the log is dated 2025-03-14 (the last entry is 13:29), but today is 2026-11-30. So this log isn't from "yesterday". It may be an old file or a stale copy. The pattern fits "around midday", but check that this is the log you meant.

**To fix:** set `EXPORT_TIMEOUT` back to `30`, or make the parser accept unit suffixes. The failures are still going at the end of the log, and config polls report "no change", so the bad value hasn't been reverted there.

I didn't find any export failures before the 11:45 reload. The unrelated warnings (`LEGACY_EXPORT_MODE` deprecated, slow query, cache reconnect, disk 81%, clock drift) came earlier and don't explain the failures.