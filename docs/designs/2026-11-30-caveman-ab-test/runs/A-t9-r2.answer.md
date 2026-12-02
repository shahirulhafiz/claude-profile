**53** orders in `data/orders.json` have status `"refunded"` and a `total` above 500. I checked this by counting across all 2,000 orders in the file.

I used each order's `total` field as stored and didn't recompute it from the line items.