The export queue retries a failed job **5 times**. The setting is `max_retries` in the `[export]` section of `config/queue.toml` (line 9).

The back-off for that queue is 30 seconds and the batch size is 200, both in the same section. After the 5th retry the job goes to the dead-letter list and an alert is raised. `docs/ARCHITECTURE.md:202-206` says the same.

The older value of 3 is out of date. Early versions retried exports 3 times, but that changed in 2.1 (`docs/ARCHITECTURE.md:208`). 3 is now the import queue's limit, and the reports queue uses 2. Any runbook that says 3 for exports is wrong.

The log has a line from 2025-03-14 saying an export batch was abandoned "after 5 retries" (`logs/app.log:2121`). That matches the current setting.