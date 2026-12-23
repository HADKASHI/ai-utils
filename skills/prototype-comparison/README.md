# prototype-comparison

See a feature or layout several ways before it is built. Your agent makes three clickable
prototypes (or as many as you ask for), puts them on one page, recommends one, and waits
for you to choose. Only then does it change your product's code.

You get one page where you can switch between the designs, situations (such as empty or
crowded) and screen sizes. Each design is built by its own subagent, which keeps your
conversation short.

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
Use the prototype-comparison skill from HADKASHI's ai-utils repo on GitHub.
I want to choose between three designs for <feature or screen>.
```

To install it in your repo (Claude Code), from the repo root:

```bash
mkdir -p .claude/skills && curl -sL https://codeload.github.com/HADKASHI/ai-utils/tar.gz/main | tar -xz -C .claude/skills --strip-components=2 ai-utils-main/skills/prototype-comparison
```

See the [repo README](../../README.md) for the plugin install and other agents.
