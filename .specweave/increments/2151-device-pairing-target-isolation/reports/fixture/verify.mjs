// From the umbrella worktree, with the app dependencies installed. No server, accounts or network.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve, dirname, relative } from "node:path";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";
process.env.PWDEBUG = "0";
process.env.PLAYWRIGHT_HTML_OPEN = "never";
const fixture = dirname(fileURLToPath(import.meta.url));
const repo = resolve(fixture, "../../../../../repositories/anton-abyzov/specwithcode");
const output = resolve(fixture, "../evidence");
const web = resolve(repo, "apps/web");
const src = resolve(web, "src");
const req = createRequire(resolve(web, "package.json"));
const { build } = await import(req.resolve("vite"));
const { default: react } = await import(req.resolve("@vitejs/plugin-react"));
const { default: tailwind } = await import(req.resolve("@tailwindcss/vite"));
const { chromium } = createRequire(resolve(repo, "apps/server/package.json"))("playwright-core");
const base = "949feffa9afceb0dcc127c2a2a8d146030ad915d";
const git = (...args) => execFileSync("git", ["-C",repo,...args], { encoding:"utf8" }).trim();
const current = git("rev-parse","HEAD");
const files = ["ConnectDeviceHosts.tsx","ConnectDeviceViews.tsx","approvalPresentation.ts"]
  .map(file => resolve(src,"components/devices",file));
assert.equal(git("status","--porcelain","--",...files),"","Commit product sources first");
const mocks = new Set(["cloud/publicConfig","confirmDialog","state/entities","state/environments","studio/connectDevices",
  "components/ui/toast","components/devices/ApproveFromFleetMachine","components/devices/closedJoinCodes",
  "components/devices/waitingCodes","components/devices/ownDeviceId","components/settings/settingsLayout",
  "composerDraftStore","studio/grantedAccountMachines","threadNotifications","lib/backgroundActivityReporter","notificationTarget"]);
const entry = resolve(src,"synthetic-scene.tsx");
const services = resolve(src,"synthetic-services.ts");
const read = file => readFileSync(resolve(fixture,file),"utf8");
async function bundle(stage) {
  const ref = stage === "before" ? base : current;
  const {output: chunks} = await build({
    root:web,configFile:false,envFile:false,logLevel:"error",publicDir:false,
    define:{ STAGE:JSON.stringify(stage) },resolve:{alias:{"~":src}},
    plugins:[{
      name:"pairing-fixture",enforce:"pre",
      resolveId(id,from) {
        if(id===entry) return entry;
        if(id==="fixture:services" || id==="@clerk/react") return services;
        if(!from?.startsWith(src) || !id.startsWith(".")) return;
        const path = relative(src,resolve(dirname(from),id)).replace(/\.tsx?$/,"");
        if(mocks.has(path)) return services;
      },
      load(id) {
        if(id===entry) return read("scene.tsx");
        if(id===services) return read("services.ts");
        if(files.includes(id)) return git("show",ref+":"+relative(repo,id));
      }
    },react(),tailwind()],
    build:{target:"esnext",write:false,cssCodeSplit:false,rollupOptions:{input:entry,output:{entryFileNames:"scene.js"}}}
  });
  const assets = new Map([["index.html",read("index.html")]]);
  for(const chunk of chunks) assets.set(chunk.fileName.endsWith(".css")?"style.css":chunk.fileName,
    chunk.type==="asset"?chunk.source:chunk.code);
  assert(assets.has("style.css"));
  return assets;
}
const requested = process.argv[2] || "both";
assert(["before","after","both"].includes(requested));
mkdirSync(output,{recursive:true});
const browser = await chromium.launch({headless:true,executablePath:process.env.STUDIO_TEST_CHROMIUM});
try {
  for(const stage of requested==="both" ? ["before","after"] : [requested]) {
    const assets = await bundle(stage);
    const before = stage==="before";
    const report = {stage,ref:before?base:current,headless:true,scenes:{}};
    for(const scene of ["remote","answer","defer","settings"]) {
      const page = await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce",locale:"en-US",timezoneId:"UTC",serviceWorkers:"block"});
      const errors = [];
      page.on("pageerror",error => errors.push(error.message));
      await page.route("**/*",route => {
        const u = new URL(route.request().url());
        if(u.origin!=="https://fixture.invalid") return route.abort();
        const file = u.pathname==="/"+scene?"index.html":u.pathname.slice(1);
        if(!assets.has(file)) return route.abort();
        const contentType = file.endsWith(".js")?"text/javascript":file.endsWith(".css")?"text/css":file.endsWith(".html")?"text/html":"application/octet-stream";
        return route.fulfill({contentType,body:assets.get(file)});
      });
      page.setDefaultTimeout(8000);
      await page.goto("https://fixture.invalid/"+scene);
      const flush = async () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      const prompt = page.locator("[data-device-approval-prompt]");
      const screenshot = async name => {
        await flush();
        assert.deepEqual(errors,[]);
        await page.screenshot({path:resolve(output,name+"-"+stage+".png"),animations:"disabled",mask:[page.locator("input")],maskColor:"#dce3ec"});
      };
      try {
        await page.waitForFunction(() => window.testHost?.state.read.elm && window.testHost?.state.read.oak);
        await flush();
        const observe = async () => page.evaluate(() => {
          const {host,attempts,deferrals,connection}=window.testHost.state;
          const dialog = document.querySelector("[data-device-approval-prompt]");
          return {host,attempts,deferrals,connection,dialog:!dialog?null:dialog.textContent.includes("use Elm")?"Elm":"Oak"};
        });
        if(scene==="remote" || scene==="settings") {
          if(before) await prompt.waitFor();
          assert.equal((await observe()).dialog,before?"Elm":null);
          if(scene==="settings") await page.locator("[data-connect-device-waiting]").waitFor({state:"attached"});
          if(scene==="remote" || !before) await screenshot(scene);
        } else {
          await prompt.waitFor();
          assert.equal((await observe()).dialog,"Oak");
          if(scene==="defer") {
            if(!before) await screenshot("target");
            await prompt.getByRole("button",{name:"Later"}).click();
            await prompt.waitFor({state:"detached"});
            await page.evaluate(() => {document.dispatchEvent(new Event("visibilitychange"));window.testHost.retry()});
            await flush();
            assert.deepEqual(await observe(),{host:"Oak",attempts:0,deferrals:1,connection:"Waiting",dialog:null});
            if(!before) await screenshot("later");
          } else {
            const submit = async code => {
              await prompt.locator("input").fill(code);
              await prompt.locator('button[type="submit"]').click();
            };
            await submit("FAKE23");
            await page.waitForFunction(() => window.testHost.state.attempts===1);
            const later = prompt.getByRole("button",{name:"Later"});
            assert.equal(await later.isDisabled(),!before);
            const box = await later.boundingBox();
            await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
            await page.keyboard.press("Escape");
            await page.evaluate(() => window.testHost.release());
            await page.waitForFunction(() => window.testHost.state.rejected);
            await page.evaluate(() => window.testHost.retry());
            if(before) await prompt.waitFor({state:"detached"});
            else await prompt.getByRole("alert").waitFor();
            await flush();
            assert.deepEqual(await observe(),{host:"Oak",attempts:1,deferrals:before?1:0,connection:"Waiting",dialog:before?null:"Oak"});
            await screenshot("answer");
            report.scenes.rejected = await observe();
            if(!before) {
              await submit("TEST23");
              await prompt.waitFor({state:"detached"});
              assert.equal((await observe()).connection,"Waiting");
              await page.evaluate(() => window.testHost.retry());
              assert.deepEqual(await observe(),{host:"Oak",attempts:2,deferrals:0,connection:"Connected",dialog:null});
              await screenshot("connected");
            }
          }
        }
        report.scenes[scene]=await observe();
        console.log(stage,scene,report.scenes[scene]);
      } catch(error) {
        console.error(scene,errors.slice(0,3));
        throw error;
      } finally { await page.close(); }
    }
    writeFileSync(resolve(output,stage+".json"),JSON.stringify(report,null,2)+"\n");
  }
} finally { await browser.close(); }
