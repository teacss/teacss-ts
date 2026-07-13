import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import { h, makeStaticRules, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const SCROLLBAR_COLOR_COMPOSITE = "var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent)";

function hasTwoTopLevelValues(value: string) {
  let depth = 0;
  let count = 0;
  let inValue = false;

  for (const char of value) {
    if (char === "(") depth++;
    else if (char === ")" && depth > 0) depth--;

    if (/\s/.test(char) && depth === 0) {
      if (inValue) count++;
      inValue = false;
    } else {
      inValue = true;
    }
  }

  if (inValue) count++;
  return count === 2;
}

function scrollbarColor([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) {
  if (value === "auto" || h.global(value) != null) return { "scrollbar-color": value };

  const cssVar = h.cssvar(value);
  if (cssVar != null) return { "scrollbar-color": cssVar };

  if (!value.startsWith("[") || !value.endsWith("]")) return undefined;
  const color = resolveStopColor(value, theme);
  if (color == null || !hasTwoTopLevelValues(color)) return undefined;
  return { "scrollbar-color": color };
}

function scrollbarHalf(part: "thumb" | "track") {
  return ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
    const color = resolveStopColor(value, theme);
    if (color == null) return undefined;
    return { [`--T-scrollbar-${part}`]: color, "scrollbar-color": SCROLLBAR_COLOR_COMPOSITE };
  };
}

function scrollbarWidth(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value);
  if (candidate == null) return;
  return candidate === "auto" || candidate === "thin" || candidate === "none" || h.global(candidate) != null ? candidate : undefined;
}

function scrollbarGutter(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value);
  return candidate != null && (candidate === "auto" || candidate === "stable" || candidate === "stable both-edges" || h.global(candidate) != null) ? candidate : undefined;
}

export const scrollbars: Rule<Theme>[] = [
  ...makeStaticRules("scrollbar-width", ["auto", "thin", "none", ...globalKeywords]),
  ...makeStaticRules("scrollbar-gutter", ["auto", "stable", "both-edges", ...globalKeywords], { valueMap: { "both-edges": "stable both-edges" } }),
  [/^scrollbar-color:(.+)$/, scrollbarColor, { autocomplete: ["scrollbar-color:auto", "scrollbar-color:[]", "scrollbar-color:$value"] }],
  [/^scrollbar-thumb:(.+)$/, scrollbarHalf("thumb"), { autocomplete: "scrollbar-thumb:$colors" }],
  [/^scrollbar-track:(.+)$/, scrollbarHalf("track"), { autocomplete: "scrollbar-track:$colors" }],
  [/^scrollbar-width:(.+)$/, ([, v]) => ({ "scrollbar-width": scrollbarWidth(v) }), { autocomplete: "scrollbar-width:[]" }],
  [/^scrollbar-gutter:(.+)$/, ([, v]) => ({ "scrollbar-gutter": scrollbarGutter(v) }), { autocomplete: "scrollbar-gutter:[]" }],
];
