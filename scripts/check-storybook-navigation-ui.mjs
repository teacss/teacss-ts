import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { launchOptions } from "./lib/browser-launch.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const base = new URL(process.argv[2] ?? "http://localhost:3000/");
const report = [];
for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch(launchOptions(type));
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const url = new URL(base);
    url.searchParams.set("path", "/story/standard-spacing--padding");
    await page.goto(url.href);
    const frame = page.frameLocator("#storybook-preview-iframe");
    await frame.getByRole("combobox", { name: "Spacing value", exact: true }).waitFor();
    const roots = page.locator('[data-nodetype="root"]');
    assert.deepEqual(await roots.evaluateAll((xs) => xs.map((x) => x.id)), ["concepts", "standard", "official", "icons"]);
    assert.deepEqual(await roots.locator('button[data-action="collapse-root"]').evaluateAll((xs) => xs.map((x) => x.getAttribute("aria-expanded"))), ["true", "true", "true", "true"]);
    const collapse = page.locator('#icons button[data-action="collapse-root"]');
    await collapse.click();
    assert.equal(await collapse.getAttribute("aria-expanded"), "false");
    await page.getByRole("button", { name: "Switch to dark appearance", exact: true }).click();
    await frame.locator('html[data-css-appearance="dark"]').waitFor();
    assert.equal(await collapse.getAttribute("aria-expanded"), "false");
    await page.getByRole("button", { name: "Show addon panel", exact: true }).click();
    await page.getByRole("tab", { name: "Code", exact: true }).click();
    await page.getByRole("button", { name: "Switch to light appearance", exact: true }).click();
    await frame.locator('html[data-css-appearance="light"]').waitFor();
    assert.equal(await page.getByRole("tab", { name: "Code", exact: true }).getAttribute("aria-selected"), "true");
    assert.equal(await collapse.getAttribute("aria-expanded"), "false");
    const search = page.locator("#storybook-explorer-searchfield");
    await search.fill("margin");
    await page.getByRole("option").filter({ hasText: "margin" }).first().waitFor();
    await search.press("ArrowDown");
    await search.press("Enter");
    await frame.getByRole("heading", { name: "margin", exact: true }).waitFor();
    await page.goBack();
    await frame.getByRole("heading", { name: "padding", exact: true }).waitFor();
    await page.getByRole("button", { name: "Go to TeaCSS introduction", exact: true }).click();
    await frame.getByRole("heading", { name: "introduce", exact: true }).first().waitFor();
    const errors = [];
    const preview = await context.newPage();
    preview.on("pageerror", (e) => errors.push(e.message));
    const theme = new URL("iframe.html", base);
    theme.searchParams.set("id", "standard-bases--theme");
    theme.searchParams.set("viewMode", "story");
    await preview.goto(theme.href);
    await preview.locator('iframe[title="light theme preview"]').first().waitFor();
    await preview.waitForTimeout(500);
    assert.deepEqual(errors, [], "Theme preview ResizeObserver errors");
    report.push({
      sourceHash: storybookSourceHash(),
      time: new Date().toISOString(),
      url: base.href,
      engine,
      version: browser.version(),
      status: "passed",
      checks: ["root order", "initial expansion", "collapse preference across globals", "panel preference across globals", "search keyboard selection", "back", "home", "theme resize"],
    });
    await context.close();
  } finally {
    await browser.close();
  }
}
mkdirSync(".cache/browser-checks", { recursive: true });
writeFileSync(`.cache/browser-checks/navigation-${base.port}.json`, JSON.stringify(report, null, 2) + "\n");
console.log(`Navigation UI: ${report.length} engines passed.`);
