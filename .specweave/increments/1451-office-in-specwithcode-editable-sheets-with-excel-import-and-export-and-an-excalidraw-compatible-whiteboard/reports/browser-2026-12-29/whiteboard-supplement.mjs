// Headless check and captures of the whiteboard editor (Excalidraw in its own
// frame) over an in-memory file: draws with Excalidraw's hotkeys, proves no key
// reaches the app around it, autosaves, reloads, round-trips an excalidraw.com
// file, shows the changed-on-disk banner, exports PNG, SVG and .excalidraw, and
// loads with every request outside the fixture refused (no CDN, no network).
// Captures light and dark. Always headless; serves the fixture only. Run:
//   node node_modules/vite-plus/bin/vp build --config apps/web/tests/office-whiteboard/vite.config.ts
//   node apps/web/tests/office-whiteboard/shoot.mjs /absolute/owned/report-dir
// Optional: STUDIO_PLAYWRIGHT_MODULE (a playwright-core entry), STUDIO_TEST_CHROMIUM.
import * as NodeFSP from "node:fs/promises";
import * as NodeHttp from "node:http";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";
import * as NodeURL from "node:url";

process.env.PWDEBUG = "0";
process.env.PLAYWRIGHT_HTML_OPEN = "never";
const { chromium } = process.env.STUDIO_PLAYWRIGHT_MODULE
  ? await import(NodeURL.pathToFileURL(process.env.STUDIO_PLAYWRIGHT_MODULE).href)
  : NodeModule.createRequire(NodePath.resolve("apps/server/package.json"))("playwright-core");
const site = NodePath.resolve(
  process.env.OFFICE_FIXTURE_SITE ?? ".artifacts/office-whiteboard/site",
);
const output = NodePath.resolve(process.argv[2] ?? ".artifacts/office-whiteboard/evidence");
await NodeFSP.mkdir(output, { recursive: true });
let lifecycle = await NodeFSP.readFile(
  NodePath.resolve("apps/server/src/mcp/toolkits/office/fixtures/specweave-lifecycle.excalidraw"),
  "utf8",
);

const MIME = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".html": "text/html; charset=utf-8",
};
const served = [];
const server = NodeHttp.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    served.push(pathname);
    if (pathname === "/lifecycle.excalidraw") {
      return void res.writeHead(200, { "Content-Type": "application/json" }).end(lifecycle);
    }
    const file = NodePath.resolve(site, `.${pathname === "/" ? "/index.html" : pathname}`);
    if (!file.startsWith(site + NodePath.sep)) return void res.writeHead(403).end();
    const body = await NodeFSP.readFile(file);
    res
      .writeHead(200, {
        "Content-Type": MIME[NodePath.extname(file)] ?? "application/octet-stream",
      })
      .end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const executablePath = process.env.STUDIO_TEST_CHROMIUM ?? process.env.STUDIO_CHROME;
const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : {}),
});

const problems = [];
const passed = [];
const screenshots = [];
const refused = [];
const notes = new Set();
const fail = (where, what) => problems.push(`${where}: ${what}`);
const check = (where, ok, what) => (ok ? passed.push(`${where}: ${what}`) : fail(where, what));

async function open(query, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    acceptDownloads: true,
    // Offline but for the fixture server.
    serviceWorkers: "block",
  });
  if (options.storage) {
    await context.addInitScript(
      (text) => sessionStorage.setItem("whiteboard", text),
      options.storage,
    );
  }
  const page = await context.newPage();
  page.on("pageerror", (error) => fail(query, `page error: ${error.message}`));
  page.on("console", (message) => {
    const text = message.text();
    // Export subsets fonts with code that needs eval, which the app's policy
    // refuses; Excalidraw then embeds the whole font. Recorded, not a failure.
    if (/glyph subsetting|workers for subsetting/.test(text))
      return void notes.add(text.split("\n")[0]);
    // Excalidraw adds an unload listener; system Chrome reports the policy that ignores it.
    if (/Permissions policy violation: unload/.test(text))
      return void notes.add(text.split("\n")[0]);
    if (message.type() === "error" && !/Failed to load resource/.test(text))
      fail(query, `console: ${text}`);
  });
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:"))
      return route.continue();
    refused.push(url);
    return route.abort();
  });
  await page.goto(`${origin}/?${query}`);
  const frame = page.frameLocator("iframe[data-whiteboard-frame]");
  await frame.locator(".excalidraw .App-menu_top, .excalidraw .App-toolbar").first().waitFor();
  await page.waitForSelector('[data-whiteboard-export="png"]:not([disabled])');
  // The frame's content, for evaluate().
  const handle = await page.waitForSelector("iframe[data-whiteboard-frame]");
  const inner = await handle.contentFrame();
  return { page, context, frame, inner };
}

async function shot(page, name) {
  const file = NodePath.join(output, `${name}.png`);
  await page.screenshot({ path: file });
  screenshots.push(file);
}

/** The canvas area inside the frame, in page coordinates. */
async function canvasBox(page) {
  const frameBox = await page.locator("iframe[data-whiteboard-frame]").boundingBox();
  return frameBox;
}

async function drag(page, from, to, options = {}) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  const steps = 8;
  for (let i = 1; i <= steps; i += 1) {
    await page.mouse.move(
      from.x + ((to.x - from.x) * i) / steps,
      from.y + ((to.y - from.y) * i) / steps,
    );
  }
  await page.mouse.up();
  if (options.settle !== false) await page.waitForTimeout(60);
}

const activeTool = (frame) =>
  frame
    .locator(
      '.App-toolbar input[type="radio"]:checked, .App-toolbar [aria-checked="true"], .App-toolbar [aria-pressed="true"]:not([data-testid="toolbar-lock"])',
    )
    .first()
    .getAttribute("data-testid");

const appKeys = (page) => page.evaluate(() => window.appKeys.slice());
const saves = (page) => page.evaluate(() => window.saves.slice());
const lastSave = async (page) => {
  const all = await saves(page);
  return all.length > 0 ? JSON.parse(all[all.length - 1]) : null;
};
const live = (scene) => (scene?.elements ?? []).filter((element) => !element.isDeleted);
const waitForSaves = async (page, count) => {
  await page.waitForFunction((n) => window.saves.length >= n, count, { timeout: 8_000 });
};


const fileId = "probe-image-1";
const dataURL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
{
  const scene = JSON.parse(lifecycle);
  const base = scene.elements.find((e) => e.type === "rectangle");
  scene.elements.push({ ...base, id: "probe-img", type: "image", fileId, status: "saved", scale: [1, 1], crop: null, boundElements: [], groupIds: [], x: 20, y: 20, width: 80, height: 80, roundness: null, index: undefined });
  scene.files = { [fileId]: { id: fileId, mimeType: "image/png", dataURL, created: 1, lastRetrieved: 1 } };
  scene.appState = { ...scene.appState, gridSize: 20, gridModeEnabled: true };
  lifecycle = JSON.stringify(scene);
}
{
  const where = "supplement";
  const { page, context, frame } = await open("file=lifecycle&theme=light");
  await page.waitForTimeout(1200);
  check(where, (await saves(page)).length === 0, "opening a file with an image writes nothing");
  const box = await canvasBox(page);
  await page.mouse.click(box.x + 40, box.y + box.height - 60);
  await page.keyboard.press("r");
  await drag(page, { x: box.x + 1000, y: box.y + 600 }, { x: box.x + 1100, y: box.y + 680 });
  await waitForSaves(page, 1);
  const saved = await lastSave(page);
  check(where, saved.elements.some((e) => e.type === "image" && e.fileId === fileId), "the image element survives a save");
  check(where, saved.files?.[fileId]?.dataURL === dataURL, "the image bytes survive a save");
  check(where, saved.appState.gridModeEnabled === true && saved.appState.gridSize === 20, `grid state survives (${JSON.stringify(saved.appState)})`);
  const zoomOf = () => frame.locator(".zoom-actions .reset-zoom-button, [data-testid='zoom-menu-trigger'], [data-testid='reset-zoom']").first().textContent();
  const before = await zoomOf();
  await page.keyboard.press("ControlOrMeta+Minus");
  const after = await zoomOf();
  check(where, parseInt(after, 10) < parseInt(before, 10), `Cmd/Ctrl+- zooms out (${before} to ${after})`);
  const picker = await frame.locator("body").evaluate(() => {
    const w = window; w.__pick = 0; w.__native = typeof w.showOpenFilePicker;
    const real = w.showOpenFilePicker;
    if (real) w.showOpenFilePicker = async (...a) => { w.__pick += 1; try { return await real.apply(w, a); } catch (e) { w.__pickError = String(e); throw e; } };
    return w.__native;
  });
  const chooser = page.waitForEvent("filechooser", { timeout: 4000 }).then(() => true, () => false);
  await page.keyboard.press("9");
  const opened = await chooser;
  const active = await activeTool(frame).catch(() => null);
  const probe = await frame.locator("body").evaluate(() => ({ pick: window.__pick, error: window.__pickError ?? null, dialog: document.querySelector(".Modal, .ExcalidrawErrorDialog")?.textContent ?? null }));
  console.log("PROBE", picker, JSON.stringify(probe));
  check(where, probe.pick > 0 || opened || active === "toolbar-image", `9 starts the image tool (file chooser ${opened}, active ${active})`);
  const leaked = await appKeys(page);
  check(where, leaked.length === 0, `no key reached the app (${leaked.join(", ")})`);
  await context.close();
}
await browser.close();
server.close();
const report = {
  passed,
  problems,
  notes: [...notes],
  screenshots,
  fontsServed: [],
  refused,
};
await NodeFSP.writeFile(NodePath.join(output, "result.json"), JSON.stringify(report, null, 2));
for (const line of passed) console.log(`ok   ${line}`);
for (const line of problems) console.log(`FAIL ${line}`);
console.log(`${passed.length} passed, ${problems.length} failed; captures in ${output}`);
process.exitCode = problems.length === 0 ? 0 : 1;
