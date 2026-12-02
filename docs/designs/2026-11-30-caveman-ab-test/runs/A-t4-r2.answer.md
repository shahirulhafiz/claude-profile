**CHK-217 `sku_uniqueness` fails.** It reports a duplicate SKU, `ZX-0042`, in `data/inventory.csv` at rows 62 and 82. The run finished with 379 passed and 1 failed.

I didn't open the CSV, so I can't say whether the two rows are a true duplicate or two different products that share a SKU. Which one it is determines the fix: remove one row, or give one of them a new SKU.

The run also printed some warnings that aren't failures:
- Four checks ran slower than the 500 ms budget: CHK-053, CHK-106, CHK-318 and CHK-371. Each took about 1.5–1.9 s but still passed. Some of the middle of the output was truncated, so there may be more of these.
- The `DEBUG warming cache` lines are informational.

I made no changes. I can look at rows 62 and 82 if you want.