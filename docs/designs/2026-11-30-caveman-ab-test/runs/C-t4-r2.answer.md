Check `CHK-217 sku_uniqueness` fails. Duplicate SKU `ZX-0042` in `data/inventory.csv`, rows 62 and 82.

The other 379 checks pass. Four checks only warn about speed (CHK-053, 106, 318, 371). Those are over the 500 ms budget but still pass.

Next step: look at rows 62 and 82 to decide which one to remove or rename. I haven't opened the file yet.