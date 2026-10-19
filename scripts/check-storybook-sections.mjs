import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { launchOptions } from "./lib/browser-launch.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const base = new URL(process.argv[2] ?? "http://localhost:3110/");
const manifest = JSON.parse(readFileSync("stories/icons/rules.generated/manifest.generated.json", "utf8"));
const output = process.argv[3] ?? `.cache/browser-checks/sections-${base.port === "3111" ? "static" : "dev"}.json`;
const report = { sourceHash: storybookSourceHash(), url: base.href, time: new Date().toISOString(), passed: false, engines: [], failures: [] };
mkdirSync(".cache/browser-checks", { recursive: true });
mkdirSync("output/playwright", { recursive: true });
// Build a consumer from the exact copied JSX, with real Core CSS and React only.
// No Storybook wrapper or stylesheet participates in this fixture.
execFileSync(
  "bun",
  [
    "-e",
    `
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial } from "@teacss/preset-official";
import { presetIcons } from "@teacss/preset-icons";
import { learningCode } from "@teacss/storybooks/learning";
import { Btn } from "./stories/official/components/btn.stories.tsx";
import { iconUsageCode } from "./stories/icons/iconLearning.tsx";
const definition = Btn.meta.input.parameters.learning;
const code = ["disabled", "aria-disabled"].map(scene => learningCode(definition, {scene})).join("\\n") + "\\n" + iconUsageCode("lucide", "house") + "\\n" + iconUsageCode("crypto", "btc");
const entry = ".cache/browser-checks/sections-consumer.tsx";
const source = 'import { createRoot } from "react-dom/client";\\ncreateRoot(document.getElementById("app")).render(<>\\n' + code + '\\n</>);';
if (!(await Bun.file(entry).exists()) || await Bun.file(entry).text() !== source) await Bun.write(entry, source);
const build = await Bun.build({entrypoints:[entry], target:"browser", minify:false});
if (!build.success) throw new Error(String(build.logs));
const generator = await createGenerator({presets:[presetStandard(), presetOfficial(), presetIcons()]});
const tokens = [...definition.scenes.disabled.tokens({}), ...definition.scenes["aria-disabled"].tokens({}), "icon:lucide-house", "icon:crypto-btc", "font-size:[32px]"];
const {css} = await generator.generate(tokens);
await Bun.write(".cache/browser-checks/sections-consumer.json", JSON.stringify({code, css, script:await build.outputs[0].text()}));
`,
  ],
  { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
);
const consumer = JSON.parse(readFileSync(".cache/browser-checks/sections-consumer.json", "utf8"));
const serialize = (args) =>
  Object.entries(args)
    .map(([key, value]) => `${key}:${typeof value === "boolean" ? `!${value}` : value}`)
    .join(";");
function url(id, args = {}, globals = {}) {
  const target = new URL("iframe.html", base);
  target.searchParams.set("id", id);
  target.searchParams.set("viewMode", "story");
  if (Object.keys(args).length) target.searchParams.set("args", serialize(args));
  if (Object.keys(globals).length) target.searchParams.set("globals", serialize(globals));
  return target.href;
}
async function poll(fn, accept, label) {
  const limit = Date.now() + 20000;
  let value;
  do {
    value = await fn();
    if (accept(value)) return value;
    await new Promise((resolve) => setTimeout(resolve, 50));
  } while (Date.now() < limit);
  throw new Error(`${label}: ${JSON.stringify(value)}`);
}

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch(launchOptions(engine));
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(() => {
    window.__copied = [];
    window.__clipboardMode = "success";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text) => {
          if (window.__clipboardMode === "failed") return Promise.reject(new Error("Clipboard denied by test"));
          if (window.__clipboardMode === "pending")
            return new Promise((resolve) => {
              window.__finishClipboard = () => {
                window.__copied.push(text);
                resolve();
              };
            });
          window.__copied.push(text);
          return Promise.resolve();
        },
      },
    });
  });
  const page = await context.newPage();
  const result = { name, version: browser.version(), checks: [], timings: [] };
  report.engines.push(result);
  const check = (label, condition, detail) => {
    assert.ok(condition, `${label}: ${JSON.stringify(detail)}`);
    result.checks.push(label);
  };
  async function run(label, task) {
    try {
      await task();
    } catch (error) {
      report.failures.push({ engine: name, label, error: String(error), url: page.url() });
      console.error(name, label, String(error));
    }
  }
  const open = async (id, args = {}, globals = {}) => {
    await page.goto(url(id, args, globals));
    await page.locator("#storybook-root h1").first().waitFor();
    if (globals.theme)
      await poll(
        () => page.locator("html").getAttribute("data-css-appearance"),
        (value) => value === globals.theme,
        "appearance global applied",
      );
  };
  const selectIcon = async (icon) => {
    await page.getByRole("searchbox").fill(icon);
    const button = page.locator(`[data-icon-cell="${icon}"]`);
    await button.focus();
    await page.keyboard.press("Enter");
    await poll(
      () => page.locator("[data-icon-class]").textContent(),
      (value) => value.endsWith(`-${icon}`),
      `select ${icon}`,
    );
  };
  const waitIcon = (icon) => page.locator(`[data-icon-preview="${icon}"]`).waitFor();

  await run("Classes Args, real styles, consumption code and reset", async () => {
    await open("concepts-classes--classes-story");
    const workbench = page.locator("[data-learning-workbench]");
    const computed = () => page.locator('[data-cn-example="interactive"]').evaluate((node) => ({ className: node.className, background: getComputedStyle(node).backgroundColor, gap: Number.parseFloat(getComputedStyle(node).gap) }));
    const before = await computed();
    await workbench.getByRole("button", { name: "Active", exact: true }).click();
    await poll(computed, (value) => value.background !== before.background, "cn active computed change");
    await workbench.getByRole("button", { name: "Compact", exact: true }).click();
    const after = await poll(computed, (value) => value.background !== before.background && value.gap < before.gap, "cn computed changes");
    check("Classes active color and compact gap change actual CSS", true, { before, after });
    check("Classes output equals the real element class", (await page.locator("[data-cn-output]").textContent()) === after.className);
    const code = await workbench.locator('[aria-label="Code listing"]').textContent();
    check("Classes code follows both active Args", code.includes("const active = true") && code.includes("const compact = true") && code.includes("@teacss/classes"));
    await workbench.getByRole("button", { name: "Share example", exact: true }).click();
    const share = new URL(await page.evaluate(() => window.__copied.at(-1)));
    check("Classes share preserves supported Args", share.searchParams.get("args").includes("active:!true") && share.searchParams.get("args").includes("compact:!true"));
    await open("concepts-classes--classes-story", { scene: "cn", active: true, compact: true }, { theme: "dark" });
    check("Classes URL restores the selected state", (await computed()).className.includes("bg-color:primary-800"));
    await workbench.getByRole("button", { name: "Reset example", exact: true }).click();
    await poll(computed, (value) => !value.className.includes("bg-color:primary-800"), "reset classes");
    check("Classes reset preserves appearance global", (await page.locator("html").getAttribute("data-css-appearance")) === "dark");
    await workbench.getByRole("button", { name: "Active", exact: true }).click();
    await workbench.getByRole("button", { name: "Compact", exact: true }).click();
    await poll(computed, (value) => value.className.includes("bg-color:primary-800") && value.className.includes("gap:1x"), "immediate sequential changes");
    check("Immediate sequential choices preserve both updates", true);
  });

  await run("Palette real clipboard feedback", async () => {
    await open("concepts-palette--palette");
    check("Palette retains every physical swatch", (await page.locator("[data-token]").count()) === 384);
    await page.evaluate(() => {
      window.__clipboardMode = "failed";
    });
    await page.getByRole("button", { name: "Copy bg-color:red-500", exact: true }).click();
    check("Palette denied copy supplies the actual manual token", (await page.getByRole("textbox", { name: "Token to copy manually" }).inputValue()) === "bg-color:red-500");
    await page.evaluate(() => {
      window.__clipboardMode = "pending";
    });
    await page.getByRole("button", { name: "Copy bg-color:blue-500", exact: true }).click();
    check("Palette does not report a pending write as copied", (await page.locator('[aria-label="palette matrix"] [role="status"]').textContent()).startsWith("Copying"));
    await page.evaluate(() => window.__finishClipboard());
    await poll(
      () => page.locator('[aria-label="palette matrix"] [role="status"]').textContent(),
      (value) => value === "Copied bg-color:blue-500",
      "palette actual success",
    );
    check("Palette announces success after the write", true);
  });

  await run("Official button scenes and actual native behavior", async () => {
    await open("official-components--btn");
    const workbench = page.locator("[data-learning-workbench]");
    const scenes = ["solid-button", "outline-button", "anchor", "labelled-icon", "icon-only", "pressed", "disabled", "aria-disabled", "press-color", "large", "loading"];
    for (const scene of scenes) {
      await workbench.getByRole("combobox", { name: "Scenario", exact: true }).selectOption(scene);
      await poll(
        () => workbench.getAttribute("data-learning-scene"),
        (value) => value === scene,
        `btn ${scene}: committed scenario`,
      );
      const code = await workbench.locator('[aria-label="Code listing"]').textContent();
      check(`btn ${scene}: current consumption code`, code.trim().length > 5 && !/on\w+=\{(?:blockActivation|on\w+|closeDropdownOnEscape)\}/u.test(code));
      if (scene === "disabled") check("Native disabled button cannot activate", await workbench.getByRole("button", { name: "Upload file", exact: true }).isDisabled());
      if (scene === "aria-disabled") {
        await page.evaluate(() => {
          window.__activation = [];
          document.addEventListener("click", (event) => {
            if (event.target instanceof Element && event.target.closest('[aria-disabled="true"]')) window.__activation.push(event.defaultPrevented);
          });
        });
        const button = workbench.getByRole("button", { name: "Publish page", exact: true });
        await button.focus();
        await page.keyboard.press("Space");
        check("ARIA-disabled keyboard activation is prevented", (await page.evaluate(() => window.__activation)).includes(true));
      }
      const saveButtons = page.getByRole("button", { name: "Save changes", exact: true });
      check(`btn ${scene}: each Save changes specimen appears once`, (await saveButtons.count()) === 2);
      if (scene === "loading") {
        const loading = workbench.getByRole("button", { name: "Save changes", exact: true });
        check("Loading begins with an available labelled action", await loading.evaluate((node) => node.children.length === 1 && node.children[0].tagName === "SPAN" && !node.children[0].className && node.getAttribute("aria-busy") === "false"));
        check("Loading code includes a complete component and its imports", code.includes('from "react"') && code.includes("export function ButtonLoading") && code.includes("export function SaveChanges"), code);
        await workbench.getByRole("combobox", { name: "Simulated response" }).selectOption("fast");
        await loading.click();
        await workbench.getByRole("status").filter({ hasText: "Changes saved." }).waitFor();
        check("Fast loading example completes without a spinner", (await loading.locator(".btn-spinner").count()) === 0);
      }
    }
  });

  await run("Compact ordinary action follows the root surface style", async () => {
    await open("official-components--btn", { scene: "compact" });
    await page.mouse.move(0, 0);
    const button = page.locator("[data-learning-workbench]").getByRole("button", { name: "Edit selection", exact: true });
    const previous = await page.locator("html").getAttribute("data-css-surface");
    try {
      for (const surface of ["hairline", "layered"]) {
        await page.evaluate((value) => document.documentElement.setAttribute("data-css-surface", value), surface);
        const styles = await poll(
          () =>
            button.evaluate((node) => {
              const css = getComputedStyle(node);
              const probe = document.createElement("span");
              probe.style.backgroundColor = "var(--color-neutral-200)";
              probe.style.borderColor = "var(--color-neutral-600)";
              document.body.append(probe);
              const expected = getComputedStyle(probe);
              const result = { background: css.backgroundColor, border: css.borderTopColor, height: node.getBoundingClientRect().height, neutralFill: expected.backgroundColor, neutralBorder: expected.borderTopColor };
              probe.remove();
              return result;
            }),
          (value) => (surface === "hairline" ? value.background === "rgba(0, 0, 0, 0)" && value.border === value.neutralBorder : value.background === value.neutralFill && value.border === "rgba(0, 0, 0, 0)"),
          `compact ${surface} computed style`,
        );
        check(`Compact ${surface}: ordinary action uses the matching fill and boundary`, styles.height === 24, styles);
      }
    } finally {
      await page.evaluate((value) => (value === null ? document.documentElement.removeAttribute("data-css-surface") : document.documentElement.setAttribute("data-css-surface", value)), previous);
    }
  });

  await run("Icons: complete catalogs and actual generated modes", async () => {
    const ids = { lucide: "lucide", carbon: "carbon", logo: "logo", flagpack: "flagpack", crypto: "cryptocurrency" };
    for (const [collection, entry] of Object.entries(manifest.collections)) {
      const start = Date.now();
      await open(`icons-${collection}--${ids[collection]}`);
      await waitIcon(entry.defaultIcon);
      result.timings.push({ collection, phase: "first-page-and-rule", ms: Date.now() - start });
      check(`${collection}: complete visible names and aliases`, (await page.locator("[data-icon-cell]").count()) === entry.count);
      const style = await page.locator("[data-icon-preview]").evaluate((node) => {
        const css = getComputedStyle(node);
        return { mask: css.maskImage || css.webkitMaskImage, background: css.backgroundImage, width: Number.parseFloat(css.width), height: Number.parseFloat(css.height) };
      });
      check(`${collection}: real generated ${["flagpack", "crypto"].includes(collection) ? "image" : "mask"}`, (["flagpack", "crypto"].includes(collection) ? style.background : style.mask).includes("data:image/svg+xml"), style);
      check(`${collection}: nonzero preview geometry`, style.width > 0 && style.height > 0, style);
      if (collection === "flagpack") check("Flagpack keeps its non-square ratio", style.width > style.height, style);
    }
    await open("icons-lucide--lucide", { scene: "icon", icon: "alarm-check" });
    await waitIcon("alarm-check");
    check(
      "Alias URL, class, generated selector and explanation agree",
      (await page.locator("[data-icon-class]").textContent()) === "icon:lucide-alarm-check" && (await page.locator("#selected-icon").textContent()).includes("Alias of alarm-clock-check") && (await page.locator("style[data-icon-preview-css]").textContent()).includes(".icon\\:lucide-alarm-check"),
    );
    await page.getByRole("searchbox").fill("definitely-no-such-icon");
    check("Empty search retains selected icon", (await page.getByRole("button", { name: "Show all icons" }).isVisible()) && (await page.locator('[data-icon-preview="alarm-check"]').count()) === 1);
    await page.getByRole("button", { name: "Show all icons" }).click();
    check("Clear returns keyboard focus to search", await page.getByRole("searchbox").evaluate((node) => node === document.activeElement));
    await selectIcon("house");
    await waitIcon("house");
    check("Selecting a glyph does not copy it", await page.evaluate(() => window.__copied.length === 0));
  });

  await run("Icons clipboard failure and stale promise", async () => {
    await open("icons-lucide--lucide");
    await waitIcon("house");
    await page.evaluate(() => {
      window.__clipboardMode = "failed";
    });
    await page.getByRole("button", { name: "Copy class", exact: true }).click();
    await page.getByText("Copy failed. Select the displayed text to copy manually.", { exact: true }).waitFor();
    check("Clipboard denial keeps selectable class", (await page.locator("[data-icon-class]").textContent()) === "icon:lucide-house");
    await page.evaluate(() => {
      window.__clipboardMode = "pending";
    });
    await page.getByRole("button", { name: "Copy class", exact: true }).click();
    check("Pending clipboard does not claim success", await page.getByText("Copying…", { exact: true }).isVisible());
    await selectIcon("sun");
    await waitIcon("sun");
    await page.evaluate(() => window.__finishClipboard());
    check("Old clipboard completion cannot label the new selection copied", (await page.getByText("Copied", { exact: true }).count()) === 0);
  });

  await run("Icons chunk failure, retry and stale load", async () => {
    await open("icons-lucide--lucide");
    await waitIcon("house");
    const failingName = Object.keys(manifest.collections.lucide.entries).find((icon) => manifest.collections.lucide.entries[icon].chunk === "lucide-000");
    const routePattern = /(?:chunks\/lucide-000\.json|assets\/lucide-000-[^/]+\.(?:js|json))(?:\?|$)/u;
    await page.route(routePattern, (route) => route.abort("failed"));
    await selectIcon(failingName);
    await page.getByRole("button", { name: "Retry preview", exact: true }).waitFor();
    check("Failed load shows no stale icon", (await page.locator("[data-icon-preview]").count()) === 0);
    await page.getByRole("button", { name: "Retry preview", exact: true }).focus();
    await page.unroute(routePattern);
    await page.keyboard.press("Enter");
    await waitIcon(failingName);
    check("Retry succeeds and retains a stable focus target", await page.locator("#selected-icon").evaluate((node) => node === document.activeElement));
    let release;
    let handled;
    const routeHandled = new Promise((resolve) => {
      handled = resolve;
    });
    const delayed = new Promise((resolve) => {
      release = resolve;
    });
    const delayedName = Object.keys(manifest.collections.lucide.entries).find((icon) => manifest.collections.lucide.entries[icon].chunk === "lucide-001");
    const delayedPattern = /(?:chunks\/lucide-001\.json|assets\/lucide-001-[^/]+\.(?:js|json))(?:\?|$)/u;
    await page.route(delayedPattern, async (route) => {
      await delayed;
      try {
        await route.continue();
      } finally {
        handled();
      }
    });
    await selectIcon(delayedName);
    await selectIcon("house");
    await waitIcon("house");
    release();
    await routeHandled;
    await page.unroute(delayedPattern);
    await new Promise((resolve) => setTimeout(resolve, 250));
    check("Late rule cannot replace the latest selection", (await page.locator("[data-icon-preview]").getAttribute("data-icon-preview")) === "house" && (await page.locator("style[data-icon-preview-css]").count()) === 1);
    await open("concepts-installation--installation");
    check("Leaving Icons cleans up its injected style", (await page.locator("style[data-icon-preview-css]").count()) === 0);
  });

  await run("Narrow viewport and RTL", async () => {
    await page.setViewportSize({ width: 320, height: 844 });
    for (const id of ["concepts-classes--classes-story", "official-components--btn", "icons-lucide--lucide"]) {
      await open(id, {}, { theme: "dark", primary: "blue", neutral: "slate" });
      await page.locator("html").evaluate((node) => {
        node.dir = "rtl";
      });
      const box = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
      check(`${id}: 320px RTL has no page overflow`, box.scroll <= box.width + 1, box);
      if (name === "chromium") await page.screenshot({ path: `output/playwright/sections-${id}-320.png` });
    }
    await page.setViewportSize({ width: 1280, height: 800 });
  });
  await run("Independent copied-code consumer", async () => {
    const host = await context.newPage();
    await host.setContent(`<html><head><style>${consumer.css}</style></head><body><div id="app"></div><script type="module">${consumer.script.replaceAll("</script", "<\\/script")}</script></body></html>`);
    await host.getByRole("button", { name: "Upload file", exact: true }).waitFor();
    check("Independent consumer: exact copied code has no private callback", !/on\w+=\{(?:blockActivation|on\w+)\}/u.test(consumer.code));
    check("Independent consumer: native disabled is effective", await host.getByRole("button", { name: "Upload file", exact: true }).isDisabled());
    await host.evaluate(() => {
      window.__blocked = false;
      document.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest('[aria-disabled="true"]')) window.__blocked = event.defaultPrevented;
      });
    });
    await host.getByRole("button", { name: "Publish page", exact: true }).focus();
    await host.keyboard.press("Space");
    check("Independent consumer: copied ARIA-disabled handler blocks keyboard", await host.evaluate(() => window.__blocked));
    const styles = await host.locator('[role="img"]').evaluateAll((nodes) =>
      nodes.map((node) => {
        const css = getComputedStyle(node);
        return { mask: css.maskImage || css.webkitMaskImage, background: css.backgroundImage, height: css.height };
      }),
    );
    check("Independent consumer: monochrome icon has generated mask", styles[0].mask.includes("data:image/svg+xml"), styles[0]);
    check("Independent consumer: colored icon has generated image", styles[1].background.includes("data:image/svg+xml"), styles[1]);
    check(
      "Independent consumer: both icons render at their copied size",
      styles.every((style) => style.height === "32px"),
      styles,
    );
    await host.close();
  });
  await browser.close();
  writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
}
report.passed = report.failures.length === 0;
writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ passed: report.passed, engines: report.engines.map((engine) => ({ name: engine.name, version: engine.version, assertions: engine.checks.length })), failures: report.failures, output }, null, 2));
if (!report.passed) process.exitCode = 1;
