import { createHash } from "node:crypto";
import { mkdir, stat, writeFile } from "node:fs/promises";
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
  const next = /\/\*|["']|url\(/gi;
  for (let index = 0; index < css.length; ) {
    next.lastIndex = index;
    const found = next.exec(css);
    if (!found) break;
    index = found.index;
    const code = css.charCodeAt(index);
    if (code === 47) {
      const close = css.indexOf("*/", index + 2);
      index = close < 0 ? css.length : close + 2;
    } else if (code === 34 || code === 39) {
      index++;
      while (index < css.length && css.charCodeAt(index) !== code) index += css.charCodeAt(index) === 92 ? 2 : 1;
      index++;
    } else if (!/[\w\\-]/.test(css[index - 1] ?? "")) {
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

/** Fonts already decoded and checked, by digest; a stylesheet rewrite on every dev save reuses them. */
const verifiedAssets = new Map<string, BundledAsset>();
const verifiedBase64 = new Map<string, string>();

function verifiedAsset(digest: string, base64: string): BundledAsset {
  const known = verifiedAssets.get(digest);
  if (known && verifiedBase64.get(digest) === base64) return known;
  const bytes = Buffer.from(base64, "base64");
  if (bytes.toString("base64") !== base64 || bytes.toString("ascii", 0, 4) !== "wOF2" || createHash("sha256").update(bytes).digest("hex") !== digest) {
    throw new Error(`Invalid TeaCSS bundled font ${digest}`);
  }
  const asset = { digest, bytes };
  verifiedAssets.set(digest, asset);
  verifiedBase64.set(digest, base64);
  return asset;
}

export function collectBundledAssets(css: string): BundledAssetOccurrence[] {
  if (!css.includes(";teacss=v1-")) return [];
  const occurrences: BundledAssetOccurrence[] = [];
  const resources = new Map<string, BundledAsset>();
  for (const { start, end, value } of urlTokens(css)) {
    const match = BRAND.exec(value);
    if (!match) continue;
    const [, digest, base64] = match;
    let asset = resources.get(digest);
    if (!asset) {
      asset = verifiedAsset(digest, base64);
      resources.set(digest, asset);
    } else if (verifiedBase64.get(digest) !== base64) {
      throw new Error(`Invalid TeaCSS bundled font ${digest}`);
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

/** Where `writeBundledAssets` puts fonts, beside the output stylesheet. */
export const BUNDLED_ASSET_DIRECTORY = "teacss-fonts";

const BUNDLED_ASSET_FILE_RE = new RegExp(`[/\\\\]${BUNDLED_ASSET_DIRECTORY}[/\\\\]teacss-[a-f0-9]{64}\\.woff2$`);

/** Whether `file` is a font `writeBundledAssets` wrote: a `bundledAssetName` inside `BUNDLED_ASSET_DIRECTORY`. */
export function isBundledAssetFile(file: string): boolean {
  return BUNDLED_ASSET_FILE_RE.test(file);
}

export async function writeBundledAssets(css: string, outputFile: string): Promise<string> {
  const output = await rewriteBundledAssets(css, async (asset) => {
    const name = bundledAssetName(asset);
    const directory = join(dirname(outputFile), BUNDLED_ASSET_DIRECTORY);
    const file = join(directory, name);
    // The name is a content hash, and an unchanged file must not wake a watcher. Size catches an interrupted write.
    const existing = await stat(file).catch(() => undefined);
    if (existing?.size !== asset.bytes.length) {
      await mkdir(directory, { recursive: true });
      await writeFile(file, asset.bytes);
    }
    return `./${BUNDLED_ASSET_DIRECTORY}/${name}`;
  });
  return output.toString();
}
