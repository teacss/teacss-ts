import { expect, spyOn, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as cssTree from "css-tree";
import { parse, walk } from "css-tree";
import { collectBundledAssets, isBundledAssetFile, rewriteBundledAssets, writeBundledAssets } from "./bundled-assets";

const bytes = Buffer.from("wOF2test font fixture");
const digest = createHash("sha256").update(bytes).digest("hex");
const url = `data:font/woff2;teacss=v1-${digest};base64,${bytes.toString("base64")}`;

test("rewrites only real owned CSS URLs and emits each resource once", async () => {
  const authored = `data:font/woff2;base64,${bytes.toString("base64")}`;
  const css = `/* url('${url}') */a{content:"url('${url}')";src:url('${url}');--font:url(${url});background:url('${authored}')}`;
  const emitted: string[] = [];
  const output = await rewriteBundledAssets(css, (asset) => {
    emitted.push(asset.digest);
    return "fonts/font.woff2";
  });
  expect(emitted).toEqual([digest]);
  expect(output.toString()).toBe(`/* url('${url}') */a{content:"url('${url}')";src:url("fonts/font.woff2");--font:url("fonts/font.woff2");background:url('${authored}')}`);
  expect(output.generateMap({ hires: true }).mappings).not.toBe("");
});

test("keeps a written font untouched and replaces a truncated one", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-bundled-assets-"));
  const font = join(dir, "teacss-fonts", `teacss-${digest}.woff2`);
  try {
    await writeBundledAssets(`a{src:url('${url}')}`, join(dir, "tea.css"));
    utimesSync(font, 1, 1);
    await writeBundledAssets(`a{src:url('${url}')}`, join(dir, "tea.css"));
    expect(statSync(font).mtimeMs).toBe(1000);

    writeFileSync(font, bytes.subarray(0, 4));
    await writeBundledAssets(`a{src:url('${url}')}`, join(dir, "tea.css"));
    expect(readFileSync(font)).toEqual(bytes);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("recognizes the font files it writes and nothing that only resembles them", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-bundled-assets-"));
  try {
    const css = await writeBundledAssets(`a{src:url('${url}')}`, join(dir, "tea.css"));
    const written = join(dir, /url\("\.\/(.+)"\)/.exec(css)![1]);
    expect(readFileSync(written)).toEqual(bytes);
    expect(isBundledAssetFile(written)).toBe(true);
    const name = `teacss-${digest}.woff2`;
    expect([join(dir, name), join(dir, "teacss-fonts-old", name), join(dir, "teacss-fonts", `${name}.tmp`), join(dir, "teacss-fonts", `teacss-${digest.slice(1)}.woff2`)].filter(isBundledAssetFile)).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("rejects changed bytes with an intact owned digest", () => {
  expect(() => collectBundledAssets(`a{src:url('${url.replace(bytes.toString("base64"), Buffer.from("wOF2changed").toString("base64"))}')}`)).toThrow("Invalid TeaCSS bundled font");
});

test("rejects changed bytes behind a digest an earlier stylesheet already verified", () => {
  expect(collectBundledAssets(`a{src:url('${url}')}`)).toHaveLength(1);
  const changed = url.replace(bytes.toString("base64"), Buffer.from("wOF2changed").toString("base64"));
  expect(() => collectBundledAssets(`a{src:url('${changed}')}`)).toThrow("Invalid TeaCSS bundled font");
  expect(() => collectBundledAssets(`a{src:url('${url}');src:url('${changed}')}`)).toThrow("Invalid TeaCSS bundled font");
});

// The css-tree walk this module used before it scanned the fixed URL format directly.
function parsedOccurrences(css: string, context: "stylesheet" | "value" = "stylesheet") {
  const found: Array<{ start: number; end: number; digest: string }> = [];
  walk(parse(css, { context, positions: true, parseCustomProperty: true }), (node) => {
    const match = node.type === "Url" && node.loc ? /^data:font\/woff2;teacss=v1-([a-f0-9]{64});base64,/.exec(node.value) : null;
    if (match && node.loc) found.push({ start: node.loc.start.offset, end: node.loc.end.offset, digest: match[1] });
  });
  return found;
}

test("finds the same occurrences as a full css-tree parse", () => {
  const other = Buffer.from("wOF2another font");
  const otherUrl = `data:font/woff2;teacss=v1-${createHash("sha256").update(other).digest("hex")};base64,${other.toString("base64")}`;
  const css = [`@font-face{font-family:A;src:url(${url}) format("woff2"),URL( "${otherUrl}" )}`, `/* url(${url}) */.p\\:4{padding:1px}`, `@font-face{font-family:B;src:url( '${url}' )}`, `a{--font:url(${otherUrl});content:"url(${url})";background:url('data:font/woff2;base64,AAAA')}`].join("\n");
  const scanned = collectBundledAssets(css).map(({ start, end, asset }) => ({ start, end, digest: asset.digest }));
  expect(scanned).toEqual(parsedOccurrences(css));
  expect(scanned).toHaveLength(4);
  const assets = collectBundledAssets(css);
  expect(assets[0].asset).toBe(assets[2].asset);
  const value = `url(${url}) format("woff2"), url("${otherUrl}")`;
  expect(collectBundledAssets(value).map(({ start, end, asset }) => ({ start, end, digest: asset.digest }))).toEqual(parsedOccurrences(value, "value"));
});

test("returns nothing for a stylesheet without the owned marker", () => {
  expect(collectBundledAssets(`a{src:url('data:font/woff2;base64,AAAA')}.p\\:4{padding:1px}`)).toEqual([]);
});

test("scans the fixed URL format without parsing the stylesheet", () => {
  const parseSpy = spyOn(cssTree, "parse");
  try {
    expect(collectBundledAssets(`.p\\:4{padding:1px}@font-face{src:url(${url})}`)).toHaveLength(1);
    expect(parseSpy).not.toHaveBeenCalled();
  } finally {
    parseSpy.mockRestore();
  }
});
