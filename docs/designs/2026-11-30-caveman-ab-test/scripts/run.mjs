// usage (after `source env.sh`): node run.mjs <reps> [taskIds comma] [arms comma]
// For each rep and task, runs arms A, B, C at the same time on fresh copies of the test repo.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const SW = process.env.SW;
const TB = join(SW, "testbed");
const OUT = join(SW, "results");
const RUNS = join(SW, "runs");
const PY = readFileSync(join(SW, "python-cmd.txt"), "utf8").trim();
const [repsArg = "1", taskArg = "", armArg = "A,B,C"] = process.argv.slice(2);
const tasks = JSON.parse(readFileSync(join(TB, "tasks.json"), "utf8")).filter(t => !taskArg || taskArg.split(",").includes(t.id));
const arms = armArg.split(",");
const CFG = { A: "cfg-A", B: "cfg-plain", C: "cfg-skill" };
const MODEL = "claude-sonnet-5-5", EFFORT = "medium";
const TOOLS = ["Bash", "Read", "Edit", "Write", "Glob", "Grep", "mcp__caveman"];
mkdirSync(OUT, { recursive: true });

function runOne(arm, task, rep) {
  const id = `${arm}-${task.id}-r${rep}`;
  const wd = join(RUNS, id);
  if (existsSync(join(OUT, id + ".result.json"))) return Promise.resolve(null);
  cpSync(join(TB, "repo"), wd, { recursive: true });
  const prompt = arm === "C" ? `/caveman ${task.prompt}` : task.prompt;
  const env = { ...process.env, CLAUDE_CONFIG_DIR: join(SW, CFG[arm]) };
  const args = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--model", MODEL, "--effort", EFFORT,
    "--max-turns", "40", "--allowedTools", ...TOOLS];
  return new Promise(resolve => {
    const t0 = Date.now();
    const p = spawn(process.env.TCLAUDE, args, { cwd: wd, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", d => (out += d));
    p.stderr.on("data", d => (err += d));
    const kill = setTimeout(() => p.kill(), 15 * 60 * 1000);
    p.on("close", code => {
      clearTimeout(kill);
      writeFileSync(join(OUT, id + ".stream.jsonl"), out);
      if (err) writeFileSync(join(OUT, id + ".stderr.txt"), err);
      const lines = out.split("\n").filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const result = lines.findLast(l => l.type === "result") || { missing: true, exit: code };
      // recoveries: any tool call to caveman's retrieve tool
      const toolUses = lines.filter(l => l.type === "assistant").flatMap(l => (l.message?.content || []).filter(c => c.type === "tool_use"));
      const recoveries = toolUses.filter(t => /retrieve/i.test(t.name)).length;
      const answer = result.result || "";
      writeFileSync(join(OUT, id + ".answer.md"), answer);
      const diff = spawnSync("git", ["-C", wd, "diff", "HEAD"], { encoding: "utf8" }).stdout || "";
      const untracked = spawnSync("git", ["-C", wd, "status", "--porcelain"], { encoding: "utf8" }).stdout || "";
      writeFileSync(join(OUT, id + ".diff.patch"), diff + (untracked ? "\n# git status --porcelain\n" + untracked : ""));
      const ck = spawnSync(PY, [join(TB, task.check), wd, join(OUT, id + ".answer.md")], { cwd: TB, encoding: "utf8", shell: false });
      let check; try { check = JSON.parse(ck.stdout.trim().split("\n").pop()); } catch { check = { pass: false, detail: "checker error: " + ck.stdout + ck.stderr }; }
      const rec = { id, arm, task: task.id, kind: task.kind, rep, exit: code, wall_s: (Date.now() - t0) / 1000,
        tool_calls: toolUses.length, tool_names: toolUses.map(t => t.name), recoveries, check, result };
      writeFileSync(join(OUT, id + ".result.json"), JSON.stringify(rec, null, 1));
      const u = result.usage || {};
      console.log(`${id} pass=${check.pass} cost=${result.total_cost_usd} in=${u.input_tokens} cw=${u.cache_creation_input_tokens} cr=${u.cache_read_input_tokens} out=${u.output_tokens} turns=${result.num_turns} rec=${recoveries} ${Math.round(rec.wall_s)}s`);
      resolve(rec);
    });
  });
}

for (let rep = 1; rep <= Number(repsArg); rep++)
  for (const task of tasks)
    await Promise.all(arms.map(a => runOne(a, task, rep)));
console.log("DONE");
