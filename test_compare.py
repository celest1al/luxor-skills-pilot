import argparse
import sys
import unittest
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "skills/luxor-ci-migrate/scripts"))
from compare import compare, price


class Comparison(unittest.TestCase):
    def setUp(self):
        self.checks = [
            dict(name=name, app=dict(slug=app), head_sha="abc", conclusion="success",
                 started_at="2026-01-01T00:00:00Z", completed_at="2026-01-01T00:01:01Z",
                 details_url=app)
            for name, app in [("test", "github-actions"), ("test", "luxor-runner"),
                              ("Luxor CI", "luxor-runner")]
        ]
        self.data = dict(total_count=3, check_runs=self.checks)

    def test_price(self):
        self.assertEqual(price("0.03"), Decimal("0.03"))
        with self.assertRaises(argparse.ArgumentTypeError):
            price("unknown")

    def test_rounding(self):
        self.checks[1]["completed_at"] = "2026-01-01T00:00:05Z"
        result = compare(self.data, "test", Decimal("0.006"), Decimal("0.012"))
        self.assertEqual(result["estimated_delta_usd"], -0.011)
        self.assertEqual(result["luxor_minus_github_seconds"], -56)

    def test_missing_price(self):
        self.assertIsNone(compare(self.data, "test")["estimated_delta_usd"])

    def test_reject_incomparable(self):
        for change in [dict(started_at=None), dict(conclusion="failure"), dict(head_sha="def"), dict(name="lint"),
                       dict(completed_at="2026-01-01T00:00:00Z")]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                compare(dict(total_count=3, check_runs=[self.checks[0], self.checks[1] | change,
                                                        self.checks[2]]), "test")

    def test_incomplete(self):
        self.data["total_count"] = 4
        with self.assertRaises(ValueError):
            compare(self.data, "test")
