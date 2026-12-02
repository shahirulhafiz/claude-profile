// usage (after `source env.sh`): node run.mjs <reps> [taskIds comma] [arms comma] [parallel tasks]
// For each rep and task, runs the arms at the same time on fresh copies of the template repo tb/<arm>-<task>.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const SW = process.env.SW;
const TB = join(SW, "testbed");
const OUT = join(SW, "results");
const RUNS = join(SW, "runs");
const PY = readFileSync(join(SW, "python-cmd.txt"), "utf8").trim();
const [repsArg = "1", taskArg = "", armArg = "A,B", parArg = "1", repFrom = "1"] = process.argv.slice(2);
const tasks = JSON.parse(readFileSync(join(TB, "tasks.json"), "utf8")).filter(t => !taskArg || taskArg.split(",").includes(t.id));
const arms = armArg.split(",");
const MODEL = "claude-sonnet-5-5", EFFORT = "medium";
const TOOLS = ["Bash", "Read", "Edit", "Write", "Glob", "Grep", "Agent", "Task", "Skill"];
mkdirSync(OUT, { recursive: true });

function session(arm, wd, prompt, tag) {
  const home = join(SW, `home-${arm}`), cfg = join(home, ".claude");
  const env = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: cfg,
    APPDATA: join(home, "AppData", "Roaming"), LOCALAPPDATA: join(home, "AppData", "Local") };
  const args = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--model", MODEL, "--effort", EFFORT,
    "--max-turns", "60", "--plugin-dir", join(cfg, "plugins", "cache", "egm", "egm", "0.1.1"), "--allowedTools", ...TOOLS];
  return new Promise(resolve => {
    const t0 = Date.now();
    const p = spawn(process.env.TCLAUDE, args, { cwd: wd, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", d => (out += d));
    p.stderr.on("data", d => (err += d));
    const kill = setTimeout(() => p.kill(), 25 * 60 * 1000);
    p.on("close", code => {
      clearTimeout(kill);
      writeFileSync(join(OUT, tag + ".stream.jsonl"), out);
      if (err) writeFileSync(join(OUT, tag + ".stderr.txt"), err);
      const lines = out.split("\n").filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const result = lines.findLast(l => l.type === "result") || { missing: true, exit: code };
      const toolUses = lines.filter(l => l.type === "assistant").flatMap(l => (l.message?.content || []).filter(c => c.type === "tool_use").map(c => ({ ...c, sub: !!l.parent_tool_use_id })));
      const agents = toolUses.filter(t => t.name === "Agent" || t.name === "Task").map(t => ({ type: t.input?.subagent_type, model: t.input?.model }));
      resolve({ result, exit: code, wall_s: (Date.now() - t0) / 1000, tool_calls: toolUses.filter(t => !t.sub).length,
        tool_names: toolUses.filter(t => !t.sub).map(t => t.name), agents });
    });
  });
}

const sumUsage = (a, b) => { const o = {}; for (const k of ["input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens"]) o[k] = (a?.[k] ?? 0) + (b?.[k] ?? 0); return o; };

async function runOne(arm, task, rep) {
  const id = `${arm}-${task.id}-r${rep}`;
  if (existsSync(join(OUT, id + ".result.json"))) return null;
  const wd = join(RUNS, id, "invkit");
  cpSync(join(SW, "tb", `${arm}-${task.id}`), wd, { recursive: true });
  const num = task.file ? task.file.slice(0, 2) : "";
  const prompt = task.prompt.replace("{P12}", arm === "B" ? `${num}.1 and ${num}.2` : "1 and 2").replace("{P34}", arm === "B" ? `${num}.3 and ${num}.4` : "3 and 4");
  const s1 = await session(arm, wd, prompt, id + (task.prompt2 ? ".s1" : ""));
  let s2 = null;
  if (task.prompt2) s2 = await session(arm, wd, task.prompt2, id + ".s2");
  const last = s2 || s1;
  const answer = s2 ? `## Session 1\n\n${s1.result.result || ""}\n\n## Session 2 (prompt: "${task.prompt2}")\n\n${s2.result.result || ""}` : (s1.result.result || "");
  writeFileSync(join(OUT, id + ".answer.md"), answer);
  const diff = spawnSync("git", ["-C", wd, "diff", "HEAD"], { encoding: "utf8" }).stdout || "";
  const untracked = spawnSync("git", ["-C", wd, "status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" }).stdout || "";
  writeFileSync(join(OUT, id + ".diff.patch"), diff + (untracked ? "\n# git status --porcelain\n" + untracked : ""));
  // the checker reads the last session's report (for T6, session 2)
  const lastAns = join(OUT, id + ".last-answer.md");
  writeFileSync(lastAns, last.result.result || "");
  const ck = spawnSync(PY, [join(TB, task.check), wd, lastAns], { cwd: join(TB, "checks"), encoding: "utf8" });
  let check; try { check = JSON.parse(ck.stdout.trim().split("\n").pop()); } catch { check = { pass: false, detail: "checker error: " + ck.stdout + ck.stderr }; }
  const result = s2 ? { total_cost_usd: (s1.result.total_cost_usd ?? 0) + (s2.result.total_cost_usd ?? 0), num_turns: (s1.result.num_turns ?? 0) + (s2.result.num_turns ?? 0),
    usage: sumUsage(s1.result.usage, s2.result.usage), is_error: s1.result.is_error || s2.result.is_error, missing: s1.result.missing || s2.result.missing, result: s2.result.result } : s1.result;
  const rec = { id, arm, task: task.id, kind: task.kind, rep, wall_s: s1.wall_s + (s2?.wall_s ?? 0), tool_calls: s1.tool_calls + (s2?.tool_calls ?? 0),
    tool_names: [...s1.tool_names, ...(s2?.tool_names ?? [])], agents: [...s1.agents, ...(s2?.agents ?? [])], check, result,
    s1: s2 ? s1 : undefined, s2: s2 || undefined };
  writeFileSync(join(OUT, id + ".result.json"), JSON.stringify(rec, null, 1));
  const u = result.usage || {};
  const line = `${id} pass=${check.pass} cost=${(result.total_cost_usd ?? 0).toFixed(4)} in=${u.input_tokens} cw=${u.cache_creation_input_tokens} cr=${u.cache_read_input_tokens} out=${u.output_tokens} turns=${result.num_turns} agents=${rec.agents.map(a => `${a.type}/${a.model}`).join(",")} ${Math.round(rec.wall_s)}s${s2 ? ` s2cost=${(s2.result.total_cost_usd ?? 0).toFixed(4)}` : ""}`;
  console.log(line);
  writeFileSync(join(SW, "run-log.txt"), line + "\n", { flag: "a" });
  return rec;
}

const jobs = [];
for (let rep = Number(repFrom); rep < Number(repFrom) + Number(repsArg); rep++) for (const task of tasks) jobs.push([task, rep]);
const par = Number(parArg);
let next = 0;
await Promise.all(Array.from({ length: par }, async () => {
  while (next < jobs.length) {
    const [task, rep] = jobs[next++];
    await Promise.all(arms.map(a => runOne(a, task, rep)));
  }
}));
console.log("DONE");
