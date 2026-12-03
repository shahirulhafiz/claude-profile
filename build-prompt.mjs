#!/usr/bin/env node
// Builds SETUP-PROMPT.md: one self-contained prompt that holds the whole profile.
// Run after any change in profile/:  node build-prompt.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPackText, readPackLock, readPackVersion } from './profile/scripts/session-digest.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const FENCE = '~~~~~~';
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n').trimEnd();

const parts = [
  { src: 'profile/CLAUDE.md', dest: '<CLAUDE>/CLAUDE.md', lang: 'markdown' },
  { src: 'profile/scripts/project-scaffold.mjs', dest: '<CLAUDE>/scripts/project-scaffold.mjs', lang: 'javascript' },
  { src: 'profile/scripts/session-digest.mjs', dest: '<CLAUDE>/scripts/session-digest.mjs', lang: 'javascript' },
  { src: 'profile/scripts/session-brief.mjs', dest: '<CLAUDE>/scripts/session-brief.mjs', lang: 'javascript' },
  { src: 'profile/scripts/require-agent-model.mjs', dest: '<CLAUDE>/scripts/require-agent-model.mjs', lang: 'javascript' },
  { src: 'profile/scripts/context-check.mjs', dest: '<CLAUDE>/scripts/context-check.mjs', lang: 'javascript' },
  { src: 'profile/agents/reader.md', dest: '<CLAUDE>/agents/reader.md', lang: 'markdown' },
  { src: 'profile/agents/builder.md', dest: '<CLAUDE>/agents/builder.md', lang: 'markdown' },
  { src: 'profile/agents/reviewer.md', dest: '<CLAUDE>/agents/reviewer.md', lang: 'markdown' },
  { src: 'profile/skills/sweep/SKILL.md', dest: '<CLAUDE>/skills/sweep/SKILL.md', lang: 'markdown' },
  { src: 'profile/skills/dream/SKILL.md', dest: '<CLAUDE>/skills/dream/SKILL.md', lang: 'markdown' },
  { src: 'profile/commands/route.md', dest: '<CLAUDE>/commands/route.md', lang: 'markdown' },
  { src: 'profile/commands/design.md', dest: '<CLAUDE>/commands/design.md', lang: 'markdown' },
  { src: 'profile/commands/build.md', dest: '<CLAUDE>/commands/build.md', lang: 'markdown' },
  { src: 'profile/settings.hooks.json', dest: 'merge into <CLAUDE>/settings.json', lang: 'json' },
  { src: 'profile/skills/standards/SKILL.md', dest: '<CLAUDE>/skills/standards/SKILL.md', lang: 'markdown' },
];

// The Standards Pack (Files 17 onwards and step 8) is added only when it is filled: when
// standards.md or a stack file has a line that is exactly "Status: decided". A blank pack adds nothing.
const UPSTREAM_RE = /github\.com[:/]shahirulhafiz\/claude-profile(\.git)?\/?$/i;
const PACK = 'profile/standards';
const packAbs = path.join(root, PACK);
const stackFiles = fs.existsSync(path.join(packAbs, 'stacks'))
  ? fs.readdirSync(path.join(packAbs, 'stacks')).filter((n) => n.endsWith('.md')
    && fs.statSync(path.join(packAbs, 'stacks', n)).isFile()).sort()
  : [];
const hasShared = fs.existsSync(path.join(packAbs, 'standards.md'));
const packFiles = [...(hasShared ? ['standards.md'] : []), ...stackFiles.map((n) => `stacks/${n}`)];
const countLines = (re) => packFiles.reduce((n, f) => n + (read(`${PACK}/${f}`).match(re) || []).length, 0);
const decided = countLines(/^Status: decided$/gm);
const open = countLines(/^Status: open$/gm);
const filled = decided > 0;
const fail = (msg) => { console.error(`build-prompt: ${msg}`); process.exit(1); };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// A pack that has a lock but no decided rule left, or decided rules but no standards.md, would
// silently drop out of the prompt. Stop instead.
if (filled && !hasShared) fail(`${PACK}/standards.md is missing, but a stack file holds a decided rule.`);
if (!filled && fs.existsSync(path.join(packAbs, 'pack.lock'))) {
  fail(`${PACK}/pack.lock exists, but no pack file has a line that is exactly "Status: decided", so the team standard would be left out of the prompt. Restore the decided rules, or delete pack.lock to ship no team standard.`);
}

let pack = null;
if (filled) {
  // 1. Leak guard: never build a filled pack in a clone whose origin is the public repository.
  let origin = '';
  try {
    origin = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { /* no git, or no origin */ }
  if (!origin) {
    console.warn('build-prompt: warning: could not read the origin remote, so the public-repository check was skipped. profile/standards/ holds a filled team standard; keep it out of public repositories.');
  } else if (UPSTREAM_RE.test(origin)) {
    fail('profile/standards/ holds a filled team standard, and origin is the public repository. Fill the pack only in a private copy (see README).');
  }

  // 2. pack.lock: each file's hash and the pack version in which it last changed.
  const lockRel = `${PACK}/pack.lock`;
  const old = readPackLock(path.join(root, lockRel));
  if (old === null) fail(`${lockRel} can't be read; resolve the conflict by taking one side (git checkout --theirs ${lockRel}), then run the build again.`);
  const prev = old ?? { version: 0, files: {} };
  const version = readPackVersion(read(`${PACK}/standards.md`)) ?? 0;
  // The fence check runs again on every part below; here it stops a bad file before the lock is written.
  const fenced = packFiles.find((f) => read(`${PACK}/${f}`).includes(FENCE));
  if (fenced) fail(`${PACK}/${fenced} contains the fence ${FENCE}`);
  const hashes = Object.fromEntries(packFiles.map((f) => [f, hashPackText(read(`${PACK}/${f}`))]));
  const changed = [
    ...packFiles.filter((f) => prev.files[f]?.sha256 !== hashes[f]),
    ...Object.keys(prev.files).filter((f) => !packFiles.includes(f)),
  ];
  if (version < prev.version) fail(`Pack version in ${PACK}/standards.md (${version}) is lower than pack.lock's (${prev.version}); raise it.`);
  if (changed.length && version <= prev.version) fail(`${PACK}/${changed[0]} changed; raise Pack version in standards.md`);
  const lock = { version, files: {} };
  for (const f of packFiles) {
    lock.files[f] = { sha256: hashes[f], changedIn: changed.includes(f) ? version : prev.files[f].changedIn };
  }
  fs.writeFileSync(path.join(root, lockRel), `${JSON.stringify(lock, null, 2)}\n`, 'utf8');

  // 3. The pack files join the parts, so they get the fence check and count in parts.length.
  const first = parts.length + 1;
  for (const f of packFiles) parts.push({ src: `${PACK}/${f}`, dest: `<CLAUDE>/standards/${f}`, lang: 'markdown' });
  parts.push({ src: lockRel, dest: '<CLAUDE>/standards/pack.lock', lang: 'json' });
  pack = { version: lock.version, first, last: parts.length, stacks: stackFiles.map((n) => n.slice(0, -3)) };
}

const blocks = parts.map((p, i) => {
  const body = read(p.src);
  if (body.includes(FENCE)) throw new Error(`${p.src} contains the fence ${FENCE}`);
  return `## File ${i + 1}: ${p.dest}\n\n${FENCE}${p.lang}\n${body}\n${FENCE}`;
}).join('\n\n');

// Step 8 and the pack checks exist only when the pack is included.
const step8 = pack ? `
8. **Files ${pack.first} to ${pack.last}, the team standard (optional).** This prompt carries the team's Standards Pack, version ${pack.version}: ${pack.stacks.length ? `stacks ${pack.stacks.join(', ')}` : 'no stacks'}, ${plural(decided, 'decided rule')} and ${plural(open, 'open rule')}. Show me that summary and ask whether to install the team standard on this machine. On yes, write the files to @@<CLAUDE>/standards/@@ as @@standards.md@@, @@pack.lock@@ and @@stacks/<name>.md@@, and create the folders if they are missing. If a file of the same name is already there and differs, back it up first, write the new one, and tell me which. If @@<CLAUDE>/standards/stacks/@@ holds a file this prompt doesn't list, leave it where it is and name it in your report. On no, write none of these files, and say in your report that the team standard was skipped.
` : '';
const addCheck = pack ? `- If step 8 installed the team standard, run @@node <CLAUDE>/scripts/project-scaffold.mjs --add-standards none <that folder>@@. It must exit with code 0 and create @@standards/standards.md@@, @@standards/waivers.md@@ and @@standards/pack.lock@@. If step 8 was skipped, report this check as skipped.
` : '';
const briefClause = pack ? ' It must print no line that starts with @@Standards:@@.' : '';

// The instructions are plain text with @@ standing for a backtick, to keep this file readable.
const instructions = `# Setup prompt

Paste this whole file into Claude Code on the machine you want to set up. It needs no other file. (Generated from @@profile/@@ by @@build-prompt.mjs@@; do not edit by hand.)

---

Set up my Claude profile on this machine. Everything you need is in this message, except one plugin that step 7 downloads: ${parts.length} files, each inside a block fenced with six tildes (@@${FENCE}@@). The opening fence line also carries a language word (@@markdown@@, @@javascript@@ or @@json@@), which is not part of the file. Write each file's content exactly as given, without the fence lines, with no rewording and nothing left out. The safest way is a short script that cuts the blocks out of this message; File 1 contains its own triple-backtick block, so split only on the six-tilde fences.

The target is my Claude config folder, @@~/.claude@@ (on Windows @@%USERPROFILE%\\.claude@@). Call it @@<CLAUDE>@@ and my home folder @@<HOME>@@.

Before you change anything, check that @@node --version@@ works. If Node.js is missing, stop and tell me: the hooks need it.

Never overwrite an existing file without saving a copy first, as @@<name>.bak-YYYYMMDD@@ beside it. If that backup name is already taken, add the time (@@.bak-YYYYMMDD-HHMM@@) so an earlier backup is never lost.

1. **File 1, profile rules.** Compare it with @@<CLAUDE>/CLAUDE.md@@.
   - If the target does not exist, write File 1 there.
   - If it exists, merge by section (each @@# Heading@@): add sections that are missing, replace sections with the same heading by the version in File 1, and keep sections that exist only on this machine. Keep the order of File 1, with this machine's own sections at the end.
   - A section that differs only in spacing or line endings, or that is a shorter or older version saying nothing File 1 contradicts, is replaced without asking.
   - If a section on this machine says something different from File 1 (a different rule, not just different wording of the same rule), show me both versions and ask which to keep before you replace it. Until I answer, leave my version where File 1's section would go.
   - If a section I keep contradicts a section you added from File 1, tell me which two and ask.

2. **Files 2 to 6, scripts.** Write them to @@<CLAUDE>/scripts/@@ as @@project-scaffold.mjs@@, @@session-digest.mjs@@, @@session-brief.mjs@@, @@require-agent-model.mjs@@ and @@context-check.mjs@@.

3. **Files 7, 8 and 9, worker types.** Write them to @@<CLAUDE>/agents/@@ as @@reader.md@@, @@builder.md@@ and @@reviewer.md@@. Create the folder if it is missing. If a file of the same name is already there and differs, back it up first, write the new one, and tell me which.

4. **Files 10, 11 and 16, skills.** Write them to @@<CLAUDE>/skills/sweep/SKILL.md@@, @@<CLAUDE>/skills/dream/SKILL.md@@ and @@<CLAUDE>/skills/standards/SKILL.md@@.

5. **Files 12, 13 and 14, commands.** Write them to @@<CLAUDE>/commands/@@ as @@route.md@@, @@design.md@@ and @@build.md@@. Create the folder if it is missing. If a file of the same name is already there and differs, back it up first, write the new one, and tell me which.

6. **File 15, hooks.** Merge it into @@<CLAUDE>/settings.json@@.
   - Replace @@<HOME>@@ in all four commands with this machine's real home folder, written with forward slashes (for example @@C:/Users/name@@ or @@/Users/name@@).
   - Keep every other key in @@settings.json@@ as it is. Create the file if it is missing.
   - File 15 has three lists. Add its @@SessionStart@@ entry (matcher @@startup@@ with its two commands) as its own entry in the @@SessionStart@@ list, its @@UserPromptSubmit@@ entry (no matcher, one command) as its own entry in the @@UserPromptSubmit@@ list, and its @@PreToolUse@@ entry (matcher @@Agent|Task@@ with its one command) as its own entry in the @@PreToolUse@@ list. Leave the other entries in all three lists as they are.
   - If a hook whose command contains @@project-scaffold.mjs@@, @@session-brief.mjs@@, @@require-agent-model.mjs@@ or @@context-check.mjs@@ is already there, update it in place. Add whichever of the two session-start commands is missing to the entry that holds the other. Never end up with the same command twice.

7. **The Elephant-Goldfish plugin.** The rules in File 1 and the three commands need the plugin @@egm@egm@@. It is not part of this message: it is downloaded from the GitHub repository @@google/elephant-goldfish-model@@. Run only what is missing, in a shell, and show me what each command printed.
   - Run @@claude plugin list@@. If it shows @@egm@egm@@ as enabled, there is nothing to do.
   - If it shows @@egm@egm@@ but not as enabled, run @@claude plugin enable egm@egm@@.
   - Otherwise run @@claude plugin marketplace list@@. If no marketplace named @@egm@@ is listed, run @@claude plugin marketplace add google/elephant-goldfish-model@@. Then run @@claude plugin install egm@egm@@.
   - If the @@claude@@ command is not found, or the add, the install or the enable fails, do not try again. Go on to step 8 if this prompt has one, then to the checks. In your report, say the plugin is not installed. Give me the command that failed, to run myself: if the enable failed, that is @@claude plugin enable egm@egm@@. If the add or the install failed, or @@claude@@ was not found, give me both install commands (@@claude plugin marketplace add google/elephant-goldfish-model@@, then @@claude plugin install egm@egm@@) and say that they need git and access to github.com. In either case, say that every request for a change will stop at the route until the plugin is installed.
${step8}
Then check your work and report:

- @@<CLAUDE>/settings.json@@ still parses as JSON.
- @@node --check@@ passes for each of the five scripts in @@<CLAUDE>/scripts/@@.
- Each of the three files in @@<CLAUDE>/agents/@@ starts with a @@---@@ block that has @@name@@, @@description@@, @@tools@@ and @@model@@.
- Each of the three files in @@<CLAUDE>/commands/@@ starts with a @@---@@ block that has @@description@@.
- @@<CLAUDE>/skills/standards/SKILL.md@@ exists and starts with a @@---@@ block that has @@name@@.
- The plugin, part 1: @@claude plugin list@@ shows @@egm@egm@@ as enabled. Report its version and status. The folder in part 2 alone proves nothing, because it can be left over from an uninstall.
- The plugin, part 2: @@<CLAUDE>/plugins/cache/egm/egm/@@ has a version folder (take the highest), and its @@skills/@@ folder holds @@egm-lite@@, @@egm-brainstorm@@, @@egm-draft@@, @@egm-review@@, @@egm-resolve@@, @@egm-drift-report@@ and @@egm-bootstrap@@. Name any that is missing.
- If step 7 ended with the plugin not installed, report both plugin checks as skipped (plugin not installed), not as failed, and do not try to repair them.
- In the system temp folder, write a file holding the one line @@{"type":"assistant","timestamp":"<the time now, ISO 8601>","message":{"usage":{"input_tokens":300000}}}@@. Run @@node <CLAUDE>/scripts/context-check.mjs@@ with @@{"transcript_path":"<that file, forward slashes>"}@@ on standard input. It must exit with code 0 and print one line that starts with @@Context check:@@. With @@300000@@ changed to @@1000@@ it must print nothing. Delete the file afterwards.
- Run @@node <CLAUDE>/scripts/require-agent-model.mjs@@ with @@{"tool_name":"Agent","tool_input":{"prompt":"x"}}@@ on standard input. It must exit with code 2 and print a line saying the call names no model. With @@"model":"sonnet"@@ added to @@tool_input@@ it must exit with code 0.
- Run the scaffold by hand on a new empty folder in the system temp folder (by hand it works there; only the automatic hook skips temp folders): @@node <CLAUDE>/scripts/project-scaffold.mjs <that folder>@@. It must create @@CLAUDE.md@@, @@.hermes.md@@, @@specs/prd.md@@, @@specs/tickets/README.md@@, @@memory/index.md@@, @@memory/log.md@@, @@memory/README.md@@, @@archive/INDEX.md@@ and @@.claude/settings.json@@.
${addCheck}- Run @@node <CLAUDE>/scripts/session-brief.mjs@@ with @@{"cwd":"<that folder, forward slashes>"}@@ on standard input. It must print a project briefing.${briefClause} Delete the test folder afterwards.
- List what you created, what you merged, what you backed up, and anything you skipped.

Do not scaffold my existing projects on this machine, and do not commit or push anything. Tell me to start a new session afterwards, because the hooks, the skills, the commands, the worker types and the plugin load at session start.
`.replaceAll('@@', '`');

const prompt = `${instructions}\n${blocks}\n`;
fs.writeFileSync(path.join(root, 'SETUP-PROMPT.md'), prompt, 'utf8');
const packNote = pack
  ? `team standard version ${pack.version} included as Files ${pack.first} to ${pack.last} (${pack.stacks.length ? `stacks ${pack.stacks.join(', ')}` : 'no stacks'}, ${plural(decided, 'decided rule')}, ${plural(open, 'open rule')})`
  : 'no team standard (the pack is blank)';
console.log(`SETUP-PROMPT.md written: ${parts.length} files, ${prompt.length} characters, ${prompt.split('\n').length} lines; ${packNote}`);
