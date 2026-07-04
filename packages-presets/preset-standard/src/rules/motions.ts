import type { Rule } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

export const motions: Rule<Theme>[] = [
  [/^offset-path:(.+)$/, ([, s]) => ({ "offset-path": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["offset-path:none", "offset-path:[ray(45deg)]", "offset-path:[circle(50%)]"] }],
  [/^offset-distance:(.+)$/, ([, s]) => ({ "offset-distance": h.bracket.cssvar.global.rem(s) }), { autocomplete: "offset-distance:<num>" }],
  [/^offset-rotate:(.+)$/, ([, s]) => ({ "offset-rotate": h.bracket.cssvar.global(s) ?? s }), { autocomplete: ["offset-rotate:auto", "offset-rotate:reverse", "offset-rotate:[auto_90deg]"] }],
  [/^offset-anchor:(.+)$/, ([, s]) => ({ "offset-anchor": h.bracket.cssvar.global.auto(s) ?? s }), { autocomplete: ["offset-anchor:auto", "offset-anchor:[top_left]"] }],
  [/^offset-position:(.+)$/, ([, s]) => ({ "offset-position": h.bracket.cssvar.global.auto(s) ?? s }), { autocomplete: ["offset-position:normal", "offset-position:auto", "offset-position:[top_left]"] }],
];
