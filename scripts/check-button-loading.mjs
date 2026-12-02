import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { launchOptions } from "./lib/browser-launch.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

mkdirSync(".cache/browser-checks", { recursive: true });
execFileSync(
  "bun",
  [
    "-e",
    `
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial } from "@teacss/preset-official";
import { learningCode } from "@teacss/storybooks/learning";
import { Btn } from "./stories/official/components/btn.stories.tsx";
const definition = Btn.meta.input.parameters.learning;
const source = learningCode(definition, {scene: "loading"});
await Bun.write(".cache/browser-checks/copied-button-loading.tsx", source);
await Bun.write(".cache/browser-checks/button-loading-entry.tsx", \`
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { SaveChanges, ButtonLoading } from "./copied-button-loading";
const root = createRoot(document.getElementById("app"));
window.requests = [];
window.mount = () => flushSync(() => root.render(<SaveChanges save={signal => new Promise((resolve, reject) => window.requests.push({resolve, reject, signal}))} />));
window.remove = () => flushSync(() => root.render(null));
window.demo = () => flushSync(() => root.render(<ButtonLoading />));
window.mount();
\`);
const build = await Bun.build({entrypoints:[".cache/browser-checks/button-loading-entry.tsx"], target:"browser"});
if (!build.success) throw new Error(String(build.logs));
const generator = await createGenerator({presets:[presetStandard(), presetOfficial()]});
const {css} = await generator.generate(definition.scenes.loading.tokens({}));
await Bun.write(".cache/browser-checks/button-loading.json", JSON.stringify({css, script: await build.outputs[0].text()}));
`,
  ],
  { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
);
const fixture = JSON.parse(readFileSync(".cache/browser-checks/button-loading.json", "utf8"));
const requested = process.argv[2]?.split(",") ?? ["chromium", "firefox", "webkit"];
const report = { sourceHash: storybookSourceHash(), time: new Date().toISOString(), passed: false, engines: [] };
const reportPath = ".cache/browser-checks/button-loading-report.json";
for (const name of requested) {
  const engine = { chromium, firefox, webkit }[name];
  assert.ok(engine, `Unknown engine: ${name}`);
  const browser = await engine.launch(launchOptions(engine));
  const result = { name, version: browser.version(), passed: false, checks: [] };
  report.engines.push(result);
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.clock.install({ time: new Date(0) });
    await page.clock.pauseAt(new Date(1000));
    await page.setContent(`<html><head><style>${fixture.css}</style></head><body><div id="app"></div></body></html>`);
    await page.addScriptTag({ content: fixture.script });
    const button = page.getByRole("button", { name: "Save changes", exact: true });
    const spinner = page.locator(".btn-spinner");
    const state = () =>
      button.evaluate((node) => ({
        busy: node.getAttribute("aria-busy"),
        disabled: node.getAttribute("aria-disabled"),
        nativeDisabled: node.disabled,
        focused: node === document.activeElement,
        width: node.getBoundingClientRect().width,
        label: node.children[0].textContent,
        labelPosition: getComputedStyle(node.children[0]).position,
        labelOpacity: getComputedStyle(node.children[0]).opacity,
        spinner: getComputedStyle(node.children[1]).visibility,
      }));
    const realWait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const waitStatus = (text) => page.getByRole("status").filter({ hasText: text }).waitFor();
    const before = await state();
    assert.equal(await spinner.count(), 1, "the spinner stays mounted");
    assert.equal(before.spinner, "hidden", "idle hides the spinner");
    await button.focus();
    await page.evaluate(() => {
      const button = document.querySelector("button");
      button.click();
      button.click();
    });
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    assert.equal(await page.evaluate(() => window.requests.length), 1, "same-turn pointer and keyboard activation start one request");
    const pending = await state();
    assert.equal(pending.busy, "true");
    assert.equal(pending.disabled, "true");
    assert.equal(pending.nativeDisabled, false);
    assert.equal(pending.focused, true, "busy button retains focus");
    assert.equal(pending.labelOpacity, "1", "label remains visible while busy");
    assert.equal(pending.spinner, "hidden", "the spinner waits before it shows");
    assert.equal(pending.width, before.width, "busy does not resize the button");
    result.checks.push("Synchronous duplicate pointer/keyboard guard and immediate busy/disabled state retain focus, width and visible label");
    await realWait(200);
    assert.equal((await state()).spinner, "hidden", "no spinner at 200ms");
    await page.evaluate(() => window.requests[0].resolve());
    await waitStatus("Changes saved.");
    const fast = await state();
    assert.equal(fast.spinner, "hidden", "fast completion never shows the spinner");
    assert.equal(fast.width, before.width);
    result.checks.push("Fast completion never shows the spinner or changes width");

    await button.click();
    const started = Date.now();
    await realWait(200);
    assert.equal((await state()).spinner, "hidden", "no spinner at 200ms");
    while ((await state()).spinner !== "visible") {
      assert.ok(Date.now() - started < 3000, "the spinner shows while still busy");
      await realWait(25);
    }
    assert.ok(Date.now() - started >= 450, "the spinner waits about 500ms");
    const slow = await state();
    assert.equal(slow.label, "Save changes", "accessible label stays beside the spinner");
    assert.equal(slow.labelPosition, "static", "ordinary label remains in flow");
    assert.equal(slow.labelOpacity, "1");
    assert.equal(slow.width, before.width, "spinner does not resize the button");
    assert.equal(await spinner.getAttribute("aria-hidden"), "true");
    result.checks.push("Spinner shows about 500ms after busy while the label stays visible, in flow and width-stable");
    await page.evaluate(() => window.requests[1].reject(new Error("Network unavailable")));
    await waitStatus("could not be saved");
    assert.equal((await state()).spinner, "hidden", "the spinner hides when busy ends");
    assert.equal((await state()).disabled, "false", "failure permits retry");
    await button.click();
    assert.equal(await page.evaluate(() => window.requests.length), 3);
    await page.evaluate(() => window.requests[2].resolve());
    await waitStatus("Changes saved.");
    assert.equal((await state()).width, before.width, "error and retry preserve width");
    result.checks.push("Failure permits retry and successful retry preserves width");

    for (const settle of ["resolve", "reject"]) {
      await button.click();
      const index = await page.evaluate(() => window.requests.length - 1);
      await page.evaluate(() => window.remove());
      assert.equal(await page.evaluate((index) => window.requests[index].signal.aborted, index), true, "unmount aborts the request");
      await page.evaluate(() => window.mount());
      await button.click();
      await page.evaluate(({ index, settle }) => window.requests[index][settle](settle === "reject" ? new Error("Late failure") : undefined), { index, settle });
      assert.equal((await state()).busy, "true", "stale completion cannot overwrite the next request");
      await page.evaluate(() => window.requests.at(-1).resolve());
      await waitStatus("Changes saved.");
    }
    result.checks.push("Unmount aborts the request; late resolve/reject cannot overwrite a new request");
    await page.evaluate(() => window.demo());
    await page.getByRole("combobox", { name: "Simulated response" }).selectOption("fast");
    await button.click();
    await page.clock.runFor(200);
    await waitStatus("Changes saved.");
    assert.equal((await state()).spinner, "hidden", "copyable complete demo handles fast success");
    assert.deepEqual(errors, []);
    result.checks.push("Complete copied demo handles fast success with no page errors");
    result.passed = true;
    console.log(`${name}: copied loading example passed delay, duplicate activation, retry, cleanup, accessible label and width checks.`);
  } catch (error) {
    result.error = String(error);
    throw error;
  } finally {
    report.passed = report.engines.length === requested.length && report.engines.every((engine) => engine.passed);
    writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
    await browser.close();
  }
}
