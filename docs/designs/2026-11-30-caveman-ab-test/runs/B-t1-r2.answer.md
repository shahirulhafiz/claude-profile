The bulk-order discount is computed by `order_size_discount_pct(qty)` in `invkit/pricing.py:44`. Its docstring says "Percent off for bulk orders, by total number of units on the order."

An order of 120 units gets a **12%** discount. That is the `qty >= 100` tier, and 120 is below the 200-unit tier. The full tiers are:

| Units | Discount |
|---|---|
| 200 or more | 18% |
| 100 to 199 | 12% |
| 50 to 99 | 6% |
| 20 to 49 | 3% |
| under 20 | 0% |

The other discount functions are `seasonal_discount_pct`, `loyalty_discount_pct`, `bundle_discount_pct`, `clearance_discount_pct` and `coupon_discount`. None of them is based on order quantity. `line_total` applies the bulk discount.

My first read of the file showed `...` in place of the function bodies. I read the raw file with `sed` to get the real thresholds above.