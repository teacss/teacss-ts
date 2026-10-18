import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
const curve = "cubic-bezier(calc(-1),-2,calc(-1),3)";

async function compile(transformer: "postcss" | "lightningcss", imported: boolean, minify: boolean, replaceAuthored = false) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "authored-easing-"));
  roots.push(root);
  writeFileSync(join(root, "index.html"), '<script type="module" src="/main.js"></script>');
  writeFileSync(join(root, "main.js"), 'import "virtual:teacss.css";import "./entry.css";import styles from "./curves.module.css";console.log(styles);');
  writeFileSync(join(root, "index.css"), "@teacss;");
  writeFileSync(join(root, "entry.css"), imported ? '@import "./child.css";' : `.direct{animation-timing-function:${curve};transition:opacity 1s ${curve}}`);
  writeFileSync(join(root, "child.css"), `.imported{animation-timing-function:${curve};transition:opacity 1s ${curve}}`);
  writeFileSync(join(root, "curves.module.css"), `.curve{animation-timing-function:${curve}}.invalid{animation-timing-function:cubic-bezier(-1,-2,2,3)}`);
  await build({
    configFile: false,
    root,
    logLevel: "silent",
    css: {
      transformer,
      postcss: {
        plugins: replaceAuthored
          ? [
              {
                postcssPlugin: "authored-value-consumer",
                Declaration(declaration) {
                  if (declaration.value === curve) declaration.value = "linear";
                },
              },
            ]
          : [],
      },
    },
    build: { cssMinify: minify ? "lightningcss" : false, minify: false },
    plugins: pluginTeacss({ presets: [], preflights: [{ getCSS: () => `.preflight{animation-timing-function:${curve}}` }], content: { filesystem: [] } }),
  });
  return readdirSync(join(root, "dist/assets"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(root, "dist/assets", file), "utf8"))
    .join("\n");
}

for (const minify of [false, true]) {
  it(`preserves direct authored CSS, CSS Modules and custom preflight easing with native Vite (minify ${minify})`, async () => {
    const css = (await compile("lightningcss", false, minify)).replaceAll(/\s+/g, "");
    expect(css).toContain("cubic-bezier(0,-2,0,3)");
    expect(css).toContain(".preflight{animation-timing-function:cubic-bezier(0,-2,0,3)");
    expect(css).not.toContain("cubic-bezier(-1,-2,-1,3)");
    expect(css).toContain("cubic-bezier(-1,-2,2,3)");
  });
}

it("preserves PostCSS-imported easing before Vite's Lightning CSS minifier", async () => {
  const css = (await compile("postcss", true, true)).replaceAll(/\s+/g, "");
  expect(css).toContain("cubic-bezier(0,-2,0,3)");
  expect(css).not.toContain("cubic-bezier(-1,-2,-1,3)");
});

it("preserves the authored input seen by PostCSS plugins", async () => {
  const css = (await compile("postcss", false, true, true)).replaceAll(/\s+/g, "");
  expect(css).toMatch(/\.direct\{[^}]*animation-timing-function:linear[;}]/);
  expect(css).toContain(".preflight{animation-timing-function:linear}");
});

for (const minify of [false, true]) {
  it(`preserves native Vite-bundled imported easing (minify ${minify})`, async () => {
    const css = (await compile("lightningcss", true, minify)).replaceAll(/\s+/g, "");
    expect(css).toMatch(/\.imported\{[^}]*animation-timing-function:cubic-bezier\(0,-2,0,3\)[;}]/);
    expect(css).not.toContain("cubic-bezier(-1,-2,-1,3)");
  });
}
