import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { build, type LightningCSSOptions, preprocessCSS, resolveConfig } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture(files: Record<string, string>) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "easing-native-imports-"));
  roots.push(root);
  for (const [file, content] of Object.entries({
    "index.html": '<script type="module" src="/main.js"></script>',
    "main.js": 'import "./entry.css";',
    "index.css": "@teacss;",
    ...files,
  })) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

async function compile(root: string, options: { minify?: boolean; teacss?: boolean; lightningcss?: LightningCSSOptions } = {}) {
  await build({
    root,
    configFile: false,
    logLevel: "silent",
    css: { transformer: "lightningcss", lightningcss: options.lightningcss },
    build: { cssMinify: options.minify ? "lightningcss" : false, minify: false, sourcemap: true, assetsInlineLimit: 0 },
    plugins: options.teacss === false ? [] : pluginTeacss({ presets: [], content: { filesystem: [] } }),
  });
  const assets = join(root, "dist/assets");
  const files = readdirSync(assets);
  return {
    css: files
      .filter((file) => file.endsWith(".css"))
      .map((file) => readFileSync(join(assets, file), "utf8"))
      .join("\n"),
    js: files
      .filter((file) => file.endsWith(".js"))
      .map((file) => readFileSync(join(assets, file), "utf8"))
      .join("\n"),
    files,
  };
}

const authored = "cubic-bezier(calc(-1),-2,calc(-1),3)";
const expected = "cubic-bezier(0,-2,0,3)";
const invalid = "cubic-bezier(-1,-2,-1,3)";

for (const minify of [false, true]) {
  it(`retains imported rule identity, easing ranges and import conditions (minify ${minify})`, async () => {
    const root = fixture({
      "entry.css": '@import "./nested/first.css" layer(motion) supports(display: grid) screen;',
      "nested/first.css": '@import "./second.css"; .invalid-timing { animation-timing-function: cubic-bezier(-1,-2,-1,3) }',
      "nested/second.css": `
        .animation-timing { animation-timing-function: ${authored}; opacity: .1 }
        .transition-timing { transition-timing-function: ${authored}; opacity: .2 }
        .animation-shorthand { animation: pulse 2s ${authored}; opacity: .3 }
        .transition-shorthand { transition: opacity 2s ${authored}; opacity: .4 }
        @keyframes pulse { from { animation-timing-function: ${authored} } }
      `,
    });
    const css = (await compile(root, { minify })).css.replaceAll(/\s+/g, "");
    for (const selector of ["animation-timing", "transition-timing", "animation-shorthand", "transition-shorthand"]) {
      const rule = css.match(new RegExp(`\\.${selector}\\{([^}]+)\\}`))?.[1];
      expect(rule).toBeDefined();
      expect(rule).toContain(expected);
    }
    expect(css.match(/\.invalid-timing\{([^}]+)\}/)?.[1]).toContain(`animation-timing-function:${invalid}`);
    expect(css).toMatch(/@keyframespulse\{(?:from|0%)\{animation-timing-function:cubic-bezier\(0,-2,0,3\)/);
    expect(css).toContain("@layermotion");
    expect(css).toContain("@supports(display:grid)");
    expect(css).toContain("@mediascreen");
  });
}

it("preserves native CSS Modules composition, scoped names and nested asset provenance", async () => {
  const source = (curve: string) => `.base { animation-timing-function: ${curve}; background-image: url("./icon.svg") }`;
  const root = fixture({
    "main.js": 'import styles from "./entry.module.css"; console.log(styles);',
    "entry.module.css": '.card { composes: base from "./nested/base.module.css"; color: red }',
    "nested/base.module.css": source(expected),
    "nested/icon.svg": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0h1v1H0z"/></svg>',
  });
  // Use the same original filenames: native module hashes must not depend on a copied import tree.
  const baseline = await compile(root, { teacss: false });
  writeFileSync(join(root, "nested/base.module.css"), source(authored));
  const repaired = await compile(root);
  expect(repaired.css).toEqual(baseline.css);
  expect(repaired.js).toEqual(baseline.js);
  const asset = repaired.files.find((file) => file.endsWith(".svg"));
  expect(asset).toBeDefined();
  expect(repaired.css).toContain(`/assets/${asset}`);
  expect(readFileSync(join(root, "dist/assets", asset!), "utf8")).toContain('d="M0 0h1v1H0z"');
});

it("composes the native user visitor and rereads changed imports", async () => {
  const source = (curve: string) => `.imported { animation-timing-function: ${curve}; opacity: .25 }`;
  const root = fixture({ "entry.css": '@import "./nested/curve.css";', "nested/curve.css": source(authored) });
  const options = {
    lightningcss: {
      visitor: { Declaration: { opacity: () => ({ property: "opacity" as const, value: 0.625 }) } },
    },
  };
  const first = await compile(root, options);
  expect(first.css.replaceAll(/\s+/g, "")).toContain(`animation-timing-function:${expected}`);
  expect(first.css.replaceAll(/\s+/g, "")).toContain("opacity:.625");

  const changed = "cubic-bezier(calc(2),-3,calc(2),4)";
  writeFileSync(join(root, "nested/curve.css"), source(changed));
  const second = await compile(root, options);
  expect(second.css.replaceAll(/\s+/g, "")).toContain("animation-timing-function:cubic-bezier(1,-3,1,4)");
  expect(second.css.replaceAll(/\s+/g, "")).toContain("opacity:.625");
  expect(second.css).not.toContain(expected);
});

it("retains the native imported source map and original source text", async () => {
  const entry = '@import "./nested/curve.css";';
  const imported = `.imported { animation-timing-function: ${authored} }`;
  const root = fixture({ "entry.css": entry, "nested/curve.css": imported });
  const config = await resolveConfig(
    {
      root,
      configFile: false,
      logLevel: "silent",
      css: { transformer: "lightningcss", devSourcemap: true },
      plugins: pluginTeacss({ presets: [], content: { filesystem: [] } }),
    },
    "serve",
  );
  const result = await preprocessCSS(entry, join(root, "entry.css"), config);
  expect(result.code.replaceAll(/\s+/g, "")).toContain(expected);
  const map = typeof result.map === "string" ? JSON.parse(result.map) : result.map;
  expect(map?.sources.some((source: string) => source.endsWith("nested/curve.css"))).toBe(true);
  expect(map?.sourcesContent).toContain(imported);
  expect(map?.mappings.length).toBeGreaterThan(0);
});
