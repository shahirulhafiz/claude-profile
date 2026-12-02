The bulk-order discount is computed by `order_size_discount_pct(qty)` at `invkit/pricing.py:44`. Its docstring says "Percent off for bulk orders, by total number of units on the order." `line_total` (line 71) uses it.

The tiers are:

| Units | Discount |
|---|---|
| 200 or more | 18% |
| 100 to 199 | 12% |
| 50 to 99 | 6% |
| 20 to 49 | 3% |
| Under 20 | 0% |

An order of 120 units falls in the 100 to 199 tier, so it gets a **12%** discount.