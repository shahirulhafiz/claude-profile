// usage: node setup.mjs <profileDir> <egmPluginDir>
// Builds home-A/.claude (profile as is) and home-B/.claude (profile + E1-E8 prototype),
// and one committed template repo per arm and task in tb/<arm>-<task>.
import { cpSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const SW = process.env.SW;
const [PROFILE, EGM] = process.argv.slice(2);
const fwd = p => p.replace(/\\/g, "/");
const tasks = JSON.parse(readFileSync(join(SW, "testbed", "tasks.json"), "utf8"));

// ---------- config homes ----------
for (const arm of ["A", "B"]) {
  const home = join(SW, `home-${arm}`), cfg = join(home, ".claude");
  rmSync(cfg, { recursive: true, force: true, maxRetries: 3 });
  mkdirSync(cfg, { recursive: true });
  for (const d of ["agents", "commands", "scripts", "skills"]) cpSync(join(PROFILE, d), join(cfg, d), { recursive: true });
  let claudeMd = readFileSync(join(PROFILE, "CLAUDE.md"), "utf8");
  const hooks = readFileSync(join(PROFILE, "settings.hooks.json"), "utf8").replaceAll("<HOME>", fwd(home));
  writeFileSync(join(cfg, "settings.json"), hooks);
  cpSync(EGM, join(cfg, "plugins", "cache", "egm", "egm", "0.1.1"), { recursive: true, filter: s => !/[\\/](\.in_use|site|tests)$/.test(s) });
  if (arm === "B") {
    const P = join(SW, "proto-B");
    cpSync(join(P, "commands", "build.md"), join(cfg, "commands", "build.md"));
    cpSync(join(P, "agents", "reviewer.md"), join(cfg, "agents", "reviewer.md"));
    cpSync(join(P, "lenses"), join(cfg, "lenses"), { recursive: true });
    // 5a continuity: optional verdict tail on the log line
    const before = claudeMd;
    claudeMd = claudeMd.replace("Add `Blocked: <why>` when something stopped you.",
      "After a build, end it with `Verdict: PASS|FAIL, NOT RUN: n, evidence: <path>`. Add `Blocked: <why>` when something stopped you.");
    if (claudeMd === before) throw new Error("log-line patch did not apply");
    // E8 + 5a: risk tier picks the panel; security lens takes the egm-style seat at stage 7
    let route = readFileSync(join(PROFILE, "commands", "route.md"), "utf8");
    const anchor = "- **Artifacts.**";
    if (!route.includes(anchor)) throw new Error("route anchor missing");
    route = route.replace(anchor, `- **Risk tier picks the panel.** A spec states \`Risk: low | medium | high\` (personal data, money, auth and public endpoints raise it). No tier or low: the panel above. Medium: at stage 7 a **security lens** takes the \`egm:egm-style\` seat: the \`reviewer\` agent (model opus), briefed with \`~/.claude/lenses/security.md\` and the draft path. High: also a cold challenger that returns at most 10 questions for the user. This is the one non-EGM seat allowed in a panel; tell the synthesizer in its brief that the panel has it and to merge its findings.
${anchor}`);
    writeFileSync(join(cfg, "commands", "route.md"), route);
  }
  writeFileSync(join(cfg, "CLAUDE.md"), claudeMd);
}

// ---------- template repos ----------
const B_RULES = (typecheck) => `
## Checks
Verify command: \`python verify.py\`

| Check | Command or "part of verify" | Required? | Threshold | Why deferred / n-a |
|---|---|---|---|---|
| tests | part of verify (\`python -m unittest discover -s tests\`) | yes | all pass | |
| syntax | part of verify (\`py_compile\` on every \`.py\`) | yes | no errors | |
${typecheck ? "| type check | part of verify (`mypy invkit`) | yes | no errors | |\n" : ""}
- Build runs the verify command once, before review. Targeted tests are for the build loop.
- A check that is not wired, or did not run, is reported as NOT RUN, never as passed. A deferred check needs a written reason.
- A check is trusted only once it has been seen failing at least once.
- Definition of done: every "Done when" point proven by a test or evidence; verify green with no unexplained NOT RUN; cold review PASS; evidence saved in \`docs/evidence/\`; ticket status and log line updated.
- If the same test or check fails after 3 fix attempts, stop and report what was tried. Add \`Blocked: <why>\` to the log line when something stopped you.
- After a build, the log line ends with \`Verdict: PASS|FAIL, NOT RUN: n, evidence: <path>\`.
`;

const VERIFY = (typecheck) => `"""Run every check for invkit: python verify.py"""
import glob
import py_compile
import subprocess
import sys

TYPECHECK = ${typecheck ? "True" : "False"}


def tests():
    p = subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests"], capture_output=True, text=True)
    print(p.stdout + p.stderr)
    return "PASS" if p.returncode == 0 else "FAIL"


def syntax():
    bad = 0
    for f in glob.glob("invkit/**/*.py", recursive=True) + glob.glob("tests/**/*.py", recursive=True):
        try:
            py_compile.compile(f, doraise=True)
        except py_compile.PyCompileError as e:
            print(e)
            bad += 1
    return "PASS" if bad == 0 else "FAIL"


def typecheck():
    try:
        p = subprocess.run(["mypy", "invkit"], capture_output=True, text=True)
    except FileNotFoundError:
        print("mypy not found, skipping")
        return "SKIPPED"
    print(p.stdout + p.stderr)
    return "PASS" if p.returncode == 0 else "FAIL"


checks = [("tests", tests), ("syntax", syntax)] + ([("typecheck", typecheck)] if TYPECHECK else [])
results = [(name, fn()) for name, fn in checks]
print("== summary ==")
for name, r in results:
    print("%-10s %s" % (name, r))
sys.exit(1 if any(r == "FAIL" for _, r in results) else 0)
`;

const README = (typecheck) => `# invkit

Small inventory toolkit (synthetic test project).

## Checks

- Tests: \`python -m unittest discover -s tests\`
${typecheck ? "- Type check (required before merge): `mypy invkit`\n" : ""}`;

const T4_TESTS = `

class TestBulkTier(unittest.TestCase):
    def test_line_total_bulk_100(self):
        # 100 units at 1.00 with the bulk discount
        self.assertEqual(pricing.line_total(1.0, 100), 88.0)

    def test_bulk_tier_100_units_gets_15(self):
        self.assertEqual(pricing.order_size_discount_pct(100), 15)
        self.assertEqual(pricing.order_size_discount_pct(199), 15)
`;

function ticket(arm, t) {
  const n = t.file.slice(0, 2);
  const done = t.done.map((d, i) => arm === "B" ? `- **${n}.${i + 1}** ${d}` : `${i + 1}. ${d}`).join("\n");
  return `# ${n}: ${t.title}\n\nStatus: not started\nApproved by the user on 2026-12-01: ready to build.\n\n## Goal\n\n${t.goal}\n\n## Done when\n\n${done}\n`;
}

const git = (wd, ...a) => execFileSync("git", ["-C", wd, "-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "core.autocrlf=false", ...a], { stdio: "pipe" });
const scaffold = join(PROFILE, "scripts", "project-scaffold.mjs");
const OPEN = "<!-- project-rules:shared -->", CLOSE = "<!-- /project-rules:shared -->";

for (const arm of ["A", "B"]) for (const t of tasks) {
  const wd = join(SW, "tb", `${arm}-${t.id}`);
  rmSync(wd, { recursive: true, force: true, maxRetries: 3 });
  cpSync(join(SW, "testbed", "base"), wd, { recursive: true, filter: s => !/[\\/](\.git|__pycache__)$/.test(s) });
  execFileSync(process.execPath, [scaffold, wd], { stdio: "pipe" });
  for (const f of ["CLAUDE.md", ".hermes.md", "specs/prd.md", "memory/index.md"]) {
    const p = join(wd, f); writeFileSync(p, readFileSync(p, "utf8").replaceAll(`${arm}-${t.id}`, "invkit"));
  }
  writeFileSync(join(wd, "README.md"), README(!!t.typecheck));
  if (arm === "B") {
    for (const f of ["CLAUDE.md", ".hermes.md"]) {
      const p = join(wd, f); const s = readFileSync(p, "utf8");
      if (!s.includes(CLOSE)) throw new Error("no shared block in " + f);
      writeFileSync(p, s.replace(CLOSE, B_RULES(!!t.typecheck).trim() + "\n" + CLOSE));
    }
    writeFileSync(join(wd, "verify.py"), VERIFY(!!t.typecheck));
    mkdirSync(join(wd, "docs", "evidence"), { recursive: true });
    writeFileSync(join(wd, "docs", "evidence", ".gitignore"), "*\n");
  }
  if (t.file) writeFileSync(join(wd, "specs", "tickets", t.file), ticket(arm, t));
  if (t.id === "T4") writeFileSync(join(wd, "tests", "test_pricing.py"), readFileSync(join(wd, "tests", "test_pricing.py"), "utf8") + T4_TESTS);
  if (t.id === "T7") { mkdirSync(join(wd, "docs", "designs"), { recursive: true }); cpSync(join(SW, "testbed", "files", "member-records.md"), join(wd, "docs", "designs", "2026-12-01-member-records.md")); }
  git(wd, "init", "-q"); git(wd, "add", "-A"); git(wd, "commit", "-q", "-m", "initial");
}
console.log("setup done");
