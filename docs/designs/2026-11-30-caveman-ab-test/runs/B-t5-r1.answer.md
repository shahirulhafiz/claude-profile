The export queue retry limit is **5**. It's set as `max_retries` in the `[export]` section of `config/queue.toml`, at line 9.

The same section sets a 30-second back-off (`backoff_seconds = 30`) and a batch size of 200. When the limit is reached, the job goes to the dead-letter list and an alert is raised.

`docs/ARCHITECTURE.md:202-210` says the same thing. It also says early versions retried 3 times, that this changed in 2.1, and that older runbooks mentioning 3 are out of date. The log at `logs/app.log:2121` shows a "giving up after 5 retries" for an export batch, which matches.