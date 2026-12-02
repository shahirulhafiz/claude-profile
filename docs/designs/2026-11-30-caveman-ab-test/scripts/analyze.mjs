// usage: node analyze.mjs <resultsDir> [blindScores.json] [blindKey.json]  -> prints markdown tables
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [dir, scoresPath, keyPath] = process.argv.slice(2);
const recs = readdirSync(dir).filter(f => f.endsWith(".result.json")).map(f => JSON.parse(readFileSync(join(dir, f), "utf8")));
const arms = ["A", "B", "C"];
const fields = ["input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens"];
const med = a => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const sum = a => a.reduce((x, y) => x + y, 0);
const u = (r, f) => r.result?.usage?.[f] ?? 0;
const cost = r => r.result?.total_cost_usd ?? 0;
const pct = (v, b) => (b ? ((v - b) / b * 100).toFixed(1) + "%" : "n/a");
const fmt = n => (typeof n === "number" ? (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(4)) : n);

// blind quality scores: scores[label] per item, key maps item+label -> arm
let quality = {};
if (scoresPath && existsSync(scoresPath)) {
  const scores = JSON.parse(readFileSync(scoresPath, "utf8"));
  const key = JSON.parse(readFileSync(keyPath, "utf8"));
  for (const it of scores) for (const [label, s] of Object.entries(it.scores)) {
    const arm = key[it.item][label];
    (quality[arm] ||= []).push(s);
  }
}
const qAvg = (arm, k) => { const q = quality[arm] || []; return q.length ? (sum(q.map(s => k ? s[k] : (s.correctness + s.completeness + s.clarity) / 3)) / q.length).toFixed(2) : "n/a"; };

const by = Object.fromEntries(arms.map(a => [a, recs.filter(r => r.arm === a)]));
const base = by.A;
console.log("## Per arm\n");
console.log("| Metric | A baseline | B Read less | B vs A | C Say less | C vs A |");
console.log("|---|---:|---:|---:|---:|---:|");
const row = (name, fn) => {
  const v = arms.map(a => fn(by[a]));
  console.log(`| ${name} | ${fmt(v[0])} | ${fmt(v[1])} | ${pct(v[1], v[0])} | ${fmt(v[2])} | ${pct(v[2], v[0])} |`);
};
row("Runs", rs => rs.length);
for (const f of fields) { row(`Total ${f}`, rs => sum(rs.map(r => u(r, f)))); row(`Median ${f}`, rs => med(rs.map(r => u(r, f)))); }
row("Total tokens processed (all 4 types)", rs => sum(rs.map(r => sum(fields.map(f => u(r, f))))));
row("Total cost USD", rs => sum(rs.map(cost)));
row("Median cost USD", rs => med(rs.map(cost)));
row("Median turns", rs => med(rs.map(r => r.result?.num_turns ?? 0)));
row("Median tool calls", rs => med(rs.map(r => r.tool_calls)));
row("Median wall time s", rs => med(rs.map(r => r.wall_s)));
row("Passed", rs => rs.filter(r => r.check?.pass).length);
row("Recoveries (retrieve calls)", rs => sum(rs.map(r => r.recoveries)));
row("Errors / no result", rs => rs.filter(r => r.result?.is_error || r.result?.missing).length);
console.log(`| Blind quality avg (1-5) | ${qAvg("A")} | ${qAvg("B")} | | ${qAvg("C")} | |`);
for (const k of ["correctness", "completeness", "clarity"]) console.log(`| — ${k} | ${qAvg("A", k)} | ${qAvg("B", k)} | | ${qAvg("C", k)} | |`);

console.log("\n## Per task (each cell: pass count / runs, mean cost USD, mean output tokens, min–max cost)\n");
console.log("| Task | Kind | A | B | C |");
console.log("|---|---|---|---|---|");
const tasks = [...new Set(recs.map(r => r.task))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
for (const t of tasks) {
  const cells = arms.map(a => {
    const rs = by[a].filter(r => r.task === t);
    if (!rs.length) return "–";
    const c = rs.map(cost);
    return `${rs.filter(r => r.check?.pass).length}/${rs.length}, $${(sum(c) / rs.length).toFixed(3)}, ${Math.round(sum(rs.map(r => u(r, "output_tokens"))) / rs.length)} out, $${Math.min(...c).toFixed(3)}–$${Math.max(...c).toFixed(3)}`;
  });
  console.log(`| ${t} | ${recs.find(r => r.task === t).kind} | ${cells.join(" | ")} |`);
}
console.log("\n## Failures\n");
for (const r of recs.filter(r => !r.check?.pass)) console.log(`- ${r.id}: ${r.check?.detail}`);
