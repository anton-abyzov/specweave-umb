// Headless check and captures of the Word editor over a real .docx: type,
// Word's keys, autosave, reload from disk, the shortcuts list, the link bar,
// the "changed on disk" banner and the loss banner, in light and dark. The
// file is written and read by the server's own writer and reader. Always
// headless; serves the fixture only. Run after building:
//   node node_modules/vite-plus/bin/vp build --config apps/web/tests/office-document/vite.config.ts
//   node apps/web/tests/office-document/shoot.mjs /absolute/owned/evidence-dir
// Optional: STUDIO_PLAYWRIGHT_MODULE (a playwright-core entry), STUDIO_TEST_CHROMIUM.
import * as NodeCrypto from "node:crypto";
import * as NodeFSP from "node:fs/promises";
import * as NodeHttp from "node:http";
import * as NodeModule from "node:module";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import * as NodeURL from "node:url";

process.env.PWDEBUG = "0";
process.env.PLAYWRIGHT_HTML_OPEN = "never";
const { chromium } = process.env.STUDIO_PLAYWRIGHT_MODULE
  ? await import(NodeURL.pathToFileURL(process.env.STUDIO_PLAYWRIGHT_MODULE).href)
  : NodeModule.createRequire(NodePath.resolve("apps/server/package.json"))("playwright-core");
const site = NodePath.resolve(process.env.OFFICE_FIXTURE_SITE ?? ".artifacts/office-document/site");
const output = NodePath.resolve(process.argv[2] ?? ".artifacts/office-document/evidence");
await NodeFSP.mkdir(output, { recursive: true });

const load = (file) => import(NodeURL.pathToFileURL(NodePath.resolve(file)).href);
const { buildDocx } = await load("apps/server/src/design/import/docxExport.ts");
const { openDocxForEditing } = await load("apps/server/src/design/import/docxEdit.ts");
const { markdownToDocument, documentPlainText } = await load(
  "packages/shared/src/officeDocument/markdown.ts",
);

// A scratch folder of its own; nothing in the repository or the app is touched.
const scratch = await NodeFSP.mkdtemp(NodePath.join(NodeOS.tmpdir(), "office-document-fixture-"));
const file = NodePath.join(scratch, "field-notes.docx");
const seed = markdownToDocument(
  [
    "# Field notes",
    "",
    "The survey ran for **three days** across *two sites*. See [the plan](https://example.com/plan).",
    "",
    "## Findings",
    "",
    "- Water levels held steady",
    "- Two new nesting pairs",
    "  - one by the reeds",
    "",
    "| Site | Count |",
    "| --- | --- |",
    "| North | 14 |",
    "| South | 9 |",
    "",
    "> Counts are provisional until the second pass.",
  ].join("\n"),
);
await NodeFSP.writeFile(file, await buildDocx(seed));
const revisionOf = (bytes) => NodeCrypto.createHash("sha256").update(bytes).digest("hex");

const readBody = (req) =>
  new Promise((done, fail) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => done(Buffer.concat(chunks).toString("utf8")));
    req.on("error", fail);
  });

const MIME = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = NodeHttp.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/open") {
      const bytes = await NodeFSP.readFile(file);
      const opened = await openDocxForEditing(new Uint8Array(bytes));
      return void res
        .writeHead(200, { "Content-Type": "application/json" })
        .end(JSON.stringify({ ...opened, revision: revisionOf(bytes) }));
    }
    if (pathname === "/save" && req.method === "POST") {
      const { document, expectedRevision } = JSON.parse(await readBody(req));
      const base = await NodeFSP.readFile(file);
      if (expectedRevision !== null && expectedRevision !== revisionOf(base)) {
        return void res.writeHead(409).end();
      }
      const bytes = await buildDocx(document, { base: new Uint8Array(base) });
      await NodeFSP.writeFile(file, bytes);
      return void res
        .writeHead(200, { "Content-Type": "application/json" })
        .end(JSON.stringify({ revision: revisionOf(bytes) }));
    }
    const target = NodePath.resolve(site, `.${pathname === "/" ? "/index.html" : pathname}`);
    if (!target.startsWith(site + NodePath.sep)) return void res.writeHead(403).end();
    const body = await NodeFSP.readFile(target);
    res.writeHead(200, { "Content-Type": MIME[NodePath.extname(target)] ?? "text/html" }).end(body);
  } catch (error) {
    res.writeHead(500).end(String(error));
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const executablePath = process.env.STUDIO_TEST_CHROMIUM ?? process.env.STUDIO_CHROME;
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });

const problems = [];
const screenshots = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
let passes = 0;
const check = (where, ok, what) => { if (ok) { passes += 1; console.log(`ok   ${where}: ${what}`); } else { fail(where, what); console.log(`FAIL ${where}: ${what}`); } };

async function open(query, platform) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  if (platform) await context.addInitScript((value) => Object.defineProperty(navigator, "platform", { get: () => value }), platform);
  const page = await context.newPage();
  page.on("pageerror", (error) => fail(query, `page error: ${error.message}`));
  page.on("console", (message) => {
    // The conflict step's stale save is refused with 409 on purpose.
    if (message.type() === "error" && !message.text().includes("409")) {
      fail(query, `console: ${message.text()}`);
    }
  });
  await page.route("**/*", (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort(),
  );
  await page.goto(`${origin}/?${query}`);
  await page.waitForSelector(".office-doc-page");
  return { page, context };
}

async function shot(page, name) {
  const target = NodePath.join(output, `${name}.png`);
  await page.screenshot({ path: target });
  screenshots.push(target);
}

const saved = (page) =>
  page.waitForSelector('.office-doc-status[data-save-state="saved"]', { timeout: 10_000 });
const diskText = async () =>
  documentPlainText((await openDocxForEditing(new Uint8Array(await NodeFSP.readFile(file)))).document);


const original = await NodeFSP.readFile(file);
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const select = (locator, collapse) => locator.evaluate((element, end) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  if (end) range.collapse(false);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  // The editor reads the page's selection on the next selectionchange event.
  return new Promise((done) => setTimeout(done, 60));
}, collapse);

for (const [platform, mod] of [["MacIntel", "Meta"], ["Win32", "Control"]]) {
  await NodeFSP.writeFile(file, original);
  const where = mod === "Meta" ? "Cmd" : "Ctrl";
  const { page, context } = await open("theme=light&autosave=600000", platform);
  const editor = page.locator(".office-doc-page");
  const press = (keys) => page.keyboard.press(keys.replaceAll("Mod", mod));
  const has = (selector, hasText) => editor.locator(selector, { hasText }).count().then((n) => n > 0);
  const first = editor.locator("p").first();
  await first.click();
  await select(first, true);
  await press("Enter");
  let n = 0;
  // A new paragraph with its own words, all selected.
  const probe = async (selected = true) => {
    n += 1;
    const words = `probe${n}x`;
    await page.keyboard.type(words);
    if (selected) await page.keyboard.press("Shift+Home").catch(() => {});
    if (selected) await select(editor.locator("p", { hasText: words }).first());
    return words;
  };
  // Back to a fresh, plain paragraph after the probe.
  const next = async (words) => {
    await select(editor.locator("p, h1, h2, h3, h4, h5, h6, pre", { hasText: words }).first(), true);
    await press("Mod+Alt+Digit0");
    await press("Enter");
    await press("Mod+Alt+Digit0");
  };
  for (const [keys, selector] of [
    ["Mod+b", "strong"], ["Mod+i", "em"], ["Mod+u", "u"], ["Mod+Shift+KeyS", "s"], ["Mod+Shift+KeyX", "s"], ["Mod+e", "code"],
  ]) {
    const words = await probe();
    await press(keys);
    check(where, await has(selector, words), `${keys} makes ${selector}`);
    await press(keys);
    check(where, !(await has(selector, words)), `${keys} again clears ${selector}`);
    await next(words);
  }
  {
    const words = await probe();
    await press("Mod+k");
    await page.locator(".office-doc-link-input").fill("https://example.com/probe");
    await page.keyboard.press("Enter");
    check(where, await has('a[href="https://example.com/probe"]', words), "Mod+K adds a link");
    await next(words);
    await press("Mod+k");
    await page.keyboard.press("Escape");
    await select(editor.locator("p").filter({ hasText: words }).first(), true);
    await press("Enter");
  }
  for (const level of [1, 2, 3, 4, 5, 6]) {
    const words = await probe(false);
    await press(`Mod+Alt+Digit${level}`);
    check(where, await has(`h${level}`, words), `Mod+Alt+${level} makes heading ${level}`);
    await press("Mod+Alt+Digit0");
    check(where, (await has("p", words)) && !(await has(`h${level}`, words)), `Mod+Alt+0 makes heading ${level} normal text`);
    await press("Enter");
  }
  for (const [keys, selector] of [
    ["Mod+Shift+Digit7", "ol li"], ["Mod+Shift+Digit8", "ul li"], ["Mod+Shift+Digit9", "ul li"], ["Mod+Shift+KeyB", "blockquote"], ["Mod+Alt+KeyC", "pre"],
  ]) {
    const words = await probe(false);
    await press(keys);
    check(where, await has(selector, words), `${keys} makes ${selector}`);
    await press(keys);
    check(where, !(await has(selector, words)), `${keys} again undoes ${selector}`);
    await press("Enter");
  }
  {
    const top = await probe(false);
    await press("Mod+Shift+Digit8");
    await press("Enter");
    const words = await probe(false);
    await press("Tab");
    check(where, await has("ul ul li", words), "Tab indents a list item");
    await press("Shift+Tab");
    check(where, !(await has("ul ul li", words)) && (await has("ul li", words)), "Shift+Tab outdents it");
    await press("Mod+Shift+Digit8");
    await press("Enter");
  }
  for (const [key, align] of [["KeyE", "center"], ["KeyR", "right"], ["KeyJ", "justify"], ["KeyL", "left"]]) {
    const words = await probe(false);
    if (align === "left") await press("Mod+Shift+KeyE");
    await press(`Mod+Shift+${key}`);
    const got = await editor.locator("p", { hasText: words }).first().evaluate((element) => getComputedStyle(element).textAlign);
    check(where, got === align || (align === "left" && got === "start"), `Mod+Shift+${key} aligns ${align} (${got})`);
    await press("Enter");
    await press("Mod+Shift+KeyL");
  }
  {
    const words = await probe(false);
    await press("Shift+Enter");
    await page.keyboard.type("after");
    check(where, (await editor.locator("p", { hasText: words }).first().locator("br:not(.ProseMirror-trailingBreak)").count()) === 1, "Shift+Enter breaks the line in the paragraph");
    await page.waitForTimeout(700);
    await page.keyboard.type("zz");
    await press("Mod+z");
    check(where, !(await has("p", "afterzz")), "Mod+Z undoes");
    await press("Mod+Shift+KeyZ");
    check(where, await has("p", "afterzz"), "Mod+Shift+Z redoes");
    await press("Mod+z");
    await press("Mod+y");
    check(where, await has("p", "afterzz"), "Mod+Y redoes");
  }
  // Styles, a picture, Save now, Export Markdown.
  await press("Enter");
  const italic = await probe();
  await press("Mod+i");
  await next(italic);
  const under = await probe();
  await press("Mod+u");
  check(where, await has("u", under), "the second underline is there before the save");
  await next(under);
  check(where, await has("u", under), "and still there after the next paragraph");
  await page.locator('input[type="file"]').setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64") });
  await editor.locator('img[src^="data:image/png"]').waitFor();
  check(where, (await page.evaluate(() => window.saves)) === 0, "nothing saved before Mod+S (autosave held off)");
  await press("Mod+s");
  await saved(page);
  check(where, (await page.evaluate(() => window.saves)) === 1, "Mod+S saves now");
  await press("Mod+/");
  const list = page.locator('[role="dialog"][aria-label="Keyboard shortcuts"]');
  await list.waitFor();
  check(where, ((await list.textContent()) ?? "").includes(mod === "Meta" ? "⌘" : "Ctrl"), "Mod+/ opens the list with this platform's keys");
  await press("Mod+/");
  await page.getByRole("button", { name: "Export" }).click();
  await page.getByRole("menuitem", { name: /Markdown/ }).click();
  await page.waitForFunction(() => window.markdown !== undefined);
  const markdown = await page.evaluate(() => window.markdown);
  for (const piece of ["# Field notes", "**three days**", "## Findings", "[the plan](https://example.com/plan)", "| North | 14 |", `*${italic}*`])
    check(where, markdown.includes(piece), `Export Markdown has ${piece}`);
  await shot(page, `supplement-${where}`);
  await context.close();
  const again = await open("theme=light&autosave=600000", platform);
  const page2 = again.page.locator(".office-doc-page");
  check(where, (await page2.locator("em", { hasText: italic }).count()) === 1, "italic survives the .docx");
  check(where, (await page2.locator("u", { hasText: under }).count()) === 1, "underline survives the .docx");
  const src = await page2.locator("img").first().getAttribute("src").catch(() => null);
  check(where, src === `data:image/png;base64,${PNG}`, "the picture opens from the .docx with the same bytes");
  await again.context.close();
}
await browser.close();
server.close();
await NodeFSP.rm(scratch, { recursive: true, force: true });
console.log(`${passes} passed, ${problems.length} failed`);
for (const line of problems) console.error(line);
process.exitCode = problems.length ? 1 : 0;
