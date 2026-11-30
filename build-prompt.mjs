#!/usr/bin/env node
// Builds SETUP-PROMPT.md: one self-contained prompt that holds the whole profile.
// Run after any change in profile/:  node build-prompt.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
];

const blocks = parts.map((p, i) => {
  const body = read(p.src);
  if (body.includes(FENCE)) throw new Error(`${p.src} contains the fence ${FENCE}`);
  return `## File ${i + 1}: ${p.dest}\n\n${FENCE}${p.lang}\n${body}\n${FENCE}`;
}).join('\n\n');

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

4. **Files 10 and 11, skills.** Write them to @@<CLAUDE>/skills/sweep/SKILL.md@@ and @@<CLAUDE>/skills/dream/SKILL.md@@.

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
   - If the @@claude@@ command is not found, or the add, the install or the enable fails, do not try again. Go on to the checks, and in your report say the plugin is not installed. Give me the command that failed, to run myself: if the enable failed, that is @@claude plugin enable egm@egm@@. If the add or the install failed, or @@claude@@ was not found, give me both install commands (@@claude plugin marketplace add google/elephant-goldfish-model@@, then @@claude plugin install egm@egm@@) and say that they need git and access to github.com. In either case, say that every request for a change will stop at the route until the plugin is installed.

Then check your work and report:

- @@<CLAUDE>/settings.json@@ still parses as JSON.
- @@node --check@@ passes for each of the five scripts in @@<CLAUDE>/scripts/@@.
- Each of the three files in @@<CLAUDE>/agents/@@ starts with a @@---@@ block that has @@name@@, @@description@@, @@tools@@ and @@model@@.
- Each of the three files in @@<CLAUDE>/commands/@@ starts with a @@---@@ block that has @@description@@.
- The plugin, part 1: @@claude plugin list@@ shows @@egm@egm@@ as enabled. Report its version and status. The folder in part 2 alone proves nothing, because it can be left over from an uninstall.
- The plugin, part 2: @@<CLAUDE>/plugins/cache/egm/egm/@@ has a version folder (take the highest), and its @@skills/@@ folder holds @@egm-lite@@, @@egm-brainstorm@@, @@egm-draft@@, @@egm-review@@, @@egm-resolve@@, @@egm-drift-report@@ and @@egm-bootstrap@@. Name any that is missing.
- If step 7 ended with the plugin not installed, report both plugin checks as skipped (plugin not installed), not as failed, and do not try to repair them.
- In the system temp folder, write a file holding the one line @@{"type":"assistant","timestamp":"<the time now, ISO 8601>","message":{"usage":{"input_tokens":300000}}}@@. Run @@node <CLAUDE>/scripts/context-check.mjs@@ with @@{"transcript_path":"<that file, forward slashes>"}@@ on standard input. It must exit with code 0 and print one line that starts with @@Context check:@@. With @@300000@@ changed to @@1000@@ it must print nothing. Delete the file afterwards.
- Run @@node <CLAUDE>/scripts/require-agent-model.mjs@@ with @@{"tool_name":"Agent","tool_input":{"prompt":"x"}}@@ on standard input. It must exit with code 2 and print a line saying the call names no model. With @@"model":"sonnet"@@ added to @@tool_input@@ it must exit with code 0.
- Run the scaffold by hand on a new empty folder in the system temp folder (by hand it works there; only the automatic hook skips temp folders): @@node <CLAUDE>/scripts/project-scaffold.mjs <that folder>@@. It must create @@CLAUDE.md@@, @@.hermes.md@@, @@specs/prd.md@@, @@specs/tickets/README.md@@, @@memory/index.md@@, @@memory/log.md@@, @@memory/README.md@@, @@archive/INDEX.md@@ and @@.claude/settings.json@@.
- Run @@node <CLAUDE>/scripts/session-brief.mjs@@ with @@{"cwd":"<that folder, forward slashes>"}@@ on standard input. It must print a project briefing. Delete the test folder afterwards.
- List what you created, what you merged, what you backed up, and anything you skipped.

Do not scaffold my existing projects on this machine, and do not commit or push anything. Tell me to start a new session afterwards, because the hooks, the skills, the commands, the worker types and the plugin load at session start.
`.replaceAll('@@', '`');

const prompt = `${instructions}\n${blocks}\n`;
fs.writeFileSync(path.join(root, 'SETUP-PROMPT.md'), prompt, 'utf8');
console.log(`SETUP-PROMPT.md written: ${parts.length} files, ${prompt.length} characters, ${prompt.split('\n').length} lines`);
