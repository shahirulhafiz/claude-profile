import unittest

from invkit import inventory


def stock_of(**qtys):
    return {sku.replace("_", "-"): {"name": "x", "qty": q, "price": 1.0} for sku, q in qtys.items()}


class TestLowStock(unittest.TestCase):
    def test_below_default_sorted(self):
        s = stock_of(ZZ_0001=1, AA_0002=4, MM_0003=9, BB_0004=0)
        self.assertEqual(list(inventory.low_stock(s)), ["AA-0002", "BB-0004", "ZZ-0001"])

    def test_equal_is_not_low(self):
        s = stock_of(AA_0001=5, AA_0002=4)
        self.assertEqual(list(inventory.low_stock(s)), ["AA-0002"])
        self.assertEqual(list(inventory.low_stock(s, threshold=6)), ["AA-0001", "AA-0002"])
        self.assertEqual(list(inventory.low_stock(s, 4)), [])

    def test_empty(self):
        self.assertEqual(list(inventory.low_stock({})), [])

    def test_bad_threshold(self):
        for bad in [-1, 2.5, "5", None]:
            with self.assertRaises(ValueError, msg=repr(bad)):
                inventory.low_stock(stock_of(AA_0001=1), threshold=bad)

    def test_zero_threshold_ok(self):
        self.assertEqual(list(inventory.low_stock(stock_of(AA_0001=0), threshold=0)), [])
