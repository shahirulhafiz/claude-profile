// usage: node blind.mjs <resultsDir> <tasks.json> <outDir>
// Builds one blind bundle per task+rep with the three arms' answers and diffs under shuffled labels X/Y/Z.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [dir, tasksPath, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const tasks = JSON.parse(readFileSync(tasksPath, "utf8"));
const key = {};
let seed = 20261130;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
let md = "";
for (const t of tasks) for (const rep of [1, 2]) {
  const item = `${t.id}-r${rep}`;
  const arms = ["A", "B", "C"].filter(a => existsSync(join(dir, `${a}-${item}.answer.md`)));
  const labels = ["X", "Y", "Z"].slice(0, arms.length);
  const shuffled = [...arms].sort(() => rnd() - 0.5);
  key[item] = {};
  md += `\n\n=== ITEM ${item} ===\nTASK PROMPT: ${t.prompt}\n`;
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
