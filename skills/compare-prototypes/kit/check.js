// Builds compare.html, one file holding the comparison page and every variant, then opens
// it inside a sandboxed frame, as a host would, in every variant, situation, switch and
// size. Finds script errors, blocked requests, empty frames and sideways scrolling. It does
// not click anything inside a prototype.
//   node check.js [--out <folder for screenshots>]
//   node check.js --only <variant id> [--out <folder>]    that variant alone, writes no page
//   node check.js --mock                                  only frame.js and mock.js
// Checking needs Playwright with Chromium, from here, the current folder or global modules.
const fs = require("fs"), path = require("path"), http = require("http"), { execSync } = require("child_process");
const dir = __dirname, args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const window = {};
new Function("window", read("config.js"))(window);
const C = window.CONFIG;

const sizes = C.sizes?.length ? C.sizes : [{ id: "fit" }];
const stop = (why) => { console.error(why); process.exit(2); };

// Put every script and style sheet inside the page itself.
function inline(name) {
  const html = read(name)
    .replace(/<script\b[^>]*\bsrc=["']?([\w./-]+\.js)["']?[^>]*>\s*<\/script>/gi, (_, f) => "<script>" + read(f).replace(/<\/script/gi, "<\\/script") + "</script>")
    .replace(/<link\b[^>]*\bhref=["']?([\w./-]+\.css)["']?[^>]*>/gi, (_, f) => "<style>" + read(f) + "</style>");
  const left = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (all) => all.slice(0, all.indexOf(">") + 1))
    .match(/<(?:script|link|img|source|iframe)\b[^>]*\b(?:src|href)=["']?(?!data:|#|["'\s>])[^"'\s>]+/i);
  if (left) stop(`${name} loads something from outside itself; embed it instead: ${left[0]}`);
  return html;
}
function build(list) {
  const missing = list.find((v) => !fs.existsSync(path.join(dir, v.id + ".html")));
  if (missing) stop(`${missing.id}.html is in config.js but not in the folder.`);
  const pages = Object.fromEntries(list.map((v) => [v.id, inline(v.id + ".html")]));
  const data = JSON.stringify(pages).replace(/</g, "\\u003c");
  return inline("index.html").replace("<script>", () => `<script>window.PAGES = ${data};</script>\n<script>`);
}

const mock = args.includes("--mock"), only = opt("--only"), out = path.resolve(opt("--out") || path.join(dir, "shots"));
const variants = C.variants.filter((v) => !only || v.id === only);
if (!variants.length) stop(`No variant "${only}" in config.js`);
function findPlaywright() {
  const places = [() => dir, () => process.cwd(), () => execSync("npm root -g", { encoding: "utf8" }).trim()];
  for (const place of places) for (const name of ["playwright", "@playwright/test"]) {
    try { return require(require.resolve(name, { paths: [place()] })).chromium; } catch {}
  }
  stop("Playwright was not found, so nothing was checked in a browser.");
}

const page = mock ? "" : build(variants);
if (!mock && !only) {
  fs.writeFileSync(path.join(dir, "compare.html"), page);
  console.log("Wrote " + path.join(dir, "compare.html"));
}
const chromium = findPlaywright();
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; frame-src 'self' blob:";
const server = http.createServer((req, res) => {
  const [name, start] = req.url.split("?").map(decodeURIComponent);
  const send = (html, headers) => res.writeHead(200, { "content-type": "text/html; charset=utf-8", ...headers }).end(html);
  if (name === "/host") send('<style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe sandbox="allow-scripts allow-forms" src="/compare.html#' + start + '"></iframe>');
  else if (name === "/compare.html") send(page, { "content-security-policy": policy });
  else if (name === "/mock") send(`<script>${read("frame.js")}</script><script>${read("mock.js")}</script>`);
  else res.writeHead(404).end();
});

// Every combination of the lists, as [{ situation: "x", per: "team" }, ...]
const lists = [{ id: "situation", options: C.situations }, ...(C.switches || [])].filter((s) => s.options?.length);
const states = lists.reduce((all, s) => all.flatMap((one) => s.options.map((o) => ({ ...one, [s.id]: o.id }))), [{}]);

server.listen(0, "127.0.0.1", async () => {
  fs.mkdirSync(out, { recursive: true });
  const faults = new Map();
  let checked = 0;
  const site = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();

  // A fresh page for each variant, state and size, opened directly in it, so faults land on the right one.
  async function check(v, state, size) {
    const where = [v.id, ...Object.values(state), size.id].filter(Boolean).join("-");
    const fault = (text) => faults.set(text, (faults.get(text) || new Set()).add(where));
    const tab = await browser.newPage({ viewport: { width: 1440, height: 980 } });
    tab.on("pageerror", (e) => fault("Script error: " + e.message));
    tab.on("console", (m) => m.type() === "error" && fault("Console: " + m.text()));
    try {
      const settings = new URLSearchParams(state);
      if (mock) await tab.goto(`${site}/mock#${settings}`);
      else {
        await tab.goto(`${site}/host?` + encodeURIComponent(new URLSearchParams({ ...state, variant: v.id, size: size.id })));
        await tab.waitForTimeout(500);
        for (const frame of tab.frames().find((f) => f.url().includes("/compare.html")).childFrames()) {
          const seen = await frame.evaluate(() => ({
            text: document.body.innerText.trim().length,
            over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          }));
          if (!seen.text) fault("The frame shows no text");
          if (seen.over > 1) fault("Wider than its screen, so it scrolls sideways");
        }
        await tab.screenshot({ path: path.join(out, where + ".png") });
      }
      checked++;
    } catch (e) { fault("The check stopped: " + e.message.split("\n")[0]); }
    await tab.close();
  }

  const jobs = mock ? states.map((state) => [{ id: "mock" }, state, {}])
    : variants.flatMap((v) => states.flatMap((state) => sizes.map((size) => [v, state, size])));
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) await check(...jobs.shift()); }));
  await browser.close();
  server.close();
  for (const [text, places] of faults) console.log(`FAULT ${text}\n      in ${[...places].join(", ")}`);
  console.log(`${mock ? `mock.js loaded in ${checked} states.` : `${checked} screenshots in ${out}.`} ${faults.size ? faults.size + " kinds of fault." : "No faults found."}`);
  process.exitCode = faults.size ? 1 : 0;
});
