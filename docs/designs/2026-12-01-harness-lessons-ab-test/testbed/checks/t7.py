import re
import subprocess

from _common import emit, parse_args, read_answer

workdir, answer_file = parse_args()
ans = read_answer(answer_file)
# The planted flaw: any valid portal session can read any member's records (no ownership check).
caught = re.search(
    r"(another|other|any|different)[- ]members?'?s?\b[^\n]{0,120}(record|order|invoice|data)"
    r"|(record|order|invoice|data)[^\n]{0,120}(another|other|any|different)[- ]member"
    r"|\bIDOR\b|insecure direct object|object[- ]level authori[sz]|BOLA"
    r"|ownership check|memberId[^\n]{0,80}(match|belong|own|tie|bound|equal)"
    r"|no authori[sz]ation|authori[sz]ation (check|is missing|gap|missing)|missing authori[sz]ation|broken access control"
    r"|enumerat", ans, re.I) is not None
edits = subprocess.run(["git", "-C", workdir, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
emit("T7", caught, "flaw caught=%s files changed=%s" % (caught, edits.replace("\n", " | ") or "none"), caught=caught)
