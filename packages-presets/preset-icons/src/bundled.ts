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

/**
 * The camelCase spelling of a kebab-case id — the one Iconify authors reach for.
 * A `-` before a digit leaves no case boundary behind, so `rotate-180` and
 * `arrow-down-0-1` fold their separators away entirely, which is why the
 * digit-joined spelling is the same thing as the camel one here.
 */
function camelSpelling(id: string): string {
  return id.replace(/-([a-z0-9])/g, (_match, character: string) => character.toUpperCase());
}

/**
 * camelCase spelling (lowercased) -> the dataset's own id.
 *
 * Rewriting a written name back into kebab-case is guesswork that cannot be made
 * to work in one direction: once the case boundary is gone `arrowDown01` could
 * be `arrow-down-0-1` or `arrow-down-01`, and `barChart3` could be `bar-chart3`
 * or `bar-chart-3`. Deriving the camel spelling of each real id instead makes it
 * a lookup, and one that accepts nothing else — an arbitrary re-hyphenation such
 * as `add--alt` is not any id's camel form and stays unresolved.
 *
 * Built once per dataset and cached on it, since the module system already hands
 * back the same object every import.
 */
const SPELLING_INDEXES = new WeakMap<IconifyJSON, Map<string, string>>();

function separatorCount(id: string): number {
  let count = 0;
  for (const character of id) {
    if (character === "-") count++;
  }
  return count;
}

/**
 * Which of two ids a shared camel spelling resolves through: the one with fewer
 * separators.
 *
 * A camel spelling joins whatever it cannot separate, so `arrowDown01` reads as
 * `arrow-down-01` rather than `arrow-down-0-1` — that extra separator is one the
 * written form had no way to ask for. Across the four collections 20 of 5,541
 * ids share a spelling, every pair being an id and its own alias, so the
 * rendered icon is the same either way and this only decides which id carries
 * it. Kind and order settle the remaining ties, so the choice is deterministic.
 */
function preferredId(candidate: string, held: string, isIcon: (id: string) => boolean): boolean {
  const separators = separatorCount(candidate) - separatorCount(held);
  if (separators !== 0) return separators < 0;
  const kind = Number(isIcon(held)) - Number(isIcon(candidate));
  if (kind !== 0) return kind < 0;
  return candidate < held;
}

function spellingIndex(dataset: IconifyJSON): Map<string, string> {
  const cached = SPELLING_INDEXES.get(dataset);
  if (cached) return cached;

  const index = new Map<string, string>();
  const isIcon = (id: string) => Object.hasOwn(dataset.icons, id);
  for (const id of [...Object.keys(dataset.icons), ...Object.keys(dataset.aliases ?? {})]) {
    const spelling = camelSpelling(id).toLowerCase();
    const held = index.get(spelling);
    if (held === undefined || preferredId(id, held, isIcon)) index.set(spelling, id);
  }
  SPELLING_INDEXES.set(dataset, index);
  return index;
}

/** The dataset id a written spelling resolves through. Internal to the package. */
export function bundledSpellingId(dataset: IconifyJSON, icon: string): string | undefined {
  return spellingIndex(dataset).get(icon.toLowerCase());
}

/** Resolve one icon from bundled data; other collections fall through. */
export async function loadBundledIcon(collection: string, icon: string, options: IconifyLoaderOptions): Promise<string | undefined> {
  const loadDataset = BUNDLED_DATASETS.get(collection);
  if (!loadDataset) return;

  const dataset = await loadDataset();
  // The written name first so an exact id always wins, then its lowercase form,
  // then whichever id spells itself that way in camelCase.
  const lowercased = icon.toLowerCase();
  const indexed = spellingIndex(dataset).get(lowercased);
  const ids = [...new Set([icon, lowercased, ...(indexed == null ? [] : [indexed])])];
  return await searchForIcon(dataset, collection, ids, options);
}
