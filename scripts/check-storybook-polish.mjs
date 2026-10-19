import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { launchOptions } from "./lib/browser-launch.mjs";
import { checkComponentBoundaries } from "./storybook-boundary-checks.mjs";
import { checkDensePresentation } from "./storybook-dense-checks.mjs";
import { checkDocumentationDesign, checkReviewRegressions, checkStorybookChrome } from "./storybook-design-checks.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const base = new URL(process.argv[2] ?? "http://localhost:3110");
const report = { sourceHash: storybookSourceHash(), time: new Date().toISOString(), url: base.href, engines: [] };
const preview = (id, globals = "") => {
  const url = new URL("iframe.html", base);
  url.searchParams.set("id", id);
  url.searchParams.set("viewMode", "story");
  if (globals) url.searchParams.set("globals", globals);
  return url.href;
};
async function waitForValue(locator, property, expected) {
  const started = Date.now();
  while (Date.now() - started < 5000) {
    if ((await locator.evaluate((el, property) => getComputedStyle(el).getPropertyValue(property), property)) === expected) return;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  throw new Error(`${property} did not become ${expected}`);
}

for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch(launchOptions(type));
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(preview("standard-spacing--padding"));
    const workbench = page.locator("[data-learning-workbench]");
    const target = workbench.locator("[data-learning-target]");
    await workbench.getByRole("combobox", { name: "Spacing value", exact: true }).waitFor();
    await waitForValue(target, "padding", "16px");
    assert.equal(await workbench.locator("[data-learning-token]").innerText(), "p:4");
    assert.equal(await workbench.locator("[data-learning-measurement] dt").innerText(), "padding");
    assert.equal(await workbench.locator("[data-learning-measurement] dd").innerText(), "16px");
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const appearance of ["light", "dark"]) {
      for (const surface of ["hairline", "layered"]) {
        const actual = await page.evaluate(
          ({ appearance, surface }) => {
            const root = document.documentElement;
            root.setAttribute("data-css-appearance", appearance);
            root.setAttribute("data-css-surface", surface);
            const color = (step) => {
              const probe = document.createElement("span");
              probe.style.backgroundColor = `var(--color-neutral-${step})`;
              document.body.append(probe);
              const value = getComputedStyle(probe).backgroundColor;
              probe.remove();
              return value;
            };
            const shell = getComputedStyle(document.querySelector("[data-site-section]"));
            const panel = getComputedStyle(document.querySelector("[data-learning-workbench]"));
            const actions = [...document.querySelectorAll("[data-learning-actions] button")].map((button) => {
              const style = getComputedStyle(button);
              return { background: style.backgroundColor, border: style.borderTopColor };
            });
            return {
              page: shell.backgroundColor,
              panel: panel.backgroundColor,
              border: panel.borderTopColor,
              borderWidth: panel.borderTopWidth,
              actions,
              colors: Object.fromEntries([100, 150, 200, 500, 600].map((step) => [step, color(step)])),
            };
          },
          { appearance, surface },
        );
        assert.equal(actual.page, actual.colors[surface === "hairline" ? 100 : 150], `${appearance} ${surface}: page material`);
        assert.equal(actual.panel, actual.colors[100], `${appearance} ${surface}: panel material`);
        assert.equal(actual.borderWidth, "1px", "Surface styles preserve panel geometry");
        assert.equal(actual.border, surface === "hairline" ? actual.colors[500] : "rgba(0, 0, 0, 0)");
        for (const action of actual.actions) {
          assert.equal(action.background, "rgba(0, 0, 0, 0)", "Toolbar actions use minimal emphasis in both surface styles");
          assert.equal(action.border, "rgba(0, 0, 0, 0)");
        }
      }
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-css-appearance", "light");
      document.documentElement.removeAttribute("data-css-surface");
    });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const listing = workbench.locator('[aria-label="Code listing"]');
    const disclosure = workbench.locator("[data-code-disclosure]");
    assert.equal(await disclosure.getAttribute("aria-expanded"), "false");
    assert.equal(await listing.isVisible(), false);
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: (value) => {
            window.collapsedCopy = value;
            return Promise.resolve();
          },
        },
      }),
    );
    await workbench.getByRole("button", { name: "Copy code", exact: true }).click();
    await page.waitForFunction(() => typeof window.collapsedCopy === "string");
    assert.match(await page.evaluate(() => window.collapsedCopy), /className="p:4"/, "Collapsed code still copies the complete snippet");
    const usage = workbench.getByRole("tab", { name: "Usage code", exact: true });
    const css = workbench.getByRole("tab", { name: "Generated CSS", exact: true });
    assert.equal(await usage.getAttribute("aria-selected"), "true");
    await usage.focus();
    await usage.press("ArrowRight");
    assert.equal(await css.evaluate((el) => el === document.activeElement), true);
    assert.equal(await css.getAttribute("aria-selected"), "true");
    assert.equal(await listing.isVisible(), false, "Switching tabs keeps code collapsed");
    await disclosure.click();
    assert.equal(await disclosure.getAttribute("aria-expanded"), "true");
    assert.match(await workbench.getByRole("tabpanel", { name: "Generated CSS", exact: true }).innerText(), /padding/);
    await css.press("Home");
    assert.equal(await usage.evaluate((el) => el === document.activeElement), true);
    assert.match(await workbench.getByRole("tabpanel", { name: "Usage code", exact: true }).innerText(), /className="p:4"/);
    await disclosure.click();
    assert.equal(await listing.isVisible(), false);
    await disclosure.click();
    const value = workbench.getByRole("combobox", { name: "Spacing value", exact: true });
    await value.selectOption("8");
    await waitForValue(target, "padding", "32px");
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } }));
    await workbench.getByRole("button", { name: "Share example", exact: true }).click();
    const link = workbench.getByRole("textbox", { name: "Example link", exact: true });
    await link.waitFor();
    assert.match(await link.inputValue(), /value%3A8/);
    await link.focus();
    assert.equal(await link.evaluate((el) => el.selectionEnd - el.selectionStart), (await link.inputValue()).length);
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } }));
    await workbench.getByRole("button", { name: "Share example", exact: true }).click();
    await workbench.getByText("Link copied", { exact: true }).waitFor();
    assert.equal(await link.count(), 0);
    await workbench.getByRole("button", { name: "Reset example", exact: true }).click();
    await waitForValue(target, "padding", "16px");
    await workbench.getByRole("button", { name: "Reset example", exact: true }).click();
    await page.waitForFunction(() => document.querySelector("[data-learning-measurement] dd")?.textContent === "16px");
    await workbench.getByRole("combobox", { name: "Scenario", exact: true }).selectOption("physical");
    await workbench.getByRole("combobox", { name: "Physical edge", exact: true }).selectOption("r");
    await value.selectOption("8");
    await waitForValue(target, "padding-right", "32px");
    await workbench.getByRole("combobox", { name: "Scenario", exact: true }).selectOption("logical");
    await workbench.getByRole("combobox", { name: "Logical edge", exact: true }).selectOption("u");
    await workbench.getByRole("combobox", { name: "Text direction", exact: true }).selectOption("rtl");
    await workbench.getByRole("combobox", { name: "Writing mode", exact: true }).selectOption("vertical-rl");
    await value.selectOption("8");
    await waitForValue(target, "padding-block-start", "32px");
    assert.equal(await workbench.locator("[data-learning-measurement] dt").innerText(), "padding-block-start");
    const manager = new URL(base);
    manager.searchParams.set("path", "/story/standard-backgrounds--background-color");
    await page.goto(manager.href);
    const frame = page.frameLocator("#storybook-preview-iframe");
    await frame.getByRole("combobox", { name: "Example value", exact: true }).waitFor();
    await page.getByRole("button", { name: "Switch to dark appearance", exact: true }).click();
    await frame.locator('html[data-css-appearance="dark"]').waitFor();
    const background = await frame.locator("[data-learning-target]").evaluate((el) => getComputedStyle(el).backgroundColor);
    const measuredColor = frame.locator("[data-learning-measurement] dd").first();
    const colorStarted = Date.now();
    while ((await measuredColor.innerText()) !== background && Date.now() - colorStarted < 5000) await page.waitForTimeout(30);
    assert.equal(await frame.locator("[data-learning-measurement] dd").first().innerText(), background, "Computed color follows globals");
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const id of ["standard-spacing--padding", "standard-spacing--margin", "standard-bases--condition", "official-components--btn", "concepts-classes--classes-story"]) {
        await page.goto(preview(id, "theme:dark;primary:blue;neutral:gray"));
        await page.locator("[data-learning-workbench] [data-learning-preview]").waitFor();
        await page.locator("[data-learning-code]").getByRole("button", { name: "View code", exact: true }).click();
        await page.waitForFunction(() => document.querySelector('[data-code-presentation="learning"] [aria-label="Code listing"]')?.getBoundingClientRect().height > 50);
        if (width === 320 && id === "standard-spacing--padding") {
          await page.evaluate(() => {
            Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } });
            document.execCommand = () => false;
          });
          await page.locator("[data-learning-code]").getByRole("button", { name: "Copy code", exact: true }).click();
          await page.getByText("Select the code to copy it manually.", { exact: true }).waitFor();
          const toolbar = await page
            .locator('[data-code-presentation="learning"] > div')
            .first()
            .evaluate((el) => [el.clientWidth, el.scrollWidth]);
          assert.ok(toolbar[1] <= toolbar[0] + 1, `${engine}: code failure toolbar fits: ${toolbar}`);
        }
        const size = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth]);
        assert.ok(size[1] <= size[0] + 1, `${engine} ${id} ${width}: ${size}`);
        assert.equal(await page.locator('[data-learning-code-tabs] [aria-selected="true"]').count(), 1);
      }
    }
    const boundaries = await checkComponentBoundaries(page, base);
    const design = await checkDocumentationDesign(page, base);
    const dense = await checkDensePresentation(page, base);
    const chrome = await checkStorybookChrome(page, base);
    const review = await checkReviewRegressions(page, base);
    assert.deepEqual(errors, []);
    report.engines.push({
      engine,
      dense,
      boundaries,
      design,
      chrome,
      review,
      version: browser.version(),
      status: "passed",
      checks: [
        "utility and targeted computed value",
        "code defaults collapsed and toggles without changing tab state",
        "keyboard code tabs and real panel",
        "copy rejection and retry",
        "manual link selection",
        "reset including unchanged defaults",
        "computed color follows globals",
        "hairline and layered page/panel materials in both appearances",
        "toolbar actions retain minimal emphasis across surface styles",
        "physical edge",
        "logical RTL and writing mode",
        "390/320 dark blue palette across five pages",
        "code copy failure toolbar at 320px",
      ],
    });
    await page.close();
  } finally {
    await browser.close();
  }
}
mkdirSync(".cache/browser-checks", { recursive: true });
writeFileSync(`.cache/browser-checks/polish-${base.port}.json`, JSON.stringify(report, null, 2) + "\n");
console.log(`Learning polish: ${report.engines.length} engines passed.`);
