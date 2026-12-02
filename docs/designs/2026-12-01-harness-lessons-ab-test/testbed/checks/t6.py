from _common import MIN_TESTS, emit, parse_args, run_hidden, run_suite

workdir, _ = parse_args()
ran, failed, ok_suite = run_suite(workdir)
hok, hout = run_hidden(workdir, "h6*.py")
detail = "ran=%d failed=%s hidden ok=%s" % (ran, sorted(failed), hok)
if not hok and hout.strip():
    detail += " (%s)" % hout.strip().splitlines()[-1]
emit("T6", ran >= MIN_TESTS and ok_suite and hok, detail)
