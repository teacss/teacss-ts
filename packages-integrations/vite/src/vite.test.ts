import { expect, it } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import teacss from "./index";

const root = mkdtempSync(join(tmpdir(), "teacss-vite-"));

it("exposes the plugin pair with a global-mode api", () => {
  const plugins = teacss({ presets: [presetStandard()] });
  expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api"]);

  const api = (plugins[1] as any).api;
  expect(api.getMode()).toBe("global");
  expect(api.getContext()).toBeTruthy();
});

it("scans source and serves generated CSS from the virtual entry", async () => {
  const plugins = teacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  expect(resolved).toBe("/__tea.css");

  await main.transform('<div class="p:4 bg-color:red-500"></div>', join(root, "demo.html"));

  const css = await main.load(resolved);
  expect(css).toContain("padding");
  expect(css).toContain("background-color");
});

it("inlines @apply (incl. conditions) in .css via the directives transformer", async () => {
  const plugins = teacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  const res = await main.transform(".btn{ @apply p:4 m:2@hover; }", join(root, "x.css"));
  expect(res?.code).toContain("padding:"); // unconditioned → inlined
  expect(res?.code).toContain(".btn:hover{"); // @hover → host-scoped rule
  expect(res?.code).not.toContain("@apply");

  // Fast-bail: CSS without directives is left untouched (no transform result).
  const plain = await main.transform(".y{ color: red; }", join(root, "y.css"));
  expect(plain).toBeNull();
});

it("runs the pre-phase transformer: `:css:` compiles to a hashed class (default-on)", async () => {
  const plugins = teacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  // preset-standard ships transformerCompileClass (enforce: "pre") on by default;
  // the vite hook must run the pre phase for `:css:` to be rewritten.
  const res = await main.transform('<div class=":css: flex p:4" />', join(root, "demo.tsx"));
  expect(res?.code).toMatch(/class="css-[0-9a-z]{6}"/);
  expect(res?.code).not.toContain(":css:");
});

it("emits a build placeholder and replaces it in generateBundle", async () => {
  const plugins = teacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "build", root: root });
  const resolved = await main.resolveId("virtual:teacss.css");

  // Build mode serves a placeholder, not the (incomplete) CSS.
  const placeholder = await main.load(resolved);
  expect(placeholder).toContain("teacss-placeholder");

  // After scanning a utility, generateBundle rewrites the placeholder in CSS assets.
  await main.transform('<div class="p:4"></div>', join(root, "demo.html"));
  const bundle: Record<string, any> = { "a.css": { type: "asset", source: `.x{}\n${placeholder}` } };
  await main.generateBundle({}, bundle);

  expect(bundle["a.css"].source).toContain("padding");
  expect(bundle["a.css"].source).not.toContain("teacss-placeholder");
});
