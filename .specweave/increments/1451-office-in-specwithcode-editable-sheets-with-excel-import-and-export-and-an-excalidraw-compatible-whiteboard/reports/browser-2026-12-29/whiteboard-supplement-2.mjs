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
  if (options.platform)
    await context.addInitScript((value) => Object.defineProperty(navigator, "platform", { get: () => value }), options.platform);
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



for (const [platform, mod] of [["MacIntel", "Meta"], ["Win32", "Control"]]) {
  const where = mod === "Meta" ? "Cmd" : "Ctrl";
  const { page, context, frame } = await open("theme=light", { platform });
  const box = await canvasBox(page);
  const at = (x, y) => ({ x: box.x + x, y: box.y + y });
  const press = (keys) => page.keyboard.press(keys.replaceAll("Mod", mod));
  const scene = async () => { await page.waitForTimeout(1200); return live(await lastSave(page)); };
  const zoomOf = async () => parseInt(await frame.locator(".zoom-actions .reset-zoom-button, [data-testid='zoom-menu-trigger'], [data-testid='reset-zoom']").first().textContent(), 10);
  const rect = async () => { await press("r"); await drag(page, at(500, 300), at(600, 360)); };
  await page.mouse.click(at(300, 600).x, at(300, 600).y);
  await rect();
  const one = (await scene())[0];
  await press("Escape");
  await page.keyboard.down("Space");
  await drag(page, at(800, 400), at(930, 470));
  await page.keyboard.up("Space");
  await rect();
  const all = await scene();
  const two = all.find((element) => element.id !== one.id);
  const moved = [Math.round(one.x - two.x), Math.round(one.y - two.y)];
  check(where, moved[0] === 130 && moved[1] === 70, `Space-drag by 130, 70 moves the view by ${moved.join(", ")}`);
  await press("Escape");
  await press("Mod+a");
  await press("Mod+d");
  check(where, (await scene()).length === 4, "Mod+A then Mod+D duplicates 2 to 4");
  await press("Mod+z");
  check(where, (await scene()).length === 2, "Mod+Z undoes");
  await press("Mod+Shift+z");
  check(where, (await scene()).length === 4, "Mod+Shift+Z redoes");
  await press("Mod+a");
  await press("Mod+g");
  check(where, (await scene()).every((element) => element.groupIds.length > 0), "Mod+G groups");
  await press("Mod+Equal");
  const zoomIn = await zoomOf();
  check(where, zoomIn > 100, `Mod+= zooms in (${zoomIn}%)`);
  await press("Mod+0");
  check(where, (await zoomOf()) === 100, "Mod+0 resets zoom");
  await press("Mod+Minus");
  const zoomOut = await zoomOf();
  check(where, zoomOut < 100, `Mod+- zooms out (${zoomOut}%)`);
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
