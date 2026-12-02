// usage: node blind.mjs <resultsDir> <tasks.json> <outDir>
// One blind bundle item per task+rep with both arms' answers and diffs under shuffled labels X/Y.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [dir, tasksPath, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const tasks = JSON.parse(readFileSync(tasksPath, "utf8"));
const key = {};
let seed = 20261201;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
// Not masked: B's reports use the prototype's own words (Verdict, evidence, NOT RUN), so a judge could guess the arm.
let md = "";
for (const t of tasks) for (const rep of [1, 2, 3]) {
  const item = `${t.id}-r${rep}`;
  const arms = ["A", "B"].filter(a => existsSync(join(dir, `${a}-${item}.answer.md`)));
  if (arms.length < 2) continue;
  const labels = ["X", "Y"];
  const shuffled = rnd() < 0.5 ? ["A", "B"] : ["B", "A"];
  key[item] = {};
  const brief = t.goal ? `${t.goal}\nDone when:\n${t.done.map((d, i) => `${i + 1}. ${d}`).join("\n")}` : t.prompt;
  md += `\n\n=== ITEM ${item} ===\nTASK (${t.kind}): ${brief}\n`;
  shuffled.forEach((arm, i) => {
    key[item][labels[i]] = arm;
    const ans = readFileSync(join(dir, `${arm}-${item}.answer.md`), "utf8");
    let diff = readFileSync(join(dir, `${arm}-${item}.diff.patch`), "utf8");
    if (diff.length > 6000) diff = diff.slice(0, 6000) + "\n[diff truncated]";
    md += `\n--- ANSWER ${labels[i]} ---\n${ans}\n--- DIFF ${labels[i]} ---\n${diff || "(no file changes)"}\n`;
  });
}
writeFileSync(join(out, "blind-bundle.md"), md);
writeFileSync(join(out, "blind-key.json"), JSON.stringify(key, null, 1));
console.log("items", Object.keys(key).length, "chars", md.length);
