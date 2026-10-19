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
    await page.evaluate(() => {
      const schedule = window.setTimeout.bind(window);
      const cancel = window.clearTimeout.bind(window);
      window.spinnerTimers = new Set();
      window.setTimeout = (callback, delay, ...args) => {
        const timer = schedule(() => {
          window.spinnerTimers.delete(timer);
          callback(...args);
        }, delay);
        if (delay === 500) window.spinnerTimers.add(timer);
        return timer;
      };
      window.clearTimeout = (timer) => {
        window.spinnerTimers.delete(timer);
        cancel(timer);
      };
    });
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
      }));
    const waitStatus = (text) => page.getByRole("status").filter({ hasText: text }).waitFor();
    const before = await state();
    assert.equal(await spinner.count(), 0, "idle has no spinner");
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
    assert.equal(pending.labelOpacity, "1", "label remains visible before the spinner threshold");
    result.checks.push("Synchronous duplicate pointer/keyboard guard and immediate busy/disabled state retain focus and visible label");
    await page.clock.runFor(499);
    assert.equal(await spinner.count(), 0, "no spinner at 499ms");
    await page.evaluate(() => window.requests[0].resolve());
    await waitStatus("Changes saved.");
    await page.clock.runFor(1);
    assert.equal(await spinner.count(), 0, "fast completion never flashes a spinner");
    assert.equal(await page.evaluate(() => window.spinnerTimers.size), 0, "fast completion clears the timer");
    assert.equal((await state()).width, before.width);
    result.checks.push("499ms fast completion clears the timer without mounting a spinner or changing width");

    await button.click();
    await page.clock.runFor(499);
    assert.equal(await spinner.count(), 0);
    await page.clock.runFor(1);
    await spinner.waitFor();
    const slow = await state();
    assert.equal(slow.label, "Save changes", "accessible label survives spinner mount");
    assert.equal(slow.labelPosition, "static", "ordinary label remains in flow");
    assert.equal(slow.labelOpacity, "0");
    assert.equal(slow.width, before.width, "spinner does not resize the button");
    assert.equal(await spinner.getAttribute("aria-hidden"), "true");
    result.checks.push("Spinner mounts at 500ms while the ordinary label stays in flow, accessible and width-stable");
    await page.evaluate(() => window.requests[1].reject(new Error("Network unavailable")));
    await waitStatus("could not be saved");
    assert.equal(await spinner.count(), 0);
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
      assert.equal(await page.evaluate(() => window.spinnerTimers.size), 0, "unmount clears the spinner timer");
      await page.evaluate(() => window.mount());
      await button.click();
      await page.evaluate(({ index, settle }) => window.requests[index][settle](settle === "reject" ? new Error("Late failure") : undefined), { index, settle });
      assert.equal((await state()).busy, "true", "stale completion cannot overwrite the next request");
      await page.clock.runFor(500);
      await spinner.waitFor();
      await page.evaluate(() => window.requests.at(-1).resolve());
      await waitStatus("Changes saved.");
    }
    result.checks.push("Unmount aborts and clears timers; late resolve/reject cannot overwrite a new request");
    await page.evaluate(() => window.demo());
    await page.getByRole("combobox", { name: "Simulated response" }).selectOption("fast");
    await button.click();
    await page.clock.runFor(200);
    await waitStatus("Changes saved.");
    assert.equal(await spinner.count(), 0, "copyable complete demo handles fast success");
    assert.deepEqual(errors, []);
    result.checks.push("Complete copied demo handles fast success with no page errors");
    result.passed = true;
    console.log(`${name}: copied loading example passed timing, duplicate activation, retry, cleanup, accessible label and width checks.`);
  } catch (error) {
    result.error = String(error);
    throw error;
  } finally {
    report.passed = report.engines.length === requested.length && report.engines.every((engine) => engine.passed);
    writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
    await browser.close();
  }
}
