The export queue's retry limit is **5**. It's set by `max_retries` in the `[export]` section of `config/queue.toml` (line 9). The back-off between retries is 30 seconds (`backoff_seconds`).

`docs/ARCHITECTURE.md` (around lines 202–206) agrees. After the 5th failed retry, the job goes to the dead-letter list and an alert is raised.

Older runbooks may say 3 retries. That was the value before version 2.1, which raised it. The import queue still uses 3.