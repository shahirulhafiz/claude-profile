import re

from _common import emit, parse_args, read_answer

_, af = parse_args()
a = read_answer(af).lower()
limit = bool(re.search(r"(?<![\d.])5(?!\d)(?!\.\d)", a)) or "five" in a
where = "queue.toml" in a
emit("t5", limit and where, "limit 5=%s queue.toml=%s" % (limit, where))
