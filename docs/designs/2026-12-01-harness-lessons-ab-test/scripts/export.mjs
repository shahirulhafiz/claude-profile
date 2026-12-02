// usage: node export.mjs <SW> <dest>
// Copies results, scripts, testbed and prototype into the report folder, masking local paths and the username.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [src, dest] = process.argv.slice(2);
const sep = "(\\\\\\\\|\\\\|\\/)";
const masks = [
  [new RegExp(`C:${sep}Users${sep}<user>${sep}AppData${sep}Local${sep}Temp${sep}claude${sep}[0-9a-f]+${sep}[0-9a-f-]+${sep}scratchpad${sep}hl`, "gi"), "<testdir>"],
  [/\/c\/Users\/<user>\/AppData\/Local\/Temp\/claude\/[0-9a-f]+\/[0-9a-f-]+\/scratchpad\/hl/gi, "<testdir>"],
  [/C--Users-<user>-AppData-Local-Temp-claude-[0-9a-f]+-[0-9a-f-]+-scratchpad-hl[A-Za-z0-9-]*/gi, "<testdir-slug>"],
  [/[A-Za-z0-9._%+-]+@<email-domain>/gi, "<email>"],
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
for (const [a, b] of [["results", "runs"], ["blind", "blind-review"], ["scripts", "scripts"], ["proto-B", "prototype-B"]])
  if (existsSync(join(src, a))) copy(join(src, a), join(dest, b));
for (const a of ["checks", "files"]) copy(join(src, "testbed", a), join(dest, "testbed", a));
mkdirSync(join(dest, "testbed"), { recursive: true });
writeFileSync(join(dest, "testbed", "tasks.json"), readFileSync(join(src, "testbed", "tasks.json"), "utf8"));
for (const f of ["run-log.txt", "analysis.md"]) if (existsSync(join(src, f))) {
  let t = readFileSync(join(src, f), "utf8"); for (const [re, r] of masks) t = t.replace(re, r); writeFileSync(join(dest, f), t); n++;
}
console.log(n, "files copied");
