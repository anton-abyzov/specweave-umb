import { createRequire } from "node:module";
import { strict as assert } from "node:assert";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
const here=fileURLToPath(new URL("../",import.meta.url));
const {chromium}=createRequire(resolve(here,"../../../../repositories/anton-abyzov/specwithcode/apps/server/package.json"))("playwright-core");
const browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_TEST_CHROMIUM});
try {
  for(const width of [1290,390]){
    const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:"block"});
    await page.route("**/*",route=>route.request().url().startsWith(pathToFileURL(here).href)?route.continue():route.abort());
    await page.goto(pathToFileURL(resolve(here,"index.html")).href);
    const buttons=page.getByRole("button");
    assert.equal(await buttons.count(),4);
    for(let i=0;i<4;i++){
      await buttons.nth(i).click();
      await page.locator("figure img").evaluateAll(async imgs=>Promise.all(imgs.map(img=>img.decode())));
      assert.equal(await page.locator("figure img").count(),2);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
      if(width===1290 && i<2) await page.screenshot({path:resolve(here,"evidence",i===0?"comparison.png":"clicks.png"),fullPage:true});
    }
    console.log("Passed 4 scenes at width",width);
    await page.close();
  }
} finally {await browser.close();}
