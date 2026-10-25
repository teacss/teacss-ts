import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function project() {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "engine-option-"));
  roots.push(root);
  mkdirSync(join(root, "src"));
  mkdirSync(join(root, "node_modules/@teacss"), { recursive: true });
  symlinkSync(join(import.meta.dir, "../../../packages-presets/preset-standard"), join(root, "node_modules/@teacss/preset-standard"));
  writeFileSync(join(root, "index.css"), '@presets "standard";\n@source "./src/**/*.js";\n@teacss;\n');
  writeFileSync(join(root, "index.html"), '<script type="module" src="/src/main.js"></script>');
  writeFileSync(join(root, "src/main.js"), '// @teacss-include\nimport "virtual:teacss.css";\ndocument.body.className = "p:4";\n');
  return root;
}

async function css(root: string, plugins: ReturnType<typeof pluginTeacss>) {
  await build({ root, configFile: false, logLevel: "silent", plugins });
  const assets = join(root, "dist/assets");
  return readdirSync(assets)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(assets, file), "utf8"))
    .join("");
}

it("keeps the discovered CSS entry when the inline config only picks the engine", async () => {
  const root = project();
  const previous = process.cwd();
  process.chdir(root);
  try {
    const inline = await css(root, pluginTeacss({ engine: "ts" }));
    // The defaults form, which the benchmark subjects use, is unchanged and yields the same sheet.
    const viaDefaults = await css(root, pluginTeacss(undefined, { engine: "ts" }));
    expect(inline).toMatch(/padding:calc\(var\(--spacing\) ?\* ?4\)/);
    expect(inline).toEqual(viaDefaults);
  } finally {
    process.chdir(previous);
  }
});
