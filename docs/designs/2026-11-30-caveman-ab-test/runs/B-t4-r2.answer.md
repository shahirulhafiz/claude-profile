One check fails: **CHK-217 `sku_uniqueness`**. The other 379 pass. The middle of the output was collapsed, but the summary line reports `379 passed, 1 failed`.

**Why it fails:** the SKU `ZX-0042` appears twice in `data/inventory.csv`, and the check requires each SKU to be unique. I confirmed both rows in the file (line numbers include the header):

- Line 62: `ZX-0042,Steel bracket,12,9.99`
- Line 82: `ZX-0042,Steel coupler,6,34.36`

These are two different products (bracket and coupler, with different quantities and prices) sharing one SKU. That looks like a SKU assigned by mistake, not a repeated row. One of them probably needs a new SKU. I haven't changed anything, because I can't tell which product should keep `ZX-0042`.