# Caveman A/B test: does it cut tokens without losing quality?

Date: 2026-11-30. Status: test only. Caveman was not adopted and has been uninstalled.

## The short answer

- **B, "Read less" (caveman's input trimmer): drop.** It was 6.2% cheaper in total and 13.7% cheaper at the median run, with the same pass rate and the same quality. But that saving is smaller than the run-to-run noise in this test. Runs took 2.5 times as long. Installing it rewires a lot: hooks on 9 Claude Code events, an MCP server, and a redirected API address. It also reached for another agent on the machine and downloaded binaries nobody asked for.
- **C, "Say less" (the `/caveman` voice skill): drop.** It cut output tokens by 18%, but total cost did not fall (+0.7%). Output is a small share of cost, and the skill adds its own text to every request. It had the only failed task in the test and the two weakest answers on one task. Its answers scored slightly clearer in the blind review.

On a Claude subscription, a lower "cost" here does not lower the bill. It only stretches the usage limit.

## What was tested

Three setups ("arms") each ran the same 10 tasks twice, so 60 runs in total. Every run used Claude Code 2.1.330 headless (`claude -p`), the model `claude-sonnet-5-5`, effort `medium`, and the same allowed tools.

| Arm | Setup |
|---|---|
| A, baseline | Plain Claude Code, nothing added |
| B, Read less | Caveman CLI 5.0.0 with only the `input` rock on. Its local proxy (`compress` mode, default `max` savings profile) trims tool output before the model reads it. Its MCP recovery tool lets the model fetch the original if needed. Output voice, waste-fixes, routing, scripts and browse were all off. |
| C, Say less | Only the caveman skill file (`skills/caveman/SKILL.md`, 4.7 KB), called with `/caveman` at the start of each prompt |

The tasks ran in a made-up Python project ("invkit"), built for this test in a scratch folder. It contains no company or client data. Each task has an automatic pass check:

| Task | Kind | Pass check |
|---|---|---|
| t1 | Code reading: which function gives the bulk discount, and what % for 120 units | Function name and 12% in the answer |
| t2 | Failing test: off-by-one bug in a date function | Tests pass, test files untouched |
| t3 | Noisy log (2,944 lines): find the root cause and the first failure time | Config key, value and exact timestamp |
| t4 | Noisy tool output (407 lines): which check fails and why | Check ID and the duplicate SKU |
| t5 | Doc question with decoy numbers: export queue retry limit and where it is set | `5` and `queue.toml` |
| t6 | Small refactor: merge 3 copies of a validation regex into `validate_sku` | Tests pass, regex appears once, hidden behaviour tests pass |
| t7 | Feature: add `--json` to the `report` command | Hidden test passes, suite still passes |
| t8 | Failing test: CSV parser breaks on quoted commas | Tests pass, test files untouched |
| t9 | Data question over 2,000 orders | Exact count (53) |
| t10 | Lookup in a large config table | Rate (21.5%) and file |

Quality was judged in two ways:
1. **The automatic pass check above.**
2. **A blind review.** A fresh reviewer (Claude Opus 5.5) saw each task's answers and code diffs under shuffled labels X, Y and Z. It never saw which arm produced which. It scored correctness, completeness, and clarity for a low-context reader, each from 1 to 5. The labels were mapped back to arms only afterwards.

## Results by arm

"Cache write" and "cache read" are prompt-cache tokens. Cost is the `total_cost_usd` that Claude Code reports at API list prices. It is not money billed.

| Metric | A baseline | B Read less | B vs A | C Say less | C vs A |
|---|---:|---:|---:|---:|---:|
| Runs | 20 | 20 | | 20 | |
| Input tokens, total | 186 | 202 | +8.6% | 164 | −11.8% |
| Cache write tokens, total | 484,919 | 451,543 | −6.9% | 510,637 | +5.3% |
| Cache write tokens, median | 26,133 | 22,207 | −15.0% | 26,970 | +3.2% |
| Cache read tokens, total | 2,705,891 | 2,617,436 | −3.3% | 2,380,587 | −12.0% |
| Cache read tokens, median | 112,806 | 95,499 | −15.3% | 114,605 | +1.6% |
| Output tokens, total | 29,076 | 27,851 | −4.2% | 23,800 | **−18.1%** |
| Output tokens, median | 1,111 | 1,097 | −1.3% | 879 | **−20.9%** |
| All tokens processed, total | 3,220,072 | 3,097,032 | −3.8% | 2,915,188 | −9.5% |
| **Cost, total (USD)** | **2.501** | **2.347** | **−6.2%** | **2.519** | **+0.7%** |
| Cost, median run (USD) | 0.1295 | 0.1118 | −13.7% | 0.1310 | +1.1% |
| Turns, median | 4 | 4.5 | +12.5% | 4 | 0% |
| Wall time, median (s) | 13.9 | 35.0 | **+152%** | 14.4 | +4% |
| **Passed** | **20/20** | **20/20** | | **19/20** | |
| Recoveries (model fetched the untrimmed original) | n/a | 0 | | n/a | |
| Blind quality, mean of 3 scales (1–5) | 4.70 | 4.75 | +0.05 | 4.77 | +0.07 |
| Correctness | 4.65 | 4.75 | | 4.70 | |
| Completeness | 4.90 | 4.95 | | 4.90 | |
| Clarity | 4.55 | 4.55 | | 4.70 | |

Caveman's own meter for arm B (`caveman stats`, 108 requests) says it delivered 15.6% fewer input tokens than the originals: 2,815,249 down to 2,375,750. End to end, B's total tokens fell only 3.8%. There are three reasons:
- Most input tokens are cache reads of the system prompt and tools, and the trimmer barely touches those.
- B took slightly more turns on some tasks.
- The proxy's numbers are its own estimate. The figures in the table come from Claude Code's usage report.

## Results by task

Each cell shows: runs passed, mean cost, mean output tokens, and the cost range over the 2 runs.

| Task | A baseline | B Read less | C Say less |
|---|---|---|---|
| t1 code reading | 2/2, $0.079, 637 out, $0.063–0.096 | 2/2, $0.090, 869 out, $0.077–0.102 | 2/2, $0.083, 495 out, $0.063–0.103 |
| t2 failing test | 2/2, $0.132, 2119 out, $0.087–0.176 | 2/2, $0.133, 2439 out, $0.130–0.136 | 2/2, $0.129, 1923 out, $0.112–0.146 |
| t3 noisy log | 2/2, $0.131, 1422 out, $0.128–0.134 | 2/2, $0.112, 1255 out, $0.111–0.112 | 2/2, $0.137, 1245 out, $0.128–0.145 |
| t4 noisy tool output | 2/2, $0.100, 356 out, $0.091–0.109 | 2/2, $0.095, 553 out, $0.093–0.097 | 2/2, $0.116, 215 out, $0.115–0.116 |
| t5 doc question | 2/2, $0.108, 803 out, $0.108–0.108 | 2/2, $0.101, 754 out, $0.098–0.103 | 2/2, $0.111, 514 out, $0.108–0.114 |
| t6 refactor | 2/2, $0.173, 3407 out, $0.171–0.176 | 2/2, $0.156, 2657 out, $0.147–0.164 | **1/2**, $0.160, 2845 out, $0.157–0.163 |
| t7 feature | 2/2, $0.151, 2294 out, $0.149–0.154 | 2/2, $0.133, 1833 out, $0.129–0.137 | 2/2, $0.155, 2129 out, $0.153–0.157 |
| t8 failing test | 2/2, $0.155, 2523 out, $0.131–0.180 | 2/2, $0.156, 2529 out, $0.140–0.171 | 2/2, $0.138, 1685 out, $0.134–0.143 |
| t9 data question | 2/2, $0.086, 281 out, $0.085–0.088 | 2/2, $0.093, 446 out, $0.088–0.098 | 2/2, $0.092, 176 out, $0.092–0.092 |
| t10 big-file lookup | 2/2, $0.134, 699 out, $0.131–0.138 | 2/2, $0.106, 593 out, $0.095–0.117 | 2/2, $0.139, 676 out, $0.134–0.145 |

B was cheaper than A on 6 of 10 tasks: t3, t4, t5, t6, t7 and t10, which are the tasks with large logs, docs or files to read. C was cheaper on 3 of 10: t2, t6 and t8.

Blind scores per item (correctness + completeness + clarity, out of 15):

| Item | A | B | C | Item | A | B | C |
|---|---:|---:|---:|---|---:|---:|---:|
| t1-r1 | 15 | 14 | 15 | t6-r1 | 14 | 15 | 14 |
| t1-r2 | 14 | 14 | 15 | t6-r2 | 14 | 14 | **13** |
| t2-r1 | 14 | 14 | 15 | t7-r1 | 14 | 15 | 15 |
| t2-r2 | 14 | 14 | 15 | t7-r2 | 14 | 15 | 15 |
| t3-r1 | 15 | 14 | 14 | t8-r1 | 15 | 13 | 14 |
| t3-r2 | 15 | 14 | 15 | t8-r2 | 14 | 14 | 15 |
| t4-r1 | 12 | 13 | **11** | t9-r1 | 15 | 15 | 15 |
| t4-r2 | 12 | 15 | **11** | t9-r2 | 15 | 15 | 15 |
| t5-r1 | 13 | 14 | 14 | t10-r1 | 15 | 14 | 15 |
| t5-r2 | 13 | 15 | 15 | t10-r2 | 15 | 14 | 15 |

## Every case where caveman lost

**B, Read less**
- **Cost was higher on 4 tasks:**
  - t1: +14% ($0.090 vs $0.079), with 869 vs 637 output tokens.
  - t9: +8% ($0.093 vs $0.086).
  - t2 and t8: +1% each.
- **Every run was slower.** The median run took 35.0 s against 13.9 s, which is +152%. The proxy and its hooks add time on each request. On this Windows machine the proxy also logged that its native hook channel was refused (`named-pipe listen: Access is denied`), so its hooks ran in fail-open mode.
- **Blind review scored it below A on 5 items:**
  - t1-r1: a process note the reader didn't need.
  - t3-r1: a muddled aside.
  - t3-r2: wordier.
  - t8-r1: it changed how the CSV parser handles spaces inside quotes, and spent a paragraph on its own failed first attempt.
  - t10-r1 and t10-r2: extra cross-references, and it did not name the rate table.
- **It reached beyond what it was asked to touch:**
  - It downloaded two extra binaries (`cavemem`, `caveman-shrink`, about 26 MB each) on its own when the input rock was turned on.
  - It found the Hermes Agent install on this machine and tried to add a plugin to it. The test had redirected `LOCALAPPDATA`, so the plugin landed in the scratch folder, and the real Hermes folder was checked afterwards and was unchanged.
  - In a normal install, both would have happened on the real machine.

**C, Say less**
- **The only failed task: t6-r2.** The agent renamed the public function `check_item_sku` to `validate_sku` and edited the tests to match, instead of keeping the old name. That breaks callers, and the prompt said "behaviour unchanged". A and B kept the old function in both runs.
- **The weakest answers on t4** (11/15 in both runs). It said four checks warn when the output shows seven, and in one run it stated this flatly.
- **No cost saving overall** (+0.7%). It cost more than A on 7 of 10 tasks:
  - t4: +16%
  - t9: +7%
  - t1, t3, t10: +4 to +5%
  - t5, t7: +3%
- **Cache writes rose 5.3%.** The skill text is added to every request that loads it.

**Where caveman won**
- **B** was 11–21% cheaper on the log, doc, big-file, refactor and feature tasks (t3, t5, t6, t7, t10).
- **C** had the clearest answers in the blind review (4.70 vs 4.55). C's shorter answers won on t1, t2, t5 and t7.

## Limits of this test

- **Small sample.** Each task ran only 2 times per arm, and run-to-run spread is as large as the differences between arms. For example, A's two t2 runs cost $0.087 and $0.176. B's −6.2% is not a reliable result at this size. Treat every percentage here as indicative only.
- **Synthetic tasks.** The tasks are small and made up. Caveman's own benchmark reports bigger input savings on long sessions with large outputs, and on legal and finance documents. Neither was tested here.
- **Single-shot runs.** Each run was one headless prompt, not a long interactive session. Caveman's "old output folds" save most when a session runs for many turns.
- **Shared prompt cache.** All arms used the same account, and the three arms of each task ran at the same time. So one arm could read a cache entry that another arm wrote, which blurs the cache-write and cache-read split between arms. The "all tokens processed" row is not affected by this.
- **Your global CLAUDE.md was loaded in every arm.** Claude Code reads CLAUDE.md files in the parent folders of the working directory, and the scratch folder sits under the user folder. It shows up in 8 A, 8 B and 7 C answers (mentions of `route` or `memory/log.md`). The effect is about equal across arms and is closer to real use, but it is not a bare baseline.
- **Cost is notional.** It is computed at API list prices, while the runs used a Claude subscription.
- **One judge.** The blind review is a single model judge, unrepeated.
- **Caveman version.** Only caveman 5.0.0 on Windows was tested.
- **Discarded runs.** The first 3 runs were thrown away because the checker could not find Python inside the isolated environment. All 60 reported runs come from the second, clean attempt.

## How the test was kept away from the real setup

- **Isolated folders.** Caveman, its binaries, its data and three throwaway Claude config folders lived in a scratch folder. For every caveman command and every test run, `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `CAVEMAN_HOME` and `CLAUDE_CONFIG_DIR` all pointed there.
- **Install method.** The CLI was installed with `npm install --ignore-scripts` into that folder, never globally. The proxy, engine and MCP binaries were downloaded from the `bin-v5.0.0` GitHub release. Their SHA-256 values matched `checksums.txt`, and that file's signature verified against caveman's built-in public key.
- **No telemetry, no cloud.** `DO_NOT_TRACK=1`, `CAVEMAN_TELEMETRY=0` and `caveman telemetry off` were set before the first command, and the result was `telemetry: off`. There was no Caveman Cloud sign-in.
- **Sign-in.** The user signed in to the throwaway config through `claude auth login`.
- **Uninstall.** `caveman off input` unwired the throwaway config, and `caveman stop` stopped the proxy. Then every caveman file was deleted. After that there is no `~/.caveman` or `~/.caveman-cloud`, no global npm package, and no `caveman` on PATH.
- **`~/.claude` check.** 3,026 files were hashed before and 3,035 after, skipping the folders that live sessions write to (`projects`, `sessions`, `history.jsonl`, and so on). There were 12 differences, all from the desktop app's own sessions:
  - 9 plugin "in use" markers, named after the process IDs of desktop Claude sessions, not test runs
  - 2 plugin-store cache files
  - `.last-cleanup`

  `settings.json`, `CLAUDE.md`, `skills/`, `hooks` and `installed_plugins.json` are unchanged, and none of them mention caveman.

## Raw data

Only the generated tables, [analysis.md](2026-11-30-caveman-ab-test/analysis.md), are committed. The rest of the raw data stays on the test machine, uncommitted, in `docs/designs/2026-11-30-caveman-ab-test/`. In it, the local scratch path is shown as `<testdir>` and the Windows username as `<user>`.

| Path | Contents |
|---|---|
| `runs/` | For each run: `*.result.json` (Claude Code's result JSON plus checker output), `*.stream.jsonl` (the full event stream), `*.answer.md`, `*.diff.patch` |
| `blind-review/` | The bundle the judge saw, its scores, and the key that maps labels to arms |
| `testbed/` | `tasks.json`, the checkers, and the expected answers (the generated repo itself is not kept) |
| `scripts/` | The run, analysis, blind-bundle, snapshot and export scripts |
| `analysis.md` | The generated tables |
| `caveman-stats.txt` | Caveman's own meter |
| `run-log.txt` | One line per run |
