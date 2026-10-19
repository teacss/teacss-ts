#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { assertBrowserReport } from "./check-browser.mjs";
import { launchOptions } from "./lib/browser-launch.mjs";
import { checkGeist } from "./official-geist-checks.mjs";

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

// Painted ink bounds of one rotated mark, relative to its square's centre.
async function checkMarkGeometry(page, fixture, result, check) {
  for (const route of fixture.routes) {
    context = `${result.name} geometry ${route}`;
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(new URL(route, fixture.url).href);
    for (const id of fixture.specimens) {
      const png = (await page.locator(`[data-geometry="${id}"]`).screenshot()).toString("base64");
      const offset = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, image.width, image.height);
        let [left, top, right, bottom] = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY];
        for (let y = 0; y < image.height; y++) {
          for (let x = 0; x < image.width; x++) {
            const i = (y * image.width + x) * 4;
            if ((data[i] + data[i + 1] + data[i + 2]) / 3 > 128) continue;
            left = Math.min(left, x);
            top = Math.min(top, y);
            right = Math.max(right, x + 1);
            bottom = Math.max(bottom, y + 1);
          }
        }
        return { dx: (left + right) / 2 - image.width / 2, dy: (top + bottom) / 2 - image.height / 2, ink: right > left, width: image.width };
      }, png);
      check(`${id}: painted mark centred`, offset.ink && Math.abs(offset.dx) <= 1 && Math.abs(offset.dy) <= 1, offset);
    }
    result.routes.push(`geometry ${route}`);
  }
}

// Placement side, gap and flush edge of every popover modifier in LTR and RTL.
// A floating surface separates from the page in both appearances: the shadow
// region 6px below it contrasts with the clean page 50px below (v09 §3).
async function checkSurfaces(page, fixture, result, check) {
  const route = fixture.routes.find((route) => route.includes("preflight=true") && route.includes("layers=0") && route.includes("minify=0"));
  for (const mode of ["light", "dark"]) {
    context = `${result.name} surfaces ${mode}`;
    await page.setViewportSize({ width: 600, height: 1400 });
    await page.goto(new URL(`${route}&mode=${mode}`, fixture.url).href);
    const shot = (await page.screenshot({ fullPage: true })).toString("base64");
    const contrast = await page.evaluate(async (shot) => {
      const image = new Image();
      image.src = `data:image/png;base64,${shot}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const canvasContext = canvas.getContext("2d");
      canvasContext.drawImage(image, 0, 0);
      const luminance = (x, y) => {
        const [r, g, b] = canvasContext.getImageData(x, y, 1, 1).data;
        const channel = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const out = {};
      for (const el of document.querySelectorAll("[data-surface]")) {
        const box = el.getBoundingClientRect();
        const x = Math.round(box.left + box.width / 2);
        const near = luminance(x, Math.round(box.bottom + 6));
        const far = luminance(x, Math.round(box.bottom + 50));
        out[el.dataset.surface] = (Math.max(near, far) + 0.05) / (Math.min(near, far) + 0.05);
      }
      return out;
    }, shot);
    const floor = { "material-menu": 1.07, "dropdown-panel": 1.07, "popover-content": 1.07, "material-dialog": 1.2, modal: 1.2 };
    for (const [name, value] of Object.entries(contrast)) check(`${mode} ${name}: shadow edge contrast ≥ ${floor[name]}`, value >= floor[name], contrast);
    result.routes.push(`surfaces ${mode}`);
  }
  await page.setViewportSize({ width: 767, height: 900 });
}

// Controls are 36px below sm and 32px from sm, and 24px wherever `compact`
// applies, on the control itself or on any ancestor.
// Without preflight a native input keeps UA metrics (46px at 375 wide before and
// after v08), so the 36/32/24 contract is measured on the preflight routes.
async function checkDensity(page, fixture, result, check) {
  for (const route of fixture.routes.filter((route) => !route.includes("preflight=false"))) {
    for (const [width, base] of [
      [375, 36],
      [1280, 32],
    ]) {
      context = `${result.name} density ${width} ${route}`;
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL(route, fixture.url).href);
      for (const { id, compact } of fixture.specimens) {
        const name = id.slice(0, id.lastIndexOf("-"));
        const height = await page.evaluate(([id, name]) => document.querySelector(`[data-density="${id}"] .${name}`).getBoundingClientRect().height, [id, name]);
        check(`${id}: border-box height`, Math.abs(height - (compact ? 24 : base)) < 0.5, height);
      }
      const affix = await page.evaluate(() => getComputedStyle(document.querySelector('[data-density="input-shell-container"] .input-affix')).marginInlineStart);
      check("compact affix cancels the 8px shell padding", affix === "-8px", affix);
      const rows = await page.evaluate(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const gap = (selector) => {
          const row = box(`${selector}`);
          const button = box(`${selector} .btn`);
          return { row: row.height, button: button.height, top: button.top - row.top, bottom: row.bottom - button.bottom };
        };
        return { text: box('[data-table="default"] tbody tr').height, compactHead: box('[data-table="compact"] thead tr').height, compactText: box('[data-table="compact"] tbody tr:first-child').height, compactControl: gap('[data-table="compact"] tbody tr:last-child'), cellControl: gap('[data-table="cell"] tbody tr') };
      });
      for (const name of ["text", "compactHead", "compactText"]) check(`table ${name} row is 32px plus its line`, Math.abs(rows[name] - 33) < 0.5, rows);
      for (const name of ["compactControl", "cellControl"]) {
        const { row, button, top, bottom } = rows[name];
        check(`${name}: 24px control in a 32px row with room above and below`, Math.abs(row - 33) < 0.5 && Math.abs(button - 24) < 0.5 && top >= 3.5 && bottom >= 3.5, rows);
      }
      const form = await page.evaluate(() => {
        const labels = [...document.querySelectorAll('[data-form="inline"] .field-label')].map((el) => el.getBoundingClientRect());
        const inputs = [...document.querySelectorAll('[data-form="inline"] .input')].map((el) => el.getBoundingClientRect());
        return { labelEdges: labels.map((r) => r.right), inputEdges: inputs.map((r) => r.left), rows: labels.map((r, i) => Math.abs(r.top + r.height / 2 - (inputs[i].top + inputs[i].height / 2))) };
      });
      check("inline form labels share one edge", new Set(form.labelEdges.map((v) => Math.round(v))).size === 1, form);
      check("inline form controls share one edge", new Set(form.inputEdges.map((v) => Math.round(v))).size === 1, form);
      check(
        "inline form labels centre on their controls",
        form.rows.every((d) => d < 1),
        form,
      );
      result.routes.push(`density ${width} ${route}`);
    }
  }
  await page.setViewportSize({ width: 767, height: 900 });
}

async function checkPopoverPlacement(page, fixture, result, check) {
  await page.setViewportSize({ width: 1280, height: 900 });
  // `local-rtl` keeps an LTR document and sets dir only on the popover: its
  // containing block (the root) is then LTR, which only `self-` keywords follow.
  for (const mode of ["layers=0&minify=0", "layers=1&minify=1"]) {
    for (const placement of fixture.placements) {
      for (const direction of ["ltr", "rtl", "local-rtl"]) {
        context = `${result.name} popover placement ${mode} ${placement} ${direction}`;
        await page.goto(new URL(`?preflight=true&${mode}&placement=${placement}&dir=${direction === "rtl" ? "rtl" : "ltr"}`, fixture.url).href);
        if (direction === "local-rtl") await page.evaluate(() => document.getElementById("panel").setAttribute("dir", "rtl"));
        // These pages are collision fixtures: shorten the panel so every side fits,
        // and place the anchor without a transform, which engines treat differently.
        await page.addStyleTag({ content: "#trigger{transform:none!important;top:400px!important;left:600px!important}#panel p{display:none}" });
        await page.locator("#trigger").click();
        await page.waitForFunction(() => document.getElementById("panel").matches(":popover-open"));
        const { trigger, panel } = await page.evaluate(() => {
          const box = (id) => {
            const { left, right, top, bottom } = document.getElementById(id).getBoundingClientRect();
            return { left, right, top, bottom };
          };
          return { trigger: box("trigger"), panel: box("panel") };
        });
        const rtl = direction !== "ltr";
        const inlineStart = (rect) => (rtl ? rect.right : rect.left);
        const inlineEnd = (rect) => (rtl ? rect.left : rect.right);
        const toward = rtl ? -1 : 1;
        const near = (a, b) => Math.abs(a - b) <= 1.5;
        const [side, align] = placement.split(/-(?=(?:inline|block)-)/u).length === 2 ? [placement.replace(/-(?:inline|block)-(?:start|end)$/u, ""), placement.match(/(?:inline|block)-(?:start|end)$/u)[0]] : [placement, undefined];
        const facts = { trigger, panel };
        if (side === "block-start") check("above the anchor with the 8px gap", near(panel.bottom, trigger.top - 8), facts);
        if (side === "block-end") check("below the anchor with the 8px gap", near(panel.top, trigger.bottom + 8), facts);
        if (side === "inline-end") check("on the inline-end side with the 8px gap", near(inlineStart(panel), inlineEnd(trigger) + 8 * toward), facts);
        if (side === "inline-start") check("on the inline-start side with the 8px gap", near(inlineEnd(panel), inlineStart(trigger) - 8 * toward), facts);
        if (!align && side.startsWith("block")) check("centred on the anchor", near((panel.left + panel.right) / 2, (trigger.left + trigger.right) / 2), facts);
        if (!align && side.startsWith("inline")) check("centred on the anchor", near((panel.top + panel.bottom) / 2, (trigger.top + trigger.bottom) / 2), facts);
        if (align === "inline-start") check("flush with the anchor's inline-start edge", near(inlineStart(panel), inlineStart(trigger)), facts);
        if (align === "inline-end") check("flush with the anchor's inline-end edge", near(inlineEnd(panel), inlineEnd(trigger)), facts);
        if (align === "block-start") check("flush with the anchor's top edge", near(panel.top, trigger.top), facts);
        if (align === "block-end") check("flush with the anchor's bottom edge", near(panel.bottom, trigger.bottom), facts);
      }
    }
  }
  result.routes.push("popover placement");
}

async function checkPatternPixels(page, fixture, result, check, label) {
  for (const name of fixture.patterns) {
    const actual = await page.locator(`[data-pattern="${name}"]`).screenshot();
    const reference = await page.locator(`[data-reference="${name}"]`).screenshot();
    // Decode with the browser rather than adding an image-processing dependency.
    // References share the engine/DPR and exact physical box dimensions. A two
    // channel-level tolerance only permits rounding, never shifted geometry.
    const pixels = await page.evaluate(
      async ({ actual, reference }) => {
        const decode = async (png) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          return { width: image.width, height: image.height, data: context.getImageData(0, 0, image.width, image.height).data };
        };
        const a = await decode(actual);
        const b = await decode(reference);
        let maxDelta = 0;
        let changedPixels = 0;
        for (let index = 0; index < a.data.length; index += 4) {
          const delta = Math.max(...[0, 1, 2, 3].map((channel) => Math.abs(a.data[index + channel] - b.data[index + channel])));
          maxDelta = Math.max(maxDelta, delta);
          if (delta > 2) changedPixels++;
        }
        return { width: a.width, height: a.height, sameSize: a.width === b.width && a.height === b.height, maxDelta, changedPixels };
      },
      { actual: actual.toString("base64"), reference: reference.toString("base64") },
    );
    check(`${label}/${name}: rendered geometry matches independent CSS`, pixels.sameSize && pixels.changedPixels === 0, pixels);
    result.patternPixels.push({ label, name, ...pixels });
  }
}

async function checkPatternEdges(page, result, check, label) {
  for (const [name, tile, vertical] of [
    ["graph-paper", 20, true],
    ["graph-paper", 24, true],
    ["checkerboard-grid", 32, true],
    ["line-grid", 24, false],
  ]) {
    await page.evaluate(
      ({ name, tile }) => {
        const sample = document.createElement("div");
        sample.id = "pattern-edge-probe";
        sample.className = `bg-pattern-${name}`;
        sample.style.cssText = `box-sizing:content-box;width:${tile * 2}px;height:${tile * 2}px;border:2px solid rgb(224,224,224);background-color:white;--bg-pattern-primary-color:black;--bg-pattern-neutral-color:transparent`;
        if (name === "graph-paper") sample.style.backgroundSize = `${tile}px ${tile}px`;
        document.body.append(sample);
      },
      { name, tile },
    );
    try {
      const png = await page.locator("#pattern-edge-probe").screenshot();
      const pixels = await page.evaluate(
        async ({ png, tile, vertical }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          const rgb = (x, y) => [...context.getImageData(x, y, 1, 1).data].slice(0, 3);
          return {
            border: rgb(0, 0),
            inset: [rgb(2, 5), rgb(tile * 2 + 1, 5), rgb(5, 2), rgb(5, tile * 2 + 1)],
            horizontal: [rgb(5, tile / 2 + 2), rgb(5, tile / 2 + 3)],
            vertical: vertical ? [rgb(tile / 2 + 2, 5), rgb(tile / 2 + 3, 5)] : [],
          };
        },
        { png: png.toString("base64"), tile, vertical },
      );
      // Match the existing pixel comparison's two-channel rounding tolerance.
      // Adjacent samples still require a full white pixel after the 1px ink.
      const is = (rgb, expected) => rgb.every((channel) => Math.abs(channel - expected) <= 2);
      check(`${label}/${name}/${tile}px: frame and inset stay clear of grid ink`, is(pixels.border, 224) && pixels.inset.every((rgb) => is(rgb, 255)), pixels);
      check(`${label}/${name}/${tile}px: centered strokes stay exactly 1px`, is(pixels.horizontal[0], 0) && is(pixels.horizontal[1], 255) && (!vertical || (is(pixels.vertical[0], 0) && is(pixels.vertical[1], 255))), pixels);
      result.patternEdges.push({ label, name, tile, ...pixels });
    } finally {
      await page.locator("#pattern-edge-probe").evaluate((node) => node.remove());
    }
  }
}

async function checkBackgroundPatterns(browser, page, fixture, result, check) {
  result.patternPixels = [];
  result.patternEdges = [];
  result.patternRoutes = [];
  check("complete pattern fixture manifest", fixture.patterns.length === 12 && new Set(fixture.patterns).size === 12 && fixture.routes.length === 12);
  for (const route of fixture.routes) {
    context = `${result.name} background-pattern ${route}`;
    await page.setViewportSize({ width: 1023, height: 900 });
    await page.goto(new URL(route, fixture.url).href);
    await page.waitForFunction(() => typeof window.checkPatterns === "function");
    for (const width of [1023, 1024, 1023]) {
      await page.setViewportSize({ width, height: 900 });
      const value = await page.evaluate(() => window.checkPatterns());
      assertBrowserReport(value, `${context}/${width}`);
      result.assertions += value.count;
    }
    await checkPatternPixels(page, fixture, result, check, `dpr1 ${route}`);
    await checkPatternEdges(page, result, check, route);
    const light = await page.locator("#role-paints").evaluate((node) => getComputedStyle(node).backgroundImage);
    await page.evaluate(() => document.documentElement.setAttribute("data-css-appearance", "dark"));
    const darkChecks = await page.evaluate(() => window.checkPatterns());
    assertBrowserReport(darkChecks, `${context}/dark`);
    result.assertions += darkChecks.count;
    const dark = await page.locator("#role-paints").evaluate((node) => getComputedStyle(node).backgroundImage);
    check("runtime appearance updates local role paints", light !== dark, { light, dark });
    await page.evaluate(() => document.documentElement.removeAttribute("data-css-appearance"));
    await page.locator("#host-link").click();
    await page.locator("#host-button").click();
    check("pattern preserves real pointer targets", await page.evaluate(() => ["host-link", "host-button"].every((id) => document.getElementById(id).dataset.clicked === "true")));
    await page.locator("#select-text").dblclick();
    const selectedText = await page.evaluate(() => getSelection().toString().trim());
    check("pattern preserves text selection", selectedText === "Selectable", selectedText);
    await page.locator("#before-host").focus();
    for (const id of ["host-link", "host-button", "after-host"]) {
      await page.keyboard.press("Tab");
      check(`native Tab reaches ${id}`, await page.evaluate((id) => document.activeElement === document.getElementById(id), id));
    }
    await page.emulateMedia({ forcedColors: "active" });
    const forced = await page.evaluate(() => matchMedia("(forced-colors:active)").matches);
    await page.locator("#before-host").focus();
    await page.keyboard.press("Tab");
    const focus = await page.locator("#host-link").evaluate((node) => ({
      focused: node === document.activeElement,
      outline: getComputedStyle(node).outlineStyle,
      width: getComputedStyle(node).outlineWidth,
      visible: node.getBoundingClientRect().width > 0,
      adjust: getComputedStyle(node).getPropertyValue("forced-color-adjust"),
      supportsAdjust: CSS.supports("forced-color-adjust", "auto"),
    }));
    check("forced colors keeps native focus and does not force decorative paints", focus.focused && focus.visible && focus.outline !== "none" && Number.parseFloat(focus.width) > 0 && (focus.supportsAdjust ? focus.adjust === "auto" : focus.adjust === ""), focus);
    result.patternRoutes.push({ route, widths: [1023, 1024, 1023], forcedColors: forced ? "active and restored" : "not emulated by engine", forcedColorAdjust: focus.supportsAdjust ? focus.adjust : "unsupported by engine" });
    await page.emulateMedia({ forcedColors: "none" });
    result.routes.push(`background-pattern ${route}`);
  }
  // Fixed geometry is independent of logical flow and TeaCSS spacing scale.
  await page.goto(new URL(fixture.routes[0], fixture.url).href);
  for (const sample of [
    { width: 320, direction: "rtl", flow: "horizontal-tb", font: 32, scaling: 0.5 },
    { width: 768, direction: "ltr", flow: "vertical-rl", font: 16, scaling: 1 },
    { width: 1280, direction: "rtl", flow: "vertical-lr", font: 32, scaling: 0.5 },
  ]) {
    context = `${result.name} background-pattern fixed geometry ${JSON.stringify(sample)}`;
    await page.setViewportSize({ width: sample.width, height: 900 });
    await page.evaluate(({ direction, flow, font, scaling }) => {
      document.documentElement.style.fontSize = `${font}px`;
      document.documentElement.style.setProperty("--spacing", `${0.25 * scaling}rem`);
      for (const swatch of document.querySelectorAll(".swatch")) {
        swatch.dir = direction;
        swatch.style.writingMode = flow;
      }
    }, sample);
    const value = await page.evaluate(() => window.checkPatterns());
    assertBrowserReport(value, context);
    result.assertions += value.count;
    await checkPatternPixels(page, fixture, result, check, `flow ${JSON.stringify(sample)}`);
  }
  const retina = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  try {
    context = `${result.name} background-pattern DPR 2`;
    await retina.goto(new URL(fixture.routes[0], fixture.url).href);
    const value = await retina.evaluate(() => window.checkPatterns());
    assertBrowserReport(value, context);
    result.assertions += value.count;
    await checkPatternPixels(retina, fixture, result, check, "dpr2");
    await retina.locator("#geometry").screenshot({ path: join(output, `${result.name}-background-patterns.png`) });
  } finally {
    await retina.close();
  }
}

try {
  const fragments = await fixture("fragments");
  const popover = await fixture("popover");
  const tabs = await fixture("tabs");
  const backgroundPatterns = await fixture("background-pattern");
  const geometry = await fixture("geometry");
  const density = await fixture("density");
  const surfaces = await fixture("surfaces");
  const geist = await fixture("geist");
  for (const engine of [chromium, firefox, webkit]) {
    context = `${engine.name()} launch`;
    const browser = await engine.launch(launchOptions(engine, { headless: true }));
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
                document.documentElement.style.setProperty("--spacing", `${0.25 * scaling}rem`);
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
          document.documentElement.style.setProperty("--spacing", "0.25rem");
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
                  document.documentElement.style.setProperty("--spacing", `${0.25 * scaling}rem`);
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
          document.documentElement.style.setProperty("--spacing", "0.25rem");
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
      await checkBackgroundPatterns(browser, page, backgroundPatterns, result, check);
      await checkMarkGeometry(page, geometry, result, check);
      await checkDensity(page, density, result, check);
      await checkSurfaces(page, surfaces, result, check);
      await checkGeist(page, geist, result, check);
      await checkPopoverPlacement(page, popover, result, check);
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
