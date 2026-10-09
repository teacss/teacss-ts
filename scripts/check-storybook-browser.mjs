import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const base = new URL(process.argv[2] ?? "http://localhost:3000/");
const baseline = JSON.parse(readFileSync(".storybook/navigation-baseline.json", "utf8"));
const manifest = JSON.parse(readFileSync(".storybook/coverage.generated.json", "utf8"));
const index = await (await fetch(new URL("index.json", base))).json();
const sorted = (entries) => entries.sort((a, b) => a[0].localeCompare(b[0], "en"));
assert.deepEqual(sorted(Object.values(index.entries).map(({ id, type, title, name }) => [id, type, title, name])), sorted(baseline.entries));
const serialize = (args) =>
  Object.entries(args)
    .map(([key, value]) => `${key}:${typeof value === "boolean" ? `!${value}` : value}`)
    .join(";");
function previewUrl(id, args = {}, globals = {}) {
  const url = new URL("iframe.html", base);
  url.searchParams.set("id", id);
  url.searchParams.set("viewMode", "story");
  url.searchParams.set("args", serialize(args));
  url.searchParams.set("globals", serialize(globals));
  return url.href;
}
async function poll(fn, predicate, label) {
  const limit = Date.now() + 20000;
  let value;
  do {
    value = await fn();
    if (predicate(value)) return value;
    await new Promise((resolve) => setTimeout(resolve, 50));
  } while (Date.now() < limit);
  throw new Error(`${label}: ${JSON.stringify(value)}`);
}
const report = { sourceHash: storybookSourceHash(), commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(), dirty: true, url: base.href, time: new Date().toISOString(), navigation: index.entries ? Object.keys(index.entries).length : 0, engines: [], failures: [] };
mkdirSync(".cache/browser-checks", { recursive: true });
const started = Date.now();
const browserTypes = { chromium, firefox, webkit };
const engineOption = process.argv.find((value) => value.startsWith("--engines="));
const requestedEngines = engineOption ? engineOption.slice("--engines=".length).split(",") : Object.keys(browserTypes);
for (const engine of requestedEngines) assert.ok(browserTypes[engine], `Unknown browser ${engine}`);
for (const engine of requestedEngines) {
  const type = browserTypes[engine];
  const browser = await type.launch();
  const result = { engine, version: browser.version(), pages: [], checks: [], timings: [] };
  report.engines.push(result);
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    let next = 0;
    if (!process.argv.includes("--deep-only"))
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          const page = await context.newPage();
          let errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          for (;;) {
            const row = manifest.pages[next++];
            if (!row) break;
            errors = [];
            const start = Date.now();
            try {
              await page.goto(previewUrl(row.id, row.defaultArgs), { waitUntil: "domcontentloaded" });
              await page.locator("#storybook-root").waitFor({ state: "visible", timeout: 30000 });
              await page.waitForFunction(() => document.querySelector("#storybook-root")?.textContent.trim().length > 20);
              assert.equal(await page.locator(".sb-errordisplay:visible").count(), 0, `${row.id} Storybook error`);
              if (row.form === "interactive" && row.section !== "icons") {
                await page.locator("[data-learning-workbench]").waitFor({ timeout: 20000 });
                for (const scene of row.scenes) {
                  const selector = page.getByRole("combobox", { name: "Scenario", exact: true });
                  if (await selector.count()) await selector.selectOption(scene.key);
                  await poll(
                    () => page.locator("[data-learning-workbench] [data-learning-code] pre").allTextContents(),
                    (codes) => codes.join("").length > 0,
                    `${row.id}/${scene.key} code`,
                  );
                  await poll(
                    () => page.locator("[data-learning-preview]").count(),
                    (count) => count === 1,
                    `${row.id}/${scene.key} preview ready`,
                  );
                }
              }
              if (row.section === "icons") await page.locator("[data-icon-preview]").waitFor({ timeout: 20000 });
              assert.deepEqual(errors, [], `${row.id} runtime errors`);
              result.pages.push({ id: row.id, status: "verified", scenes: row.scenes.map((scene) => scene.key), milliseconds: Date.now() - start });
            } catch (error) {
              report.failures.push({ engine, id: row.id, error: error.message });
              console.error(`${engine} ${row.id}: ${error.message}`);
            }
            if (result.pages.length % 60 === 0 && result.pages.length) console.log(`${engine}: ${result.pages.length}/${manifest.pages.length} leaves verified`);
          }
          await page.close();
        }),
      );
    const page = await context.newPage();
    async function check(name, fn) {
      try {
        await fn();
        result.checks.push({ name, status: "passed" });
      } catch (error) {
        report.failures.push({ engine, check: name, error: error.message });
        console.error(`${engine} ${name}: ${error.message}`);
      }
    }
    await check("padding real effect, code, reset and reference application", async () => {
      await page.goto(previewUrl("standard-spacing--padding"));
      await page.locator("[data-learning-code]").getByRole("button", { name: "View code", exact: true }).click();
      await poll(
        () => page.locator('[data-learning-code] [aria-label="Code listing"]').evaluate((el) => el.getBoundingClientRect().height),
        (height) => height > 120,
        "expanded code after generated styles load",
      );
      const value = page.getByRole("combobox", { name: "Spacing value", exact: true });
      await value.selectOption("8");
      const target = page.locator("[data-learning-preview] [data-learning-target]");
      await poll(
        () => target.evaluate((el) => getComputedStyle(el).padding),
        (value) => value === "32px",
        "padding 8",
      );
      await poll(
        () => page.locator("[data-learning-code] pre").allTextContents(),
        (value) => value.join("").includes('className="p:8"'),
        "usage args",
      );
      await page.getByRole("button", { name: "Reset example", exact: true }).click();
      await poll(
        () => target.evaluate((el) => getComputedStyle(el).padding),
        (value) => value === "16px",
        "reset",
      );
      await page.locator("#token-reference > summary").click();
      await page.getByRole("button", { name: "p:0", exact: true }).first().click();
      await page.getByRole("button", { name: "Apply to example", exact: true }).click();
      await poll(
        () => target.evaluate((el) => getComputedStyle(el).padding),
        (value) => value === "0px",
        "reference apply",
      );
    });
    await check("generated Inset moves within its copied positioning context", async () => {
      await page.goto(previewUrl("standard-spacing--inset"));
      const select = page.getByRole("combobox", { name: "Example value", exact: true });
      await select.waitFor();
      const options = await select.locator("option").evaluateAll((nodes) => nodes.map((node) => ({ value: node.value, token: node.textContent })));
      const target = page.locator("[data-learning-target]").first();
      const positions = [];
      for (const option of options) {
        await select.selectOption(option.value);
        await poll(
          () => target.getAttribute("class"),
          (value) => value.includes(option.token),
          "selected Inset target",
        );
        positions.push(
          await target.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const parent = element.parentElement.getBoundingClientRect();
            return { position: getComputedStyle(element).position, x: rect.x - parent.x, y: rect.y - parent.y };
          }),
        );
      }
      assert.ok(positions.every((position) => position.position === "absolute"));
      assert.notEqual(positions[0].x, positions[1].x);
      assert.notEqual(positions[0].y, positions[1].y);
      assert.notEqual(positions[0].x, positions[2].x);
      await page.getByRole("button", { name: "Reset example", exact: true }).click();
      await poll(
        () => select.inputValue(),
        (value) => value === options[0].value,
        "Inset reset",
      );
      await page.getByRole("button", { name: "View code", exact: true }).first().click();
      const listing = page.locator('[data-learning-code] [aria-label="Code listing"]');
      assert.ok((await listing.textContent()).includes("pos:relative"));
      assert.ok((await listing.textContent()).includes("pos:absolute"));
      await page.getByRole("tab", { name: "Generated CSS", exact: true }).click();
      await poll(
        () => listing.textContent(),
        (value) => value.includes("position:absolute") && value.includes("position:relative"),
        "copied positioning CSS",
      );
      await listing.focus();
      await page.keyboard.press("PageDown");
      assert.equal(await listing.evaluate((element) => document.activeElement === element), true);
    });
    await check("workbench container boundary keeps one control tree in reading order", async () => {
      await page.goto(previewUrl("standard-spacing--inset"));
      const workbench = page.locator("[data-learning-workbench]");
      for (const width of [759, 760]) {
        await workbench.evaluate((element, width) => {
          element.style.width = `${width}px`;
        }, width);
        const bounds = await workbench.evaluate((element) => {
          const inspector = element.querySelector("[data-learning-inspector]");
          const output = element.querySelector("[data-learning-output]");
          return { inspector: inspector.getBoundingClientRect().toJSON(), output: output.getBoundingClientRect().toJSON(), follows: Boolean(inspector.compareDocumentPosition(output) & Node.DOCUMENT_POSITION_FOLLOWING), controls: element.querySelectorAll('select[aria-label="Example value"]').length };
        });
        assert.equal(bounds.controls, 1);
        assert.equal(bounds.follows, true);
        assert.equal(bounds.inspector.y === bounds.output.y, width >= 760);
        if (width >= 760) assert.equal(bounds.inspector.width, 240);
      }
    });
    await check("default code teaser exposes five full lines and part of the sixth", async () => {
      await page.goto(previewUrl("official-components--table"));
      const listing = page.locator('[data-code-presentation="default"] [aria-label="Code listing"][inert]').first();
      for (const spacing of ["0.25rem", "0.1875rem", "0.3125rem"]) {
        await page.evaluate((value) => document.documentElement.style.setProperty("--spacing", value), spacing);
        const bounds = await listing.evaluate((element) => ({ height: element.getBoundingClientRect().height, line: element.querySelector("pre > span").getBoundingClientRect().height }));
        assert.ok(bounds.height > 5 * bounds.line && bounds.height < 6 * bounds.line);
      }
      assert.equal(await listing.getAttribute("tabindex"), null);
    });
    await check("invalid URL args and logical spacing context", async () => {
      await page.goto(previewUrl("standard-spacing--padding", { scene: "logical", edge: "u", value: 8, direction: "rtl", writingMode: "vertical-rl" }));
      const target = page.locator("[data-learning-preview] [data-learning-target]");
      await poll(
        () => target.evaluate((el) => getComputedStyle(el).paddingBlockStart),
        (value) => value === "32px",
        "logical block start",
      );
      await page.goto(previewUrl("standard-spacing--padding", { scene: "unknown", value: 999 }));
      await poll(
        () => page.getByRole("combobox", { name: "Spacing value", exact: true }).inputValue(),
        (value) => value === "4",
        "invalid args recovery",
      );
    });
    await check("narrow viewport has no page overflow", async () => {
      for (const id of ["standard-spacing--padding", "standard-spacing--margin", "standard-bases--condition", "standard-bases--responsive", "official-components--btn", "icons-lucide--lucide", "concepts-classes--classes-story"]) {
        for (const width of [390, 320]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(previewUrl(id, {}, { theme: "dark" }));
          await page.locator("#storybook-root").waitFor({ state: "visible" });
          await page.waitForFunction(() => document.querySelector("#storybook-root")?.textContent.length > 20);
          await new Promise((resolve) => setTimeout(resolve, 100));
          const size = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
          assert.ok(size.scroll <= size.width + 1, `${id} ${width}: ${size.scroll}`);
        }
      }
      await page.setViewportSize({ width: 1280, height: 800 });
    });
    await check("manager native Controls and dynamic Code", async () => {
      const url = new URL(base);
      url.searchParams.set("path", "/story/standard-spacing--padding");
      await page.goto(url.href);
      const frame = page.frameLocator("#storybook-preview-iframe");
      await frame.getByRole("combobox", { name: "Spacing value", exact: true }).waitFor();
      const toggle = page.getByRole("button", { name: "Show addon panel", exact: true });
      if (await toggle.count()) await toggle.click();
      else await page.keyboard.press("a");
      await page.getByRole("tab", { name: /Controls/ }).click();
      const select = page.locator("select#control-value");
      await select.selectOption("8");
      await poll(
        () => frame.getByRole("combobox", { name: "Spacing value", exact: true }).inputValue(),
        (value) => value === "8",
        "native control sync",
      );
      await page.getByRole("tab", { name: "Code", exact: true }).click();
      await poll(
        () => page.locator("[role=tabpanel]").textContent(),
        (value) => value?.includes("p:8"),
        "native dynamic code",
      );
      assert.equal(await page.getByRole("tab", { name: "Actions", exact: true }).count(), 0);
      assert.equal(await page.getByRole("tab", { name: "Interactions", exact: true }).count(), 0);
    });
    await check("sharing restores args, boolean types and registered globals", async () => {
      await page.goto(previewUrl("standard-spacing--padding", { scene: "all", value: 8 }, { theme: "dark", primary: "red", neutral: "slate" }));
      await page.getByRole("button", { name: "Share example", exact: true }).waitFor();
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: (value) => {
              window.sharedExample = value;
              return Promise.resolve();
            },
          },
        }),
      );
      await page.getByRole("button", { name: "Share example", exact: true }).click();
      const link = await poll(
        () => page.evaluate(() => window.sharedExample),
        (value) => typeof value === "string",
        "share URL",
      );
      await page.goto(link);
      const frame = page.frameLocator("#storybook-preview-iframe");
      await poll(
        () => frame.getByRole("combobox", { name: "Spacing value", exact: true }).inputValue(),
        (value) => value === "8",
        "shared manager value",
      );
      await poll(
        () => frame.locator("html").getAttribute("data-css-appearance"),
        (value) => value === "dark",
        "shared appearance",
      );
      assert.equal(await frame.locator("html").getAttribute("data-css-primary"), "red");
      assert.equal(await frame.locator("html").getAttribute("data-css-neutral"), "slate");
      await frame.getByRole("button", { name: "Reset example", exact: true }).click();
      await poll(
        () => frame.getByRole("combobox", { name: "Spacing value", exact: true }).inputValue(),
        (value) => value === "4",
        "shared reset",
      );
      assert.equal(await frame.locator("html").getAttribute("data-css-appearance"), "dark");
      await page.goto(previewUrl("standard-bases--condition", { scene: "group-state", groupActive: true }));
      await poll(
        () => page.getByRole("button", { name: "Toggle ancestor data-active", exact: true }).getAttribute("aria-pressed"),
        (value) => value === "true",
        "boolean URL restore",
      );
    });
    await check("persistent reference selection and keyboard return", async () => {
      await page.goto(previewUrl("standard-spacing--padding"));
      await page.locator("#token-reference > summary").click();
      await page.getByRole("button", { name: "p:0", exact: true }).first().click();
      const search = page.locator("#token-reference input[type=search]");
      await search.fill("no-matching-token");
      await page.getByText("Selected token is outside the current filter.", { exact: true }).waitFor();
      await page.getByRole("button", { name: "Close details", exact: true }).click();
      assert.equal(await search.evaluate((el) => el === document.activeElement), true);
    });
    await check("icon current rule and rejected clipboard feedback", async () => {
      await page.goto(previewUrl("icons-lucide--lucide"));
      await page.locator("[data-icon-preview]").waitFor();
      await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } }));
      await page.getByRole("button", { name: "Copy class", exact: true }).click();
      await page.getByText("Copy failed. Select the displayed text to copy manually.", { exact: true }).waitFor();
      const style = await page.locator("[data-icon-preview-css]").textContent();
      assert.ok(style.includes("mask") || style.includes("background-image"));
    });
    await context.close();
  } finally {
    await browser.close();
  }
  console.log(`${engine}: ${result.pages.length} leaves, ${result.checks.length} deep checks; cumulative failures ${report.failures.length}`);
}
report.milliseconds = Date.now() - started;
const path = `.cache/browser-checks/${process.argv.includes("--deep-only") ? "shared-deep" : "storybook"}-${base.port || "default"}${engineOption ? `-${requestedEngines.join("-")}` : ""}.json`;
writeFileSync(path, JSON.stringify(report, null, 2) + "\n");
console.log(`Storybook evidence: ${path}`);
if (report.failures.length) {
  for (const failure of report.failures) console.error(JSON.stringify(failure));
  process.exitCode = 1;
}
