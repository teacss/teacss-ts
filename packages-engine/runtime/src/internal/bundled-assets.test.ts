import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { collectBundledAssets, rewriteBundledAssets } from "./bundled-assets";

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

test("rejects changed bytes with an intact owned digest", () => {
  expect(() => collectBundledAssets(`a{src:url('${url.replace(bytes.toString("base64"), Buffer.from("wOF2changed").toString("base64"))}')}`)).toThrow("Invalid TeaCSS bundled font");
});
