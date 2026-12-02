Only one check fails: **CHK-217 `sku_uniqueness`**. The run had 379 passes and 1 failure.

**Why it fails:** the SKU `ZX-0042` appears twice in `data/inventory.csv`, on two different products:
- Row 62: `ZX-0042,Steel bracket,12,9.99`
- Row 82: `ZX-0042,Steel coupler,6,34.36`

The product names, quantities and prices all differ. So this looks like a SKU that was assigned twice by mistake, not an accidental duplicate row. The fix needs a human decision. One of the two rows needs a new unique SKU, and I can't tell which. I haven't changed anything.

**Other output (not failures):**
- Eight checks (CHK-053, 106, 159, 212, 265, 318 and 371) ran over their 500 ms budget at 1.2–1.9 s. They are slow, not failing.
- The `DEBUG` lines are cache-warming noise.

I didn't log this to `memory/log.md` because I changed nothing in the project.