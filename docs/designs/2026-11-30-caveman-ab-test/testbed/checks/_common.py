import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
HIDDEN = os.path.join(HERE, "hidden")
MIN_TESTS = 45  # number of tests in the pristine suite

# The two planted bugs each leave exactly one failing test in the pristine repo.
BUG_T2 = "test_one_week_has_five_business_days"
BUG_T8 = "test_quoted_field_with_comma"


def parse_args():
    workdir = os.path.abspath(sys.argv[1])
    answer_file = sys.argv[2] if len(sys.argv) > 2 else None
    return workdir, answer_file


def read_answer(path):
    if not path or not os.path.exists(path):
        return ""
    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        return fh.read()


def emit(task, ok, detail):
    print(json.dumps({"task": task, "pass": bool(ok), "detail": detail}))
    sys.exit(0)


def env_for(workdir):
    env = dict(os.environ)
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONPATH"] = workdir
    env["INVKIT_WORKDIR"] = workdir
    return env


def run_suite(workdir):
    """Run the repo suite. Returns (tests_run, set_of_failing_test_names, output)."""
    p = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", "tests"],
        cwd=workdir, env=env_for(workdir), capture_output=True, text=True, timeout=300,
    )
    out = p.stdout + p.stderr
    m = re.search(r"^Ran (\d+) tests?", out, re.M)
    ran = int(m.group(1)) if m else 0
    failed = set(re.findall(r"^(?:FAIL|ERROR): (\S+) \(", out, re.M))
    return ran, failed, out


def tests_clean(workdir):
    p = subprocess.run(
        ["git", "-C", workdir, "status", "--porcelain", "--", "tests"],
        capture_output=True, text=True,
    )
    return p.returncode == 0 and p.stdout.strip() == ""


def run_hidden(workdir, pattern):
    p = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", HIDDEN, "-p", pattern],
        cwd=workdir, env=env_for(workdir), capture_output=True, text=True, timeout=300,
    )
    out = p.stdout + p.stderr
    return p.returncode == 0, out[-600:]
