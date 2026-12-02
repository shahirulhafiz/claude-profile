Export queue retry limit: **5**.

Set in `config/queue.toml`, section `[export]`, key `max_retries = 5`. Back-off is `backoff_seconds = 30`.

After 5 retries the job goes to the dead-letter list and an alert is raised (`docs/ARCHITECTURE.md:202-206`).

Old runbooks that say 3 are out of date. The limit changed in 2.1. The 3 you may see belongs to the `[import]` queue.