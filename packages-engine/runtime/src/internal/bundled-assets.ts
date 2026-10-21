import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import MagicString from "magic-string";

export interface BundledAsset {
  digest: string;
  bytes: Uint8Array;
}

export interface BundledAssetOccurrence {
  start: number;
  end: number;
  asset: BundledAsset;
}

const BRAND = /^data:font\/woff2;teacss=v1-([a-f0-9]{64});base64,([A-Za-z0-9+/]*={0,2})$/;

const isSpace = (code: number) => code === 32 || code === 9 || code === 10 || code === 12 || code === 13;

/**
 * The `url(...)` tokens in `css`, skipping comments and strings. Only TeaCSS writes these data URLs and
 * it never escapes them, so a scan finds what a full CSS parse would without building a tree.
 */
function* urlTokens(css: string): Generator<{ start: number; end: number; value: string }> {
  for (let index = 0; index < css.length; ) {
    const code = css.charCodeAt(index);
    if (code === 47 && css.charCodeAt(index + 1) === 42) {
      const close = css.indexOf("*/", index + 2);
      index = close < 0 ? css.length : close + 2;
    } else if (code === 34 || code === 39) {
      index++;
      while (index < css.length && css.charCodeAt(index) !== code) index += css.charCodeAt(index) === 92 ? 2 : 1;
      index++;
    } else if ((code === 117 || code === 85) && css.slice(index, index + 4).toLowerCase() === "url(" && !/[\w\\-]/.test(css[index - 1] ?? "")) {
      const start = index;
      let cursor = index + 4;
      while (isSpace(css.charCodeAt(cursor))) cursor++;
      const quote = css.charCodeAt(cursor);
      let value: string;
      if (quote === 34 || quote === 39) {
        const close = css.indexOf(css[cursor], cursor + 1);
        if (close < 0) break;
        value = css.slice(cursor + 1, close);
        cursor = close + 1;
        while (isSpace(css.charCodeAt(cursor))) cursor++;
        if (css.charCodeAt(cursor) !== 41) {
          index = cursor;
          continue;
        }
      } else {
        const close = css.indexOf(")", cursor);
        if (close < 0) break;
        value = css.slice(cursor, close).replace(/[ \t\n\r\f]+$/, "");
        cursor = close;
      }
      yield { start, end: cursor + 1, value };
      index = cursor + 1;
    } else index++;
  }
}

export function collectBundledAssets(css: string): BundledAssetOccurrence[] {
  if (!css.includes(";teacss=v1-")) return [];
  const occurrences: BundledAssetOccurrence[] = [];
  const resources = new Map<string, BundledAsset>();
  for (const { start, end, value } of urlTokens(css)) {
    const match = BRAND.exec(value);
    if (!match) continue;
    const [, digest, base64] = match;
    const bytes = Buffer.from(base64, "base64");
    if (bytes.toString("base64") !== base64 || bytes.toString("ascii", 0, 4) !== "wOF2" || createHash("sha256").update(bytes).digest("hex") !== digest) {
      throw new Error(`Invalid TeaCSS bundled font ${digest}`);
    }
    let asset = resources.get(digest);
    if (!asset) {
      asset = { digest, bytes };
      resources.set(digest, asset);
    }
    occurrences.push({ start, end, asset });
  }
  return occurrences;
}

export async function rewriteBundledAssets(css: string, emit: (asset: BundledAsset) => string | Promise<string>): Promise<MagicString> {
  const output = new MagicString(css);
  const urls = new Map<string, Promise<string>>();
  for (const { start, end, asset } of collectBundledAssets(css)) {
    let url = urls.get(asset.digest);
    if (!url) {
      url = Promise.resolve(emit(asset));
      urls.set(asset.digest, url);
    }
    output.overwrite(start, end, `url(${JSON.stringify(await url)})`);
  }
  return output;
}

export function bundledAssetName(asset: BundledAsset): string {
  return `teacss-${asset.digest}.woff2`;
}

export async function writeBundledAssets(css: string, outputFile: string): Promise<string> {
  const output = await rewriteBundledAssets(css, async (asset) => {
    const name = bundledAssetName(asset);
    const directory = join(dirname(outputFile), "teacss-fonts");
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, name), asset.bytes);
    return `./teacss-fonts/${name}`;
  });
  return output.toString();
}
