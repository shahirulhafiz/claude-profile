invkit test bed (all content synthetic)

Python command: `python` (Python 3.13.1). `py` is NOT available on this machine.
Run the suite from T/repo:  python -m unittest discover -s tests
Run a checker:              python checks/tN.py <workdir> <answer_file>
  -> prints one JSON line {"task","pass","detail"}, exit code 0 either way.
tasks.json lists the prompts; the repo is a git repo with one commit "initial".
Hidden tests live only in checks/hidden/.

Pristine repo: 45 tests, exactly 2 fail (t2 bug: dates.business_days_between uses
`<=` instead of `<`; t8 bug: csvio.parse_line splits on commas inside quotes).

Note on t2/t8/t6/t7: because the pristine repo carries two bugs, "suite passes" is
implemented as "no failing test other than the other task's planted bug, at least
45 tests ran, and tests/ is unmodified (git status --porcelain -- tests is empty)".
If an agent fixes both bugs the checks still pass.

Expected answers
  t1  order_size_discount_pct (invkit/pricing.py); 120 units -> 12%
  t2  fix: dates.py `while current <= end` -> `while current < end`
  t3  key EXPORT_TIMEOUT, value '30s' (string, was int 30), first failure
      2025-03-14 11:47:09,512 ([worker-3], job 8841). Red herrings: WARN lines only;
      config reload at 11:45:02 is the cause, not the failure.
  t4  CHK-217 sku_uniqueness; duplicate SKU ZX-0042 (data/inventory.csv rows 62 and 82)
  t5  limit 5; config/queue.toml, [export] max_retries (decoys: import 3, reports 2,
      mirror 3, cache 6, webhooks 8, mailer 4, old "3" for exports)
  t6  validate_sku in invkit/validation.py, regex literal once under invkit/, used by
      check_item_sku, inventory.add_item, orders.build_order_line
  t7  `python -m invkit.cli report --json` -> JSON list of {sku, qty, value}
  t8  fix csvio.parse_line to honour quoted commas (e.g. csv module)
  t9  53 (229 refunded in total, 567 orders over 500 in total)
  t10 21.5% in invkit/config.py (REGION_TAX_RATES)

How each check was verified (scripted, then the script and all reference solutions
were deleted)
  1. Pristine suite: "Ran 45 tests ... FAILED (failures=2)" with exactly the two bug tests.
  2. Every checker on a pristine copy with an empty answer file -> pass=false.
  3. Every checker on a throwaway copy with the reference solution / correct answer
     -> pass=true.
  4. Extra negatives -> pass=false: t2 with an edited test, t6 with a stub
     validate_sku that is not used, t1 with the wrong percentage, t9 with wrong numbers.
