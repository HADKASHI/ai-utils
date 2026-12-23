---
name: prototype-comparison
description: >
  Build several clickable prototypes of a feature, screen or layout, on one page the user
  can switch between, so they can choose before the real thing is built. Use when the user
  wants to see designs to pick from: "show me a few options for this page and I'll choose",
  "three prototypes", "mock up some layouts", "what could this look like?". Not for building
  or restyling one thing they already described, a single mockup, or choices that words
  settle (a library, a data store, a label).
license: MIT
---

# Prototype comparison

Let the user choose a design by trying it. Build a few throwaway prototypes (three unless
they say otherwise), put them on one page, recommend one, and wait for their choice before
touching the product's code.

1. **Learn what is true.** Read the real screen: its look, wording and rules. If the
   request can be read in two ways, make that a switch on the page instead of stopping to
   ask.
2. **Pick concepts that differ in structure**, not in color or wording. If the user
   described an idea, one concept is that idea done very well.
3. **Write one shared brief**: the user's own words, the facts and rules, the style to
   reuse, and the same invented sample data for a few situations (typical, empty, crowded).
   Shared facts are what make the comparison fair.
4. **Start one subagent per concept**, in parallel. Give each the brief, its concept and its
   own output file, and ask it to check its work in a browser and report in a few lines.
   This keeps the main conversation small. Don't present or guess at results until all are in.
5. **Put them on one page** with a plain bar to switch between variants, situations and
   screen sizes. Try each one in a browser and fix what is broken or weaker than the rest.
   Share it as a private page, or as a file.
6. **Tell the user** in plain words how the variants differ, which one you recommend and
   why, and what is still open. They can pick, mix ("B, but with C's header") or ask for
   another round. Then stop and wait.
7. **Build the choice properly** in the product's own code. The prototype is a picture to
   match, not code to paste.

**Worth knowing:** published pages are usually sandboxed. Make the page one self-contained
file, with each variant in its own frame and all scripts, styles, fonts and images inside
it. Frames there can't use `localStorage` or load files beside the page, and can reach each
other only through `postMessage` by way of the parent page.
