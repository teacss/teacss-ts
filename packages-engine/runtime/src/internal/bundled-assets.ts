import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parse, walk } from "css-tree";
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

export function collectBundledAssets(css: string, context: "stylesheet" | "value" = "stylesheet"): BundledAssetOccurrence[] {
  if (!css.includes(";teacss=v1-")) return [];
  const occurrences: BundledAssetOccurrence[] = [];
  const resources = new Map<string, BundledAsset>();
  const ast = parse(css, { context, positions: true, parseCustomProperty: true });
  walk(ast, (node) => {
    if (node.type !== "Url" || !node.loc) return;
    const match = BRAND.exec(node.value);
    if (!match) return;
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
    occurrences.push({ start: node.loc.start.offset, end: node.loc.end.offset, asset });
  });
  return occurrences;
}

export async function rewriteBundledAssets(css: string, emit: (asset: BundledAsset) => string | Promise<string>, context: "stylesheet" | "value" = "stylesheet"): Promise<MagicString> {
  const output = new MagicString(css);
  const urls = new Map<string, Promise<string>>();
  for (const { start, end, asset } of collectBundledAssets(css, context)) {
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

export async function writeBundledAssets(css: string, outputFile: string, context: "stylesheet" | "value" = "stylesheet"): Promise<string> {
  const output = await rewriteBundledAssets(
    css,
    async (asset) => {
      const name = bundledAssetName(asset);
      const directory = join(dirname(outputFile), "teacss-fonts");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, name), asset.bytes);
      return `./teacss-fonts/${name}`;
    },
    context,
  );
  return output.toString();
}
