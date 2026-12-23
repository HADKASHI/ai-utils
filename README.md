# ai-utils

Skills and other utilities for coding agents.

> **Agents:** to use a utility, open its entry file below and follow its instructions.
> You don't need to install anything. Fetch files from
> `https://raw.githubusercontent.com/HADKASHI/ai-utils/main/<path>`.

## Utilities

| Name | What it does | Entry file |
|------|--------------|------------|
| lens-code-review | Fan-out code review. One clean-context subagent per review lens (core lenses plus TypeScript, React, .NET and npm packs), each seeing only the requirement and the diff. Shows the top 10 findings, each with its reason, and saves all of them. | [`skills/lens-code-review/SKILL.md`](skills/lens-code-review/SKILL.md) |
| prototype-comparison | Shows a feature or layout as three (or any number of) clickable prototypes on one page, each built by its own subagent, so you can choose before the real thing is built. | [`skills/prototype-comparison/SKILL.md`](skills/prototype-comparison/SKILL.md) |

## Using a skill
The examples below use `lens-code-review`; for another skill, put its name in its place.

### Without installing
Tell your agent, for example:

```
Review my changes using the lens-code-review skill from HADKASHI's ai-utils repo on GitHub.
The requirement: <what the change should do>
```

The agent reads this README, opens the skill's `SKILL.md` and follows it. Add
"max lenses" for one subagent per lens, or "focus on <aspect or pack>" to run only part
of the review (see the skill's README).

### Copy one skill into your repo (Claude Code)
Run from your repo root:

```bash
mkdir -p .claude/skills && curl -sL https://codeload.github.com/HADKASHI/ai-utils/tar.gz/main | tar -xz -C .claude/skills --strip-components=2 ai-utils-main/skills/lens-code-review
```

Commit `.claude/skills/lens-code-review/` so your team gets it too. Then use
`/lens-code-review` or just ask for a review. To install it for yourself in every repo,
use `~/.claude/skills` instead of `.claude/skills`. Run the same command again to update.

### Install everything as a Claude Code plugin
In Claude Code:

```
/plugin marketplace add HADKASHI/ai-utils
```

```
/plugin install ai-utils@ai-utils
```

Skills are then available as `/ai-utils:<skill>`, e.g. `/ai-utils:lens-code-review`.

### Other agents (Codex, Cursor, Copilot, ...)
Copy the skill folder anywhere in your repo with the same `curl` command (change the
`-C` target, e.g. `.github/skills` for GitHub Copilot), then add a line to your
`AGENTS.md` or the agent's instructions file:

```
For code reviews, follow skills/lens-code-review/SKILL.md (adjust the path).
To choose between designs, follow skills/prototype-comparison/SKILL.md (adjust the path).
```

## License
MIT
