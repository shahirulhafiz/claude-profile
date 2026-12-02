`python -m invkit.cli report --json` now prints the report as a JSON list of objects with `sku`, `qty` and `value`. Without the flag the output is unchanged: I saved it before the edit, and it is byte-identical afterwards. The reviewer (opus, fresh context) approved on the first round.

**What changed**
- `invkit/cli.py`: added `import json` and a `--json` flag on `report`. When the flag is set, `cmd_report` prints `json.dumps(rows)`; otherwise it prints the table as before.
- `tests/test_cli.py`: added `test_report_json_flag`. It runs `main()` with `--json` and compares the parsed output to the expected rows, including skipping the cancelled order.
- `memory/log.md`: one session line.

**Checks (real output)**
- `python -m unittest discover -s tests`: 47 tests, OK.
- `mypy invkit`: Success, no issues found in 9 source files.
- Running `--json` on the real `data/orders.json` gave valid JSON.

**Starting state:** HEAD was b6d50e4 and the tree was clean. Nothing is committed.

**Not done**
- The ticket still says `Status: not started` (`specs/tickets/03-report-json.md:3`). I left it because you didn't ask me to change tickets. It now reads as outdated and is yours to update.
- The reviewer noted that the existing plain-output test only checks the first lines. I confirmed unchanged output by direct comparison instead, and did not add an exact-match test.
- The reviewer ran `git stash` and `git stash pop` once to compare outputs, which broke the read-only rule. The stash list is empty and the working tree has the same three modified files as before.