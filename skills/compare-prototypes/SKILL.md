---
name: compare-prototypes
description: >
  Build several clickable prototypes of a feature, screen or layout, on one page the user
  can switch between, so they can choose before the real thing is built. Use when the user
  wants to see designs to pick from: "show me a few options for this page and I'll choose",
  "three prototypes", "mock up some layouts", "what could this look like?". Not for building
  or restyling one thing they already described, a single mockup, or choices that words
  settle (a library, a data store, a label).
license: MIT
---

# Compare prototypes

The aim is a **fair choice**: the variants share the same facts, data, rules, style and
page, and differ only in the idea. Prototypes are throwaway; the product's own code stays
untouched until the user has chosen.

Three variants unless the user names another number.

## Files beside this one

Paths are relative to the folder holding this file. If you are reading it from GitHub,
fetch them from
`https://raw.githubusercontent.com/HADKASHI/ai-utils/main/skills/compare-prototypes/<path>`.

| Path | What it is |
|------|------------|
| `brief-template.md` | the shared brief, to copy and fill in |
| `kit/index.html` | the comparison page; use as is, no need to read it |
| `kit/config.js` | what the page offers: variants, situations, switches, sizes |
| `kit/frame.js` | loaded by every variant: reads its settings, passes messages |
| `kit/check.js` | builds everything into one file, `compare.html`, opens that in a sandboxed frame, reports faults, takes screenshots; its options are in its first lines |

## Process

### 1. Learn what is true
Read the code and the current look of the screen in question: its colors, type,
components, wording, language and direction, and the rules behind it. List what must hold
in every variant. With no existing app, settle one plain visual style yourself.

If the request can be read in two ways, or a rule it depends on is unclear, make it a
**switch** on the comparison page and carry on. Ask only when the answer would change
every variant completely.

### 2. Choose the concepts
Pick concepts that differ in **structure**: what is on screen together, what comes first,
how the user moves. Same structure in another color or wording is one concept, not two.
If the user described an idea of their own, one variant is that idea done very well.
Test: describe each in one sentence without naming a color or a label. If two sentences
could be swapped, replace one.

### 3. Set up the shared folder
Create a work folder outside the product's repository, in a temporary or scratch location, so
nothing here gets committed with the product. Copy the contents of `kit/` into it. Then
write:

- `config.js`: the variants, the situations, any switches, and the sizes. **Situations** are
  3 to 5 moments of use that strain a layout: empty, typical, crowded, something wrong,
  about to end. If the feature is two live screens that affect each other (an admin's and
  a visitor's), list them as `views`.
- `mock.js`: a classic script that sets one global with the sample data for
  `proto.settings.situation` and, for anything interactive, the real rules: what is
  allowed, what happens next, what time does. Invent the data; the page may be shared, so
  real customers' details stay out.
- `look.css`: the product's real style as variables and basic components, with fonts and
  logo as `data:` URIs.
- `brief.md`, from `brief-template.md`, with the user's request copied word for word.

Run `node check.js --mock` until it is clean: a fault here becomes a fault in every
variant. Put the command that worked, with its folder, into the brief.

### 4. Build them in parallel
Start one fresh subagent per concept, all at once and in the background. Each gets only:

```
Build one prototype. Read the brief first: <absolute path>/brief.md
Your concept: <a paragraph: the idea, what it puts first, how one moves through it>
Write only this file: <absolute path>/<id>.html
Your scratch folder: <absolute path>/scratch-<id>/   Your port, if you run a server: <unique port>
Check your work as the brief says, then report in its format, at most 8 lines.
```

Agents finish at different times. Until the last one reports, say which are still running
and nothing about their results. If one fails, start it again once; if it fails again,
remove it from `config.js` and tell the user which variant is missing and why.

### 5. Check the whole
When all are in, run `node check.js`. It writes `compare.html` and opens every variant in
every situation, switch and size, but clicks nothing and can't see cut-off text or a poor
layout. So look at the screenshots yourself, and carry out each variant's main action in
`compare.html` in a browser. Fix what you find, and run it again until it is clean.

Also compare the variants for fairness: same facts, same data, equal finish. A weak
variant loses for the wrong reason, so bring it up to the others.

### 6. Show them
Publish `compare.html` as one private page where your environment can (in Claude Code: an
artifact, with the file as its `index.html`). Otherwise, or if the user wants nothing
online, give them the file itself. Deliver only that file: published pages block the
frames inside them from loading other files, so the loose ones would show empty prototypes.

Then tell them, in plain words and briefly:
- how each variant differs in use, one or two sentences each;
- which one you recommend and why;
- the open decision, including any switch they need to settle;
- that they can mix: "B, but with C's header".

Then stop and wait. The choice is theirs.

### 7. After they choose
Build the chosen design, or the mix, properly in the product's own code, following its
conventions and tests. The prototype is a picture to match, not code to paste. If a mix
raises a new question, or they want another round, reuse the same folder, brief and mock.

## Without the usual tools
- **No subagents:** build the variants one after another from the same brief.
- **No browser to check with:** `check.js` still writes `compare.html`. Say plainly that the
  page was not tested.
