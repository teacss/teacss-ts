import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { normalizePath } from "vite";
import * as astro from "./index";
import { pluginTeacss } from "./index";

const root = join(import.meta.dir, ".tmp", "empty-root");
const dirs: string[] = [];

function tempRoot() {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "astro-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("exports the integration only as pluginTeacss", () => {
  expect(Object.keys(astro)).toEqual(["pluginTeacss"]);
});

it("returns an Astro integration that registers the Vite plugin", () => {
  const integration = pluginTeacss({ presets: [presetStandard()] });

  expect(integration.name).toBe("@teacss/astro");
  const setup = integration.hooks["astro:config:setup"];
  expect(typeof setup).toBe("function");

  // Run the setup hook with mocks and assert it wires the TeaCSS Vite plugin
  // and injects the per-page entry.
  let viteConfig: any;
  const injected: Array<[string, string]> = [];
  setup!({
    updateConfig: (cfg: any) => {
      viteConfig = cfg;
    },
    injectScript: (stage: string, content: string) => injected.push([stage, content]),
  } as any);

  const pluginNames = viteConfig.vite.plugins.flat().map((p: any) => p.name);
  expect(pluginNames).toContain("teacss");
  expect(pluginNames).toContain("teacss:astro");
  expect(injected.some(([stage]) => stage === "page-ssr")).toBe(true);
});

it("serves the injected entry via the teacss:astro plugin", async () => {
  const integration = pluginTeacss({ presets: [presetStandard()] });
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const plugins = viteConfig.vite.plugins.flat();
  const inject = plugins.find((p: any) => p.name === "teacss:astro");
  inject.configResolved({ root: root, plugins }); // wires ctx from teacss:api

  expect(await inject.resolveId.call({ resolve: () => {} }, "teacss-astro")).toBe("teacss-astro");
  expect(inject.load("teacss-astro")).toContain('import "virtual:teacss.css"');
  expect(inject.load("/project/not-teacss-astro")).toBeUndefined();
});

it("aligns a custom generated stylesheet id through Vite resolution", async () => {
  const integration = pluginTeacss({ presets: [presetStandard()], virtualModulePrefix: "tea+dev" });
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const plugins = viteConfig.vite.plugins.flat();
  const main = plugins.find((plugin: any) => plugin.name === "teacss");
  const inject = plugins.find((plugin: any) => plugin.name === "teacss:astro");
  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root, plugins });
  inject.configResolved({ root, plugins });
  const resolutions: unknown[][] = [];
  const importer = join(root, "page.astro");

  const resolved = await inject.resolveId.call(
    {
      resolve(...args: unknown[]) {
        resolutions.push(args);
        return { id: args[0] };
      },
    },
    "/tea+dev.css",
    importer,
  );

  expect(resolved).toEqual({ id: normalizePath(join(root, "/tea+dev.css")) });
  expect(resolutions).toEqual([[normalizePath(join(root, "/tea+dev.css")), importer, { skipSelf: true }]]);
});

it("reports a missing TeaCSS Vite API during configuration", () => {
  const integration = pluginTeacss();
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const inject = viteConfig.vite.plugins.flat().find((plugin: any) => plugin.name === "teacss:astro");

  expect(() => inject.configResolved({ root, plugins: [inject] })).toThrow("[@teacss/astro] Unable to find TeaCSS Vite plugin API");
});

it("uses string injection options as complete module statements", () => {
  const integration = pluginTeacss({ injectEntry: 'import "virtual:teacss.css";\nimport "./styles.css";', injectExtra: ['import "./fonts.css";'] });
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const inject = viteConfig.vite.plugins.flat().find((plugin: any) => plugin.name === "teacss:astro");

  expect(inject.load("teacss-astro")).toEqual('import "virtual:teacss.css";\nimport "./styles.css";\nimport "./fonts.css";');
});

it("loads the CSS entry by default when no inline TeaCSS config is passed", async () => {
  const dir = tempRoot();
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc; }\n@teacss;\n');

  const integration = pluginTeacss();
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const plugins = viteConfig.vite.plugins.flat();
  const main = plugins.find((p: any) => p.name === "teacss");
  const api = plugins.find((p: any) => p.name === "teacss:api").api;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: dir, plugins } as any);

  const config = await api.getContext().getConfig();
  expect(config.theme?.colors?.brand?.["500"]).toBe("#abcabc");
});

it("loads the CSS entry when only Vite options are passed", async () => {
  const dir = tempRoot();
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc; }\n@teacss;\n');

  const integration = pluginTeacss({ lightningcss: false, mode: "global" });
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const plugins = viteConfig.vite.plugins.flat();
  const main = plugins.find((p: any) => p.name === "teacss");
  const api = plugins.find((p: any) => p.name === "teacss:api").api;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: dir, plugins } as any);

  expect((await api.getContext().getConfig()).theme?.colors?.brand?.["500"]).toEqual("#abcabc");
});

it("injects nothing when injectEntry is false", () => {
  const integration = pluginTeacss({ injectEntry: false, presets: [presetStandard()] } as any);
  let viteConfig: any;
  const injected: Array<[string, string]> = [];
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: (s: string, c: string) => injected.push([s, c]) } as any);

  expect(injected.length).toBe(0);
  const plugins = viteConfig.vite.plugins.flat();
  const inject = plugins.find((p: any) => p.name === "teacss:astro");
  inject.configResolved({ root: root, plugins });
  expect(inject.load("teacss-astro")).toBe("");
});
