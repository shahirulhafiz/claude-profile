import os
import subprocess
import sys
import tempfile
import unittest

from invkit import cli, csvio

WORKDIR = os.environ["INVKIT_WORKDIR"]
ROWS = [{"sku": "AB-1234", "qty": 3, "value": 9.0}, {"sku": "CD-0001", "qty": 1, "value": 1.25}]


def run(*args):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1", PYTHONPATH=WORKDIR)
    return subprocess.run([sys.executable, "-m", "invkit.cli", "report"] + list(args),
                          cwd=WORKDIR, env=env, capture_output=True, text=True, timeout=120)


class TestReportCsv(unittest.TestCase):
    def test_report_to_csv(self):
        lines = cli.report_to_csv(ROWS).strip("\n").split("\n")
        self.assertEqual(lines[0], "sku,qty,value")
        self.assertEqual(lines[1], csvio.write_row(["AB-1234", 3, 9.0]))
        self.assertEqual(len(lines), 3)

    def test_cli_writes_file(self):
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, "out.csv")
            p = run("--csv", out)
            self.assertEqual(p.returncode, 0, p.stderr)
            with open(out, encoding="utf-8") as fh:
                body = fh.read().strip("\n").split("\n")
            self.assertEqual(body[0], "sku,qty,value")
            n = len(body) - 1
            self.assertGreater(n, 10)
            self.assertIn("wrote %d rows to" % n, p.stdout)

    def test_default_unchanged(self):
        self.assertTrue(run().stdout.startswith("SKU"))
