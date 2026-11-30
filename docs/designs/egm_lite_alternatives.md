# Project rules per agent: alternatives

> **BLUF:** Recommended: A. The scaffold writes both `CLAUDE.md` and `.hermes.md` in every new project. These files are committed, so contributors on different agents (one on Claude Code, another on Hermes) each get their own rules after cloning. An agent never reads the other agent's file, so the extra file costs no tokens.

## Alternatives Considered

| Option | What the scaffold writes | For | Against | Status |
| --- | --- | --- | --- | --- |
| A. Always both | `CLAUDE.md` and `.hermes.md` in every new project | Works for a mixed team; each agent reads only its own file, so there is no token cost; the choice belongs to the project, not to the machine that scaffolded it | One extra small file in repos where nobody uses Hermes | **Recommended** (revised after the user raised mixed teams) |
| B. `.hermes.md` only when Hermes is installed | `CLAUDE.md` always; `.hermes.md` when `HERMES_HOME` is set or `~/.hermes/` exists | No unused file on a solo Claude machine | Decided by the scaffolding machine: a Hermes contributor who clones a repo scaffolded on a Claude-only machine gets no `.hermes.md` | Rejected: fails for mixed teams |
| C. One shared `CLAUDE.md` | `CLAUDE.md` only; Hermes falls back to it | One file | Can't tailor rules or wording per agent | Rejected (user) |

## Keeping the two files in sync

Only the rules files can drift: `memory/`, `specs/` and `archive/` are already single shared folders.

| Option | How | Against | Status |
| --- | --- | --- | --- |
| S1. Import | `CLAUDE.md` imports a shared file with `@path` | Hermes has no documented import support, so Hermes would need the text inline anyway `[⚠️ UNVERIFIED]` | Rejected (Claude) |
| S2. Shared block plus a check | Both files hold an identical block between `<!-- project-rules:shared -->` markers, plus a short agent-only section. Each file says: "When you change the shared block, make the same change in the other file." A `--check-rules` mode in the scaffold reports when the blocks differ, and the Claude session briefing shows that report. | The check runs automatically only for Claude users until the Hermes hook adapter exists; Hermes contributors rely on the written rule | **Recommended** |
| S3. Git pre-commit hook | A hook compares the blocks on every commit | Git hooks are not committed with the repo, so each contributor must install it; more machinery than the problem needs | Not recommended (Claude) |

## Consequences for the rule texts

- Each file must stand on its own: a contributor's machine may not have this profile's global rules. So both keep the core rules (trust the app, leave notes alone) rather than relying on the global `CLAUDE.md`.
- `.hermes.md` carries the `memory/log.md` session-line rule, because a Hermes contributor has no other place that tells them to write it.
- The archive read block in `.claude/settings.json` protects only Claude users. Hermes contributors rely on the written rule in `.hermes.md`.
- `memory/log.md` and the `memory/` OKF files are shared by both agents in the same format; `generated.by` records which agent wrote a memory.
