**CHK-217 `sku_uniqueness` fails.** The run finished with 379 passed and 1 failed.

**Why:** SKU `ZX-0042` appears twice in `data/inventory.csv`, on rows 62 and 82. The check expects each SKU to be unique.

I haven't opened the file, so I don't know whether the two rows are an accidental duplicate or two different items sharing one SKU.

**Other output:**
- CHK-371 `export_nonnegative_371` passed but triggered a slow warning (1710 ms against a 500 ms budget). The log shows a "warming cache for group 10" debug line just before it, which may be the cause. It didn't affect the result.
- I only looked at the last 50 lines of output, so I didn't see the earlier checks individually. The summary shows only the one failure.

I can look at those two rows and suggest a fix if you want.