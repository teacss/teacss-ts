import { afterEach, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { UserConfig } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import postcss from "postcss";
import { createPlugin } from "./esm";

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function processor(config: UserConfig = { presets: [presetStandard({ preflight: "on-demand" })], content: { filesystem: [] } }) {
  const transform = createPlugin({ configOrPath: config });
  return async (input: string, from = "input.css") => {
    const root = postcss.parse(input, { from });
    const result = root.toResult({ from });
    await transform(root, result);
    return root.toString();
  };
}

it("keeps dependencies used only by apply beside an otherwise empty entry", async () => {
  const css = await processor()(".test{@apply text-color:red-500 translate-x:2;}@teacss;");
  expect(css.includes("--color-red-500:")).toEqual(true);
  expect(css.includes("--spacing:")).toEqual(true);
  expect(css.includes(".text-color\\:red-500")).toEqual(false);
  expect(css.includes(".translate-x\\:2")).toEqual(false);
});

it("appends one dependency preflight after imports in a module without an entry", async () => {
  const css = await processor()('@charset "UTF-8";@import "./base.css";.a{@apply p:4;}.b{@apply p:4;}');
  expect(css.startsWith('@charset "UTF-8";@import "./base.css";')).toEqual(true);
  expect(css.match(/--spacing:/g)?.length).toEqual(1);
  expect(css.includes("box-sizing:border-box")).toEqual(false);
  expect(css.includes(".p\\:4")).toEqual(false);
});

it("does not retain dependencies from a previous module or an empty apply", async () => {
  const transform = processor();
  expect((await transform(".a{@apply p:4;}", "first.css")).includes("--spacing:")).toEqual(true);
  const next = await transform(".b{@apply text-color:red-500;}", "second.css");
  expect(next.includes("--color-red-500:")).toEqual(true);
  expect(next.includes("--spacing:")).toEqual(false);
  expect(await transform(".empty{@apply;}", "empty.css")).toEqual(".empty{}");
  expect(await transform(".a{color:red;}", "first.css")).toEqual(".a{color:red;}");
});

it("does not repeat static full preflights when apply needs no dynamic preflight", async () => {
  const transform = processor({ presets: [presetStandard({ preflight: true })], content: { filesystem: [] } });
  expect(await transform(".a{@apply p:4;}")).toEqual(".a{padding:calc(var(--spacing) * 4);}");
  expect(await transform(".a{@apply p:4;}", "styles.module.css")).toEqual(".a{padding:calc(var(--spacing) * 4);}");
});

it("keeps on-demand dark modes and role bindings global in CSS Modules", async () => {
  const transform = processor({
    presets: [presetStandard({ preflight: "on-demand" })],
    content: { filesystem: [] },
    theme: {
      colors: { primary: { "500": "red" } },
      semanticColors: { ring: "var(--color-primary-500)" },
      modes: { dark: { colors: { primary: { "500": "blue" } } } },
      rolePalettes: { primary: ["green"] },
    },
  });
  const css = await transform(".panel{@apply bg-color:$color-ring;}", "styles.module.css?direct#id");
  expect(css.startsWith(".panel{background-color:var(--color-ring);}")).toEqual(true);
  expect(css.includes("@scope (:global(:where(")).toEqual(true);
  expect(css.includes('[data-css-mode="dark"]')).toEqual(true);
  expect(css.includes('[data-css-primary="green"]')).toEqual(true);
  expect(css.includes(":global(:where(:scope))")).toEqual(true);
  expect(css.includes("--color-primary-500:var(--color-green-500)")).toEqual(true);
  expect(css.includes(":global(.panel)")).toEqual(false);
});

it("preserves configured native layer ordering for asynchronous apply preflights", async () => {
  const transform = processor({
    rules: [["test:used", { color: "var(--used)" }]],
    layers: { utilities: 0, tokens: -2, reset: -3 },
    outputToCssLayers: { allLayers: true, cssLayerName: (layer) => `tea-${layer}` },
    preflights: [
      { layer: "reset", getCSS: () => ":root{--static:1}" },
      {
        layer: "tokens",
        async getCSS({ generated }) {
          await Promise.resolve();
          return generated?.length ? ":root{--used:red}" : undefined;
        },
      },
    ],
    content: { filesystem: [] },
  });
  const css = await transform("@layer app;.a{@apply test:used;}");
  expect(css.startsWith("@layer app;")).toEqual(true);
  expect(css.includes("tea-reset, tea-tokens, tea-utilities;")).toEqual(true);
  expect(css.includes("@layer tea-tokens{")).toEqual(true);
  expect(css.includes(":root{--used:red}")).toEqual(true);
  expect(css.includes("--static:")).toEqual(false);
  expect(css.includes(".test\\:used{")).toEqual(false);
});

it("uses the reloaded CSS entry theme for apply dependencies", async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-postcss-apply-preflights-"));
  temporaryDirectories.push(directory);
  const presetPath = join(directory, "red.mjs");
  const entryPath = join(directory, "index.css");
  writeFileSync(presetPath, 'export default () => ({name:"fixture",theme:{color:"red"},rules:[["test:used",{color:"var(--color-brand-500)"}]],preflights:[{getCSS:({theme,generated})=>generated?.length?":root{--color-brand-500:"+theme.color+"}":undefined}]});');
  writeFileSync(join(directory, "blue.mjs"), 'export default () => ({name:"fixture",theme:{color:"blue"},rules:[["test:used",{color:"var(--color-brand-500)"}]],preflights:[{getCSS:({theme,generated})=>generated?.length?":root{--color-brand-500:"+theme.color+"}":undefined}]});');
  writeFileSync(entryPath, '@presets "./red.mjs";@teacss;');
  const transform = createPlugin({ cwd: directory, configOrPath: entryPath });
  const process = async () => {
    const root = postcss.parse(".a{@apply test:used;}");
    await transform(root, root.toResult({ from: join(directory, "module.css") }));
    return root.toString();
  };
  expect((await process()).includes("--color-brand-500:red")).toEqual(true);
  writeFileSync(entryPath, '@presets "./blue.mjs";@teacss;');
  const changed = await process();
  expect(changed.includes("--color-brand-500:blue")).toEqual(true);
  expect(changed.includes("--color-brand-500:red")).toEqual(false);
});

it("keeps mode aliases global around a local conditioned CSS Module rule", async () => {
  const transform = processor({ presets: [presetStandard({ preflight: false, modeSelectors: { dark: ".night", light: ".day" } })], content: { filesystem: [] } });
  const css = await transform(".panel{@apply p:4@dark;}", "panel.module.css");
  expect(css).toContain("@scope (:global(:where(");
  expect(css).toContain(".night");
  expect(css).toContain(".panel:is(:scope,*){padding:");
  expect(css).not.toContain(":global(.panel)");
  expect(css).toContain(':global(:where([data-css-mode="dark"])){--T-context-mode-dark-root:initial}');
  expect(css).toContain(":global(:where(:is(.night))){--T-context-alias-dark-root:initial}");
  expect(css).toContain(":global(:where(:is(.night)) *){--T-context-alias-dark-descendants:initial}");
  expect(css).toContain(":global(:where(:is(.day))){--T-context-alias-light-root:initial}");
});
