import type { TeacssGenerator } from "@teacss/core";
import type { Color } from "vscode-languageserver-types";
import { setBoundedMapValue } from "./bounded-map";
import { getColorString, parseColorToRGBA } from "./color";
import { getCSS } from "./css";

const UTILITY_COLOR_CACHE_LIMIT = 1000;

interface UtilityColor {
  colorString?: string;
  color?: Color;
}

interface UtilityColorCache {
  config: TeacssGenerator["config"];
  values: Map<string, Promise<UtilityColor>>;
}

const utilityColorCaches = new WeakMap<TeacssGenerator, UtilityColorCache>();

/** Resolve and cache the color metadata shared by completions and color previews. */
export async function getUtilityColor(generator: TeacssGenerator, utility: string): Promise<UtilityColor> {
  let cache = utilityColorCaches.get(generator);
  if (!cache || cache.config !== generator.config) {
    cache = { config: generator.config, values: new Map() };
    utilityColorCaches.set(generator, cache);
  }

  const cached = cache.values.get(utility);
  if (cached) {
    setBoundedMapValue(cache.values, utility, cached, UTILITY_COLOR_CACHE_LIMIT);
    return cached;
  }

  const result = getCSS(generator, utility).then((css) => {
    const colorString = getColorString(css);
    return colorString ? { colorString, color: parseColorToRGBA(colorString) } : {};
  });
  setBoundedMapValue(cache.values, utility, result, UTILITY_COLOR_CACHE_LIMIT);

  try {
    return await result;
  } catch (error) {
    if (cache.values.get(utility) === result) cache.values.delete(utility);
    throw error;
  }
}
