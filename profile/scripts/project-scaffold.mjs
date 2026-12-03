#!/usr/bin/env node
// Sets up a project root for Claude Code and Hermes Agent: one rules file per agent (CLAUDE.md
// and .hermes.md, sharing one block that must stay identical), specs/, an OKF memory/ folder,
// and an archive/ folder that agents must not read.
//
// Five ways to run:
//   1. As a SessionStart hook (no arguments): reads the hook JSON on stdin, takes its "cwd",
//      and scaffolds it only if it looks like a project root (see isProjectRoot).
//   2. By hand: node project-scaffold.mjs [--update-claude-md] <folder> [<folder> ...]
//      Scaffolds exactly those folders. --update-claude-md also inserts the rules into an
//      existing CLAUDE.md, right after its first line. The hook never edits an existing CLAUDE.md.
//   3. node project-scaffold.mjs --check-rules <folder>
//      Only reads. Prints one warning line when the shared block in CLAUDE.md and .hermes.md
//      differs; prints nothing otherwise. session-brief.mjs uses this.
//   4. node project-scaffold.mjs --add-standards <stacks> <folder>
//      Adds the installed team standard (Standards Pack, in ~/.claude/standards/) to a project:
//      copies standards.md, the named stack files (comma-separated, or "none") and pack.lock into
//      <folder>/standards/, creates waivers.md, and adds one line to the shared rules block of
//      CLAUDE.md and .hermes.md. Exits 1 on bad arguments, a pack that is not installed, or a
//      standards/ folder that belongs to the project. Never run by the hook.
//   5. node project-scaffold.mjs --diff-standards <folder>
//      Only reads. Prints what copying the installed team standard by hand would change.
//
// It only creates what is missing. It never overwrites a file. An existing .hermes.md is edited
// only by --add-standards, and only inside the shared block.
// Opt out for one project: create an empty file .claude/no-scaffold in it.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MARKER = '<!-- project-scaffold:rules -->';
const DENY_RULE = 'Read(./archive/**)';
const today = new Date().toISOString().slice(0, 10);

const SHARED_OPEN = '<!-- project-rules:shared -->';
const SHARED_CLOSE = '<!-- /project-rules:shared -->';
const DRIFT_WARNING = 'Project rules out of sync: the shared block in CLAUDE.md and .hermes.md differs. Ask the user which version is right, then make both the same.';

// The one line --add-standards inserts into the shared block of a project that opts in to the team standard.
const STANDARDS_LINE = `- Exception to "follow the app": this project has \`standards/\`. Read \`standards/standards.md\` and the files in \`standards/stacks/\` before you write or review code, and follow its "How to read this standard" section: a rule marked \`Status: decided\` wins over the code unless \`standards/waivers.md\` waives it, an \`open\` rule falls back to the app, and a check that did not run is "not verified"; work whose check failed or is "not verified" is not done, and its ticket stays in progress.`;
const WAIVERS_HEADER = `# Waivers

One line per waiver: \`<rule ID> | <scope> | <reason> | <YYYY-MM-DD>\`. The scope is a file path, a folder ending in \`/\`, or \`*\` for the whole project. A waiver lifts one decided rule for the place it names.

This file belongs to this project. It is not part of the team standard, and an update of the standard never replaces it.
`;
const FOLLOW_APP_RE = /^- If notes, plans or instructions disagree with the app/m;
const ADD_USAGE = 'Usage: node project-scaffold.mjs --add-standards <stacks> <folder>   (<stacks>: comma-separated stack names, or none)';
const DIFF_USAGE = 'Usage: node project-scaffold.mjs --diff-standards <folder>';

const agentLine = {
  claude: '- Never read `archive/`. It holds outdated material that `/sweep` moved out of the way.',
  hermes: '- Never read, search or list `archive/`. It holds outdated material, and nothing blocks it for you.',
};

const rulesBlock = (agent) => `${MARKER}
${SHARED_OPEN}
"The app" is this project as it really is: the code, how it behaves when run, and its git history.

- If notes, plans or instructions disagree with the app, follow the app and say so. Exception: follow a plan marked "in progress", and set it to done when you finish it.
- Leave notes, TODOs and plans you weren't asked about alone. List any relevant ones at the end of your reply.
- Before building a feature that isn't a numbered ticket (\`specs/tickets/NN-*\`), compare it with \`specs/prd.md\` and \`specs/tickets/\`, flag any overlap or conflict, and ask whether to go ahead.
- Each ticket has one status line: \`Status: not started\`, \`Status: in progress\` or \`Status: done\`. Check the app before changing it.
- Project memories are OKF v0.3 files in \`memory/\` (format in \`memory/README.md\`). Read \`memory/index.md\` for background. When you add or change a memory, update \`memory/index.md\` and add a line to \`memory/log.md\`.
- Before you end a turn that changed the project, add one line under today's \`## YYYY-MM-DD\` heading in \`memory/log.md\` (newest day first): \`* **Session**: <what was done>. Next: <next step, or "nothing open">.\`
- This block is the same in \`CLAUDE.md\` and \`.hermes.md\`. Add project-specific rules inside it so both agents see them, and make every change in both files.
${SHARED_CLOSE}
${agentLine[agent]}
<!-- /project-scaffold:rules -->`;

const files = (name) => ({
  'specs/prd.md': `# ${name}: product requirements

Status: not started

Nothing is written here yet. Describe what the app must do, for whom, and what is out of scope.
`,
  'specs/tickets/README.md': `# Tickets

One file per ticket, named \`NN-short-name.md\` (for example \`01-login-page.md\`). This README is not a ticket.

Each ticket starts like this:

\`\`\`markdown
# NN: <title>

Status: not started

## Goal

## Done when
\`\`\`

The status line is one of \`Status: not started\`, \`Status: in progress\` or \`Status: done\`. It must match what the app really does.
`,
  'memory/index.md': `---
okf_version: "0.3"
title: "${name} project memory"
description: "What the agents and the team have learned about ${name} that the code does not say."
---

# Memories

No memories yet. Add one line per memory file: \`* [Title](file.md) - description\`.
`,
  'memory/log.md': `## ${today}

* **Creation**: Memory bundle created.
`,
  'memory/README.md': `---
type: Reference
title: How to write a memory in this folder
description: The frontmatter and rules for memory files in this OKF v0.3 bundle.
tags: [memory, okf]
resource: https://github.com/open-knowledge-format/open-knowledge-format
generated: { by: process:project-scaffold, at: ${today}T00:00:00Z }
status: stable
---

Each memory is one Markdown file holding one fact. \`index.md\` lists them; \`log.md\` records changes, newest day first.

\`\`\`markdown
---
type: Decision | Project Fact | Convention | Reference | Feedback
title: <human-readable title>
description: <one sentence>
tags: [<short>, <tags>]
resource: <URL or path of the thing described>      # only when there is one
sources:
  - id: <short-id>
    resource: <URL, file path, commit, or "conversation with <name>, YYYY-MM-DD">
generated: { by: <agent>/<model-id>, at: <date-time with offset> }
verified:
  - { by: human:<id>, at: <date-time> }             # only when a person stated or confirmed it
status: draft | stable | deprecated
stale_after: <date>                                 # only for facts that can go out of date
---

<the fact. Cite a source with a footnote: [^short-id]>
\`\`\`

- Only \`type\` is required by OKF; fill the rest when you know it.
- \`generated.by\` names the agent and model, for example \`claude-code/…\` or \`hermes/…\`.
- \`generated.at\` is the last real change to the content.
- A replaced memory stays: set \`status: deprecated\` and \`superseded_by: ./<new-file>.md\`. \`/sweep\` moves it to \`archive/\` after approval.
- Link other memories with plain Markdown links. OKF does not count \`[[wikilinks]]\`.
- Never put secrets, passwords or tokens here. This folder is meant to be committed.
`,
  'archive/INDEX.md': `# Archive

Outdated material moved here by \`/sweep\`. Agents must not read this folder. Claude Code is blocked by \`.claude/settings.json\`; other agents follow the project rules.

| Date | Original path | Reason |
| --- | --- | --- |
`,
});

function isProjectRoot(dir) {
  const norm = (p) => path.resolve(p).toLowerCase();
  const d = norm(dir);
  const home = norm(os.homedir());
  if (d === home || path.parse(d).root === d) return 'home or drive root';
  const blocked = [path.join(home, '.claude'), path.join(home, 'AppData'), os.tmpdir(),
    process.env.SystemRoot || 'C:\\Windows', process.env.ProgramFiles || 'C:\\Program Files'];
  for (const b of blocked) {
    if (d === norm(b) || d.startsWith(norm(b) + path.sep)) return 'system, temp or Claude folder';
  }
  if (d.split(path.sep).includes('.claude')) return 'inside a .claude folder (worktree)';
  if (fs.existsSync(path.join(dir, '.claude', 'no-scaffold'))) return 'opted out';
  // "New project" for the hook means Claude has not been set up here yet.
  if (fs.existsSync(path.join(dir, 'CLAUDE.md')) || fs.existsSync(path.join(dir, 'AGENTS.md'))) return 'already has CLAUDE.md or AGENTS.md';
  const dotGit = path.join(dir, '.git');
  if (fs.existsSync(dotGit) && fs.statSync(dotGit).isFile()) return 'git worktree';
  for (let p = path.dirname(d); p !== path.dirname(p); p = path.dirname(p)) {
    if (fs.existsSync(path.join(p, '.git'))) return 'subfolder of a git repository';
  }
  return null;
}

function scaffold(dir, { updateClaudeMd }) {
  const name = path.basename(path.resolve(dir));
  const made = [];
  const skipped = [];

  // A folder that already exists and was not made by this script belongs to the project: leave it alone.
  const sentinel = { specs: 'specs/tickets/README.md', memory: 'memory/index.md', archive: 'archive/INDEX.md' };
  const foreign = new Set();
  for (const [top, file] of Object.entries(sentinel)) {
    if (fs.existsSync(path.join(dir, top)) && !fs.existsSync(path.join(dir, file))) {
      foreign.add(top);
      skipped.push(`${top}/ already exists with other content; left as it is`);
    }
  }

  for (const [rel, content] of Object.entries(files(name))) {
    if (foreign.has(rel.split('/')[0])) continue;
    const full = path.join(dir, rel);
    if (fs.existsSync(full)) continue;
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, { encoding: 'utf8', flag: 'wx' });
    made.push(rel);
  }

  const claudeMd = path.join(dir, 'CLAUDE.md');
  let claudeHasRules = false;
  if (!fs.existsSync(claudeMd)) {
    fs.writeFileSync(claudeMd, `# ${name}\n\n${rulesBlock('claude')}\n`, { encoding: 'utf8', flag: 'wx' });
    made.push('CLAUDE.md');
    claudeHasRules = true;
  } else {
    const text = fs.readFileSync(claudeMd, 'utf8');
    claudeHasRules = text.includes(MARKER);
    if (!claudeHasRules) {
      if (updateClaudeMd) {
        const eol = text.includes('\r\n') ? '\r\n' : '\n';
        const i = text.indexOf('\n');
        const first = i === -1 ? text : text.slice(0, i + 1);
        const rest = i === -1 ? '' : text.slice(i + 1);
        const block = rulesBlock('claude').split('\n').join(eol);
        const lead = first.endsWith('\n') ? '' : eol;
        fs.writeFileSync(claudeMd, `${first}${lead}${eol}${block}${eol}${rest.startsWith(eol) || rest === '' ? '' : eol}${rest}`, 'utf8');
        made.push('CLAUDE.md (rules inserted after the first line)');
        claudeHasRules = true;
      } else {
        skipped.push('CLAUDE.md exists without the rules; left as it is');
      }
    }
  }

  // Hermes reads .hermes.md before AGENTS.md and CLAUDE.md, so a new one must not hide the project's own rules.
  const hermesMd = path.join(dir, '.hermes.md');
  if (!fs.existsSync(hermesMd)) {
    if (claudeHasRules && !fs.existsSync(path.join(dir, 'AGENTS.md'))) {
      fs.writeFileSync(hermesMd, `# ${name}\n\n${rulesBlock('hermes')}\n`, { encoding: 'utf8', flag: 'wx' });
      made.push('.hermes.md');
    } else {
      skipped.push(".hermes.md not created: it would hide this project's AGENTS.md/CLAUDE.md from Hermes");
    }
  }

  const settingsPath = path.join(dir, '.claude', 'settings.json');
  if (!foreign.has('archive')) try {
    let settings = {};
    let raw = null;
    if (fs.existsSync(settingsPath)) {
      raw = fs.readFileSync(settingsPath, 'utf8');
      settings = JSON.parse(raw.replace(/^\uFEFF/, ''));
    }
    if (typeof settings !== 'object' || settings === null || Array.isArray(settings)) throw new Error('not a JSON object');
    settings.permissions ??= {};
    const deny = Array.isArray(settings.permissions.deny) ? settings.permissions.deny : [];
    if (!deny.includes(DENY_RULE)) {
      settings.permissions.deny = [...deny, DENY_RULE];
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n', 'utf8');
      made.push(raw === null ? '.claude/settings.json (archive read block)' : '.claude/settings.json (archive read block added)');
    }
  } catch (e) {
    skipped.push(`.claude/settings.json could not be updated (${e.message}); archive/ is NOT blocked`);
  }

  return { made, skipped };
}

function report(dir, { made, skipped }) {
  if (made.length === 0 && skipped.length === 0) return;
  const lines = [`Project scaffold in ${dir}:`];
  if (made.length) lines.push(`  created: ${made.join(', ')}`);
  for (const s of skipped) lines.push(`  note: ${s}`);
  console.log(lines.join('\n'));
}

// The text between the shared markers, or null unless there is exactly one opening and one closing marker, in that order.
function sharedBlock(text) {
  const opens = text.split(SHARED_OPEN).length - 1;
  const closes = text.split(SHARED_CLOSE).length - 1;
  const start = text.indexOf(SHARED_OPEN);
  const end = text.indexOf(SHARED_CLOSE);
  if (opens !== 1 || closes !== 1 || end < start) return null;
  return text.slice(start + SHARED_OPEN.length, end).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/[ \t]+$/, '')).join('\n');
}

function checkRules(dir) {
  const claudeMd = path.join(dir, 'CLAUDE.md');
  const hermesMd = path.join(dir, '.hermes.md');
  if (!fs.existsSync(claudeMd) || !fs.existsSync(hermesMd)) return;
  const a = sharedBlock(fs.readFileSync(claudeMd, 'utf8'));
  const b = sharedBlock(fs.readFileSync(hermesMd, 'utf8'));
  if (a === null || b === null || a !== b) console.log(DRIFT_WARNING);
}

// ---- Standards Pack: --add-standards and --diff-standards ----

const fail = (message) => { console.log(message); process.exitCode = 1; };
const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();
const lf = (text) => text.replace(/\r\n/g, '\n');

// Inserts STANDARDS_LINE into the shared block of one rules file. Returns { edited } or { note }.
function addStandardsLine(file) {
  const label = path.basename(file);
  if (!fs.existsSync(file)) return { note: `${label} not found; skipped` };
  const text = fs.readFileSync(file, 'utf8');
  const block = sharedBlock(text);
  if (block === null) return { note: `${label} has no shared rules block; not edited. Paste this line into its shared block:\n${STANDARDS_LINE}` };
  if (block.split('\n').includes(STANDARDS_LINE)) return { note: `${label} already has the standards line; left alone` };
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const start = text.indexOf(SHARED_OPEN) + SHARED_OPEN.length;
  const end = text.indexOf(SHARED_CLOSE);
  const m = FOLLOW_APP_RE.exec(text.slice(start, end));
  let out;
  const lineEnd = m ? text.indexOf('\n', start + m.index) : -1;
  if (m && lineEnd !== -1 && lineEnd < end) {
    out =`${text.slice(0, lineEnd + 1)}${STANDARDS_LINE}${eol}${text.slice(lineEnd + 1)}`;
  } else {
    const lead = text.slice(0, end).endsWith('\n') ? '' : eol;
    out = `${text.slice(0, end)}${lead}${STANDARDS_LINE}${eol}${text.slice(end)}`;
  }
  fs.writeFileSync(file, out, 'utf8');
  return { edited: `${label} (standards line added to the shared block)` };
}

async function addStandards(args) {
  const flags = args.filter((a) => a.startsWith('--'));
  const pos = args.filter((a) => !a.startsWith('--'));
  if (flags.length !== 1 || pos.length !== 2) return fail(ADD_USAGE);
  const names = [...new Set(pos[0].split(',').map((s) => s.trim()))];
  if (names.some((n) => !/^[a-z0-9-]+$/.test(n)) || (names.includes('none') && names.length > 1)) return fail(`Bad stack list "${pos[0]}". ${ADD_USAGE}`);
  const stacks = names[0] === 'none' ? [] : names;
  const dir = pos[1];
  if (!isDir(dir)) return fail(`Not a folder: ${dir}. ${ADD_USAGE}`);

  const { packDir, installedPack, readPackLock, hasTeamStandard } = await import('./session-digest.mjs');
  // Step 1: the source.
  const installed = installedPack();
  if (!installed) return fail(`The team standard is not installed (no readable pack.lock in ${packDir()}). Nothing was written.`);
  const wanted = ['standards.md', ...stacks.map((s) => `stacks/${s}.md`)];
  const missing = wanted.filter((f) => !installed.files[f]);
  if (missing.length) return fail(`The installed team standard has no entry for: ${missing.join(', ')}. Nothing was written.`);
  const noSource = wanted.filter((f) => !fs.existsSync(path.join(packDir(), f)));
  if (noSource.length) return fail(`The installed team standard lists ${noSource.join(', ')} but the file is missing in ${packDir()}. Nothing was written.`);

  // Step 2: someone else's folder.
  const sDir = path.join(dir, 'standards');
  const have = hasTeamStandard(dir);
  if (fs.existsSync(sDir) && !have) return fail(`${sDir} exists but is not a team standard copy (standards.md and pack.lock are not both there). It belongs to the project; nothing was written.`);

  // Step 3: files.
  const written = [];
  const skipped = [];
  const edited = [];
  const copy = (f) => {
    const dest = path.join(sDir, f);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(packDir(), f), dest, fs.constants.COPYFILE_EXCL);
    written.push(`standards/${f}`);
  };
  const makeWaivers = () => {
    const w = path.join(sDir, 'waivers.md');
    if (fs.existsSync(w)) return;
    fs.writeFileSync(w, WAIVERS_HEADER, { encoding: 'utf8', flag: 'wx' });
    written.push('standards/waivers.md');
  };
  const lockPath = path.join(sDir, 'pack.lock');
  if (!have) {
    fs.mkdirSync(sDir, { recursive: true });
    for (const f of wanted) copy(f);
    const lock = { version: installed.version, files: {} };
    for (const f of wanted) lock.files[f] = installed.files[f];
    fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
    written.push('standards/pack.lock');
    makeWaivers();
  } else {
    const mine = readPackLock(lockPath);
    if (mine && mine.version === installed.version) {
      const added = [];
      for (const f of wanted) {
        if (fs.existsSync(path.join(sDir, f))) { skipped.push(`standards/${f} already there; left as it is`); continue; }
        copy(f);
        mine.files[f] = installed.files[f];
        added.push(f);
      }
      if (added.length) {
        fs.writeFileSync(lockPath, JSON.stringify(mine, null, 2) + '\n', 'utf8');
        written.push(`standards/pack.lock (entries added: ${added.join(', ')})`);
      }
      makeWaivers();
    } else {
      skipped.push(`standards/ not changed: this project's copy is version ${mine ? mine.version : 'unreadable'}, the installed team standard is version ${installed.version}. Copy the update by hand (see --diff-standards).`);
    }
  }

  // Step 4: the rules block.
  for (const f of ['CLAUDE.md', '.hermes.md']) {
    const r = addStandardsLine(path.join(dir, f));
    if (r.edited) edited.push(r.edited); else skipped.push(r.note);
  }

  // Step 5: report.
  const lines = [`Team standard in ${dir}:`];
  if (written.length) lines.push(`  written: ${written.join(', ')}`);
  if (edited.length) lines.push(`  edited: ${edited.join(', ')}`);
  for (const s of skipped) lines.push(`  note: ${s}`);
  const noCheck = stacks.filter((s) => !/^Check:[ \t]*\S/m.test(lf(fs.readFileSync(path.join(packDir(), `stacks/${s}.md`), 'utf8'))));
  if (stacks.length === 0) lines.push('  note: with no stack file, the check is "not verified", so code tickets here will stay in progress until a person checks them.');
  else if (noCheck.length) lines.push(`  note: stack ${noCheck.join(', ')} has no Check: command, so its check is "not verified" and code tickets there will stay in progress until a person checks them.`);
  console.log(lines.join('\n'));
  checkRules(dir);
}

// Line diff by longest common subsequence: "-" lines are in a only, "+" lines in b only.
function lineDiff(a, b) {
  const n = a.length;
  const m = b.length;
  const t = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) out.push(`- ${a[i++]}`); else out.push(`+ ${b[j++]}`);
  }
  while (i < n) out.push(`- ${a[i++]}`);
  while (j < m) out.push(`+ ${b[j++]}`);
  return out;
}

async function diffStandards(args) {
  const flags = args.filter((a) => a.startsWith('--'));
  const pos = args.filter((a) => !a.startsWith('--'));
  if (flags.length !== 1 || pos.length !== 1) return fail(DIFF_USAGE);
  const dir = pos[0];
  if (!isDir(dir)) return fail(`Not a folder: ${dir}. ${DIFF_USAGE}`);
  const { packDir, installedPack, readPackLock } = await import('./session-digest.mjs');
  const installed = installedPack();
  if (!installed) return fail(`The team standard is not installed (no readable pack.lock in ${packDir()}).`);
  const sDir = path.join(dir, 'standards');
  if (!isDir(sDir)) return fail(`${dir} has no standards/ folder.`);

  const mine = readPackLock(path.join(sDir, 'pack.lock'));
  let listed;
  if (mine && typeof mine === 'object') listed = Object.keys(mine.files);
  else {
    console.log(`standards/pack.lock is ${mine === undefined ? 'missing' : 'unreadable'}; comparing standards.md and every stack file instead.`);
    const stackDir = path.join(sDir, 'stacks');
    listed = ['standards.md', ...(isDir(stackDir) ? fs.readdirSync(stackDir).filter((f) => f.endsWith('.md')).sort().map((f) => `stacks/${f}`) : [])];
  }
  for (const f of listed) {
    const mineFile = path.join(sDir, f);
    if (!fs.existsSync(mineFile)) continue;
    console.log(`--- standards/${f}`);
    if (!installed.files[f]) { console.log('no longer in the team standard'); continue; }
    const theirs = path.join(packDir(), f);
    if (!fs.existsSync(theirs)) { console.log(`the installed file is missing in ${packDir()}`); continue; }
    const d = lineDiff(lf(fs.readFileSync(mineFile, 'utf8')).split('\n'), lf(fs.readFileSync(theirs, 'utf8')).split('\n'));
    console.log(d.length ? d.join('\n') : 'same');
  }
  const lacking = Object.keys(installed.files).filter((f) => f.startsWith('stacks/') && !fs.existsSync(path.join(sDir, f)));
  if (lacking.length) console.log(`Installed stacks not in this project: ${lacking.map((f) => path.basename(f, '.md')).join(', ')}`);
}

async function main() {
  const args = process.argv.slice(2);
  for (const [flag, run] of [['--add-standards', addStandards], ['--diff-standards', diffStandards]]) {
    if (!args.includes(flag)) continue;
    try { await run(args); } catch (e) { fail(`project-scaffold: ${e.message}`); }
    return;
  }
  const updateClaudeMd = args.includes('--update-claude-md');
  const dirs = args.filter((a) => !a.startsWith('--'));

  if (args.includes('--check-rules')) {
    if (dirs.length === 1) checkRules(dirs[0]);
    return;
  }

  if (dirs.length > 0) {
    for (const dir of dirs) {
      if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) { console.log(`Skipped ${dir}: not a folder`); continue; }
      report(dir, scaffold(dir, { updateClaudeMd }));
    }
    return;
  }

  // Hook mode.
  let cwd = process.env.CLAUDE_PROJECT_DIR || '';
  try {
    const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
    if (input.cwd) cwd = input.cwd;
  } catch { /* no stdin: fall back to the environment variable */ }
  if (!cwd || !fs.existsSync(cwd)) return;
  if (isProjectRoot(cwd) !== null) return;
  const result = scaffold(cwd, { updateClaudeMd: false });
  if (result.made.length) {
    report(cwd, result);
    console.log('Tell the user once that these project files were created automatically.');
  }
}

try { await main(); } catch (e) { console.log(`project-scaffold: ${e.message}`); }
process.exit(process.exitCode ?? 0);
