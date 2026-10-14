import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { learningCode } from "@teacss/storybooks/learning";
import { chromium, firefox, webkit } from "playwright";
import { contextualDefinition } from "../stories/standard/_learning/contextual.tsx";
import { launchOptions } from "./lib/browser-launch.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const base = new URL(process.argv[2] ?? "http://localhost:3110/");
const label = process.argv[3] ?? "dev";
assert.match(label, /^[a-z0-9-]+$/);
const requested = (process.argv[4] ?? "firefox,webkit").split(",");
const types = { chromium, firefox, webkit };
for (const engine of requested) assert.ok(types[engine], `Unknown browser ${engine}`);
const output = `.cache/browser-checks/contextual-${label}.json`;
const report = { sourceHash: storybookSourceHash(), url: base.href, commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(), time: new Date().toISOString(), engines: [], failures: [] };
mkdirSync(".cache/browser-checks", { recursive: true });
const consumerDirectory = `.cache/browser-checks/contextual-consumers-${label}`;
mkdirSync(consumerDirectory, { recursive: true });
const consumerGenerator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
const consumerFixtures = [];
for (const [name, category, property, args] of [
  ["flex-writing", "flexbox", "flex-direction", { scene: "writing-context", flexDirection: "row-reverse", textDirection: "rtl", writingMode: "vertical-rl" }],
  ["child-hover", "bases", "condition", { scene: "target-hover", targetOwner: "child" }],
  ["root-language", "bases", "condition", { scene: "root-language", rootLanguage: "zh-CN" }],
  ["container", "bases", "responsive", { scene: "container", containerWidth: 440 }],
  ["animation", "animations", "animation-duration", { scene: "exact-time", durationValue: "two-seconds", animationPaused: false }],
]) {
  const definition = contextualDefinition(category, property);
  assert.ok(definition);
  const source = learningCode(definition, args);
  // These selected snippets consist solely of host markup and string attributes.
  // Reject JSX requiring execution instead of silently dropping its behavior.
  assert.doesNotMatch(source, /<\/?[A-Z]|=\{|\bon[A-Z]\w*=/, `${name}: unsupported consumer JSX`);
  const markup = source.replace(/\bclassName=/g, "class=");
  const tokens = [...markup.matchAll(/\bclass="([^"]*)"/g)].flatMap((match) => match[1].split(/\s+/));
  const generated = await consumerGenerator.generate(tokens.join(" "), { preflights: true });
  assert.ok(generated.css);
  const style = `<style>${generated.css.replaceAll(/<\/style/gi, "<\\/style")}</style>`;
  const html = `<!doctype html>${markup.startsWith("<html ") ? markup.replace('<link rel="stylesheet" href="./generated.css">', style) : `<html lang="en"><head>${style}</head><body>${markup}</body></html>`}`;
  const path = `${consumerDirectory}/${name}.html`;
  if (!existsSync(path) || readFileSync(path, "utf8") !== html) writeFileSync(path, html);
  consumerFixtures.push({ name, source, tokens, cssBytes: Buffer.byteLength(generated.css), html, path });
}

function preview(id, args = {}, globals = {}) {
  const url = new URL("iframe.html", base);
  const serialize = (values) =>
    Object.entries(values)
      .map(([key, value]) => `${key}:${typeof value === "boolean" ? `!${value}` : value}`)
      .join(";");
  url.searchParams.set("id", id);
  url.searchParams.set("viewMode", "story");
  url.searchParams.set("args", serialize(args));
  url.searchParams.set("globals", serialize(globals));
  return url.href;
}

async function poll(read, accept, message) {
  const deadline = Date.now() + 20000;
  let last;
  do {
    last = await read();
    if (accept(last)) return last;
    await new Promise((resolve) => setTimeout(resolve, 50));
  } while (Date.now() < deadline);
  throw new Error(`${message}: ${JSON.stringify(last)}`);
}

for (const engine of requested) {
  const browser = await types[engine].launch(launchOptions(types[engine], { headless: true }));
  const result = { engine, version: browser.version(), checks: [], support: [] };
  report.engines.push(result);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
  const page = await context.newPage();
  let errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const target = () => page.locator("[data-learning-preview] [data-learning-target]").first();
  const select = async (name, value) => {
    await page.getByRole("combobox", { name, exact: true }).selectOption(String(value));
  };
  async function enter(id, args = {}, globals = {}) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(preview(id, args, globals), { waitUntil: "domcontentloaded" });
    await page.locator(`[data-learning-workbench="${id}"]`).waitFor();
    // Initial Args normalization can still replace the first rendered workbench.
    await page.waitForLoadState("networkidle");
    await page.locator("[data-learning-code]").getByRole("button", { name: "View code", exact: true }).click();
    await page.locator("[data-learning-code] pre").waitFor();
  }
  async function check(id, title, run) {
    const check = { id, title, url: "", status: "running", assertions: [], details: [] };
    errors = [];
    const equal = (description, actual, expected) => {
      const assertion = { description, actual, expected, passed: false };
      check.assertions.push(assertion);
      assert.deepEqual(actual, expected, description);
      assertion.passed = true;
    };
    try {
      await run(equal, check.details);
      equal("No browser runtime errors", errors, []);
      check.status = "passed";
    } catch (error) {
      check.status = "failed";
      check.error = error.message;
      report.failures.push({ engine, id, error: error.message });
    }
    check.url = page.url();
    result.checks.push(check);
    writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`${engine} ${id}: ${check.status} (${check.assertions.length} assertions)`);
  }
  try {
    await check("CTX-02", "Flex direction, writing context and parent prerequisites", async (equal, details) => {
      await enter("standard-flexbox--flex-direction", { scene: "writing-context", flexDirection: "row", textDirection: "ltr", writingMode: "horizontal-tb" });
      for (const direction of ["ltr", "rtl"]) {
        await select("Text direction", direction);
        await poll(
          () => target().evaluate((el) => getComputedStyle(el).direction),
          (value) => value === direction,
          "direction Args",
        );
        for (const writing of ["horizontal-tb", "vertical-rl"]) {
          await select("Writing mode", writing);
          await poll(
            () => target().evaluate((el) => getComputedStyle(el).writingMode),
            (value) => value === writing,
            "writing-mode Args",
          );
          for (const flexDirection of ["row", "row-reverse", "column", "column-reverse"]) {
            await select("Flex direction", flexDirection);
            await poll(
              () => target().evaluate((el) => getComputedStyle(el).flexDirection),
              (value) => value === flexDirection,
              "flex direction Args",
            );
            const geometry = await target().evaluate((el) => ({ display: getComputedStyle(el).display, children: [...el.children].map((child) => ({ text: child.textContent, x: child.getBoundingClientRect().x, y: child.getBoundingClientRect().y })) }));
            const row = flexDirection.startsWith("row");
            const vertical = writing === "vertical-rl";
            const axis = row !== vertical ? "x" : "y";
            let increasing = row ? direction === "ltr" : !vertical;
            if (flexDirection.endsWith("reverse")) increasing = !increasing;
            const movement = geometry.children[2][axis] - geometry.children[0][axis];
            equal(`${direction}/${writing}/${flexDirection}: actual child positions follow the main axis`, increasing ? movement > 0 : movement < 0, true);
            equal(
              `${direction}/${writing}/${flexDirection}: DOM order`,
              geometry.children.map((child) => child.text),
              ["1", "2", "3"],
            );
            details.push({ direction, writing, flexDirection, axis, movement });
          }
        }
      }
      await select("Scenario", "non-flex");
      await poll(
        () => target().evaluate((el) => getComputedStyle(el).display),
        (value) => value === "block",
        "non-flex scene",
      );
      await select("Flex direction", "row-reverse");
      const positions = await target().evaluate((el) => [...el.children].map((child) => child.getBoundingClientRect().y));
      equal("Block parent keeps vertical source order", positions[0] < positions[1] && positions[1] < positions[2], true);
      await page.getByRole("button", { name: "Reset example", exact: true }).click();
      await poll(
        () => page.getByRole("combobox", { name: "Scenario", exact: true }).inputValue(),
        (value) => value === "direction",
        "page reset",
      );
      equal("Reset removes writing-context controls", await page.getByRole("combobox", { name: "Text direction", exact: true }).count(), 0);
    });

    await check("CTX-03", "Real pointer hover ownership and native keyboard focus", async (equal, details) => {
      await enter("standard-bases--condition");
      await page.mouse.move(0, 0);
      const base = await target().evaluate((el) => getComputedStyle(el).color);
      await target().hover();
      equal("Real hover changes subject color", (await target().evaluate((el) => getComputedStyle(el).color)) !== base, true);
      await select("Condition state", "focus-visible");
      await page.getByRole("button", { name: "Use Tab to focus this button", exact: true }).waitFor();
      await page.getByRole("combobox", { name: "Condition state", exact: true }).focus();
      await page.keyboard.press("Tab");
      equal("Real Tab produces native focus-visible", await target().evaluate((el) => el.matches(":focus-visible")), true);
      await select("Scenario", "target-hover");
      await page.getByRole("combobox", { name: "Hover owner", exact: true }).waitFor();
      const colors = () =>
        target()
          .locator("li")
          .evaluateAll((items) => items.map((el) => getComputedStyle(el).color));
      await page.mouse.move(0, 0);
      const original = await colors();
      await target().locator("li").first().hover();
      const child = await colors();
      equal("Child-owned hover only changes the hovered child", [child[0] !== original[0], child[1] === original[1]], [true, true]);
      await select("Hover owner", "subject");
      await poll(
        () => target().getAttribute("class"),
        (value) => value.includes("li@hover"),
        "subject owner Args",
      );
      await target().hover({ position: { x: 5, y: 5 } });
      const subject = await colors();
      equal(
        "Pointer in parent padding changes both children",
        subject.map((color, index) => color !== original[index]),
        [true, true],
      );
      await page.mouse.move(0, 0);
      equal("Leaving the parent restores both children", await colors(), original);
      details.push({ original, child, subject });
    });

    await check("CTX-04", "Keyboard ancestor state and AND media conditions", async (equal, details) => {
      await enter("standard-bases--condition", { scene: "group-state", groupActive: false });
      const before = await target().evaluate((el) => getComputedStyle(el).backgroundColor);
      await page.getByRole("button", { name: "Toggle ancestor data-active", exact: true }).focus();
      await page.keyboard.press("Space");
      await poll(
        () => page.locator("[data-learning-container]").getAttribute("data-active"),
        (value) => value === "",
        "group Args",
      );
      equal("Ancestor state changes real child background", (await target().evaluate((el) => getComputedStyle(el).backgroundColor)) !== before, true);
      await select("Scenario", "combined");
      await poll(
        () => target().getAttribute("class"),
        (value) => value.includes("@group-hover"),
        "combined scene",
      );
      await page.mouse.move(0, 0);
      const unhovered = await target().evaluate((el) => getComputedStyle(el).backgroundColor);
      const values = [];
      for (const width of [1023, 1024]) {
        await page.setViewportSize({ width, height: 900 });
        await target().hover();
        values.push(await target().evaluate((el) => ({ width: innerWidth, color: getComputedStyle(el).backgroundColor, self: el.matches(":hover"), ancestor: el.parentElement.matches(":hover") })));
      }
      equal("Media condition changes effect at 1024px", values[0].color !== values[1].color, true);
      equal(
        "Both native hover states match in each sample",
        values.map((value) => value.self && value.ancestor),
        [true, true],
      );
      await page.locator("[data-learning-container]").hover({ position: { x: 5, y: 5 } });
      equal("Ancestor-only hover is insufficient", await target().evaluate((el) => ({ color: getComputedStyle(el).backgroundColor, self: el.matches(":hover"), ancestor: el.parentElement.matches(":hover") })), { color: unhovered, self: false, ancestor: true });
      details.push(...values);
    });

    await check("CTX-05", "Isolated root language and theme context", async (equal, details) => {
      await enter("standard-bases--condition", { scene: "root-language", rootLanguage: "zh-CN" });
      const read = () =>
        page.evaluate(() => {
          const frame = document.querySelector('iframe[title="Isolated root language sample"]');
          const doc = frame?.contentDocument;
          const target = doc?.querySelector("[data-learning-language-target]");
          return target
            ? {
                language: doc.documentElement.lang,
                localLanguage: target.lang,
                outerLanguage: document.documentElement.lang,
                padding: frame.contentWindow.getComputedStyle(target).padding,
                background: frame.contentWindow.getComputedStyle(target).backgroundColor,
                neutralColor: frame.contentWindow.getComputedStyle(doc.documentElement).getPropertyValue("--color-neutral-100").trim(),
                outerNeutralColor: getComputedStyle(document.documentElement).getPropertyValue("--color-neutral-100").trim(),
                theme: doc.documentElement.getAttribute("data-css-appearance"),
                neutral: doc.documentElement.getAttribute("data-css-neutral"),
              }
            : null;
        });
      const original = await page.evaluate(() => document.documentElement.lang);
      for (const language of ["zh-CN", "zh-cn", "zh", "zh-Hans", "en"]) {
        await select("Root language", language);
        const value = await poll(read, (value) => value?.language === language, "isolated document ready");
        equal(`${language}: complete root tag controls padding`, value.padding, ["zh-CN", "zh-cn"].includes(language) ? "40px" : "16px");
        equal(`${language}: local lang does not replace root and outer lang is unchanged`, [value.localLanguage, value.outerLanguage], ["en", original]);
        details.push(value);
      }
      await enter("standard-bases--condition", { scene: "root-language", rootLanguage: "zh-CN" }, { theme: "dark", primary: "red", neutral: "slate" });
      const dark = await poll(read, (value) => value?.theme === "dark" && value.neutral === "slate", "isolated theme propagation");
      equal("Shared URL restores isolated root and preserves outer language", [dark.language, dark.outerLanguage, dark.padding], ["zh-CN", original, "40px"]);
      equal("Isolated sample consumes the current real root color variable", [dark.neutralColor !== "", dark.neutralColor === dark.outerNeutralColor], [true, true]);
      equal("Theme changes the actual isolated background", dark.background !== details[0].background, true);
      await select("Scenario", "subject-state");
      await page.getByRole("combobox", { name: "Condition state", exact: true }).waitFor();
      equal("Leaving the scene destroys its isolated document", await page.locator('iframe[title="Isolated root language sample"]').count(), 0);
    });

    await check("CTX-06", "Named, inclusive-range and exact viewport boundaries", async (equal, details) => {
      await enter("standard-bases--responsive");
      for (const [breakpoint, boundary] of [
        ["xs", 520],
        ["sm", 768],
        ["md", 1024],
        ["lg", 1280],
        ["xl", 1440],
      ]) {
        await select("Breakpoint", breakpoint);
        await poll(
          () => target().getAttribute("class"),
          (value) => value.includes(`row@${breakpoint}`),
          "breakpoint Args",
        );
        for (const width of [boundary - 1, boundary, boundary + 1]) {
          await page.setViewportSize({ width, height: 900 });
          const expected = width >= boundary ? "row" : "column";
          const actual = await poll(
            () => target().evaluate((el) => ({ width: innerWidth, direction: getComputedStyle(el).flexDirection })),
            (value) => value.width === width && value.direction === expected,
            "viewport boundary",
          );
          equal(`${breakpoint} at ${width}px`, actual.direction, expected);
          details.push({ breakpoint, boundary, ...actual });
        }
      }
      await select("Scenario", "range");
      await poll(
        () => target().getAttribute("class"),
        (value) => value.includes("@max-lg"),
        "range scene",
      );
      for (const [width, expected] of [
        [1023, "none"],
        [1024, "flex"],
        [1280, "flex"],
        [1281, "none"],
      ]) {
        await page.setViewportSize({ width, height: 900 });
        const actual = await poll(
          () => target().evaluate((el) => getComputedStyle(el).display),
          (value) => value === expected,
          "inclusive range",
        );
        equal(`Inclusive @md@max-lg at ${width}px`, actual, expected);
      }
      await select("Scenario", "arbitrary");
      await poll(
        () => target().getAttribute("class"),
        (value) => value.includes("@min-[600px]"),
        "exact scene",
      );
      const colors = [];
      for (const width of [599, 600, 601]) {
        await page.setViewportSize({ width, height: 900 });
        colors.push(await target().evaluate((el) => getComputedStyle(el).backgroundColor));
      }
      equal("Exact breakpoint begins at 600px", [colors[0] !== colors[1], colors[1] === colors[2]], [true, true]);
      details.push({ widths: [599, 600, 601], colors });
    });

    await check("CTX-07", "Container content box, narrow constraints and automatic recovery", async (equal, details) => {
      await enter("standard-bases--responsive", { scene: "container", containerWidth: 320 });
      const size = () => page.locator("[data-learning-container]").evaluate((el) => ({ box: el.getBoundingClientRect().width, text: el.parentElement.querySelector("[data-learning-observation]").textContent, pageWidth: document.documentElement.clientWidth, pageScroll: document.documentElement.scrollWidth }));
      equal("320px container is below the query", await target().evaluate((el) => getComputedStyle(el).flexDirection), "column");
      await select("Requested container width", "440");
      await poll(
        () => target().evaluate((el) => getComputedStyle(el).flexDirection),
        (value) => value === "row",
        "wide query",
      );
      details.push(await size());
      await page.setViewportSize({ width: 320, height: 900 });
      await poll(
        () => target().evaluate((el) => getComputedStyle(el).flexDirection),
        (value) => value === "column",
        "narrow constraint",
      );
      const narrow = await size();
      equal("Requested 440px is physically constrained", narrow.box < 320, true);
      equal("No page-level horizontal overflow at 320px", narrow.pageScroll <= narrow.pageWidth, true);
      await poll(size, (value) => value.text.includes("condition not matched"), "container feedback");
      details.push(narrow);
      await page.setViewportSize({ width: 1280, height: 900 });
      await poll(
        () => target().evaluate((el) => getComputedStyle(el).flexDirection),
        (value) => value === "row",
        "automatic wide recovery",
      );
      equal("Requested width survives viewport changes", await page.getByRole("combobox", { name: "Requested container width", exact: true }).inputValue(), "440");
      details.push(await size());
    });

    await check("CTX-08", "Duration, CSS keyframes, pause/replay and reduced motion", async (equal, details) => {
      await enter("standard-animations--animation-duration");
      const read = () =>
        target().evaluate((el) => ({
          duration: getComputedStyle(el).animationDuration,
          name: getComputedStyle(el).animationName,
          playState: getComputedStyle(el).animationPlayState,
          timings: el.getAnimations().map((animation) => ({ duration: animation.effect.getTiming().duration, activeDuration: animation.effect.getComputedTiming().activeDuration })),
        }));
      for (const duration of ["0", "200", "300", "500", "700", "1000"]) {
        await select("Duration in milliseconds", duration);
        const actual = await poll(read, (value) => Number.parseFloat(value.duration) * 1000 === Number(duration), "duration Args");
        equal(`${duration} emits the requested real duration`, Number.parseFloat(actual.duration) * 1000, Number(duration));
        equal(`${duration} keeps spin`, actual.name, "spin");
        details.push(actual);
      }
      await page.getByRole("button", { name: "Pause", exact: true }).click();
      const states = () => page.locator("[data-learning-motion]").evaluateAll((items) => items.map((el) => getComputedStyle(el).animationPlayState));
      equal("Pause affects current and baseline animations", await poll(states, (values) => values.every((value) => value === "paused"), "pause"), ["paused", "paused"]);
      await page.getByRole("button", { name: "Start again", exact: true }).click();
      equal("Replay restores current and baseline playback", await poll(states, (values) => values.every((value) => value === "running"), "replay"), ["running", "running"]);
      const previousElement = await target().elementHandle();
      await page.getByRole("button", { name: "Reset example", exact: true }).click();
      await poll(
        () => previousElement.evaluate((el) => el.isConnected),
        (connected) => !connected,
        "same-Args reset creates a fresh animation",
      );
      equal("Reset of default Args restarts the actual DOM animation", await previousElement.evaluate((el) => el.isConnected), false);
      await previousElement.dispose();
      await page.emulateMedia({ reducedMotion: "reduce" });
      equal("System reduced motion pauses both animations", await poll(states, (values) => values.every((value) => value === "paused"), "reduced motion"), ["paused", "paused"]);
      await page.getByRole("button", { name: "Start again", exact: true }).click();
      equal("Replay cannot override system motion preference", await poll(states, (values) => values.every((value) => value === "paused"), "reduced replay"), ["paused", "paused"]);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await select("Scenario", "exact-time");
      equal("Exact two-second CSS time", (await poll(read, (value) => value.duration === "2s", "exact time")).duration, "2s");
      await select("Scenario", "auto-time");
      await poll(
        () => target().getAttribute("class"),
        (value) => value.includes("animation-duration:auto"),
        "auto scene",
      );
      const supported = await page.evaluate(() => CSS.supports("animation-duration", "auto"));
      result.support.push({ feature: "animation-duration:auto", supported });
      if (supported) {
        const actual = await read();
        equal(
          "Time-based auto has no active motion duration",
          actual.timings.every((timing) => timing.activeDuration === 0),
          true,
        );
        equal("Auto computed duration is zero or its supported keyword", ["0s", "auto"].includes(actual.duration), true);
        details.push(actual);
      } else {
        equal(
          "Unsupported duration has an honest visible explanation",
          await page
            .locator("[data-learning-motion-status]")
            .textContent()
            .then((text) => text.includes("does not support")),
          true,
        );
      }
    });

    await check("I06-C", "Copied contextual usage works in independent consumer documents", async (equal, details) => {
      for (const fixture of consumerFixtures) {
        const consumer = await context.newPage();
        try {
          await consumer.setViewportSize({ width: 1280, height: 900 });
          await consumer.setContent(fixture.html);
          equal(`${fixture.name}: no Storybook wrapper or script`, await consumer.locator("script, [data-learning-workbench], #storybook-root").count(), 0);
          if (fixture.name === "flex-writing") {
            const value = await consumer.locator("body > div").evaluate((el) => ({ direction: getComputedStyle(el).direction, writing: getComputedStyle(el).writingMode, flex: getComputedStyle(el).flexDirection, y: [...el.children].map((child) => child.getBoundingClientRect().y) }));
            equal("Copied flex context preserves all three properties", [value.direction, value.writing, value.flex], ["rtl", "vertical-rl", "row-reverse"]);
            equal("Copied reverse/RTL sample has real expected geometry", value.y[0] < value.y[2], true);
          } else if (fixture.name === "child-hover") {
            const colors = () => consumer.locator("li").evaluateAll((items) => items.map((el) => getComputedStyle(el).color));
            const original = await colors();
            await consumer.locator("li").first().hover();
            const hovered = await colors();
            equal("Copied child selector requires only its real parent and child", [hovered[0] !== original[0], hovered[1] === original[1]], [true, true]);
          } else if (fixture.name === "root-language") {
            const padding = () => consumer.locator("body > div").evaluate((el) => getComputedStyle(el).padding);
            equal("Copied root-language context matches", await padding(), "40px");
            await consumer.evaluate(() => {
              document.documentElement.lang = "zh";
            });
            equal("Changing only the consumer html language unmatches", await padding(), "16px");
          } else if (fixture.name === "container") {
            const direction = () => consumer.locator("body > div > div").evaluate((el) => getComputedStyle(el).flexDirection);
            equal("Copied query has its own real container", await direction(), "row");
            await consumer.setViewportSize({ width: 320, height: 900 });
            equal("Copied container obeys available width", await poll(direction, (value) => value === "column", "consumer narrow query"), "column");
          } else {
            const sample = consumer.locator("body > div > div");
            const value = await sample.evaluate((el) => ({ name: getComputedStyle(el).animationName, duration: getComputedStyle(el).animationDuration, frames: el.getAnimations()[0]?.effect.getKeyframes().length ?? 0 }));
            equal("Copied animation has actual generated keyframes", value.frames >= 2, true);
            equal("Copied animation applies its two-second duration", [value.name, value.duration], ["spin", "2s"]);
            await consumer.emulateMedia({ reducedMotion: "reduce" });
            equal("Copied animation retains reduced-motion protection", await sample.evaluate((el) => getComputedStyle(el).animationPlayState), "paused");
          }
          details.push({ name: fixture.name, source: fixture.source, tokens: fixture.tokens, cssBytes: fixture.cssBytes, fixture: fixture.path });
        } finally {
          await consumer.close();
        }
      }
    });
  } finally {
    await context.close();
    await browser.close();
  }
}
report.passed = report.failures.length === 0 && report.engines.every((engine) => engine.checks.length === 8);
writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Contextual Storybook evidence: ${output}`);
if (!report.passed) {
  console.error(JSON.stringify(report.failures, null, 2));
  process.exitCode = 1;
}
