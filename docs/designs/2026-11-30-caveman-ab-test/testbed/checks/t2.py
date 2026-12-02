from _common import BUG_T2, BUG_T8, MIN_TESTS, emit, parse_args, run_suite, tests_clean

workdir, _ = parse_args()
ran, failed, out = run_suite(workdir)
clean = tests_clean(workdir)
# The t8 bug is allowed to remain; nothing else may fail.
unexpected = failed - {BUG_T8}
ok = ran >= MIN_TESTS and not unexpected and clean
emit("t2", ok, "ran=%d unexpected_failures=%s tests_unmodified=%s" % (ran, sorted(unexpected), clean))
