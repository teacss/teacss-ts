import { LAYER_UTILITIES, type StringifiedUtil, type TeacssGenerator } from "@teacss/core";
import type { Color } from "vscode-languageserver-types";
import { getOrCreateBoundedPromise, setBoundedMapValue } from "./bounded-map";
import { getColorString, mayAffectColorString, parseColorToRGBA } from "./color";

const UTILITY_COLOR_CACHE_LIMIT = 1000;
const COLOR_RELEVANCE_CACHE_LIMIT = 2048;
const colorRelevanceCache = new Map<string, boolean>();

type PreparedColorRule = [selectors: [selector: string, sort: number][], body: string, noMerge: boolean];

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
// generator.ts:createGenerateResult()/compareParents()/mergeIdenticalRuleBodies().
// Color extraction skips only serialized fragments that cannot affect
// getColorString(), after all ordering, merging, and deduplication is complete.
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

function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function comparePresentCodeUnits(left: string | undefined, right: string | undefined): number {
  return compareCodeUnits(left ?? "", right ?? "");
}

function compareParents(parentOrders: ReadonlyMap<string, number>, first: string, second: string): number {
  const explicit = (parentOrders.get(first) ?? 0) - (parentOrders.get(second) ?? 0);
  if (explicit) return explicit;
  const firstWidth = mediaWidthSortKey(first);
  const secondWidth = mediaWidthSortKey(second);
  if (firstWidth !== undefined && secondWidth !== undefined && firstWidth !== secondWidth) return firstWidth - secondWidth;
  return compareCodeUnits(first, second);
}

function compareParsedUtilities(first: StringifiedUtil, second: StringifiedUtil): number {
  return first[0] - second[0] || (first[4]?.sort ?? 0) - (second[4]?.sort ?? 0) || comparePresentCodeUnits(first[5]?.currentSelector, second[5]?.currentSelector) || comparePresentCodeUnits(first[1], second[1]) || compareCodeUnits(first[2], second[2]);
}

function resolveScopePlaceholders(selector: string): string {
  let comment = false;
  let cursor = 0;
  let quote: string | undefined;
  let resolved = "";

  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (comment) {
      if (char === "*" && selector[index + 1] === "/") {
        comment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && selector[index + 1] === "*") {
      comment = true;
      index++;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (!/\s/.test(char) || selector[index + 1] !== "$" || selector[index + 2] !== "$" || !/\s/.test(selector[index + 3] ?? "")) continue;

    let end = index + 4;
    while (end < selector.length && /\s/.test(selector[end])) end++;
    resolved += `${selector.slice(cursor, index)} `;
    cursor = end;
    index = end - 1;
  }

  return cursor ? resolved + selector.slice(cursor) : selector;
}

function splitParentChain(parent: string): string[] {
  const parents: string[] = [];
  let brackets = 0;
  let comment = false;
  let parentheses = 0;
  let quote: string | undefined;
  let start = 0;

  for (let index = 0; index < parent.length; index++) {
    const char = parent[index];
    if (comment) {
      if (char === "*" && parent[index + 1] === "/") {
        comment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "/" && parent[index + 1] === "*") {
      comment = true;
      index++;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(") {
      parentheses++;
    } else if (char === ")") {
      if (parentheses > 0) parentheses--;
    } else if (char === "[") {
      brackets++;
    } else if (char === "]") {
      if (brackets > 0) brackets--;
    } else if (brackets === 0 && parentheses === 0 && parent.startsWith(" $$ ", index)) {
      parents.push(parent.slice(start, index));
      index += 3;
      start = index + 1;
    }
  }

  parents.push(parent.slice(start));
  return parents;
}

function isColorRelevantFragment(fragment: string): boolean {
  const cached = colorRelevanceCache.get(fragment);
  if (cached !== undefined) return cached;

  const relevant = mayAffectColorString(fragment);
  setBoundedMapValue(colorRelevanceCache, fragment, relevant, COLOR_RELEVANCE_CACHE_LIMIT);
  return relevant;
}

function mergeIdenticalRuleBodies(rules: PreparedColorRule[]): void {
  const targetsWithSelectors = new Map<string, PreparedColorRule>();
  const targetsWithoutSelectors = new Map<string, PreparedColorRule>();
  let writeIndex = 0;

  for (const current of rules) {
    const [selectors, body, noMerge] = current;
    if (noMerge) {
      rules[writeIndex++] = current;
      continue;
    }

    const targets = selectors.length ? targetsWithSelectors : targetsWithoutSelectors;
    const target = targets.get(body);
    if (!target) {
      targets.set(body, current);
      rules[writeIndex++] = current;
    } else if (selectors.length) {
      target[0].push(...selectors);
    }
  }
  rules.length = writeIndex;
}

function serializeRules(items: StringifiedUtil[], mergeSelectors: boolean, keepAll: boolean): string {
  const sorted: PreparedColorRule[] = items.sort(compareParsedUtilities).map(([, selector, body, , meta, , variantNoMerge]) => {
    const scopedSelector = selector && !meta?.noScope ? resolveScopePlaceholders(selector) : selector;
    return [scopedSelector == null ? [] : [[scopedSelector, meta?.sort ?? 0]], body, !!(variantNoMerge ?? meta?.noMerge)];
  });
  if (mergeSelectors) mergeIdenticalRuleBodies(sorted);

  const descendingLines: string[] = [];
  for (let index = sorted.length - 1; index >= 0; index--) {
    const [selectorPairs, body] = sorted[index];
    let selector = selectorPairs.length === 1 ? selectorPairs[0][0] : "";
    if (selectorPairs.length > 1) {
      selectorPairs.sort((first, second) => first[1] - second[1] || compareCodeUnits(first[0], second[0]));
      selector = [...new Set(selectorPairs.map(([value]) => value).filter(Boolean))].join(",\n");
    }
    descendingLines.push(selector ? `${selector}{${body}}` : body);
  }

  const lines = [...new Set(descendingLines)].reverse();
  return (keepAll ? lines : lines.filter(isColorRelevantFragment)).join("\n");
}

function getOrderedParsedCSS(config: TeacssGenerator["config"], parentOrders: ReadonlyMap<string, number>, parsed: readonly StringifiedUtil[]): string {
  const byLayer = new Map<string, Map<string, StringifiedUtil[]>>();
  const layers = new Set<string>([LAYER_UTILITIES]);

  for (const item of parsed) {
    const layer = item[4]?.layer || LAYER_UTILITIES;
    layers.add(layer);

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

  const layerOrder = (layer: string) => (Object.hasOwn(config.layers, layer) ? (config.layers[layer] ?? 0) : 0);
  const sortedLayers = config.sortLayers([...layers].sort((first, second) => layerOrder(first) - layerOrder(second) || compareCodeUnits(first, second)));
  const output: string[] = [];

  for (const layer of sortedLayers) {
    const parents = byLayer.get(layer);
    if (!parents) continue;
    for (const parent of [...parents.keys()].sort((first, second) => compareParents(parentOrders, first, second))) {
      const rules = serializeRules(parents.get(parent)!, config.mergeSelectors, isColorRelevantFragment(parent));
      if (!rules) continue;
      if (!parent) output.push(rules);
      else {
        const nestedParents = splitParentChain(parent);
        output.push(`${nestedParents.join("{")}{${rules}${"}".repeat(nestedParents.length)}`);
      }
    }
  }

  return output.join("\n");
}

async function getUtilityColorString(generator: TeacssGenerator, utility: string): Promise<string | undefined> {
  const config = generator.config;
  const parsed = await generator.parseToken(utility);
  if (generator.config !== config) return getUtilityColorString(generator, utility);
  if (!parsed?.length) return undefined;
  return getColorString(getOrderedParsedCSS(config, new Map(generator.parentOrders), parsed));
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
