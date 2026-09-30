#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { assertBrowserReport } from "./check-browser.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, ".cache", "official-browser-checks");
mkdirSync(output, { recursive: true });
const servers = [];
const report = { passed: false, engines: [] };
let context = "fixture startup";

async function fixture(name) {
  const server = spawn("bun", [`packages-presets/preset-official/tests/${name}-browser.ts`], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  servers.push(server);
  const lines = createInterface({ input: server.stdout });
  let stderr = "";
  server.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  return await new Promise((accept, reject) => {
    const timer = setTimeout(() => finish(new Error(`${name}: startup timeout: ${stderr}`)), 45_000);
    const finish = (error, value) => {
      clearTimeout(timer);
      lines.close();
      error ? reject(error) : accept(value);
    };
    server.once("error", finish);
    server.once("exit", (code) => finish(new Error(`${name}: exited ${code}: ${stderr}`)));
    lines.on("line", (line) => {
      if (!line.startsWith('{"teacssBrowserFixture":')) return;
      try {
        finish(undefined, JSON.parse(line));
      } catch (error) {
        finish(error);
      }
    });
  });
}

async function keyboardTo(page, id) {
  // Seed a known place, then traverse out and back with real keyboard events.
  // Assertions observe the final Tab result, never infer modality from focus().
  await page.locator(`#${id}`).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
}
const state = (page, id) => page.evaluate((id) => window.focusState(id), id);

try {
  const fragments = await fixture("fragments");
  const popover = await fixture("popover");
  const tabs = await fixture("tabs");
  for (const engine of [chromium, firefox, webkit]) {
    context = `${engine.name()} launch`;
    const browser = await engine.launch({ headless: true });
    const result = { name: engine.name(), version: browser.version(), assertions: 0, routes: [], forcedColors: "not executed", pointerInputs: [] };
    report.engines.push(result);
    const check = (name, passed, actual) => {
      result.assertions++;
      if (!passed) throw new Error(`${context}: ${name}: ${JSON.stringify(actual)}`);
    };
    try {
      const page = await browser.newPage({ viewport: { width: 767, height: 900 } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const route of fragments.routes) {
        context = `${engine.name()} focus ${route}`;
        await page.goto(new URL(route, fragments.url).href);
        if (route === fragments.routes[0]) {
          const legacy = await page.locator("#results").textContent();
          check("existing fragment regressions", JSON.parse(legacy).passed, legacy);
          const integration = await page.evaluate(() => {
            const cards = [...document.querySelectorAll("[data-framework]")];
            return cards.map((card) => ({ card: getComputedStyle(card).borderTopWidth, button: getComputedStyle(card.querySelector("button")).display, track: getComputedStyle(card.querySelector(".progress")).position, color: getComputedStyle(card).color }));
          });
          check("independent Card/Button/Progress share structural CSS", integration[0].card === integration[1].card && integration[0].button === integration[1].button && integration[0].track === integration[1].track && integration[0].color !== integration[1].color, integration);
        }
        for (const font of [16, 32]) {
          for (const scaling of [0.5, 1, 2]) {
            const flow = font === 16 ? (scaling === 2 ? "vertical-rl" : "horizontal-tb") : scaling === 0.5 ? "vertical-rl" : "vertical-lr";
            await page.evaluate(
              ({ font, scaling, flow }) => {
                document.documentElement.style.fontSize = `${font}px`;
                document.documentElement.style.setProperty("--scaling", scaling);
                document.getElementById("shadow-examples").style.writingMode = flow;
                document.getElementById("shadow-examples").dir = scaling === 0.5 || (font === 32 && scaling === 2) ? "rtl" : "ltr";
              },
              { font, scaling, flow },
            );
            for (const [id, offset] of [
              ["shadow", "1px"],
              ["shadow-flat", "0px"],
              ["shadow-dark", "1px"],
              ["shadow-input", "1px"],
            ]) {
              await page.locator("#focus").click();
              const before = await state(page, id);
              await keyboardTo(page, id);
              const focused = await state(page, id);
              check(`${id}/${font}/${scaling}: keyboard ring geometry`, focused.focused && focused.visible && focused.outline === "none" && focused.gap === offset && focused.ring.includes("calc(2px +"), focused);
              check(`${id}: focus does not change layout or elevation`, before.bounds.width === focused.bounds.width && before.bounds.height === focused.bounds.height && before.elevation === focused.elevation && before.inset === focused.inset, { before, focused });
              await page.keyboard.press("Tab");
              const after = await state(page, id);
              check(`${id}: blur removes own ring and preserves elevation`, !after.focused && !after.ring && after.elevation === before.elevation, after);
            }
          }
        }
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "16px";
          document.documentElement.style.setProperty("--scaling", 1);
          document.getElementById("shadow-examples").style.writingMode = "horizontal-tb";
        });
        await keyboardTo(page, "shadow-child");
        const parent = await state(page, "shadow-parent");
        const child = await state(page, "shadow-child");
        check("child ring does not activate or inherit from ancestor", !parent.visible && !parent.ring && child.visible && child.gap === "0px" && !child.elevation, { parent, child });
        await keyboardTo(page, "shadow-sibling");
        await page.keyboard.press("Tab");
        check("native disabled skipped and aria-disabled remains focusable", (await state(page, "shadow-aria-disabled")).focused && !(await state(page, "shadow-disabled")).focused, await state(page, "shadow-aria-disabled"));
        await keyboardTo(page, "shadow-override");
        check("explicit normal geometry override", (await state(page, "shadow-override")).gap === "2px" && (await state(page, "shadow-override")).ring.includes("calc(3px +"), await state(page, "shadow-override"));
        const overrides = await page.locator("[data-focus-override]").evaluateAll((nodes) => nodes.map((node) => ({ id: node.id, shortcutImportant: node.dataset.shortcutImportant === "true", utilityImportant: node.dataset.utilityImportant === "true" })));
        for (const item of overrides) {
          const shortcutWins = item.shortcutImportant && (!item.utilityImportant || route.includes("layers=1"));
          await keyboardTo(page, item.id);
          const value = await state(page, item.id);
          check(`${item.id}: normal geometry respects importance/layers/order`, value.gap === (shortcutWins ? "1px" : "2px") && value.ring.includes(`calc(${shortcutWins ? 2 : 3}px +`) && value.shadow.includes("0, 128, 0"), value);
        }
        await keyboardTo(page, "proxy-input");
        check("existing proxy remains native outline", await page.locator("#proxy").evaluate((node) => getComputedStyle(node).outlineStyle === "auto"));
        await page.locator("#shadow-flat-input").click();
        const pointer = await state(page, "shadow-flat-input");
        check("text input pointer focus follows actual focus-visible", pointer.focused && (!pointer.visible || !!pointer.ring), pointer);
        result.pointerInputs.push({ route, visible: pointer.visible });
        await page.emulateMedia({ forcedColors: "active" });
        const forced = await page.evaluate(() => matchMedia("(forced-colors:active)").matches);
        result.forcedColors = forced ? "active and restored" : "engine does not emulate forced colors";
        if (forced) {
          for (const [id, width, offset] of [
            ["shadow", "2px", "1px"],
            ["shadow-flat", "2px", "0px"],
            ["shadow-override", "3px", "2px"],
            ["shadow-reset", "2px", "1px"],
          ]) {
            await keyboardTo(page, id);
            const value = await state(page, id);
            const highlight = await page.evaluate(() => {
              const node = document.createElement("span");
              node.style.color = "Highlight";
              document.body.append(node);
              const color = getComputedStyle(node).color;
              node.remove();
              return color;
            });
            check(`${id}: forced system outline`, value.visible && value.outline === "solid" && value.width === width && value.offset === offset && value.color === highlight, value);
            if (id === "shadow-reset") check("explicit forced shadow reset preserves outline", value.shadow === "none", value);
            // WebKit media emulation activates the fallback but retains computed
            // shadows; CSS deliberately does not reset the consumer's elevation.
            if (id === "shadow") result.computedShadowInForcedColors = value.shadow;
          }
        }
        if (forced) {
          for (const item of overrides) {
            const shortcutWins = item.shortcutImportant && (!item.utilityImportant || route.includes("layers=1"));
            await keyboardTo(page, item.id);
            const value = await state(page, item.id);
            check(`${item.id}: forced overrides respect importance/layers/order`, value.width === (shortcutWins ? "2px" : "3px") && value.offset === (shortcutWins ? "1px" : "2px") && value.outline === "solid", value);
          }
        }
        await page.emulateMedia({ forcedColors: "none" });
        await keyboardTo(page, "shadow");
        check("normal ring/elevation restored after forced colors", (await state(page, "shadow")).ring && (await state(page, "shadow")).elevation && !(await state(page, "shadow")).forced, await state(page, "shadow"));
        if (route === fragments.routes[0]) {
          await page.locator("#shadow-examples").screenshot({ path: join(output, `${engine.name()}-focus.png`) });
          await keyboardTo(page, "shadow-dark");
          await page
            .locator("#shadow-dark")
            .locator("..")
            .screenshot({ path: join(output, `${engine.name()}-dark-focus.png`) });
          await page.emulateMedia({ forcedColors: "active" });
          await keyboardTo(page, "shadow-flat");
          await page.locator("#shadow-examples").screenshot({ path: join(output, `${engine.name()}-forced-focus.png`) });
          await page.emulateMedia({ forcedColors: "none" });
          await keyboardTo(page, "shadow-clipped");
          check("clipping remains owned by wrapper", await page.locator("#shadow-clipped").evaluate((node) => getComputedStyle(node.parentElement).overflow === "hidden"));
        }
        result.routes.push(`focus ${route}`);
      }
      for (const route of popover.routes) {
        context = `${engine.name()} overlay ${route}`;
        await page.goto(new URL(route, popover.url).href);
        for (const width of [767, 768]) {
          await page.setViewportSize({ width, height: 900 });
          for (const font of [16, 32]) {
            for (const scaling of [0.5, 1, 2]) {
              await page.evaluate(
                ({ font, scaling }) => {
                  document.documentElement.style.fontSize = `${font}px`;
                  document.documentElement.style.setProperty("--scaling", scaling);
                  document.documentElement.dir = scaling === 0.5 ? "rtl" : "ltr";
                  document.getElementById("native-content").style.writingMode = font === 16 ? (scaling === 2 ? "vertical-rl" : "horizontal-tb") : scaling === 0.5 ? "vertical-rl" : "vertical-lr";
                },
                { font, scaling },
              );
              const value = await page.evaluate(() => window.checkContent());
              assertBrowserReport(value, context);
              result.assertions += value.count;
            }
          }
        }
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "16px";
          document.documentElement.style.setProperty("--scaling", 1);
          document.getElementById("native-content").style.writingMode = "horizontal-tb";
        });
        await page.locator("#trigger").click();
        await page.waitForFunction(() => document.getElementById("panel").matches(":popover-open") && document.activeElement === document.querySelector("#panel button"));
        check(
          "native first content action focused",
          await page
            .locator("#native-content button")
            .first()
            .evaluate((node) => node === document.activeElement),
        );
        for (const flow of ["horizontal-tb", "vertical-rl", "vertical-lr"]) {
          for (const direction of ["ltr", "rtl"]) {
            await page.locator("#native-content").evaluate(
              (node, { flow, direction }) => {
                node.style.writingMode = flow;
                node.dir = direction;
              },
              { flow, direction },
            );
            const value = await page.evaluate(() => window.checkContent());
            assertBrowserReport(value, context);
            result.assertions += value.count;
          }
        }
        await page.locator("#native-content").evaluate((node) => {
          node.style.writingMode = "horizontal-tb";
          node.dir = "ltr";
        });
        await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
        assertBrowserReport(await page.evaluate(() => window.checkContent()), context);
        await page.emulateMedia({ forcedColors: "none", reducedMotion: "no-preference" });
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.getElementById("panel").matches(":popover-open") && document.activeElement === document.getElementById("trigger"));
        check("native escape returns focus and closes", (await page.locator("#panel").evaluate((node) => !node.matches(":popover-open") && getComputedStyle(node).display === "none")) && (await page.locator("#trigger").evaluate((node) => node === document.activeElement)));
        await page.keyboard.press("Tab");
        const closedFocus = await page.evaluate(() => ({ id: document.activeElement?.id, tag: document.activeElement?.tagName, insidePanel: document.getElementById("panel").contains(document.activeElement) }));
        check("closed native content cannot receive Tab", closedFocus.id === "react-trigger", closedFocus);
        await page.locator("#trigger").click();
        await page.waitForFunction(() => document.activeElement === document.querySelector("#panel button"));
        await page.evaluate(() => {
          const panel = document.getElementById("panel");
          // Move focus after native closing starts but before the queued toggle
          // arrives. Waiting for that event verifies restoration cannot steal it.
          window.nativeCloseEvent = new Promise((resolve) => panel.addEventListener("toggle", resolve, { once: true }));
          panel.addEventListener(
            "beforetoggle",
            (event) => {
              if (event.newState === "closed") queueMicrotask(() => document.getElementById("react-trigger").focus());
            },
            { once: true },
          );
        });
        await page.keyboard.press("Escape");
        await page.evaluate(() => window.nativeCloseEvent.then(() => undefined));
        const delayedCloseFocus = await page.evaluate(() => ({ id: document.activeElement?.id, open: document.getElementById("panel").matches(":popover-open") }));
        check("queued native close preserves focus already moved outside", delayedCloseFocus.id === "react-trigger" && !delayedCloseFocus.open, delayedCloseFocus);
        await page.locator("#trigger").click();
        await page.waitForFunction(() => document.activeElement === document.querySelector("#panel button"));
        await page.locator("#react-trigger").click();
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        check(
          "native light dismissal does not steal portal focus",
          (await page.locator("#panel").evaluate((node) => !node.matches(":popover-open"))) &&
            (await page
              .locator("#react-content button")
              .first()
              .evaluate((node) => node === document.activeElement)),
        );
        check(
          "react-shaped first content action focused",
          await page
            .locator("#react-content button")
            .first()
            .evaluate((node) => node === document.activeElement),
        );
        const value = await page.evaluate(() => window.checkContent());
        assertBrowserReport(value, context);
        result.assertions += value.count;
        const transition = await page.evaluate(() => {
          const current = document.getElementById("current");
          const previous = document.getElementById("previous");
          previous.hidden = false;
          const contiguous = Math.abs(current.getBoundingClientRect().bottom - previous.getBoundingClientRect().top) < 0.1;
          const widthsEqual = Math.abs(current.getBoundingClientRect().width - previous.getBoundingClientRect().width) < 0.1;
          previous.hidden = true;
          return contiguous && widthsEqual;
        });
        check("viewport panel transition has no unintended flex gap or extra padding", transition);
        if (route === popover.routes[0]) await page.locator("#react-popup").screenshot({ path: join(output, `${engine.name()}-overlay.png`) });
        await page.keyboard.press("Escape");
        check("react-shaped escape returns focus and hides viewport", (await page.locator("#positioner").evaluate((node) => node.hidden && getComputedStyle(node).display === "none")) && (await page.locator("#react-trigger").evaluate((node) => node === document.activeElement)));
        await page.keyboard.press("Tab");
        check("closed portal content cannot receive Tab", await page.evaluate(() => !document.getElementById("portal").contains(document.activeElement)));
        result.routes.push(`overlay ${route}`);
      }
      for (const placement of popover.placements) {
        for (const direction of ["ltr", "rtl"]) {
          context = `${engine.name()} legacy placement ${placement}/${direction}`;
          await page.goto(`${popover.url}?placement=${placement}&dir=${direction}&large=1`);
          await page.locator("#trigger").click();
          await page.waitForFunction(() => document.getElementById("panel").matches(":popover-open"));
          const value = await page.locator("#panel").evaluate((node) => {
            const r = node.getBoundingClientRect();
            return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, viewport: [innerWidth, innerHeight], display: getComputedStyle(node).display };
          });
          check("legacy native surface stays contained", value.left >= -1 && value.top >= -1 && value.right <= value.viewport[0] + 1 && value.bottom <= value.viewport[1] + 1 && value.display === "flex", value);
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => document.activeElement === document.getElementById("trigger"));
          check("legacy escape focus return", await page.locator("#trigger").evaluate((node) => node === document.activeElement));
        }
      }
      for (const route of tabs.routes) {
        await page.goto(new URL(route, tabs.url).href);
        for (const width of [767, 768]) {
          await page.setViewportSize({ width, height: 900 });
          for (const direction of ["ltr", "rtl"]) {
            context = `${engine.name()} tabs ${route}/${width}/${direction}`;
            await page.evaluate((direction) => {
              document.documentElement.dir = direction;
            }, direction);
            const value = await page.evaluate(() => window.checkTabs());
            assertBrowserReport(value, context);
            result.assertions += value.count;
          }
        }
        result.routes.push(`tabs ${route}`);
      }
      check("no fixture page errors", errors.length === 0, errors);
      console.log(`${result.name} ${result.version}: ${result.routes.length} routes, ${result.assertions} assertions passed; forced colors: ${result.forcedColors}`);
    } finally {
      await browser.close();
    }
  }
  report.passed = true;
} catch (error) {
  report.failure = { context, message: error instanceof Error ? error.message : String(error) };
  throw error;
} finally {
  for (const server of servers) server.kill();
  writeFileSync(join(output, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
}
