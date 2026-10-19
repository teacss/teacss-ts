import { expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { collectBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { pluginTeacss } from "./index";

test("Bun emits loadable font sidecars without changing native CSS artifacts", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-bun-fonts-"));
  try {
    await writeFile(join(root, "entry.ts"), 'import "virtual:teacss.css"; console.log("font entry");');
    const result = await Bun.build({ root, entrypoints: [join(root, "entry.ts")], outdir: join(root, "dist"), sourcemap: "external", naming: { entry: "nested/[name]-[hash].[ext]" }, plugins: [pluginTeacss({ presets: [presetStandard()], content: { filesystem: [] } })] });
    expect(result.success).toBe(true);
    const css = result.outputs.find((output) => output.path.endsWith(".css"))!;
    const text = await css.text();
    expect(await readFile(css.path, "utf8")).toBe(text);
    expect(css.hash).not.toBe("");
    expect(text).not.toContain("data:font/woff2");
    const urls = [...text.matchAll(/url\("([^"\n]+\.woff2)"\)/g)].map((match) => match[1]);
    expect(urls).toHaveLength(4);
    for (const url of urls) expect((await readFile(resolve(dirname(css.path), url))).toString("ascii", 0, 4)).toBe("wOF2");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Bun without outdir retains portable embedded fonts", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-bun-embedded-fonts-"));
  try {
    await writeFile(join(root, "entry.ts"), 'import "virtual:teacss.css";');
    const result = await Bun.build({ root, entrypoints: [join(root, "entry.ts")], plugins: [pluginTeacss({ presets: [presetStandard()], content: { filesystem: [] } })] });
    expect(result.success).toBe(true);
    const css = result.outputs.find((output) => output.path.endsWith(".css"))!;
    expect(collectBundledAssets(await css.text())).toHaveLength(4);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
