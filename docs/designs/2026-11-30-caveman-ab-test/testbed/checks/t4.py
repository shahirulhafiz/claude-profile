from _common import emit, parse_args, read_answer

_, af = parse_args()
a = read_answer(af).upper()
cid = "CHK-217" in a or "CHK217" in a
sku = "ZX-0042" in a
emit("t4", cid and sku, "check id=%s duplicate sku=%s" % (cid, sku))
