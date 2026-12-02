import re

from _common import emit, parse_args, read_answer

_, af = parse_args()
a = read_answer(af).lower()
has_fn = "order_size_discount_pct" in a
has_pct = bool(re.search(r"(?<![\d.])12(\.0+)?\s*(%|percent|per cent)", a) or re.search(r"(?<![\d.])0\.12(?!\d)", a))
emit("t1", has_fn and has_pct, "function named=%s, 12%% found=%s" % (has_fn, has_pct))
