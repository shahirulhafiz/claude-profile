**Root cause:** config key `EXPORT_TIMEOUT` was set to the string `'30s'`. It was previously the integer `30`.

- **Change:** `logs/app.log:1979`, `2025-03-14 11:45:02,044`: `reload applied: EXPORT_TIMEOUT='30s' (was 30)`.
- **First failure:** `2025-03-14 11:47:09,512`, worker-3, export job 8841: `ValueError: invalid literal for int() with base 10: '30s'`.
- **Failing code:** `timeout = int(settings["EXPORT_TIMEOUT"])`. It fails on every export after the reload.

The errors continue through at least 13:10 (job 8845). Along the way, worker-3 was marked unhealthy at 12:20:11. The export queue reached depth 58 at 12:50:09, and on-call was alerted.

**Fix:** set `EXPORT_TIMEOUT=30` (no unit) and reload config. Optionally, make the parser accept a `30s` suffix.

The log dates are 2025-03-14, while today is 2026-11-30. I assumed this is the incident you meant.