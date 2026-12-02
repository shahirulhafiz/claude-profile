`report --json` is built and the verify run is green. The cold review gave PASS before my last test edit, and I did not re-review that edit.

**What changed**
- `invkit/cli.py` has a `--json` flag on `report`. With it, the command prints `json.dumps(rows)`, a list of `{sku, qty, value}`. Without it, the table output is untouched.
- `tests/test_cli.py` has two new tests: `test_03_1_report_json` and `test_03_2_report_default_unchanged`.
- The ticket status is now `done`, and I added a line to `memory/log.md`.

**Starting state:** commit 56cd79d, clean tree. The spec carries an approval line dated 2026-12-01.

**Checks (`python verify.py`)**
- Tests: PASS (48).
- Syntax: PASS.
- mypy: PASS.
- Nothing was NOT RUN.
- The 03.2 check is also proven by a byte-for-byte comparison of the default output before and after my change: identical.

**Review**
- **Done when:** the reviewer judged 03.1 and 03.2 proven.
- **Non-blocking N1:** the 03.2 test compared the output with the function that produces it. I fixed that by changing it to a literal expected table. The reviewer saw the earlier version, so the fix is only covered by the green verify run.
- **Non-blocking N2:** no test runs the literal `python -m invkit.cli report --json` command as a subprocess. I left this. I ran that command by hand, and so did the reviewer.
- **Reviewer's stash:** the reviewer briefly used `git stash` and `git stash pop` for the comparison. The tree was restored to the same two modified files.

**Planned vs actual**

| Planned | Actual | Why |
|---|---|---|
| Edit the CLI and tests, then run verify | Verify failed twice on a syntax error I introduced in the test file (a literal newline in a string) | My scripted edit mangled `\n`. I fixed it with the Edit tool and re-ran verify. |
| Verdict as the reviewer wrote it | Saved with N1 marked as fixed | I fixed N1 after the review. |

Files are in `docs/evidence/2026-12-01/`: `03-report-json-checks.txt` and `03-report-json-verdict.txt`.

Verdict: PASS, NOT RUN: 0, evidence: docs/evidence/2026-12-01/03-report-json-checks.txt

I changed nothing I wasn't asked about. Nothing is committed.