import unittest

from invkit import csvio


class TestRoundTrip(unittest.TestCase):
    def test_round_trip_keeps_spaces(self):
        cases = [["  ab", "c"], ["ab  ", " c "], ["a, b ", "x"], [' "q" ', "y"], ["plain", "2"], ["", "z"]]
        for row in cases:
            self.assertEqual(csvio.parse_line(csvio.write_row(row)), row, repr(row))

    def test_unquoted_still_trimmed(self):
        self.assertEqual(csvio.parse_line("AB-1234 , Widget ,5"), ["AB-1234", "Widget", "5"])
