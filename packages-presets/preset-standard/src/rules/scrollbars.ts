import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import { h, makeStaticRules, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const SCROLLBAR_COLOR_COMPOSITE = "var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent)";

const scrollbarColor = ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
  if (value === "auto" || (globalKeywords as readonly string[]).includes(value)) return { "scrollbar-color": value };

  const cssVar = h.cssvar(value);
  if (cssVar != null) return { "scrollbar-color": cssVar };

  const color = resolveStopColor(value, theme);
  if (color == null) return undefined;
  if (value.startsWith("[") && value.endsWith("]")) return { "scrollbar-color": color };
  return { "--T-scrollbar-thumb": color, "scrollbar-color": SCROLLBAR_COLOR_COMPOSITE };
};

const scrollbarHalf =
  (part: "thumb" | "track") =>
  ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
    const color = resolveStopColor(value, theme);
    if (color == null) return undefined;
    return { [`--T-scrollbar-${part}`]: color, "scrollbar-color": SCROLLBAR_COLOR_COMPOSITE };
  };

export const scrollbars: Rule<Theme>[] = [
  ...makeStaticRules("scrollbar-width", ["auto", "thin", "none", ...globalKeywords]),
  ...makeStaticRules("scrollbar-gutter", ["auto", "stable", "both-edges", ...globalKeywords], { valueMap: { "both-edges": "stable both-edges" } }),
  [/^scrollbar-color:(.+)$/, scrollbarColor, { autocomplete: "scrollbar-color:$paletteColors" }],
  [/^scrollbar-thumb:(.+)$/, scrollbarHalf("thumb"), { autocomplete: "scrollbar-thumb:$paletteColors" }],
  [/^scrollbar-track:(.+)$/, scrollbarHalf("track"), { autocomplete: "scrollbar-track:$paletteColors" }],
  [/^scrollbar-width:(.+)$/, ([, v]) => ({ "scrollbar-width": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-width:[]" }],
  [/^scrollbar-gutter:(.+)$/, ([, v]) => ({ "scrollbar-gutter": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-gutter:[]" }],
];
