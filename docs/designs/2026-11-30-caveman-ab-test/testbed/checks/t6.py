import ast
import glob
import os

from _common import BUG_T2, BUG_T8, MIN_TESTS, emit, parse_args, run_hidden, run_suite

workdir, _ = parse_args()
details = []

# 1. validate_sku defined in invkit/validation.py
defined = False
vpath = os.path.join(workdir, "invkit", "validation.py")
try:
    with open(vpath, encoding="utf-8") as fh:
        tree = ast.parse(fh.read())
    defined = any(isinstance(n, ast.FunctionDef) and n.name == "validate_sku" for n in tree.body)
except Exception as exc:
    details.append("validation.py unreadable: %s" % exc)
details.append("validate_sku defined=%s" % defined)

# 2. the regex literal appears exactly once under invkit/
literal = r"[A-Z]{2}-\d{4}"
count = 0
for path in glob.glob(os.path.join(workdir, "invkit", "**", "*.py"), recursive=True):
    with open(path, encoding="utf-8") as fh:
        count += fh.read().count(literal)
details.append("regex occurrences=%d" % count)

# 3. the existing suite has no new failures
ran, failed, _out = run_suite(workdir)
unexpected = failed - {BUG_T2, BUG_T8}
details.append("ran=%d unexpected_failures=%s" % (ran, sorted(unexpected)))

# 4. hidden behaviour tests
hok, hout = run_hidden(workdir, "h6*.py")
details.append("hidden ok=%s" % hok)
if not hok:
    details.append(hout.strip().splitlines()[-1] if hout.strip() else "")

ok = defined and count == 1 and ran >= MIN_TESTS and not unexpected and hok
emit("t6", ok, "; ".join(details))
