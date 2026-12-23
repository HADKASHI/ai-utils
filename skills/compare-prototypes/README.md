# compare-prototypes

See a feature or layout several ways before it is built. Your agent makes three clickable
prototypes (or as many as you ask for), puts them on one page, recommends one, and waits
for you to choose. Only then does it change your product's code.

## What you get
One page with a bar on top to switch between:
- **variants**: three different structures, not three color schemes;
- **situations**: an ordinary day, an empty page, a crowded one, something gone wrong;
- **open questions**: if your request could be meant two ways, you can try both;
- **screens**: phone, desktop, or the size of your window.

All variants share the same sample data and rules, so the comparison is fair. Each is
built by its own subagent, which keeps your conversation short. The page is private where
your agent can publish one; otherwise you get a single file to open in a browser.

## Use it

```
I want to add <feature>. Show me three prototypes I can click through and I'll choose.
```

Then answer in your own words: "B", or "B, but with C's header". You can also ask for
another round.

It is not for building one thing you already have in mind, or for choices that words can
settle, such as which library to use.

Without installing anything, tell your agent:

```
Use the compare-prototypes skill from HADKASHI's ai-utils repo on GitHub.
I want to choose between three designs for <feature or screen>.
```

To install it in your repo (Claude Code), from the repo root:

```bash
mkdir -p .claude/skills && curl -sL https://codeload.github.com/HADKASHI/ai-utils/tar.gz/main | tar -xz -C .claude/skills --strip-components=2 ai-utils-main/skills/compare-prototypes
```

See the [repo README](../../README.md) for the plugin install and other agents.
Checking the page automatically needs Node and Playwright; without them the skill still
works, and your agent says that the page wasn't tested.

## Tests
[`tests.md`](tests.md) has the prompts and the sample task used to test the skill, with
what was seen. Run them again after changing it.
