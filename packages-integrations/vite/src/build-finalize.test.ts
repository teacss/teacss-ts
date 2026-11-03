import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import * as lightningcss from "lightningcss";
import * as vite from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture(entry: string, extra: Record<string, string> = {}) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "build-finalize-"));
  roots.push(root);
  const files = {
    "index.html": '<script type="module" src="/main.js"></script>',
    "main.js": 'import "virtual:teacss.css";\n// @teacss-include\ndocument.body.className = "p:4 m:2 d:flex@md color:red@hover gap:[3px]";',
    "index.css": entry,
    ...extra,
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

async function buildCss(root: string, cssMinify: "lightningcss" | false) {
  await vite.build({ root, configFile: false, logLevel: "silent", css: { transformer: "lightningcss" }, build: { cssMinify, minify: false }, plugins: pluginTeacss(join(root, "index.css")) });
  const assets = join(root, "dist/assets");
  return readdirSync(assets)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(assets, file), "utf8"))
    .join("");
}

// One-pass output of this fixture. The former two passes (preprocessCSS, then minify) produced the same
// stylesheet plus one more repeated `-webkit-text-decoration:inherit;`: lightningcss adds that prefix again
// on every pass over the reset's `:where(a)` rule.
const ONE_PASS_SHA256 = "21dfabcda39f04c40bf2b215aad6a65aa17ae4ffce8c783833b6c1bb90a9168a";

it("minifies the generated stylesheet in one lightningcss pass without Vite preprocessing", async () => {
  const root = fixture('@presets "standard"; @source "./main.js"; @media (min-width: 1px) { .keep { color: red; } } @teacss;');
  const preprocess = spyOn(vite, "preprocessCSS");
  try {
    const css = await buildCss(root, "lightningcss");
    expect(createHash("sha256").update(css).digest("hex")).toBe(ONE_PASS_SHA256);
    expect(preprocess).not.toHaveBeenCalled();
  } finally {
    preprocess.mockRestore();
  }
});

it.each(["lightningcss", false] as const)("keeps generated utilities behind stylesheets that load first with cssMinify %p", async (cssMinify) => {
  const root = fixture('@presets "standard"; @teacss;', {
    "main.js": 'import "./before.css";\nimport "virtual:teacss.css";\n// @teacss-include\ndocument.body.className = "p:4";',
    "before.css": ".before { color: red; }",
  });
  const css = await buildCss(root, cssMinify);
  expect(css).toContain(".before");
  expect(css).toContain("p\\:4");
  expect(css).not.toContain("teacss-placeholder");
  expect(css.indexOf(".before")).toBeLessThan(css.indexOf("p\\:4"));
});

it("still lets Vite inline an @import that reaches the generated stylesheet", async () => {
  const root = fixture("@teacss;", { "extra.css": ".extra { color: blue; }" });
  await vite.build({
    root,
    configFile: false,
    logLevel: "silent",
    css: { transformer: "lightningcss" },
    build: { cssMinify: "lightningcss", minify: false },
    plugins: pluginTeacss({ presets: [], preflights: [{ getCSS: () => '@import "./extra.css";' }] }),
  });
  const assets = join(root, "dist/assets");
  const css = readdirSync(assets)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(assets, file), "utf8"))
    .join("");
  expect(css).toContain(".extra{color:#00f}");
  expect(css).not.toContain("@import");
});

it("preprocesses a Sass file the generated stylesheet imports, with Vite's preprocessor workers on", async () => {
  const root = fixture("@teacss;", { "extra.scss": "$color: blue;\n.extra { color: $color; }\n" });
  await vite.build({
    root,
    configFile: false,
    logLevel: "silent",
    css: { transformer: "lightningcss", preprocessorMaxWorkers: true },
    build: { cssMinify: "lightningcss", minify: false },
    plugins: pluginTeacss({ presets: [], preflights: [{ getCSS: () => '@import "./extra.scss";' }] }),
  });
  const assets = join(root, "dist/assets");
  const css = readdirSync(assets)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(assets, file), "utf8"))
    .join("");
  expect(css).toContain(".extra{color:#00f}");
});

it("passes only the user's visitor to the final minify, whose input is already guarded", async () => {
  const root = fixture('@presets "standard"; @source "./main.js"; @teacss;');
  const visitor = { Declaration: { opacity: () => undefined } };
  const transform = spyOn(lightningcss, "transform");
  try {
    await vite.build({ root, configFile: false, logLevel: "silent", css: { transformer: "lightningcss", lightningcss: { visitor } }, build: { cssMinify: "lightningcss", minify: false }, plugins: pluginTeacss(join(root, "index.css")) });
    const minify = transform.mock.calls.find(([options]) => options.minify && options.code.toString().includes("p\\:4"));
    expect(minify?.[0].visitor).toBe(visitor);
  } finally {
    transform.mockRestore();
  }
});

it("keeps the generated stylesheet when esbuild minifies, which drops legal comments", async () => {
  const root = fixture('@presets "standard"; @teacss;');
  await vite.build({ root, configFile: false, logLevel: "silent", build: { cssMinify: "esbuild" }, plugins: pluginTeacss(join(root, "index.css")) });
  const assets = join(root, "dist/assets");
  const css = readFileSync(join(assets, readdirSync(assets).find((file) => file.endsWith(".css"))!), "utf8");
  expect(css).toContain(".p\\:4{");
  expect(css).not.toContain("teacss-placeholder");
});

it.each(["/", "/product/", "/my%20app/", "./"])("links the CSS file a build without CSS code splitting emitted with base %p", async (base) => {
  const root = fixture('@presets "standard"; @teacss;', { "pages/about.html": '<script type="module" src="/main.js"></script>' });
  const input = [join(root, "index.html"), join(root, "pages/about.html")];
  await vite.build({ root, base, configFile: false, logLevel: "silent", build: { cssCodeSplit: false, minify: false, rollupOptions: { input } }, plugins: pluginTeacss(join(root, "index.css")) });
  const emitted = readdirSync(join(root, "dist/assets")).filter((file) => file.endsWith(".css"));
  expect(emitted).toHaveLength(1);
  for (const page of ["index.html", "pages/about.html"]) {
    expect(readFileSync(join(root, "dist", page), "utf8").match(/<link rel="stylesheet"[^>]*href="[^"]*\/assets\/([^"]+)"/)?.[1]).toBe(emitted[0]);
  }
});

it.each([
  ["a URL", "/", (file: string) => `https://cdn.example/${file}?v=1`, (file: string) => `https://cdn.example/assets/${file}?v=1`],
  ["{ relative: false }", "./", () => ({ relative: false }), (file: string) => `./assets/${file}`],
] as const)("links the CSS file a build without CSS code splitting emitted when renderBuiltUrl returns %s", async (_, base, renderBuiltUrl, href) => {
  const root = fixture('@presets "standard"; @teacss;', { "pages/about.html": '<script type="module" src="/main.js"></script>' });
  const input = [join(root, "index.html"), join(root, "pages/about.html")];
  await vite.build({ root, base, configFile: false, logLevel: "silent", experimental: { renderBuiltUrl }, build: { cssCodeSplit: false, minify: false, rollupOptions: { input } }, plugins: pluginTeacss(join(root, "index.css")) });
  const emitted = readdirSync(join(root, "dist/assets")).filter((file) => file.endsWith(".css"));
  expect(emitted).toHaveLength(1);
  for (const page of ["index.html", "pages/about.html"]) {
    expect(readFileSync(join(root, "dist", page), "utf8").match(/<link rel="stylesheet"[^>]*href="([^"]*)"/)?.[1]).toBe(href(emitted[0]));
  }
});

it("links the CSS file a builder's client emitted without CSS code splitting, beside an SSR environment", async () => {
  const root = fixture('@presets "standard"; @teacss;', { "pages/about.html": '<script type="module" src="/main.js"></script>' });
  const input = [join(root, "index.html"), join(root, "pages/about.html")];
  const builder = await vite.createBuilder({
    root,
    base: "./",
    configFile: false,
    logLevel: "silent",
    plugins: pluginTeacss(join(root, "index.css")),
    builder: {},
    environments: { client: { build: { cssCodeSplit: false, minify: false, rollupOptions: { input } } }, ssr: { build: { outDir: "dist-ssr", rollupOptions: { input: join(root, "main.js") } } } },
  });
  await builder.build(builder.environments.client!);
  const emitted = readdirSync(join(root, "dist/assets")).filter((file) => file.endsWith(".css"));
  expect(emitted).toHaveLength(1);
  expect(readFileSync(join(root, "dist/index.html"), "utf8").match(/<link rel="stylesheet"[^>]*href="([^"]*)"/)?.[1]).toBe(`./assets/${emitted[0]}`);
  expect(readFileSync(join(root, "dist/pages/about.html"), "utf8").match(/<link rel="stylesheet"[^>]*href="([^"]*)"/)?.[1]).toBe(`../assets/${emitted[0]}`);
});

describe("a project with no CSS entry", () => {
  async function warnings(root: string, config?: Parameters<typeof pluginTeacss>[0]) {
    const logger = vite.createLogger("silent");
    const warned: string[] = [];
    logger.warn = (message) => void warned.push(message);
    await vite.resolveConfig({ root, configFile: false, customLogger: logger, plugins: [pluginTeacss(config)] }, "build");
    return warned.filter((message) => message.includes("[teacss]"));
  }

  it("warns and names where discovery looks", async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-vite-no-entry-"));
    roots.push(root);
    const [warning, ...others] = await warnings(root);
    expect(others).toEqual([]);
    expect(warning).toContain("index.css");
    expect(warning).toContain("src/index.css");
    expect(warning).toContain("teacss.entry");
  });

  it("stays quiet when a CSS entry or inline presets configure the project", async () => {
    const root = fixture('@presets "standard"; @teacss;');
    expect(await warnings(root)).toEqual([]);
    const empty = mkdtempSync(join(tmpdir(), "teacss-vite-no-entry-"));
    roots.push(empty);
    expect(await warnings(empty, { presets: [{ name: "inline" }] })).toEqual([]);
    expect(await warnings(empty, { rules: [["test:brand", { color: "red" }]] })).toEqual([]);
  });
});

describe("build.cssMinify set by the plugin", () => {
  const resolved = (config: vite.InlineConfig = {}, plugins: vite.PluginOption[] = []) => vite.resolveConfig({ configFile: false, logLevel: "silent", ...config, plugins: [pluginTeacss(), ...plugins] }, "build");

  it("leaves CSS unminified with build.minify: false", async () => {
    expect((await resolved({ build: { minify: false } })).build.cssMinify).toBe(false);
    expect((await resolved()).build.cssMinify).toBe("lightningcss");
  });

  it("keeps each environment's own choice", async () => {
    const config = await resolved({ environments: { client: { build: { minify: false } }, edge: { consumer: "server" }, explicit: { build: { minify: false, cssMinify: "esbuild" } } } });
    expect(config.environments.client?.build.cssMinify).toBe(false);
    expect(config.environments.edge?.build.cssMinify).toBe("lightningcss");
    expect(config.environments.explicit?.build.cssMinify).toBe("esbuild");
    const topLevelOff = await resolved({ build: { minify: false }, environments: { client: { build: { minify: true } } } });
    expect(topLevelOff.environments.client?.build.cssMinify).toBe("lightningcss");
  });

  it("lets a later plugin's build.cssMinify win", async () => {
    for (const patch of [{ build: { cssMinify: false } }, { environments: { client: { build: { cssMinify: false } } } }]) {
      const config = await resolved({}, [{ name: "later", config: () => patch }]);
      expect(config.environments.client?.build.cssMinify).toBe(false);
    }
  });

  it("finalizes the generated stylesheet with the building environment's choice", async () => {
    const root = fixture('@presets "standard"; @teacss;');
    await vite.build({ root, configFile: false, logLevel: "silent", environments: { client: { build: { minify: false } } }, plugins: pluginTeacss(join(root, "index.css")) });
    const css = readdirSync(join(root, "dist/assets")).find((file) => file.endsWith(".css"));
    expect(readFileSync(join(root, "dist/assets", css!), "utf8")).toContain("padding: calc(var(--spacing) * 4)");
  });
});
