import type { Postprocessor } from "@teacss/core";
import { consumeCssEscape } from "@teacss/rule-helpers";
import { splitTopLevelCommas, topLevelWhitespaceSpans } from "@teacss/rule-helpers/css-syntax";
import { modeRegionSelector, regionScope } from "../context";
import { contextDependencies } from "../context-dependencies";
import type { PresetStandardOptions } from "../types";

const guard = ":is(:scope,*)";

function removeExtraGuards(selector: string, count: number): string {
  let output = "";
  let start = 0;
  let depth = 0;
  let quote: string | undefined;
  for (let i = 0; i < selector.length && count > 0; i++) {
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
    if (!depth && selector.startsWith(guard, i)) {
      output += selector.slice(start, i);
      i += guard.length - 1;
      start = i + 1;
      count--;
    } else if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
  }
  return output + selector.slice(start);
}

/** Shortcut conditions are composed before postprocessing. Normalize only our
 * generated region requirements; arbitrary application scopes keep their order. */
export function postprocessModeRegions(options: PresetStandardOptions): Postprocessor {
  const scopes = new Set(["dark", "light"].map((mode) => regionScope(modeRegionSelector(mode as "dark" | "light", options.modeSelectors), options.modeSelectors)));
  return (util) => {
    if (!util.parent?.includes("@scope ")) return;
    const parents: string[] = [];
    let start = 0;
    for (const span of topLevelWhitespaceSpans(util.parent)) {
      if (span.value !== "$$") continue;
      parents.push(util.parent.slice(start, span.start).trim());
      start = span.end;
    }
    parents.push(util.parent.slice(start).trim());
    const modes = parents.filter((parent) => scopes.has(parent));
    if (!modes.length) return;
    if (modes.length === 1) return [util, ...contextDependencies(options)];
    if (new Set(modes).size > 1) return [];
    let seen = false;
    util.parent = parents
      .filter((parent) => {
        if (!scopes.has(parent)) return true;
        if (seen) return false;
        seen = true;
        return true;
      })
      .join(" $$ ");
    util.selector = splitTopLevelCommas(util.selector)
      .map((selector) => removeExtraGuards(selector, modes.length - 1))
      .join(",");
    return [util, ...contextDependencies(options)];
  };
}
