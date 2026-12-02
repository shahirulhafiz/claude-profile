Retry limit: **5**.

Set in `config/queue.toml`, `[export]` section, `max_retries = 5`. Back-off is `backoff_seconds = 30`.

After 5 retries, the job goes to the dead-letter list and an alert is raised. Changing the value needs a worker restart.

Older runbooks that say 3 are out of date. The limit changed in 2.1 (`docs/ARCHITECTURE.md:206`). Import retries 3 times, reports retries 2.