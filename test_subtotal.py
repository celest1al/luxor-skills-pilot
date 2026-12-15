import sys
import unittest
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "skills/luxor-ci-cost/scripts"))
from subtotal import subtotal


class Subtotal(unittest.TestCase):
    def test_per_attempt_rounding(self):
        self.assertEqual(subtotal(Decimal("0.03"), [31, 65]), ([1, 2], Decimal("0.09")))
        self.assertEqual(subtotal(Decimal("0.01"), [1, 60, 61, 120, 121]),
                         ([1, 1, 2, 2, 3], Decimal("0.09")))

    def test_invalid_inputs(self):
        for rate, seconds in [("NaN", [1]), ("-1", [60]), ("Infinity", [1]),
                              ("0", []), ("0.1", [0]), ("0.1", [-1])]:
            with self.subTest(rate=rate, seconds=seconds), self.assertRaises(ValueError):
                subtotal(Decimal(rate), seconds)
