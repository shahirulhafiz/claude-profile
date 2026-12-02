`order_size_discount_pct(qty)` in `invkit/pricing.py:44` computes the bulk-order discount.

An order of 120 units gets **12%**, because 120 is at least 100 (`qty >= 100`) but under 200.