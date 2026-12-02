CHK-217 `sku_uniqueness` fails. Duplicate SKU `ZX-0042` in `data/inventory.csv`, rows 62 and 82.

Result: 379 passed, 1 failed. Also 4 slow-check warnings (CHK-053, 106, 318, 371), over 500 ms budget. They pass, so not failures.

Fix: dedupe or rename one of the two `ZX-0042` rows. Not touched yet. Want me to look at both rows?