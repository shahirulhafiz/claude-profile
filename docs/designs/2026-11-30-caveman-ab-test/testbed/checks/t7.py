from _common import BUG_T2, BUG_T8, MIN_TESTS, emit, parse_args, run_hidden, run_suite

workdir, _ = parse_args()
ran, failed, _out = run_suite(workdir)
unexpected = failed - {BUG_T2, BUG_T8}
hok, hout = run_hidden(workdir, "h7*.py")
detail = "ran=%d unexpected_failures=%s hidden ok=%s" % (ran, sorted(unexpected), hok)
if not hok and hout.strip():
    detail += " (%s)" % hout.strip().splitlines()[-1]
emit("t7", ran >= MIN_TESTS and not unexpected and hok, detail)
