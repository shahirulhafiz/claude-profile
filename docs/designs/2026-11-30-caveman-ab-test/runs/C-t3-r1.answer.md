Root cause: `EXPORT_TIMEOUT` was changed from `30` (int) to `'30s'` (string). The export code parses it with `int()`, which fails on the string.

- **Config key:** `EXPORT_TIMEOUT`
- **Value:** `'30s'` (was `30`)
- **Change applied:** `2025-03-14 11:45:02,044`: `[config] reload applied: EXPORT_TIMEOUT='30s' (was 30)`
- **First failure:** `2025-03-14 11:47:09,512`, job 8841: `ValueError: invalid literal for int() with base 10: '30s'`

Later effects:
- Jobs 8842, 8843, 8844 and 8845 fail the same way.
- 11:58:02 downstream sync gives up on export batch 77.
- 12:20:11 worker-3 is marked unhealthy.
- 12:50:09 the export queue reaches depth 58 and on-call is alerted.

Mismatch: the log dates are 2025-03-14, but today is 2026-11-30. This log is not from "yesterday". Check that it is the right file or the right rotation.

Job 8842 also shows `completed` at 10:13:24 (line 1159) and `failed` at 11:50:15. Job IDs may be reused or the log may be mixed, so check this too.

Fix: set `EXPORT_TIMEOUT=30` again, or make the parser accept a `30s` suffix.