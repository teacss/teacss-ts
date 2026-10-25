import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function project() {
  const root = mkdtempSync(join(tmpdir(), "teacss-bun-engine-option-"));
  roots.push(root);
  mkdirSync(join(root, "node_modules/@teacss"), { recursive: true });
  symlinkSync(join(import.meta.dir, "../../../packages-presets/preset-standard"), join(root, "node_modules/@teacss/preset-standard"));
  writeFileSync(join(root, "index.css"), '@presets "standard";\n@source "./entry.ts";\n@teacss;\n');
  writeFileSync(join(root, "entry.ts"), '// @teacss-include\nimport "virtual:teacss.css";\ndocument.body.className = "p:4";\n');
  return root;
}

async function css(root: string, plugin: ReturnType<typeof pluginTeacss>) {
  const result = await Bun.build({ entrypoints: [join(root, "entry.ts")], root, plugins: [plugin] });
  expect(result.success).toBe(true);
  return (await Promise.all(result.outputs.filter((output) => output.path.endsWith(".css")).map((output) => output.text()))).join("");
}

it("keeps the discovered CSS entry when the inline config only picks the engine", async () => {
  const root = project();
  const previous = process.cwd();
  process.chdir(root);
  try {
    const sheet = await css(root, pluginTeacss({ engine: "ts" }));
    expect(sheet).toMatch(/padding:\s*calc\(var\(--spacing\)\s*\*\s*4\)/);
    expect(sheet).toEqual(await css(root, pluginTeacss(undefined, { engine: "ts" })));
  } finally {
    process.chdir(previous);
  }
});
