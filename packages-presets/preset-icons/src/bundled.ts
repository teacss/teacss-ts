import type { IconifyJSON } from "@iconify/types";
import type { IconifyLoaderOptions } from "@iconify/utils";
import { searchForIcon } from "@iconify/utils/lib/loader/modern";

/**
 * Datasets that ship as dependencies of this package, keyed by collection
 * prefix. Each is imported on demand, so a build only pays for the collections
 * it actually uses, and resolution never reaches the network, a registry, or
 * the filesystem.
 *
 * A `Map` rather than an object literal: collection names come from user
 * configuration, and inherited `Object.prototype` keys must not resolve.
 */
const BUNDLED_DATASETS = new Map<string, () => Promise<IconifyJSON>>([
  // `crypto` rather than the dataset's own `cryptocurrency-color` prefix: the
  // key is the collection name authors write, and the shorter one keeps
  // `icon:crypto-btc` readable.
  ["carbon", () => import("@iconify-json/carbon").then((module) => module.icons)],
  ["crypto", () => import("@iconify-json/cryptocurrency-color").then((module) => module.icons)],
  ["flagpack", () => import("@iconify-json/flagpack").then((module) => module.icons)],
  ["lucide", () => import("@iconify-json/lucide").then((module) => module.icons)],
]);

/** Collection prefixes that resolve from bundled data. */
export const BUNDLED_COLLECTIONS = [...BUNDLED_DATASETS.keys()];

/** Resolve one icon from bundled data; other collections fall through. */
export async function loadBundledIcon(collection: string, icon: string, options: IconifyLoaderOptions): Promise<string | undefined> {
  const loadDataset = BUNDLED_DATASETS.get(collection);
  if (!loadDataset) return;
  // Accept the camelCase and digit-separated spellings Iconify tolerates
  // alongside the canonical kebab-case id.
  const ids = [icon, icon.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase(), icon.replace(/([a-z])(\d+)/g, "$1-$2")];
  return await searchForIcon(await loadDataset(), collection, ids, options);
}
