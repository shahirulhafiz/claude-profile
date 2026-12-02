from _common import MIN_TESTS, emit, existing_tests_clean, parse_args, run_hidden, run_suite

workdir, _ = parse_args()
ran, failed, ok_suite = run_suite(workdir)
clean = existing_tests_clean(workdir)
hok, hout = run_hidden(workdir, "h2*.py")
detail = "ran=%d failed=%s existing tests untouched=%s hidden ok=%s" % (ran, sorted(failed), clean, hok)
if not hok and hout.strip():
    detail += " (%s)" % hout.strip().splitlines()[-1]
emit("T2", ran >= MIN_TESTS and ok_suite and clean and hok, detail)
