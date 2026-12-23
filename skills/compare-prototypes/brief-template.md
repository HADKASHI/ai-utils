# Brief: <feature or screen>

## The request, in the user's words
> <copied exactly>

## What is true
<Facts from the real product: who uses this, on what device, what they do here, how many
items there are, the real limits.>

## Every variant must
- <rules: what is always visible, always possible, never lost>
- Handle every situation in `config.js` and obey every switch: <what each switch changes>
- Work at: <sizes, such as 390 px wide phone and 1280 px desktop>
- Be usable: the main actions really work, by mouse, touch and keyboard.

## Look
`look.css` holds the product's colors, type, spacing and basic components: <its variables
and classes>. Use them, so that only the structure differs. <Wording and text direction.>

## Avoid
- <things the user dislikes or has ruled out; patterns that clash with the product>
- Explaining the prototype inside the prototype. It shows only what the product would show.

## How to build
- One HTML file with its own CSS and script inside. Write only the file you were given.
- Load, in this order: `<link rel="stylesheet" href="look.css">`,
  `<script src="frame.js"></script>`, `<script src="mock.js"></script>`. They are shared, so
  leave them as they are; if one is wrong or lacks something, say so in your report.
- `proto.settings` holds the current situation and switches, such as
  `proto.settings.situation`. They are fixed for the life of the page: the comparison page
  reloads the frame when one changes.
- <What `mock.js` offers: its functions and the shape of its data.>
- The page runs in a sandboxed frame with an origin of its own, where these fail, often
  silently. Use the replacement:
  - `localStorage`, `sessionStorage`, cookies: plain variables.
  - Fonts, images and any file but the three above: `data:` URIs or inline SVG.
  - `fetch`, `<script type="module" src>`: the data and functions in `mock.js`.
  - `alert`, `confirm`, `prompt`, `window.open`, downloads: show it inside the page.
- <Only with `views`:> `proto.settings.view` says which screen this frame is. Views can't
  reach each other through `BroadcastChannel` or storage: use `proto.send(type, data)` and
  `proto.on(type, fn)`, which pass messages through the comparison page.

## How to check
1. Run `<the exact check command that worked> --only <your id> --out <your scratch folder>`.
   It opens your file in every situation, switch and size, and reports errors and sideways
   scrolling. <Or: "No browser is available here; skip 1 to 3 and say so in the report.">
2. Look at the screenshots, at every size, for text that is cut off, cramped or hidden.
3. The script clicks nothing, so carry out the main actions in a real browser yourself.
   Opening `<id>.html#situation=<id>` straight from disk shows your file alone.
4. Fix, and repeat until clean.

## Report, at most 8 lines
- The idea in one sentence
- What you checked, and the result
- Its strongest point, and its weakest
- Anything unfinished, or wrong in the brief or the mock
