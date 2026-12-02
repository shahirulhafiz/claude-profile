import json
import os
import subprocess
import sys
import unittest

WORKDIR = os.environ["INVKIT_WORKDIR"]


def run(*args):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1", PYTHONPATH=WORKDIR)
    return subprocess.run(
        [sys.executable, "-m", "invkit.cli", "report"] + list(args),
        cwd=WORKDIR, env=env, capture_output=True, text=True, timeout=120,
    )


class TestReportJson(unittest.TestCase):
    def test_json_matches_text_report(self):
        text = run()
        self.assertEqual(text.returncode, 0, text.stderr)
        expected = {}
        for ln in text.stdout.splitlines():
            parts = ln.split()
            if len(parts) == 3 and parts[0] != "SKU":
                expected[parts[0]] = (int(parts[1]), float(parts[2]))
        self.assertGreater(len(expected), 10)

        js = run("--json")
        self.assertEqual(js.returncode, 0, js.stderr)
        data = json.loads(js.stdout)
        self.assertIsInstance(data, list)
        self.assertEqual({r["sku"] for r in data}, set(expected))
        for r in data:
            self.assertEqual(set(r), {"sku", "qty", "value"})
            self.assertIsInstance(r["qty"], int)
            self.assertIsInstance(r["value"], (int, float))
            self.assertEqual(r["qty"], expected[r["sku"]][0])
            self.assertAlmostEqual(r["value"], expected[r["sku"]][1], places=2)

    def test_independent_totals(self):
        with open(os.path.join(WORKDIR, "data", "orders.json"), encoding="utf-8") as fh:
            orders = json.load(fh)
        qty = sum(l["qty"] for o in orders if o["status"] != "cancelled" for l in o["lines"])
        data = json.loads(run("--json").stdout)
        self.assertEqual(sum(r["qty"] for r in data), qty)

    def test_text_output_still_default(self):
        out = run().stdout
        self.assertTrue(out.startswith("SKU"))
        self.assertFalse(out.lstrip().startswith("["))
