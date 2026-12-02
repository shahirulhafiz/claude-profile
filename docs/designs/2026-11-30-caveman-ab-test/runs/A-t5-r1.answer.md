The export queue's retry limit is **5**. It's set as `max_retries = 5` in the `[export]` section of `config/queue.toml:9`.

- `docs/ARCHITECTURE.md:202-206` says the same thing.
- The same doc says old runbooks that mention 3 retries are out of date. The limit changed from 3 to 5 in version 2.1.
- `logs/app.log:2121` shows an export batch giving up "after 5 retries", which matches the config.
- After the limit is reached, the job goes to the dead-letter list and an alert is raised.
- The other queues in the same file use different limits: import is 3 and reports is 2.

I didn't check whether anything overrides `queue.toml` at runtime, such as an environment variable. The docs only mention `EXPORT_TIMEOUT`, which controls the downstream wait time and not retries.