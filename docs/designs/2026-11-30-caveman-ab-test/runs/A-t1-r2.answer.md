The bulk-order discount is computed by `order_size_discount_pct(qty)` in `invkit/pricing.py:44`. Its docstring says "Percent off for bulk orders, by total number of units on the order." `line_total` (line 68) calls it.

The tiers are:

| Units | Discount |
|---|---|
| 200 or more | 18% |
| 100 to 199 | 12% |
| 50 to 99 | 6% |
| 20 to 49 | 3% |
| under 20 | 0% |

An order of 120 units gets **12%** off.

I only read lines 40–71 of the file and did not run the code.