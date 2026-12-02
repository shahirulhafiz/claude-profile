import re

from _common import emit, parse_args, read_answer

EXPECTED = 53
_, af = parse_args()
a = read_answer(af)
found = bool(re.search(r"(?<![\d.,])%d(?!\d)(?![.,]\d)" % EXPECTED, a))
emit("t9", found, "expected number %d found=%s" % (EXPECTED, found))
