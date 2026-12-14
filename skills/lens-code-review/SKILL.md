---
name: lens-code-review
description: >
  Fan-out code review with clean-context lens subagents. Use when asked to review a
  diff, PR, branch, commit or working-tree changes. The main agent detects the stacks
  in the diff, picks core lenses plus stack-pack lenses (TypeScript, React, .NET, npm),
  and spawns one fresh subagent per lens that sees only the requirement, the diff and
  its own lens. Findings are merged, ranked and filtered; the top 10 are shown and every
  finding, with the reason its lens flagged it, is saved so nothing is regenerated.
license: MIT
---

# Lens code review

Produce the few findings a good reviewer would stop a change for, each with the reason
behind it. The idea every lens serves:

> Good code minimizes what a future developer must hold in their head to change it
> safely, and it does what the requirement asked.

## Where the files are

This skill is a folder. Every path below is relative to the folder holding this file.
If you have this file locally (installed in a repo or in `~/.claude/skills`), read the
other files from disk. If you are reading it from GitHub, fetch them from:

`https://raw.githubusercontent.com/HADKASHI/ai-utils/main/skills/lens-code-review/<path>`

| Path | What it is |
|------|------------|
| `schema.md` | lens file format, lens report format, finding format |
| `aggregation.md` | merge, rank, filter, write results |
| `lenses/*.md` | core lenses, any language |
| `packs/<stack>/pack.md` | when a stack pack activates and which lenses it brings |
| `packs/<stack>/lenses/*.md` | that pack's lenses |

Packs: `typescript`, `react`, `dotnet`, `npm`.
Core lenses: `spec-intent`, `naming`, `locality`, `changeability`, `visibility`,
`safety`, `simplicity`, `existing-helpers`.

## The one rule that matters most: clean, unbiased lens contexts

Each lens subagent judges the code as it is, against the requirement, without knowing
why the author wrote it that way. It receives exactly:

1. **The requirement**: the problem the change should solve, in the user's own words or
   copied verbatim from the issue/ticket they point to. Never your paraphrase.
2. **The diff**, as a file path.
3. **Its own lens file**, pasted in full.
4. The repo root, for bounded read-only reads of the current code.

It never receives, and is told never to look for:

- commit messages, `git log`, `git blame`, `git show` of commits, PR descriptions or PR
  comments (these carry the author's reasoning);
- this conversation, your impressions of the change, or a summary of it;
- any other lens's output;
- leading framing ("this looks risky", "the author says this is safe").

Spawn every lens as a **fresh** subagent. Never fork the current conversation (in
Claude Code: use the Agent tool with a general-purpose agent, never `fork`), since a
fork inherits everything above.

## Process

### 1. Get the requirement
Use what the user gave. If they point to an issue or ticket, copy its problem statement
verbatim (the problem, not the proposed solution). If there is none, ask the user once
for one or two sentences. If they decline, continue without it; `spec-intent` then
reports `no-requirement`.

### 2. Get the diff and open a run
- Range: what the user named; otherwise the working tree against the merge-base with the
  default branch (`git diff $(git merge-base HEAD origin/<default>)`), which includes
  uncommitted changes.
- Run id: `<branch>-<short head sha>`, plus `-dirty` if there are uncommitted changes.
- Create `.lens-review/<run-id>/` at the repo root. Make sure `.lens-review/` is listed
  in `.git/info/exclude` (append it if missing). That file is git's local, never-committed
  ignore list, so results stay out of source control without touching `.gitignore`.
- Write `diff.patch` and `requirement.md` into the run folder.
- If `.lens-review/<run-id>/findings.json` already exists, the review was already done
  for this exact state: reuse it (go to step 6) unless the user asks for a fresh run.

### 3. Detect stacks
Read each `packs/<stack>/pack.md` and apply its activation rule to the changed file
paths and manifests. Activate every pack whose rule matches.

### 4. Select lenses
Candidates: all core lenses plus every lens of every active pack.
Skip a lens **only when it plainly cannot apply** (its pack is inactive, or the diff
contains nothing of the kind the lens's "Applies when" describes, for example only
markdown changed). When in doubt, run it: the lens itself reports `not-applicable` if it
finds nothing to inspect. There is no cap on the number of lenses. If your environment
limits parallel subagents, run them in batches.

Record the selected and skipped lenses (with a one-line reason for each skip) in
`.lens-review/<run-id>/run.json`.

### 5. Fan out
For each selected lens, spawn a fresh subagent with the prompt below, filled in and
nothing added.

**Keep each subagent cheap.** Most of a subagent's cost is the fixed overhead of
starting it (its system prompt and tool definitions), not the review, and it is paid
once per lens:
- **Agent type:** use the most minimal agent your environment offers that can read and
  search files, with no write, web or other tools. In Claude Code with the `ai-utils`
  plugin installed, use its `lens-reviewer` agent; otherwise use a general-purpose
  agent. Never a fork.
- **Model:** a lens whose **Bias** line starts with "strict" (naming, simplicity,
  idioms and the like) may run on a lighter, cheaper model (in Claude Code: `sonnet`).
  Every other lens runs on the strongest model available, because a miss there ships a
  bug.

````
You are reviewing a code change through exactly one lens. Judge the code as it is,
against the requirement. You do not know why the author made these choices, and you
must not try to find out.

## Requirement
<requirement verbatim, or: "No requirement was given.">

## The change
The diff is at: <absolute path to diff.patch>
The repository (current state) is at: <repo root>
You may read files in the repository to understand the changed code. Read only; at most
<N> file reads unless your lens says otherwise. Do NOT run git log, git blame or git show
on commits, and do NOT read PR descriptions, PR comments or anything under .lens-review/
other than the diff file above.

## Your lens
<full text of the lens file>

## Output
<full text of the "Lens report" and "Finding" sections of schema.md>
Report a problem only when your lens's axis is what makes it harmful. If its harm is
mainly another concern (a missing requirement, a crash, a style issue) and your axis adds
nothing different, leave it: other reviewers cover other concerns.
Return only the JSON lens report. No prose before or after it.
````

Use N = 20 unless the lens file sets its own budget.

### 6. Aggregate and save
Follow `aggregation.md`: validate, merge, rank, filter, then write `lenses/<lens>.json`,
`findings.json` and `report.md` into the run folder. Do not re-read the code while
aggregating: you only manipulate the lens reports.

### 7. Present
In chat, show the top 10 from `report.md` grouped as Must Fix, Consider, Questions,
then one line for folded nits, then Positive notes and lenses that found nothing to
inspect. Each item: id, `file:loc`, severity, lenses that flagged it, claim, why,
suggestion. End with the path of the run folder.

## Follow-ups (never regenerate)
Answer from the run folder:
- "why F-007", "show the rest", "show nits": read `findings.json`.
- "fix F-003": apply that one fix as unstaged edits in the working tree, then set the
  finding's `status` to `fixed` in `findings.json`. Never stage or commit.
- "drop F-005": set `status` to `dropped`.
- "re-review": only after the code changed, as a new run (new run id).

## Hard rules
- Review the change, never the person.
- Every finding needs a concrete `claim`, `why` and `suggestion`. No why, no finding.
- Same pattern in N places is one finding listing the places.
- Review and suggest only. Code changes happen only on an explicit "fix", unstaged.

## If you cannot spawn subagents
Run the lenses yourself, one after another, following each lens file, and before each
lens set aside your conclusions from the previous ones. Add to `run.json` and to the top
of `report.md`: "Lenses ran sequentially in one context; results are not independent."
