import { LAYER_UTILITIES, type StringifiedUtil, type TeacssGenerator } from "@teacss/core";
import type { Color } from "vscode-languageserver-types";
import { getOrCreateBoundedPromise, setBoundedMapValue } from "./bounded-map";
import { getColorString, hasExplicitColorString, mayAffectColorString, parseColorToRGBA } from "./color";

const UTILITY_COLOR_CACHE_LIMIT = 1000;
const COLOR_RELEVANCE_CACHE_LIMIT = 2048;
const colorRelevanceCache = new Map<string, boolean>();
const explicitColorRelevanceCache = new Map<string, boolean>();

interface UtilityColor {
  colorString?: string;
  color?: Color;
}

interface UtilityColorCache {
  config: TeacssGenerator["config"];
  values: Map<string, Promise<UtilityColor>>;
}

const utilityColorCaches = new WeakMap<TeacssGenerator, UtilityColorCache>();

// Keep these relative-order rules aligned with Core's
// generator.ts:createGenerateResult()/compareParents(). Color extraction needs
// only declarations and fragments that can affect getColorString(), not the
// full selector-merging and CSS serialization pipeline.
function mediaLengthToPx(value: string, unit?: string): number {
  const length = Number.parseFloat(value);
  return unit === "rem" || unit === "em" ? length * 16 : length;
}

function mediaWidthSortKey(parent: string): number | undefined {
  const min = parent.match(/\(min-width:\s*([\d.]+)(px|rem|em)?\s*\)/);
  if (min) return mediaLengthToPx(min[1], min[2]);
  const max = parent.match(/\(max-width:\s*([\d.]+)(px|rem|em)?\s*\)/);
  if (max) return -mediaLengthToPx(max[1], max[2]);
  return undefined;
}

function compareParents(generator: TeacssGenerator, first: string, second: string): number {
  const explicit = (generator.parentOrders.get(first) ?? 0) - (generator.parentOrders.get(second) ?? 0);
  if (explicit) return explicit;
  const firstWidth = mediaWidthSortKey(first);
  const secondWidth = mediaWidthSortKey(second);
  if (firstWidth !== undefined && secondWidth !== undefined && firstWidth !== secondWidth) return firstWidth - secondWidth;
  return first.localeCompare(second);
}

function compareParsedUtilities(first: StringifiedUtil, second: StringifiedUtil): number {
  return first[0] - second[0] || (first[4]?.sort ?? 0) - (second[4]?.sort ?? 0) || first[5]?.currentSelector?.localeCompare(second[5]?.currentSelector ?? "") || first[1]?.localeCompare(second[1] ?? "") || first[2].localeCompare(second[2]) || 0;
}

function isColorRelevantBody(body: string): boolean {
  const cached = colorRelevanceCache.get(body);
  if (cached !== undefined) return cached;

  const relevant = mayAffectColorString(body);
  setBoundedMapValue(colorRelevanceCache, body, relevant, COLOR_RELEVANCE_CACHE_LIMIT);
  return relevant;
}

function hasExplicitColor(value: string | undefined): boolean {
  if (!value) return false;
  const cached = explicitColorRelevanceCache.get(value);
  if (cached !== undefined) return cached;

  const relevant = hasExplicitColorString(value);
  setBoundedMapValue(explicitColorRelevanceCache, value, relevant, COLOR_RELEVANCE_CACHE_LIMIT);
  return relevant;
}

function getOrderedParsedCSS(generator: TeacssGenerator, parsed: readonly StringifiedUtil[]): string {
  const byLayer = new Map<string, Map<string, StringifiedUtil[]>>();
  const layers = new Set<string>([LAYER_UTILITIES]);

  for (const item of parsed) {
    const layer = item[4]?.layer || LAYER_UTILITIES;
    layers.add(layer);
    if (!isColorRelevantBody(item[2]) && !hasExplicitColor(item[1]) && !hasExplicitColor(item[3])) continue;

    const parent = item[3] || "";
    let parents = byLayer.get(layer);
    if (!parents) {
      parents = new Map();
      byLayer.set(layer, parents);
    }
    const items = parents.get(parent);
    if (items) items.push(item);
    else parents.set(parent, [item]);
  }

  const layerOrder = (layer: string) => (Object.hasOwn(generator.config.layers, layer) ? (generator.config.layers[layer] ?? 0) : 0);
  const sortedLayers = generator.config.sortLayers([...layers].sort((first, second) => layerOrder(first) - layerOrder(second) || first.localeCompare(second)));
  const output: string[] = [];

  for (const layer of sortedLayers) {
    const parents = byLayer.get(layer);
    if (!parents) continue;
    for (const parent of [...parents.keys()].sort((first, second) => compareParents(generator, first, second))) {
      const lines = parents
        .get(parent)!
        .sort(compareParsedUtilities)
        .map(([, selector, body]) => (selector == null ? body : `${selector}{${body}}`));
      const rules = [...new Set(lines)].join("\n");
      if (!rules) continue;
      if (!parent) output.push(rules);
      else {
        const nestedParents = parent.split(" $$ ");
        output.push(`${nestedParents.join("{")}{${rules}${"}".repeat(nestedParents.length)}`);
      }
    }
  }

  return output.join("\n");
}

async function getUtilityColorString(generator: TeacssGenerator, utility: string): Promise<string | undefined> {
  const parsed = await generator.parseToken(utility);
  if (!parsed?.length) return undefined;
  return getColorString(getOrderedParsedCSS(generator, parsed));
}

/** Resolve and cache the color metadata shared by completions and color previews. */
export async function getUtilityColor(generator: TeacssGenerator, utility: string): Promise<UtilityColor> {
  let cache = utilityColorCaches.get(generator);
  if (!cache || cache.config !== generator.config) {
    cache = { config: generator.config, values: new Map() };
    utilityColorCaches.set(generator, cache);
  }

  return getOrCreateBoundedPromise(cache.values, utility, UTILITY_COLOR_CACHE_LIMIT, () =>
    getUtilityColorString(generator, utility).then((colorString) => {
      return colorString ? { colorString, color: parseColorToRGBA(colorString) } : {};
    }),
  );
}
