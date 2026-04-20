import type { Extractor } from "../types";
import { isValidSelector } from "../utils";

const recipeTokenPrefix = "$$teacss-recipe:";
const recipeAttrRE = /\bdata-recipe\s*=\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|\{\s*"([^"]*)"\s*\}|\{\s*'([^']*)'\s*\}|\{\s*`([^`]*)`\s*\})/g;
const recipeNameRE = /^[A-Za-z0-9_-]{1,64}$/;

function makeRecipeToken(selector: string) {
  return `${recipeTokenPrefix}${selector}`;
}

export function parseRecipeToken(token: string) {
  return token.startsWith(recipeTokenPrefix) ? token.slice(recipeTokenPrefix.length) : undefined;
}

export function splitCodeWithRecipeNames(code: string): string[] {
  const names = new Set<string>();

  for (const match of code.matchAll(recipeAttrRE)) {
    const value = match.slice(1).find((item) => item != null);
    if (!value) continue;

    for (const name of value.split(/\s+/g).filter(Boolean)) {
      if (!recipeNameRE.test(name)) continue;
      if (!isValidSelector(name)) continue;
      names.add(name);
    }
  }

  return [...names];
}

export const extractorRecipes: Extractor = {
  name: "@teacss/core/extractor-recipes",
  order: -1,
  extract(ctx) {
    const names = splitCodeWithRecipeNames(ctx.code);
    ctx.code = ctx.code.replace(recipeAttrRE, "");
    return names.map(makeRecipeToken);
  },
};
