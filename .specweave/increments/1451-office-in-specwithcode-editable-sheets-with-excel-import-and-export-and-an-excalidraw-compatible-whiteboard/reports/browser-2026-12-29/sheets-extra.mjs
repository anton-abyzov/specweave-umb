// Extra sheet checks for increment 1451: what editor.mjs left unasserted.
export function editorChecks({ mod }) {
  const cell = (page, name) => page.locator(`[data-cell="${name}"]`);
  const text = async (page, name) => ((await cell(page, name).textContent()) ?? "").trim();
  const saved = (page) => page.evaluate(() => JSON.parse(window.sheetSaved ?? "null"));
  const address = (page) => page.locator("[data-sheet-address]").inputValue();
  const press = (page, keys) => page.keyboard.press(keys.replaceAll("Mod", mod));
  const tool = (page, name) => page.locator(`[data-sheet-tool="${name}"]`).click();
  const expect = (where, actual, wanted) => {
    if (JSON.stringify(actual) !== JSON.stringify(wanted))
      throw new Error(`${where}: got ${JSON.stringify(actual)}, wanted ${JSON.stringify(wanted)}`);
    console.log(`ok   ${mod} ${where}`);
  };
  const number = async (page, id) => {
    await tool(page, "number");
    await page.locator(`[data-sheet-number="${id}"]`).click();
  };
  const keys = async (page, where) => {
    await page.waitForTimeout(500);
    const active = await page.evaluate(() => document.activeElement?.tagName + "." + (document.activeElement?.className ?? "").slice(0, 30));
    await press(page, "Mod+z");
    await page.waitForTimeout(150);
    const undone = (await page.locator('[data-sheet-tool="redo"]').isDisabled()) === false;
    console.log(`     PROBE ${mod} after ${where}: focus ${active}, key undo ${undone ? "works" : "DEAD"}`);
    return undone;
  };
  const menus = {
    fill: ["fill", '[data-sheet-fill="accent"]'],
    borders: ["borders", '[data-sheet-border="outline"]'],
    number: ["number", '[data-sheet-number="currency"]'],
  };
  const probes = {};
  for (const [name, [button, item]] of Object.entries(menus)) {
    probes[`keys work right after the ${name} menu`] = async (page) => {
      await cell(page, "B2").click();
      await tool(page, button);
      await page.locator(item).click();
      expect(`keys after ${name}`, await keys(page, name), true);
      await press(page, "ArrowDown");
      expect(`arrow after ${name}`, await address(page), "B3");
    };
  }
  probes["keys work right after adding a tab"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator("[data-sheet-tab-add]").click();
    expect("keys after add tab", await keys(page, "add tab"), true);
  };
  probes["keys work right after renaming a tab"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tab="Data"]').dblclick();
    await page.locator("[data-sheet-tab-rename]").fill("Costs");
    await press(page, "Enter");
    expect("keys after rename tab", await keys(page, "rename tab"), true);
  };
  probes["keys work right after deleting a tab"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tab="Summary"]').click({ button: "right" });
    await page.locator('[data-sheet-tab-menu="delete"]').click();
    expect("keys after delete tab", await keys(page, "delete tab"), true);
  };
  probes["keys work right after the row menu"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-row-header="3"]').click({ button: "right" });
    await page.locator('[data-sheet-menu="rowAbove"]').click();
    expect("keys after row menu", await keys(page, "row menu"), true);
  };
  probes["a key pressed at once after a menu"] = async (page) => {
    for (const [name, open, item] of [
      ["row menu", () => page.locator('[data-row-header="3"]').click({ button: "right" }), '[data-sheet-menu="rowAbove"]'],
      ["fill menu", () => tool(page, "fill"), '[data-sheet-fill="accent"]'],
    ]) {
      await cell(page, "B2").click();
      await open();
      await page.locator(item).click();
      const seen = [];
      for (const wait of [0, 50, 100, 200, 300]) {
        await page.waitForTimeout(wait);
        seen.push(await page.evaluate(() => (document.activeElement?.getAttribute("role") ?? document.activeElement?.tagName) + "/" + document.querySelectorAll('[role="menu"]').length));
      }
      console.log(`     TIMELINE ${mod} ${name}: ${seen.join(" ")}`);
    }
  };
  probes["Rename in the tab menu opens the field and renames"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tab="Data"]').click({ button: "right" });
    await page.locator('[data-sheet-tab-menu="rename"]').click();
    await page.waitForTimeout(500);
    expect("rename field open", await page.locator("[data-sheet-tab-rename]").count(), 1);
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Costs");
    await press(page, "Enter");
    expect("renamed from the menu", (await saved(page)).tabs[0].name, "Costs");
    expect("keys after menu rename", await keys(page, "menu rename"), true);
  };
  probes["a second menu opened during the fade stays open"] = async (page) => {
    await cell(page, "B2").click();
    await tool(page, "fill");
    await page.locator('[data-sheet-fill="accent"]').waitFor();
    await page.waitForTimeout(250);
    await page.evaluate(() => {
      window.fading = null;
      document.querySelector('[data-sheet-fill="accent"]').click();
    });
    const box = await page.locator('[data-sheet-tool="borders"]').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const both = await page.locator('[role="menu"]').count();
    await page.waitForTimeout(600);
    expect(`borders menu still open (${both} menus right after the click)`, await page.locator('[data-sheet-border="outline"]').count(), 1);
  };
  probes["Esc from a menu opened by keyboard returns to its button"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tool="fill"]').focus();
    await press(page, "Enter");
    await page.locator('[data-sheet-fill="accent"]').waitFor();
    await press(page, "Escape");
    await page.waitForTimeout(400);
    expect("focus after Esc", await page.evaluate(() => document.activeElement?.getAttribute("data-sheet-tool")), "fill");
  };
  probes["Rename picked with the keyboard opens the field"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tab="Data"]').click({ button: "right" });
    await page.locator('[data-sheet-tab-menu="rename"]').waitFor();
    await page.mouse.move(700, 20);
    await page.waitForTimeout(300);
    for (let n = 0; n < 4; n += 1) {
      if (await page.locator('[data-sheet-tab-menu="rename"][data-highlighted]').count()) break;
      await press(page, "ArrowDown");
      await page.waitForTimeout(60);
    }
    await press(page, "Enter");
    await page.waitForTimeout(500);
    expect("rename field open from the keyboard", await page.locator("[data-sheet-tab-rename]:focus").count(), 1);
  };
  probes["Esc keeps the old tab name and returns the keys"] = async (page) => {
    await cell(page, "B2").click();
    await page.locator('[data-sheet-tab="Data"]').dblclick();
    await page.locator("[data-sheet-tab-rename]").fill("Dropped");
    await press(page, "Escape");
    await page.waitForTimeout(200);
    expect("name kept", await page.locator('[data-sheet-tab="Data"]').count(), 1);
    await press(page, "ArrowDown");
    expect("a key reaches the sheet after Esc", (await address(page)) !== "", true);
  };
  return {
    ...probes,
    "arrows alone, Page Down then Page Up": async (page) => {
      await cell(page, "B3").click();
      await press(page, "ArrowUp");
      expect("ArrowUp", await address(page), "B2");
      await press(page, "ArrowLeft");
      expect("ArrowLeft", await address(page), "A2");
      const row = async () => Number((await address(page)).replace(/^[A-Z]+/, ""));
      await press(page, "PageDown");
      const down = await row();
      await press(page, "PageDown");
      const lower = await row();
      await press(page, "PageUp");
      const up = await row();
      expect(`PageUp goes up (${down}, ${lower}, ${up})`, up < lower, true);
      await press(page, "PageUp");
      await press(page, "PageUp");
      expect("PageUp reaches the top", await address(page), "A1");
    },
    "bar buttons: italic, underline, align, number, percent, text, more decimals": async (page) => {
      await cell(page, "B2").click();
      const td = cell(page, "B2");
      await tool(page, "italic");
      expect("italic button", await td.getAttribute("data-italic"), "true");
      await tool(page, "underline");
      expect("underline button", await td.getAttribute("data-underline"), "true");
      await tool(page, "align-right");
      expect("align right button", await td.getAttribute("data-align"), "right");
      await tool(page, "align-left");
      expect("align left button", (await saved(page)).tabs[0].styles.B2.align, "left");
      await number(page, "number");
      expect("number", await text(page, "B2"), "4.00");
      await tool(page, "decimals-more");
      expect("more decimals", await text(page, "B2"), "4.000");
      await number(page, "percent");
      expect("percent", await text(page, "B2"), "400%");
      await number(page, "text");
      expect("text shows the plain value", await text(page, "B2"), "4");
      expect("text format saved", (await saved(page)).tabs[0].formats.B2, { kind: "text" });
    },
    "undo and redo cover formatting, rows, columns and tabs": async (page) => {
      await cell(page, "B2").click();
      await tool(page, "italic");
      await press(page, "Mod+z");
      expect("undo style", await cell(page, "B2").getAttribute("data-italic"), null);
      await press(page, "Mod+Shift+z");
      expect("redo style", await cell(page, "B2").getAttribute("data-italic"), "true");
      await number(page, "currency");
      expect("currency", await text(page, "B2"), "$4.00");
      await cell(page, "B2").click();
      await press(page, "Mod+z");
      expect("undo format", await text(page, "B2"), "4");
      await press(page, "Mod+Shift+z");
      expect("redo format", await text(page, "B2"), "$4.00");
      for (const [head, command, at, wanted] of [
        ['[data-row-header="3"]', "rowAbove", "B5", "=SUM(B2:B4)"],
        ['[data-row-header="3"]', "deleteRows", "B3", "=SUM(B2:B2)"],
        ['[data-col-header="A"]', "colLeft", "C4", "=SUM(C2:C3)"],
        ['[data-col-header="A"]', "deleteCols", "A4", "=SUM(A2:A3)"],
      ]) {
        await page.locator(head).click({ button: "right" });
        await page.locator(`[data-sheet-menu="${command}"]`).click();
        await page.locator('[role="menu"]').waitFor({ state: "detached" });
        expect(command, (await saved(page)).tabs[0].cells[at], wanted);
        await press(page, "Mod+z");
        expect(`undo ${command}`, (await saved(page)).tabs[0].cells.B4, "=SUM(B2:B3)");
        await press(page, "Mod+Shift+z");
        expect(`redo ${command}`, (await saved(page)).tabs[0].cells[at], wanted);
        await press(page, "Mod+z");
      }
      const names = async () => (await saved(page)).tabs.map((tab) => tab.name);
      const focus = () => cell(page, "A1").click();
      await page.locator("[data-sheet-tab-add]").click();
      expect("tab added", await names(), ["Data", "Sheet3", "Summary"]);
      await focus();
      await press(page, "Mod+z");
      expect("undo add tab", await names(), ["Data", "Summary"]);
      await page.locator('[data-sheet-tab="Data"]').dblclick();
      await page.locator("[data-sheet-tab-rename]").fill("Costs");
      await press(page, "Enter");
      await focus();
      await press(page, "Mod+z");
      expect("undo rename", await names(), ["Data", "Summary"]);
      await page.locator('[data-sheet-tab="Summary"]').click({ button: "right" });
      await page.locator('[data-sheet-tab-menu="delete"]').click();
      expect("tab deleted", await names(), ["Data"]);
      await focus();
      await press(page, "Mod+z");
      expect("undo delete tab", await names(), ["Data", "Summary"]);
      expect("its formula is back", (await saved(page)).tabs[1].cells.B1, "=Data!B4");
    },
  };
}
