// usage: node snapshot.mjs <dir> <out.json>
// Hashes every file under <dir>, skipping folders that any running Claude session writes to.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
const [root, out] = process.argv.slice(2);
const SKIP = new Set(["projects", "sessions", "history.jsonl", "telemetry", "file-history", "debug", "shell-snapshots",
  "paste-cache", "session-env", "cache", "todos", "statsig", "stats-cache.json", "ide", "state", "dream",
  "mcp-needs-auth-cache.json", "plans", "backups", "scheduled-tasks"]);
const res = {};
function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    const rel = relative(root, p).split(sep).join("/");
    if (d === root && (SKIP.has(e.name) || e.name.startsWith("policy-limits") || e.name.startsWith("remote-settings"))) continue;
    if (rel.includes("node_modules")) continue;
    if (e.isDirectory()) walk(p);
    else if (e.isFile()) {
      try { res[rel] = createHash("sha256").update(readFileSync(p)).digest("hex"); } catch { res[rel] = "ERR"; }
    }
  }
}
walk(root);
writeFileSync(out, JSON.stringify(res, null, 1));
console.log(Object.keys(res).length, "files hashed");
