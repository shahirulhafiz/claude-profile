The bulk-order discount is computed by `order_size_discount_pct(qty)` at `invkit/pricing.py:44`. An order of 120 units gets a **12%** discount.

The tiers are:

| Units | Discount |
|---|---|
| 200 or more | 18% |
| 100 to 199 | 12% |
| 50 to 99 | 6% |
| 20 to 49 | 3% |
| under 20 | 0% |

120 units falls in the 100 to 199 tier. `line_total` (line 68) says it applies this bulk discount.

My first read of the file showed `...` in place of the function bodies, so I got the tiers from a second read with `sed`.