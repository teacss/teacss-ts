import { expect, test } from "bun:test";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import postcss from "postcss";
import { getResetCSS } from "../../../packages-presets/preset-standard/src/preflights/reset";
import { pluginTeacss } from "./index";

test("PostCSS writes fonts relative to to and preserves declarations, comments and source maps", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-postcss-fonts-"));
  try {
    const to = join(root, "nested/style.css");
    const plugin = pluginTeacss({ configOrPath: { presets: [presetStandard()], content: { filesystem: [] } } });
    const result = await postcss([plugin]).process("@teacss;\n.authored { color: red; }", { from: join(root, "input.css"), to, map: { inline: false } });
    expect(result.css).not.toContain("data:font/woff2");
    expect(result.css).toContain(".authored { color: red; }");
    expect(result.map?.toJSON().sources).toContain("../input.css");
    const urls = [...result.css.matchAll(/url\("([^"\n]+\.woff2)"\)/g)].map((match) => match[1]);
    expect(urls).toHaveLength(4);
    for (const url of urls) expect((await readFile(resolve(dirname(to), url))).toString("ascii", 0, 4)).toBe("wOF2");
    const embedded = await postcss([plugin]).process("@teacss;", { from: undefined });
    expect(embedded.css.match(/data:font\/woff2;teacss=v1-/g)).toHaveLength(4);
    expect((await readdir(join(root, "nested/teacss-fonts"))).length).toBe(4);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("PostCSS materializes fonts demanded through authored apply without a generated entry", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-postcss-apply-fonts-"));
  try {
    const to = join(root, "style.css");
    const base = presetStandard();
    const preset = { ...base, preflights: base.preflights?.filter((preflight) => preflight.getCSS !== getResetCSS) };
    const plugin = pluginTeacss({ configOrPath: { presets: [preset], content: { filesystem: [] } } });
    const result = await postcss([plugin]).process(".authored { @apply font-family:mono; }", { from: join(root, "input.css"), to });
    expect(result.css).not.toContain("data:font/woff2");
    expect(result.css).toContain("font-family:var(--font-family-mono)");
    expect(result.css.match(/url\(/g)).toHaveLength(2);
    expect(await readdir(join(root, "teacss-fonts"))).toHaveLength(2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
