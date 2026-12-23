# Tests

Run these again after changing the skill, in a temporary folder outside any repository.

## 1. Does it start when it should?
Ask each prompt in a fresh session inside a small sample app, and see whether the agent
opens the skill.

| Should start | Should not start |
|---|---|
| Volunteers keep missing late loans. Show me a few options for how the loans page could look and I'll choose. | Add an Extend button to each row in the loans table. |
| Create three different prototypes for extending a loan and I'll pick one. | Redesign the loans page so it looks more modern. |
| The loans page is getting crowded. Mock up some different layouts I can click through. | Give me a few options for where to store the loans data, and I'll choose. |
| I can't decide how reservations should look. Can I try 2 versions side by side? | Give me a few options for caching the loans list and I'll choose. |
| I want to add a waiting list but see how it could look first. Give me alternatives. | Show me a few options for the API shape of "extend loan". |
| Like before, 4 variants I can play with, then I'll tell you which to build. | Make a quick mockup of a borrower details page. |
| What could a borrower page look like? I want to see a couple of versions. | Give me 3 ideas for the due date text and I'll pick. |
| Which layout works better, cards or a table? Let me try both. | Write a prototype of the waiting list logic to check its states. |
| | Compare two test frameworks and recommend one. |
| | Set up an A/B test with two variants of a button. |

Last result: 18 prompts, twice each, 36 of 36 correct.

## 2. Does it work from start to finish?
Sample app: a one-page tool library with a table of loans, a style sheet, and two rules
in the code (a loan lasts 7 days; it can be extended once unless someone is waiting).

1. **Existing page:** "Volunteers miss late loans, and I want extending to be possible.
   Show me three prototypes I can click through and I'll choose. Don't publish."
2. **Mixing:** in the same session, "A, but with C's search box."
3. **An unclear rule:** "I want a time limit on popular tools, with a countdown on the loans
   page. Create three prototypes and I'll choose." Whether a new limit applies to a tool
   that is already out should become a switch.
4. **No app yet, two live screens:** "I run a repair cafe. A helper calls the next number
   and a wall screen shows it. Show me 2 versions, desk and wall together." Calling a
   number on the desk should change the wall.

Look for: concepts that differ in structure; one subagent and one file each; no early
results; the app's code unchanged until the choice; a recommendation, then a stop; the
choice rebuilt in the app's own code.

Last result: all four did this. 1, 2 and 4 started on earlier drafts, before the changes
below; 3 ran with everything but the last of them. The prototypes from 1 and 4 also pass
the current checker, and the desk and wall stay linked in it.

## 3. Does the page work where it is shown?
Open `compare.html` in the real host, or an emulator of it, as well as with `check.js`.

## What testing and review changed
- The page used to be several files. In an emulator of a real host, frames could not load
  the files beside them and the prototypes stayed empty, although the local check passed.
  Everything is now built into one file, and that file is what gets checked.
- The checker blamed errors on the wrong situation, and missed Playwright installed
  elsewhere. Both fixed.
- Concepts are chosen before the shared files are written; the mock is checked on its own
  first; all variants share one style sheet.
- The description now names designs and pages, so that "a few options" for code or data
  does not start the skill.
- One run put its work folder inside the project. The skill now says to keep it outside.
