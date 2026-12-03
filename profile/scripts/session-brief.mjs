#!/usr/bin/env node
// SessionStart hook. Prints a short briefing for the project the session starts in, so a new
// session knows where the last one stopped. Whatever this prints is added to Claude's context.
//
// It prints:  the latest entries of memory/log.md, tickets marked "in progress", the last commits,
// a warning when the shared rules in CLAUDE.md and .hermes.md differ (project-scaffold.mjs --check-rules),
// dream proposals waiting for a yes, and a DREAM DUE line when enough new sessions have piled up.
// In a project that has the team standard (standards/standards.md and standards/pack.lock) it also
// compares standards/pack.lock with the installed ~/.claude/standards/pack.lock and prints "Standards:"
// lines: behind (installed files changed after the project's copy), project newer than this machine,
// a file edited in the project, or a pack.lock that can't be read. Nothing when up to date, when the
// pack is not installed, or when the project has no team standard.
// It only reads. It prints nothing in a folder without memory/index.md (not a set-up project).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dreamDir, readState, sessionsSince, hashPackText, readPackLock, installedPack, hasTeamStandard } from './session-digest.mjs';

const DREAM_MIN_HOURS = Number(process.env.DREAM_MIN_HOURS ?? 24);
const DREAM_MIN_SESSIONS = Number(process.env.DREAM_MIN_SESSIONS ?? 3);

function latestLog(dir) {
  const file = path.join(dir, 'memory', 'log.md');
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const out = [];
  let sections = 0;
  for (const line of lines) {
    if (/^## \d{4}-\d{2}-\d{2}/.test(line)) { sections += 1; if (sections > 3) break; }
    if (sections > 0 && line.trim()) out.push(line.length > 400 ? `${line.slice(0, 400)} …` : line);
    if (out.length >= 25) break;
  }
  return out;
}

function tickets(dir) {
  const t = path.join(dir, 'specs', 'tickets');
  if (!fs.existsSync(t)) return { inProgress: [], counts: {} };
  const counts = {};
  const inProgress = [];
  for (const f of fs.readdirSync(t).filter((n) => /^\d+.*\.md$/i.test(n)).sort()) {
    const head = fs.readFileSync(path.join(t, f), 'utf8').split(/\r?\n/).slice(0, 15);
    const status = (head.find((l) => /^\**status\**\s*:/i.test(l.trim())) ?? '').replace(/^.*?:\s*/, '').replace(/\*/g, '').trim().toLowerCase() || 'no status line';
    counts[status] = (counts[status] ?? 0) + 1;
    if (status === 'in progress') inProgress.push(`${f}: ${(head.find((l) => l.startsWith('#')) ?? '').replace(/^#+\s*/, '')}`);
  }
  return { inProgress, counts };
}

function commits(dir) {
  try {
    return execFileSync('git', ['-C', dir, 'log', '-5', '--pretty=format:%h %ad %s', '--date=short'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 })
      .split('\n').filter(Boolean);
  } catch { return []; }
}

// A separate process: importing project-scaffold.mjs would run its main() and exit.
function rulesDrift(dir) {
  try {
    const script = fileURLToPath(new URL('./project-scaffold.mjs', import.meta.url));
    const text = execFileSync(process.execPath, [script, '--check-rules', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
    // Pass on only the drift warning, never an error message from the check.
    return text.startsWith('Project rules out of sync') ? text : '';
  } catch { return ''; }
}

// The drift lines for the team standard (Standards Pack): the project's standards/pack.lock against
// the installed one. Returns an array of lines, empty for nothing. It only reads.
function standardsDrift(dir) {
  try {
    if (!hasTeamStandard(dir)) return [];
    const installed = installedPack();
    if (!installed) return [];
    const sdir = path.join(dir, 'standards');
    const lock = readPackLock(path.join(sdir, 'pack.lock'));
    if (!lock || typeof lock !== 'object') {
      return ["Standards: standards/pack.lock can't be read, so this project's copy can't be compared with the team standard. Tell the user once; they can check the copy with --diff-standards and copy pack.lock from the installed pack."];
    }
    const lines = [];
    const scaffold = fileURLToPath(new URL('./project-scaffold.mjs', import.meta.url));
    // Files in the project's lock that the project really has and the installed pack still lists.
    // Others (not copied, or a stack the team removed) are skipped.
    const mine = Object.keys(lock.files).filter((f) => installed.files[f] && fs.existsSync(path.join(sdir, f)));

    if (lock.version < installed.version) {
      const changed = mine
        .filter((f) => installed.files[f] && installed.files[f].changedIn > lock.files[f].changedIn)
        .sort();
      if (changed.length) {
        lines.push(`Standards: this project's copy is version ${lock.version}; the installed team standard is version ${installed.version}. Changed since then: ${changed.map((f) => `${f} (version ${installed.files[f].changedIn})`).join(', ')}. Tell the user once; they copy those files and standards/pack.lock into standards/ by hand, and can see the changes with: node "${scaffold}" --diff-standards "${dir}". standards/waivers.md stays as it is.`);
      }
    } else if (lock.version > installed.version) {
      lines.push(`Standards: this project's copy is version ${lock.version}; this machine has version ${installed.version}. The team's setup prompt is newer; re-run it to update this machine.`);
    }

    for (const f of mine.sort()) {
      const hash = hashPackText(fs.readFileSync(path.join(sdir, f), 'utf8'));
      if (hash !== lock.files[f].sha256) {
        lines.push(`Standards: standards/${f} no longer matches standards/pack.lock, so it was edited in this project. Tell the user once; changes to the team standard go to the team's profile, not here.`);
      }
    }
    return lines;
  } catch { return []; }
}

function main() {
  let input = {};
  try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* no stdin */ }
  const dir = input.cwd || process.env.CLAUDE_PROJECT_DIR || '';
  if (!dir || !fs.existsSync(path.join(dir, 'memory', 'index.md'))) return;

  const out = [`Project briefing for ${path.basename(path.resolve(dir))} (from the session-start hook; background, not a request):`];

  const log = latestLog(dir);
  if (log.length) out.push('', 'Latest entries in memory/log.md:', ...log.map((l) => `  ${l}`));

  const t = tickets(dir);
  const countText = Object.entries(t.counts).map(([k, v]) => `${v} ${k}`).join(', ');
  if (countText) out.push('', `Tickets: ${countText}.`, ...t.inProgress.map((l) => `  in progress: ${l}`));

  const c = commits(dir);
  if (c.length) out.push('', 'Last commits:', ...c.map((l) => `  ${l}`));

  const drift = rulesDrift(dir);
  if (drift) out.push('', drift);

  for (const line of standardsDrift(dir)) out.push('', line);

  const dd = dreamDir(dir);
  const pending = path.join(dd, 'PENDING.md');
  if (fs.existsSync(pending)) {
    const n = (fs.readFileSync(pending, 'utf8').match(/^### P\d+/gm) ?? []).length;
    out.push('', `DREAM PROPOSALS WAITING: ${n} proposed memory changes in ${pending}. Tell the user once, in one line, that they can review them with /dream. Do not apply any of them yourself.`);
  } else {
    const state = readState(dir);
    const last = state.lastDreamAt ? Date.parse(state.lastDreamAt) : 0;
    const fresh = sessionsSince(dir, last, input.transcript_path).length;
    const hours = (Date.now() - last) / 36e5;
    if (fresh >= DREAM_MIN_SESSIONS && hours >= DREAM_MIN_HOURS) {
      out.push('', `DREAM DUE: ${fresh} sessions since the last dream${last ? ` (${Math.floor(hours)} hours ago)` : ' (none has run yet)'}. Follow the "auto" section of the dream skill now: start it as one background subagent, tell the user in one line, and carry on with what they ask.`);
    }
  }

  if (out.length > 1) console.log(out.join('\n'));
}

try { main(); } catch { /* a briefing must never block a session */ }
process.exit(0);
