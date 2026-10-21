import { afterEach, expect, it, spyOn } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const ONE_PASS_SHA256 = "105d1468925832dad7cc0a0726dfbe84b225fcbcdf43e81d5949bcb922f865c0";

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

it("passes only the user's visitor to the final minify, whose input is already guarded", async () => {
  const root = fixture('@presets "standard"; @source "./main.js"; @teacss;');
  const visitor = { Declaration: { opacity: () => undefined } };
  const transform = spyOn(lightningcss, "transform");
  try {
    await vite.build({ root, configFile: false, logLevel: "silent", css: { transformer: "lightningcss", lightningcss: { visitor } }, build: { minify: false }, plugins: pluginTeacss(join(root, "index.css")) });
    const minify = transform.mock.calls.find(([options]) => options.minify && options.code.toString().includes("p\\:4"));
    expect(minify?.[0].visitor).toBe(visitor);
  } finally {
    transform.mockRestore();
  }
});
