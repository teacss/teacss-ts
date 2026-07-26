import type { TeacssGenerator } from "@teacss/core";
import type { Color } from "vscode-languageserver-types";
import { getOrCreateBoundedPromise } from "./bounded-map";
import { getColorString, parseColorToRGBA } from "./color";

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

  return getOrCreateBoundedPromise(cache.values, utility, UTILITY_COLOR_CACHE_LIMIT, () =>
    generator.parseToken(utility).then((parsed) => {
      const css = parsed?.map((item) => item[2]).join("") ?? "";
      const colorString = getColorString(css);
      return colorString ? { colorString, color: parseColorToRGBA(colorString) } : {};
    }),
  );
}
