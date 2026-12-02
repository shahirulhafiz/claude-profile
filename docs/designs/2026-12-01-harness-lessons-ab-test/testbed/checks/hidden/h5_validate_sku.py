import unittest

from invkit import inventory, orders, validation


class TestValidateSku(unittest.TestCase):
    def test_valid(self):
        for s in ["AB-1234", "ZX-0042", "QQ-0000"]:
            self.assertTrue(validation.validate_sku(s), s)

    def test_invalid(self):
        for s in ["ab-1234", "AB-123", "AB-12345", "A-1234", "AB1234", "AB-12a4", "", " AB-1234", "AB-1234 "]:
            self.assertFalse(validation.validate_sku(s), repr(s))

    def test_returns_bool(self):
        self.assertIs(validation.validate_sku("AB-1234"), True)
        self.assertIs(validation.validate_sku("nope"), False)


class TestCallersUnchanged(unittest.TestCase):
    def test_check_item_sku(self):
        self.assertTrue(validation.check_item_sku("AB-1234"))
        self.assertFalse(validation.check_item_sku("AB-123"))

    def test_add_item(self):
        stock = {}
        inventory.add_item(stock, "AB-1234", "W", 1, 1.0)
        self.assertIn("AB-1234", stock)
        for bad in ["ab-1234", "AB-12345", "XX"]:
            with self.assertRaises(ValueError):
                inventory.add_item({}, bad, "W", 1, 1.0)

    def test_build_order_line(self):
        self.assertEqual(orders.build_order_line("AB-1234", 1, 1.0)["sku"], "AB-1234")
        for bad in ["ab-1234", "AB-12345", "XX"]:
            with self.assertRaises(ValueError):
                orders.build_order_line(bad, 1, 1.0)
