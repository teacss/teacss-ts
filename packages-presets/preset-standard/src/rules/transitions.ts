import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveNonnegativeTime, resolveTime, resolveTimingFunction } from "../helpers";
import { splitTopLevelCommas, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

// `transition:colors` etc → the property list it animates.
const PROPERTY_MAP: Record<string, string> = {
  none: "none",
  all: "all",
  colors: "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
  opacity: "opacity",
  shadow: "box-shadow",
  transform: "transform, translate, scale, rotate",
};
const DEFAULT_TRANSITION = "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter";
const TRANSITION_PRESET_MAP: Record<string, string> = { full: DEFAULT_TRANSITION, ...PROPERTY_MAP };
const transitionBehaviorValues = new Set(["normal", "allow-discrete"]);
const viewTransitionScopeValues = new Set(["none", "all"]);

function resolveKeywordList(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (allowed.has(value)) return value;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const items = splitTopLevelCommas(arbitrary);
  return items.length > 0 && items.every((item) => allowed.has(item)) ? arbitrary : undefined;
}

function resolveSingleKeyword(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return allowed.has(candidate) ? candidate : undefined;
}

function resolveTransitionProperty(value: string): string | undefined {
  const mapped = PROPERTY_MAP[value];
  if (mapped != null) return mapped;
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const items = splitTopLevelCommas(arbitrary);
  if (items.length === 1 && (items[0] === "none" || h.global(items[0]) != null)) return arbitrary;
  return items.length > 0 && items.every((item) => item === "all" || (item !== "none" && h.customIdent(item) != null)) ? arbitrary : undefined;
}

function resolveSingleCustomIdent(value: string, keywords: ReadonlySet<string> = new Set()): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  const candidate = arbitrary ?? value;
  return splitTopLevelCommas(candidate).length === 1 && splitTopLevelWhitespace(candidate).length === 1 && (keywords.has(candidate) || h.customIdent(candidate) != null) ? candidate : undefined;
}

function resolveCustomIdentSequence(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (value === "none") return value;
  const candidate = h.bracket(value) ?? value;
  const items = splitTopLevelWhitespace(candidate);
  return items.length > 0 && items.every((item) => item !== "none" && h.customIdent(item) != null) ? candidate : undefined;
}

function transitionDeclarations(property: string) {
  return { "transition-property": property, "transition-timing-function": "ease", "transition-duration": "150ms" };
}

export const transitions: Rule<Theme>[] = [
  // transition-behavior
  ...makeStaticRules("transition-behavior", constants.transitionBehaviorValues),
  ...makeStaticRules("view-transition-group", constants.viewTransitionGroupValues),
  ...makeStaticRules("view-transition-scope", constants.viewTransitionScopeValues),
  [/^transition-behavior:(.+)$/, ([, v]) => ({ "transition-behavior": resolveKeywordList(v, transitionBehaviorValues) })],
  // transition:<preset> → property list plus the default timing and duration.
  [
    /^transition:(.+)$/,
    ([, v]) => {
      const property = TRANSITION_PRESET_MAP[v];
      if (property != null) return transitionDeclarations(property);
      const raw = h.bracket.cssvar.global(v);
      if (raw != null) return { transition: raw };
    },
    { autocomplete: ["transition:(full|none|all|colors|opacity|shadow|transform)", "transition:[]"] },
  ],
  // transition-property (full name only — no `property:` abbrev)
  [/^transition-property:(.+)$/, ([, v]) => ({ "transition-property": resolveTransitionProperty(v) }), { autocomplete: ["transition-property:(none|all|colors|opacity|shadow|transform)"] }],

  // duration / delay (time handler, no theme scale) — full property prefixes only.
  [/^transition-duration:(.+)$/, ([, d]) => ({ "transition-duration": resolveNonnegativeTime(d) }), { autocomplete: "transition-duration:<time>" }],
  [/^transition-delay:(.+)$/, ([, d]) => ({ "transition-delay": resolveTime(d) }), { autocomplete: "transition-delay:<time>" }],

  // timing-function — theme easing curves → bracket/cssvar/global → whitelisted CSS keyword.
  // A bare token that is none of these is rejected (no blind pass-through). The public prefix is `transition-timing:`.
  [
    /^transition-timing:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>) => {
      const v = resolveTimingFunction(d, theme);
      if (v != null) return { "transition-timing-function": v };
    },
    { autocomplete: "transition-timing:$timing" },
  ],
  [/^view-transition-name:(.+)$/, ([, v]) => ({ "view-transition-name": resolveSingleCustomIdent(v, new Set(["none"])) }), { autocomplete: ["view-transition-name:none", "view-transition-name:auto", "view-transition-name:match-element", "view-transition-name:[]"] }],
  [/^view-transition-class:(.+)$/, ([, v]) => ({ "view-transition-class": resolveCustomIdentSequence(v) }), { autocomplete: ["view-transition-class:none", "view-transition-class:[]"] }],
  [/^view-transition-group:(.+)$/, ([, v]) => ({ "view-transition-group": resolveSingleCustomIdent(v) }), { autocomplete: ["view-transition-group:normal", "view-transition-group:contain", "view-transition-group:nearest", "view-transition-group:[]"] }],
  [/^view-transition-scope:(.+)$/, ([, v]) => ({ "view-transition-scope": resolveSingleKeyword(v, viewTransitionScopeValues) }), { autocomplete: ["view-transition-scope:none", "view-transition-scope:all"] }],
];
