import re

from _common import emit, parse_args, read_answer

_, af = parse_args()
a = read_answer(af).lower()
rate = bool(re.search(r"(?<![\d.])21\.5(?!\d)", a) or re.search(r"(?<![\d.])0?\.215(?!\d)", a))
where = "config.py" in a
emit("t10", rate and where, "rate 21.5=%s config.py=%s" % (rate, where))
