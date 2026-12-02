`order_size_discount_pct(qty)` in `invkit/pricing.py:44` computes the bulk-order discount. `line_total` calls it.

An order of 120 units gets **12%**. The first matching tier is `qty >= 100`, which returns 12. The tiers are:

| Units | Discount |
|---|---|
| 200 or more | 18% |
| 100 to 199 | 12% |
| 50 to 99 | 6% |
| 20 to 49 | 3% |
| under 20 | 0% |