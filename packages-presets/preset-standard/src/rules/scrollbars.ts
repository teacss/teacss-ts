import type { Rule, RuleContext } from "@teacss/core";
import { h, makeGlobalRules } from "@teacss/rule-helpers";
import { splitTopLevelWhitespace } from "@teacss/rule-helpers/css-syntax";
import { resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const SCROLLBAR_COLOR_COMPOSITE = "var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent)";

function hasTwoTopLevelValues(value: string) {
  return splitTopLevelWhitespace(value).length === 2;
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
  // Raw escape hatch: structural checks plus the single-value budget.
  return candidate != null && splitTopLevelWhitespace(candidate).length === 1 ? candidate : undefined;
}

function scrollbarGutter(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value);
  // Raw escape hatch: structural checks plus the native component budget
  // (css-overflow-3 scrollbar-gutter: auto | stable && both-edges?).
  return candidate != null && splitTopLevelWhitespace(candidate).length <= 2 ? candidate : undefined;
}

export const scrollbars: Rule<Theme>[] = [
  ...makeGlobalRules("scrollbar-width", ["auto", "thin", "none"]),
  ...makeGlobalRules("scrollbar-gutter", ["auto", "stable"]),
  [/^scrollbar-color:(.+)$/, scrollbarColor, { autocomplete: ["scrollbar-color:auto", "scrollbar-color:[]", "scrollbar-color:<cssvar>"] }],
  [/^scrollbar-thumb:(.+)$/, scrollbarHalf("thumb"), { autocomplete: "scrollbar-thumb:$colors" }],
  [/^scrollbar-track:(.+)$/, scrollbarHalf("track"), { autocomplete: "scrollbar-track:$colors" }],
  [/^scrollbar-width:(.+)$/, ([, v]) => ({ "scrollbar-width": scrollbarWidth(v) }), { autocomplete: "scrollbar-width:[]" }],
  [/^scrollbar-gutter:(.+)$/, ([, v]) => ({ "scrollbar-gutter": scrollbarGutter(v) }), { autocomplete: "scrollbar-gutter:[]" }],
];
