import type { ConflictAtoms, ConflictMeta } from "@teacss/core";
import * as constants from "./constants";
import { type DirectionConflictSide, directionConflictMap, directionKeys, radiusConflictKeys, radiusCornersForConflict } from "./helpers/mappings";

type Overlaps = Record<string, string[]>;

const cssWideKeywords = new Set<string>(constants.globalKeywords);

function unique(items: readonly string[]): string[] {
  return [...new Set(items)];
}

function one(prefix: string, atom = prefix): Overlaps {
  return { [prefix]: [atom] };
}

function aliases(atom: string, prefixes: readonly string[]): Overlaps {
  return Object.fromEntries(prefixes.map((prefix) => [prefix, [atom]]));
}

function sideAtoms(family: string, sides: readonly DirectionConflictSide[]): string[] {
  return sides.map((side) => `${family}-${side}`);
}

function box(prefix: string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[`${prefix}${key}`] = sideAtoms(family, directionConflictMap[key]);
  return out;
}

function logicalSpacingAtoms(family: string): string[] {
  return [`${family}-inline-start`, `${family}-inline-end`, `${family}-block-start`, `${family}-block-end`];
}

function spacingAtoms(family: string): string[] {
  return unique([...sideAtoms(family, directionConflictMap[""]), ...logicalSpacingAtoms(family)]);
}

function spacingBox(prefix: string, family: string): Overlaps {
  return {
    [`${prefix}`]: spacingAtoms(family),
    [`${prefix}-x`]: [`${family}-inline-start`, `${family}-inline-end`],
    [`${prefix}-y`]: [`${family}-block-start`, `${family}-block-end`],
    [`${prefix}-s`]: [`${family}-inline-start`],
    [`${prefix}-e`]: [`${family}-inline-end`],
    [`${prefix}-u`]: [`${family}-block-start`],
    [`${prefix}-d`]: [`${family}-block-end`],
    [`${prefix}-t`]: sideAtoms(family, directionConflictMap.t),
    [`${prefix}-r`]: sideAtoms(family, directionConflictMap.r),
    [`${prefix}-b`]: sideAtoms(family, directionConflictMap.b),
    [`${prefix}-l`]: sideAtoms(family, directionConflictMap.l),
  };
}

function directional(prefixFor: (direction: string) => string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[prefixFor(key)] = sideAtoms(family, directionConflictMap[key]);
  return out;
}

function borderLonghand(kind: "width" | "style" | "color"): Overlaps {
  return directional((d) => `border${d ? `-${d}` : ""}-${kind}`, `border-${kind}`);
}

function borderShorthand(): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) {
    const sides = directionConflictMap[key];
    out[`border${key ? `-${key}` : ""}`] = unique([...sideAtoms("border-width", sides), ...sideAtoms("border-style", sides), ...sideAtoms("border-color", sides)]);
  }
  return out;
}

function radiusAtoms(key: string): string[] {
  const corners = key === "" ? ["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"] : radiusCornersForConflict(key);
  return corners.map((corner) => `border-${corner}-radius`);
}

function cornerRadiusAtoms(key: string): string[] {
  return radiusCornersForConflict(key).map((corner) => `border-${corner}-radius`);
}

function cornerShapeAtoms(key: string): string[] {
  return radiusCornersForConflict(key).map((corner) => `corner-${corner}-shape`);
}

function radiusOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const key of radiusConflictKeys) out[`radius${key ? `-${key}` : ""}`] = radiusAtoms(key);
  return out;
}

const cornerSideKeys: Record<string, string> = {
  t: "t",
  r: "r",
  b: "b",
  l: "l",
  u: "u",
  d: "d",
  s: "s",
  e: "e",
};

const cornerNameKeys: Record<string, string> = {
  tl: "tl",
  tr: "tr",
  br: "br",
  bl: "bl",
  ss: "ss",
  se: "se",
  es: "es",
  ee: "ee",
};

function cornerShapeOverlaps(): Overlaps {
  const out: Overlaps = { "corner-shape": cornerShapeAtoms("") };
  for (const [side, key] of Object.entries(cornerSideKeys)) out[`corner-${side}-shape`] = cornerShapeAtoms(key);
  for (const [corner, key] of Object.entries(cornerNameKeys)) out[`corner-${corner}-shape`] = cornerShapeAtoms(key);
  return out;
}

function cornerOverlaps(): Overlaps {
  const out: Overlaps = { corner: unique([...cornerRadiusAtoms(""), ...cornerShapeAtoms("")]) };
  for (const [side, key] of Object.entries(cornerSideKeys)) out[`corner-${side}`] = unique([...cornerRadiusAtoms(key), ...cornerShapeAtoms(key)]);
  for (const [corner, key] of Object.entries(cornerNameKeys)) out[`corner-${corner}`] = unique([...cornerRadiusAtoms(key), ...cornerShapeAtoms(key)]);
  return out;
}

function size(prefix: "" | "min-" | "max-", atomPrefix: "" | "min-" | "max-"): Overlaps {
  return {
    [`${prefix}w`]: [`${atomPrefix}width`],
    [`${prefix}h`]: [`${atomPrefix}height`],
    [`${prefix}x-size`]: [`${atomPrefix}width`],
    [`${prefix}y-size`]: [`${atomPrefix}height`],
  };
}

const borderImageAtoms = ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"];
const columnAtoms = ["column-width", "column-count"];
const overflowAtoms = ["overflow-x", "overflow-y", "overflow-block", "overflow-inline"];
const textWrapAtoms = ["text-wrap-mode", "text-wrap-style"];
const whiteSpaceAtoms = ["white-space-collapse", "text-wrap-mode", "white-space-trim"];
const screenReaderAtoms = unique(["position", "width", "height", ...spacingAtoms("padding"), ...spacingAtoms("margin"), ...overflowAtoms, "clip", ...whiteSpaceAtoms, ...sideAtoms("border-width", directionConflictMap[""])]);
const transitionAtoms = ["transition-property", "transition-timing-function", "transition-duration"];
const animationAtoms = ["animation-name", "animation-duration", "animation-timing-function", "animation-delay", "animation-iteration-count", "animation-direction", "animation-fill-mode", "animation-play-state"];
const positionTryAtoms = ["position-try-order", "position-try-fallbacks"];
const textSpacingAtoms = ["text-spacing-trim", "text-autospace"];
const textDecorationSkipAtoms = ["text-decoration-skip-self", "text-decoration-skip-box", "text-decoration-skip-spaces", "text-decoration-skip-inset", "text-decoration-skip-ink"];
const verticalAlignAtoms = ["baseline-source", "alignment-baseline", "baseline-shift"];

const insetOverlaps: Overlaps = {
  inset: ["inset-inline-start", "inset-inline-end", "inset-block-start", "inset-block-end", "top", "right", "bottom", "left"],
  "inset-x": ["inset-inline-start", "inset-inline-end"],
  "inset-y": ["inset-block-start", "inset-block-end"],
  "inset-s": ["inset-inline-start"],
  "inset-e": ["inset-inline-end"],
  "inset-u": ["inset-block-start"],
  "inset-d": ["inset-block-end"],
  "inset-t": ["top"],
  "inset-r": ["right"],
  "inset-b": ["bottom"],
  "inset-l": ["left"],
};

const positionedEdgeOverlaps: Overlaps = {
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
};

const filterComponentAtoms = {
  blur: "filter-blur",
  brightness: "filter-brightness",
  contrast: "filter-contrast",
  grayscale: "filter-grayscale",
  "hue-rotate": "filter-hue-rotate",
  invert: "filter-invert",
  saturate: "filter-saturate",
  sepia: "filter-sepia",
  "drop-shadow": "filter-drop-shadow",
} as const;
const backdropComponentAtoms = {
  "backdrop-blur": "backdrop-blur",
  "backdrop-brightness": "backdrop-brightness",
  "backdrop-contrast": "backdrop-contrast",
  "backdrop-grayscale": "backdrop-grayscale",
  "backdrop-hue-rotate": "backdrop-hue-rotate",
  "backdrop-invert": "backdrop-invert",
  "backdrop-opacity": "backdrop-opacity",
  "backdrop-saturate": "backdrop-saturate",
  "backdrop-sepia": "backdrop-sepia",
} as const;
const pauseAtoms = ["pause-before", "pause-after"];
const restAtoms = ["rest-before", "rest-after"];
const cueAtoms = ["cue-before", "cue-after"];
const columnRuleAtoms = ["column-rule-width", "column-rule-style", "column-rule-color"];
const rowRuleAtoms = ["row-rule-width", "row-rule-style", "row-rule-color"];
const ruleAtoms = [...columnRuleAtoms, ...rowRuleAtoms];
const ruleBreakAtoms = ["column-rule-break", "row-rule-break"];
const ruleColorAtoms = ["column-rule-color", "row-rule-color"];
const ruleInsetAtoms = ["column-rule-inset", "row-rule-inset"];
const ruleStyleAtoms = ["column-rule-style", "row-rule-style"];
const ruleVisibilityItemsAtoms = ["column-rule-visibility-items", "row-rule-visibility-items"];
const ruleWidthAtoms = ["column-rule-width", "row-rule-width"];
const ruleAxisLonghandOverlaps: Overlaps = {
  "rule-x-break": ["column-rule-break"],
  "rule-y-break": ["row-rule-break"],
  "rule-x-color": ["column-rule-color"],
  "rule-y-color": ["row-rule-color"],
  "rule-x-inset": ["column-rule-inset"],
  "rule-y-inset": ["row-rule-inset"],
  "rule-x-style": ["column-rule-style"],
  "rule-y-style": ["row-rule-style"],
  "rule-x-vis": ["column-rule-visibility-items"],
  "rule-y-vis": ["row-rule-visibility-items"],
  "rule-x-width": ["column-rule-width"],
  "rule-y-width": ["row-rule-width"],
};

const overlaps: Overlaps = {
  ...one("display"),
  ...one("box-sizing"),
  ...one("position"),
  ...one("vis", "visibility"),
  ...one("flex-direction"),
  ...one("flex-wrap"),
  ...one("border-collapse"),

  ...spacingBox("p", "padding"),
  ...spacingBox("m", "margin"),
  ...box("scroll-m", "scroll-margin"),
  ...box("scroll-p", "scroll-padding"),

  ...size("", ""),
  ...size("min-", "min-"),
  ...size("max-", "max-"),
  ...one("min-intrinsic-sizing"),
  ...one("interpolate-size"),

  ...insetOverlaps,
  ...positionedEdgeOverlaps,

  gap: ["column-gap", "row-gap"],
  "gap-x": ["column-gap"],
  "gap-y": ["row-gap"],
  rule: ruleAtoms,
  "rule-x": columnRuleAtoms,
  "rule-y": rowRuleAtoms,
  "rule-break": ruleBreakAtoms,
  "rule-color": ruleColorAtoms,
  "rule-inset": ruleInsetAtoms,
  "rule-style": ruleStyleAtoms,
  "rule-vis": ruleVisibilityItemsAtoms,
  "rule-width": ruleWidthAtoms,
  "rule-overlap": ["rule-overlap"],
  ...ruleAxisLonghandOverlaps,
  "place-content": ["align-content", "justify-content"],
  "align-content": ["align-content"],
  "justify-content": ["justify-content"],
  "place-items": ["align-items", "justify-items"],
  "align-items": ["align-items"],
  "justify-items": ["justify-items"],
  "place-self": ["align-self", "justify-self"],
  "align-self": ["align-self"],
  "justify-self": ["justify-self"],

  ...aliases("grid-template-columns", ["grid-columns", "grid-template-columns"]),
  ...aliases("grid-template-rows", ["grid-rows", "grid-template-rows"]),
  "grid-column": ["grid-column-start", "grid-column-end"],
  "grid-column-span": ["grid-column-start", "grid-column-end"],
  "grid-column-start": ["grid-column-start"],
  "grid-column-end": ["grid-column-end"],
  "grid-row": ["grid-row-start", "grid-row-end"],
  "grid-row-span": ["grid-row-start", "grid-row-end"],
  "grid-row-start": ["grid-row-start"],
  "grid-row-end": ["grid-row-end"],
  "grid-area": ["grid-row-start", "grid-column-start", "grid-row-end", "grid-column-end"],
  ...aliases("item-direction", ["item-direction", "item-track"]),
  ...aliases("item-wrap", ["item-wrap", "item-cross"]),
  "item-pack": ["item-pack"],
  "flow-tolerance": ["flow-tolerance"],

  columns: columnAtoms,
  "column-count": ["column-count"],
  "column-width": ["column-width"],
  "column-fill": ["column-fill"],
  page: ["page"],
  "m-trim": ["margin-trim"],
  orphans: ["orphans"],
  widows: ["widows"],
  all: ["all"],
  "shape-inside": ["shape-inside"],
  "border-boundary": ["border-boundary"],
  "wrap-flow": ["wrap-flow"],
  "wrap-through": ["wrap-through"],

  "bg-position": ["background-position-x", "background-position-y"],
  "bg-position-x": ["background-position-x"],
  "bg-position-y": ["background-position-y"],

  overflow: overflowAtoms,
  "overflow-x": ["overflow-x"],
  "overflow-y": ["overflow-y"],
  "overflow-block": ["overflow-block"],
  "overflow-inline": ["overflow-inline"],
  ...directional((d) => (d ? `overflow-clip-m${d}` : "overflow-clip-margin"), "overflow-clip-margin"),
  "block-ellipsis": ["block-ellipsis"],
  continue: ["continue"],
  "max-lines": ["max-lines"],
  "overscroll-behavior": ["overscroll-behavior-x", "overscroll-behavior-y", "overscroll-behavior-block", "overscroll-behavior-inline"],
  "overscroll-behavior-x": ["overscroll-behavior-x"],
  "overscroll-behavior-y": ["overscroll-behavior-y"],
  "overscroll-behavior-block": ["overscroll-behavior-block"],
  "overscroll-behavior-inline": ["overscroll-behavior-inline"],
  "scroll-marker-group": ["scroll-marker-group"],
  "scroll-target-group": ["scroll-target-group"],
  "scroll-start-target": ["scroll-start-target"],
  "scroll-initial-target": ["scroll-initial-target"],
  "list-marker-side": ["marker-side"],
  "string-set": ["string-set"],
  "bookmark-level": ["bookmark-level"],
  "bookmark-label": ["bookmark-label"],
  "bookmark-state": ["bookmark-state"],
  running: ["running"],
  "footnote-display": ["footnote-display"],
  "footnote-policy": ["footnote-policy"],

  "line-clamp": ["-webkit-line-clamp", ...overflowAtoms, "display", "-webkit-box-orient"],
  sr: screenReaderAtoms,
  "text-overflow": ["text-overflow"],
  "text-wrap": textWrapAtoms,
  "text-wrap-mode": ["text-wrap-mode"],
  "text-wrap-style": ["text-wrap-style"],
  "text-align": ["text-align"],
  "text-align-all": ["text-align-all"],
  "text-align-last": ["text-align-last"],
  "text-group-align": ["text-group-align"],
  "text-justify": ["text-justify"],
  "text-autospace": ["text-autospace"],
  "text-spacing-trim": ["text-spacing-trim"],
  "text-spacing": textSpacingAtoms,
  "white-space": whiteSpaceAtoms,
  "white-space-collapse": ["white-space-collapse"],
  "white-space-trim": ["white-space-trim"],
  "word-space-transform": ["word-space-transform"],
  "line-padding": ["line-padding"],
  "vertical-align": verticalAlignAtoms,
  "dominant-baseline": ["dominant-baseline"],
  "baseline-source": ["baseline-source"],
  "alignment-baseline": ["alignment-baseline"],
  "baseline-shift": ["baseline-shift"],
  "line-fit-edge": ["line-fit-edge"],
  "line-grid": ["line-grid"],
  "line-snap": ["line-snap"],
  "box-snap": ["box-snap"],
  "block-step": ["block-step-size", "block-step-insert", "block-step-align", "block-step-round"],
  "block-step-size": ["block-step-size"],
  "block-step-insert": ["block-step-insert"],
  "block-step-align": ["block-step-align"],
  "block-step-round": ["block-step-round"],
  "line-height-step": ["line-height-step"],
  "text-box-trim": ["text-box-trim"],
  "text-box-edge": ["text-box-edge"],
  "inline-sizing": ["inline-sizing"],
  "initial-letter": ["initial-letter"],
  "initial-letter-align": ["initial-letter-align"],
  "initial-letter-wrap": ["initial-letter-wrap"],
  "wrap-before": ["wrap-before"],
  "wrap-after": ["wrap-after"],
  "wrap-inside": ["wrap-inside"],
  "hyphenate-limit-zone": ["hyphenate-limit-zone"],
  "hyphenate-limit-chars": ["hyphenate-limit-chars"],
  "hyphenate-limit-lines": ["hyphenate-limit-lines"],
  "hyphenate-limit-last": ["hyphenate-limit-last"],
  "unicode-bidi": ["unicode-bidi"],
  "ruby-position": ["ruby-position"],
  "ruby-merge": ["ruby-merge"],
  "ruby-align": ["ruby-align"],
  "ruby-overhang": ["ruby-overhang"],

  "font-stretch": ["font-width"],
  "font-width": ["font-width"],
  "font-language-override": ["font-language-override"],
  "font-palette": ["font-palette"],
  "font-synthesis-weight": ["font-synthesis-weight"],
  "font-synthesis-style": ["font-synthesis-style"],
  "font-synthesis-small-caps": ["font-synthesis-small-caps"],
  "font-synthesis-position": ["font-synthesis-position"],
  ...aliases("font-variant-caps", ["font-variant-caps"]),
  ...aliases("font-variant-emoji", ["font-variant-emoji"]),
  ...aliases("font-variant-ligatures", ["font-variant-ligatures"]),
  ...aliases("font-variant-numeric", ["font-variant-numeric"]),
  ...aliases("font-variant-east-asian", ["font-variant-east-asian"]),
  ...aliases("font-variant-alternates", ["font-variant-alternates"]),
  ...aliases("font-variant-position", ["font-variant-position"]),
  "text-stroke": ["-webkit-text-stroke-width", "-webkit-text-stroke-color"],
  "text-stroke-width": ["-webkit-text-stroke-width"],
  "text-stroke-color": ["-webkit-text-stroke-color"],
  "text-underline-position": ["text-underline-position"],
  "text-decoration-inset": ["text-decoration-inset"],
  "text-decoration-skip": textDecorationSkipAtoms,
  "text-decoration-skip-box": ["text-decoration-skip-box"],
  "text-decoration-skip-inset": ["text-decoration-skip-inset"],
  "text-decoration-skip-self": ["text-decoration-skip-self"],
  "text-decoration-skip-spaces": ["text-decoration-skip-spaces"],
  "text-decoration-skip-ink": ["text-decoration-skip-ink"],
  "text-emphasis": ["text-emphasis-style", "text-emphasis-color"],
  "emphasis-style": ["text-emphasis-style"],
  "emphasis-color": ["text-emphasis-color"],
  "emphasis-position": ["text-emphasis-position"],
  "text-emphasis-skip": ["text-emphasis-skip"],

  ...borderLonghand("width"),
  ...borderLonghand("style"),
  ...borderLonghand("color"),
  ...borderShorthand(),
  ...radiusOverlaps(),
  ...cornerShapeOverlaps(),
  ...cornerOverlaps(),
  "border-shape": ["border-shape"],
  outline: ["outline-width", "outline-style", "outline-color"],
  "outline-width": ["outline-width"],
  "outline-style": ["outline-style"],
  "outline-color": ["outline-color"],
  "border-image": borderImageAtoms,
  "border-image-source": ["border-image-source"],
  "border-image-slice": ["border-image-slice"],
  "border-image-width": ["border-image-width"],
  "border-image-outset": ["border-image-outset"],
  "border-repeat": ["border-image-repeat"],
  "border-spacing": ["border-spacing-x", "border-spacing-y"],
  "border-spacing-x": ["border-spacing-x"],
  "border-spacing-y": ["border-spacing-y"],
  "divide-x-width": ["divide-x-width"],
  "divide-y-width": ["divide-y-width"],

  filter: ["filter"],
  "backdrop-filter": ["backdrop-filter"],
  ...aliases(filterComponentAtoms.blur, ["blur", "filter-blur"]),
  ...aliases(filterComponentAtoms.brightness, ["brightness", "filter-brightness"]),
  ...aliases(filterComponentAtoms.contrast, ["contrast", "filter-contrast"]),
  ...aliases(filterComponentAtoms.grayscale, ["grayscale", "filter-grayscale"]),
  ...aliases(filterComponentAtoms["hue-rotate"], ["hue-rotate", "filter-hue-rotate"]),
  ...aliases(filterComponentAtoms.invert, ["invert", "filter-invert"]),
  ...aliases(filterComponentAtoms.saturate, ["saturate", "filter-saturate"]),
  ...aliases(filterComponentAtoms.sepia, ["sepia", "filter-sepia"]),
  ...aliases(filterComponentAtoms["drop-shadow"], ["drop-shadow", "filter-drop-shadow"]),
  ...aliases(backdropComponentAtoms["backdrop-blur"], ["backdrop-blur"]),
  ...aliases(backdropComponentAtoms["backdrop-brightness"], ["backdrop-brightness"]),
  ...aliases(backdropComponentAtoms["backdrop-contrast"], ["backdrop-contrast"]),
  ...aliases(backdropComponentAtoms["backdrop-grayscale"], ["backdrop-grayscale"]),
  ...aliases(backdropComponentAtoms["backdrop-hue-rotate"], ["backdrop-hue-rotate"]),
  ...aliases(backdropComponentAtoms["backdrop-invert"], ["backdrop-invert"]),
  ...aliases(backdropComponentAtoms["backdrop-opacity"], ["backdrop-opacity"]),
  ...aliases(backdropComponentAtoms["backdrop-saturate"], ["backdrop-saturate"]),
  ...aliases(backdropComponentAtoms["backdrop-sepia"], ["backdrop-sepia"]),

  "box-shadow-color": ["box-shadow-color"],
  "box-shadow-offset": ["box-shadow-offset"],
  "box-shadow-blur": ["box-shadow-blur"],
  "box-shadow-spread": ["box-shadow-spread"],
  "box-shadow-position": ["box-shadow-position"],
  "ring-width": ["ring-width"],
  "inset-ring-width": ["inset-ring-width"],

  translate: ["translate-x", "translate-y"],
  "translate-x": ["translate-x"],
  "translate-y": ["translate-y"],
  "translate-z": ["translate-z"],
  scale: ["scale-x", "scale-y"],
  "scale-x": ["scale-x"],
  "scale-y": ["scale-y"],
  "scale-z": ["scale-z"],
  skew: ["skew-x", "skew-y"],
  "skew-x": ["skew-x"],
  "skew-y": ["skew-y"],

  transition: transitionAtoms,
  "transition-property": ["transition-property"],
  "transition-duration": ["transition-duration"],
  "transition-delay": ["transition-delay"],
  "transition-timing": ["transition-timing-function"],
  animation: animationAtoms,
  "animation-name": ["animation-name"],
  "animation-duration": ["animation-duration"],
  "animation-delay": ["animation-delay"],
  "animation-timing": ["animation-timing-function"],
  "animation-iteration": ["animation-iteration-count"],
  "animation-direction": ["animation-direction"],
  "animation-fill": ["animation-fill-mode"],
  "animation-play": ["animation-play-state"],
  "animation-range": ["animation-range-start", "animation-range-end"],
  "animation-range-start": ["animation-range-start"],
  "animation-range-end": ["animation-range-end"],

  "anchor-scope": ["anchor-scope"],
  "position-try": positionTryAtoms,
  "position-try-fallbacks": ["position-try-fallbacks"],
  "position-try-order": ["position-try-order"],
  "position-vis": ["position-visibility"],
  overlay: ["overlay"],
  "reading-flow": ["reading-flow"],
  "reading-order": ["reading-order"],

  "scroll-timeline": ["scroll-timeline-name", "scroll-timeline-axis"],
  "scroll-timeline-name": ["scroll-timeline-name"],
  "scroll-timeline-axis": ["scroll-timeline-axis"],
  "timeline-scope": ["timeline-scope"],
  "view-timeline": ["view-timeline-name", "view-timeline-axis"],
  "view-timeline-name": ["view-timeline-name"],
  "view-timeline-axis": ["view-timeline-axis"],
  "caret-animation": ["caret-animation"],
  interactivity: ["interactivity"],
  "interest-delay": ["interest-delay-start", "interest-delay-end"],
  "interest-delay-start": ["interest-delay-start"],
  "interest-delay-end": ["interest-delay-end"],
  "nav-up": ["nav-up"],
  "nav-right": ["nav-right"],
  "nav-down": ["nav-down"],
  "nav-left": ["nav-left"],
  "window-drag": ["window-drag"],
  "spatial-navigation-contain": ["spatial-navigation-contain"],
  "spatial-navigation-action": ["spatial-navigation-action"],
  "spatial-navigation-function": ["spatial-navigation-function"],
  "dynamic-range-limit": ["dynamic-range-limit"],
  "image-resolution": ["image-resolution"],
  "view-transition-class": ["view-transition-class"],
  "view-transition-group": ["view-transition-group"],
  "view-transition-scope": ["view-transition-scope"],

  "svg-marker-start": ["marker-start"],
  "svg-marker-mid": ["marker-mid"],
  "svg-marker-end": ["marker-end"],

  pause: pauseAtoms,
  "pause-before": ["pause-before"],
  "pause-after": ["pause-after"],
  rest: restAtoms,
  "rest-before": ["rest-before"],
  "rest-after": ["rest-after"],
  cue: cueAtoms,
  "cue-before": ["cue-before"],
  "cue-after": ["cue-after"],
  speak: ["speak"],
  "speak-as": ["speak-as"],
  "voice-balance": ["voice-balance"],
  "voice-duration": ["voice-duration"],
  "voice-family": ["voice-family"],
  "voice-pitch": ["voice-pitch"],
  "voice-range": ["voice-range"],
  "voice-rate": ["voice-rate"],
  "voice-stress": ["voice-stress"],
  "voice-volume": ["voice-volume"],

  "contain-intrinsic-w": ["contain-intrinsic-width"],
  "contain-intrinsic-h": ["contain-intrinsic-height"],
  "contain-intrinsic-x-size": ["contain-intrinsic-width"],
  "contain-intrinsic-y-size": ["contain-intrinsic-height"],
};

const keywords: Record<string, ConflictAtoms> = {};

function keyword(name: string, atoms: ConflictAtoms): void {
  keywords[name] = atoms;
}

for (const value of constants.displayValues) {
  if (value !== "none" && !cssWideKeywords.has(value)) keyword(value, "display");
}
for (const value of constants.positionValues) {
  if (!cssWideKeywords.has(value)) keyword(value, "position");
}

keyword("border-box", "box-sizing");
keyword("content-box", "box-sizing");

keyword("flex-wrap", "flex-wrap");
keyword("flex-nowrap", "flex-wrap");
keyword("flex-wrap-reverse", "flex-wrap");
keyword("border-collapse", "border-collapse");
keyword("border-separate", "border-collapse");

keyword("divide-x", "divide-x-width");
keyword("divide-y", "divide-y-width");

keyword("text-truncate", [...overflowAtoms, "text-overflow", ...whiteSpaceAtoms]);
keyword("filter", "filter");
keyword("backdrop-filter", "backdrop-filter");
keyword("grayscale", filterComponentAtoms.grayscale);
keyword("filter-grayscale", filterComponentAtoms.grayscale);
keyword("invert", filterComponentAtoms.invert);
keyword("filter-invert", filterComponentAtoms.invert);
keyword("sepia", filterComponentAtoms.sepia);
keyword("filter-sepia", filterComponentAtoms.sepia);
keyword("backdrop-grayscale", backdropComponentAtoms["backdrop-grayscale"]);
keyword("backdrop-invert", backdropComponentAtoms["backdrop-invert"]);
keyword("backdrop-sepia", backdropComponentAtoms["backdrop-sepia"]);
keyword("ring", "ring-width");
keyword("inset-ring", "inset-ring-width");
keyword("transition", transitionAtoms);

export const conflicts: ConflictMeta = { keywords, overlaps };
