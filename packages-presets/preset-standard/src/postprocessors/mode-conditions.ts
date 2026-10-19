import type { Postprocessor } from "@teacss/core";
import { consumeCssEscape } from "@teacss/rule-helpers";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { modeConditionSuffix, surfaceConditionSuffix } from "../context";
import type { PresetStandardOptions } from "../types";

/** Normalize only exact generated root guards at the selector's top level. */
function normalizeGuards(selector: string, guards: string[]): string | undefined {
  let output = "";
  let start = 0;
  let depth = 0;
  let quote: string | undefined;
  let seen: string | undefined;
  for (let i = 0; i < selector.length; i++) {
    const char = selector[i];
    if (char === "\\") {
      i = (consumeCssEscape(selector, i) ?? i + 2) - 1;
      continue;
    }
    if (quote) {
      if (char === quote) quote = undefined;
      continue;
    }
    if (char === "'" || char === '"') {
      quote = char;
      continue;
    }
    if (char === "/" && selector[i + 1] === "*") {
      const end = selector.indexOf("*/", i + 2);
      i = end < 0 ? selector.length : end + 1;
      continue;
    }
    const guard = !depth ? guards.find((value) => selector.startsWith(value, i)) : undefined;
    if (guard) {
      if (seen && seen !== guard) return undefined;
      if (seen) {
        output += selector.slice(start, i);
        start = i + guard.length;
      }
      seen = guard;
      i += guard.length - 1;
    } else if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
  }
  return output + selector.slice(start);
}

/** Nested shortcuts may repeat or contradict the same page-wide condition. */
export function postprocessModeConditions(options: PresetStandardOptions): Postprocessor {
  const axes = [(["dark", "light"] as const).map((mode) => modeConditionSuffix(mode, options.modeSelectors)), (["surface-hairline", "surface-layered"] as const).map(surfaceConditionSuffix)];
  return (util) => {
    if (!axes.some((guards) => guards.some((guard) => util.selector.includes(guard)))) return;
    const selectors = splitTopLevelCommas(util.selector)
      .map((selector) => axes.reduce<string | undefined>((normalized, guards) => (normalized === undefined ? undefined : normalizeGuards(normalized, guards)), selector))
      .filter((selector) => selector !== undefined);
    if (!selectors.length) return [];
    util.selector = selectors.join(",");
  };
}
