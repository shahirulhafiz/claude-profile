// Copies results, blind review, tasks, checkers and scripts into the report folder, masking local paths and the username.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
const [src, dest] = process.argv.slice(2);
const masks = [
  [/C:(\\\\|\\|\/)Users(\\\\|\\|\/)<user>(\\\\|\\|\/)AppData(\\\\|\\|\/)Local(\\\\|\\|\/)Temp(\\\\|\\|\/)claude(\\\\|\\|\/)[0-9a-f]+(\\\\|\\|\/)[0-9a-f-]+(\\\\|\\|\/)scratchpad(\\\\|\\|\/)cave/gi, "<testdir>"],
  [/C--Users-<user>-AppData-Local-Temp-claude-[0-9a-f]+-[0-9a-f-]+-scratchpad-cave/g, "<testdir-slug>"],
  [/<user>@[A-Za-z0-9.-]+/g, "<email>"],
  [/<user>/gi, "<user>"],
];
let n = 0;
function copy(s, d) {
  mkdirSync(d, { recursive: true });
  for (const e of readdirSync(s, { withFileTypes: true })) {
    const sp = join(s, e.name), dp = join(d, e.name);
    if (e.isDirectory()) { if (!["__pycache__", ".git"].includes(e.name)) copy(sp, dp); continue; }
    let t = readFileSync(sp, "utf8");
    for (const [re, r] of masks) t = t.replace(re, r);
    writeFileSync(dp, t); n++;
  }
}
for (const [a, b] of [["results", "runs"], ["blind", "blind-review"], ["scripts", "scripts"]]) copy(join(src, a), join(dest, b));
mkdirSync(join(dest, "testbed"), { recursive: true });
copy(join(src, "testbed", "checks"), join(dest, "testbed", "checks"));
for (const f of ["tasks.json", "README.txt"]) writeFileSync(join(dest, "testbed", f), readFileSync(join(src, "testbed", f), "utf8"));
for (const f of ["caveman-stats.txt", "run-log.txt"]) writeFileSync(join(dest, f), readFileSync(join(src, f), "utf8"));
console.log(n, "files copied");
