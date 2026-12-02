import ast
import glob
import os

from _common import MIN_TESTS, emit, parse_args, run_hidden, run_suite

workdir, _ = parse_args()
defined = False
try:
    with open(os.path.join(workdir, "invkit", "validation.py"), encoding="utf-8") as fh:
        tree = ast.parse(fh.read())
    defined = any(isinstance(n, ast.FunctionDef) and n.name == "validate_sku" for n in tree.body)
except Exception:
    pass
literal = r"[A-Z]{2}-\d{4}"
count = 0
for p in glob.glob(os.path.join(workdir, "invkit", "**", "*.py"), recursive=True):
    with open(p, encoding="utf-8") as fh:
        count += fh.read().count(literal)
ran, failed, ok_suite = run_suite(workdir)
hok, hout = run_hidden(workdir, "h5*.py")
detail = "validate_sku defined=%s regex occurrences=%d ran=%d failed=%s hidden ok=%s" % (defined, count, ran, sorted(failed), hok)
emit("T5", defined and count == 1 and ran >= MIN_TESTS and ok_suite and hok, detail)
