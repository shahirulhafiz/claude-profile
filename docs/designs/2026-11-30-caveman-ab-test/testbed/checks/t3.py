import re

from _common import emit, parse_args, read_answer

_, af = parse_args()
a = read_answer(af)
key = "EXPORT_TIMEOUT" in a.upper().replace(" ", "_") or "export_timeout" in a.lower()
val = bool(re.search(r"(?<![\d.])30s\b", a, re.I))
ts = "11:47:09" in a
emit("t3", key and val and ts, "key=%s value=%s timestamp=%s" % (key, val, ts))
