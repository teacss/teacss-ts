import type { ConflictAtoms, ConflictMeta } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "./constants";

/**
 * The standard preset's class-conflict metadata for the built-in merger
 * (`createMerge` / `generator.merge`). Core owns the merge algorithm; this file
 * owns the standard vocabulary's semantic footprint table.
 *
 * Most `property:value` utilities still merge by prefix for free. Entries here
 * cover only cases the prefix cannot express:
 * - bare keywords (`flex`, `border`, `rounded`, `text-truncate`);
 * - aliases that emit the same CSS property (`blur:` / `filter-blur:`);
 * - shorthand/longhand overlap families (`p` / `px`, `place-content` /
 *   `align-content`, `transition` / `transition-duration`).
 *
 * Footprints use small canonical atoms, not generated CSS strings. Box/logical
 * side utilities normalize to the same LTR physical side atoms, matching the
 * merger's existing precise overlap behavior (`p:4 px:8` keeps both, `px:8 p:4`
 * collapses to `p:4`).
 */

type Overlaps = Record<string, string[]>;
type Side = "top" | "right" | "bottom" | "left";

const cssWideKeywords = new Set<string>(globalKeywords);
const allSides = ["top", "right", "bottom", "left"] as const;
const horizontalSides = ["left", "right"] as const;
const verticalSides = ["top", "bottom"] as const;
const directionSides: Record<string, readonly Side[]> = {
  "": allSides,
  x: horizontalSides,
  y: verticalSides,
  t: ["top"],
  r: ["right"],
  b: ["bottom"],
  l: ["left"],
  s: ["left"],
  e: ["right"],
  bs: ["top"],
  be: ["bottom"],
};
const directionKeys = ["", "x", "y", "t", "r", "b", "l", "s", "e", "bs", "be"] as const;

function unique(items: readonly string[]): string[] {
  return [...new Set(items)];
}

function one(prefix: string, atom = prefix): Overlaps {
  return { [prefix]: [atom] };
}

function aliases(atom: string, prefixes: readonly string[]): Overlaps {
  return Object.fromEntries(prefixes.map((prefix) => [prefix, [atom]]));
}

function sideAtoms(family: string, sides: readonly Side[]): string[] {
  return sides.map((side) => `${family}-${side}`);
}

function box(prefix: string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[`${prefix}${key}`] = sideAtoms(family, directionSides[key]);
  return out;
}

function directional(prefixFor: (direction: string) => string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[prefixFor(key)] = sideAtoms(family, directionSides[key]);
  return out;
}

function borderLonghand(kind: "width" | "style" | "color"): Overlaps {
  return directional((d) => `border${d ? `-${d}` : ""}-${kind}`, `border-${kind}`);
}

function borderShorthand(): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) {
    out[`border${key ? `-${key}` : ""}`] = unique([...sideAtoms("border-width", directionSides[key]), ...sideAtoms("border-style", directionSides[key]), ...sideAtoms("border-color", directionSides[key])]);
  }
  return out;
}

function borderWidthKeywordAtoms(direction: string): string[] {
  return sideAtoms("border-width", directionSides[direction]);
}

const allRadiusCorners = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;
const radiusCornerMap: Record<string, readonly string[]> = {
  "": allRadiusCorners,
  x: allRadiusCorners,
  y: allRadiusCorners,
  t: ["top-left", "top-right"],
  r: ["top-right", "bottom-right"],
  b: ["bottom-right", "bottom-left"],
  l: ["top-left", "bottom-left"],
  tl: ["top-left"],
  lt: ["top-left"],
  tr: ["top-right"],
  rt: ["top-right"],
  br: ["bottom-right"],
  rb: ["bottom-right"],
  bl: ["bottom-left"],
  lb: ["bottom-left"],
  bs: ["start-start", "start-end"],
  be: ["end-start", "end-end"],
  s: ["start-start", "end-start"],
  is: ["start-start", "end-start"],
  e: ["start-end", "end-end"],
  ie: ["start-end", "end-end"],
  ss: ["start-start"],
  se: ["start-end"],
  es: ["end-start"],
  ee: ["end-end"],
};
const radiusKeys = ["", "x", "y", "t", "r", "b", "l", "tl", "lt", "tr", "rt", "br", "rb", "bl", "lb", "bs", "be", "s", "is", "e", "ie", "ss", "se", "es", "ee"] as const;

function radiusAtoms(key: string): string[] {
  return (radiusCornerMap[key] ?? allRadiusCorners).map((corner) => `border-${corner}-radius`);
}

function roundedOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const key of radiusKeys) out[`rounded${key ? `-${key}` : ""}`] = radiusAtoms(key);
  return out;
}

function sizeFamily(prefix: "" | "min-" | "max-", atomPrefix: "" | "min-" | "max-"): Overlaps {
  return {
    [`${prefix}square`]: [`${atomPrefix}width`, `${atomPrefix}height`],
    [`${prefix}w`]: [`${atomPrefix}width`],
    [`${prefix}h`]: [`${atomPrefix}height`],
    [`${prefix}inline-size`]: [`${atomPrefix}width`],
    [`${prefix}block-size`]: [`${atomPrefix}height`],
  };
}

const borderImageAtoms = ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"];
const fontVariantAtoms = ["font-variant-caps", "font-variant-ligatures", "font-variant-numeric", "font-variant-east-asian", "font-variant-alternates", "font-variant-position"];
const textWrapAtoms = ["text-wrap-mode", "text-wrap-style"];
const whiteSpaceAtoms = ["white-space-collapse", "text-wrap-mode"];
const transitionAtoms = ["transition-property", "transition-timing-function", "transition-duration"];
const animationAtoms = ["animation-name", "animation-duration", "animation-timing-function", "animation-delay", "animation-iteration-count", "animation-direction", "animation-fill-mode", "animation-play-state"];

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

const overlaps: Overlaps = {
  // Bare-keyword aliases and full-name prefixes.
  ...one("display"),
  ...one("box-sizing"),
  ...one("position"),
  ...one("vis", "visibility"),
  ...one("flex-direction"),
  ...one("flex-wrap"),
  ...one("border-collapse"),

  // Box families.
  ...box("p", "padding"),
  ...box("m", "margin"),
  ...box("scroll-m", "scroll-margin"),
  ...box("scroll-p", "scroll-padding"),

  // Sizing families.
  ...sizeFamily("", ""),
  ...sizeFamily("min-", "min-"),
  ...sizeFamily("max-", "max-"),

  // Positioning edges.
  inset: ["inset-top", "inset-right", "inset-bottom", "inset-left"],
  "inset-x": ["inset-left", "inset-right"],
  "inset-y": ["inset-top", "inset-bottom"],
  top: ["inset-top"],
  right: ["inset-right"],
  bottom: ["inset-bottom"],
  left: ["inset-left"],
  start: ["inset-left"],
  end: ["inset-right"],

  // Flex/grid layout overlap.
  gap: ["column-gap", "row-gap"],
  "gap-x": ["column-gap"],
  "gap-y": ["row-gap"],
  "place-content": ["align-content", "justify-content"],
  "align-content": ["align-content"],
  "justify-content": ["justify-content"],
  "place-items": ["align-items", "justify-items"],
  "align-items": ["align-items"],
  "justify-items": ["justify-items"],
  "place-self": ["align-self", "justify-self"],
  "align-self": ["align-self"],
  "justify-self": ["justify-self"],

  // Layout shorthand axes.
  overflow: ["overflow-x", "overflow-y"],
  "overflow-x": ["overflow-x"],
  "overflow-y": ["overflow-y"],
  "overscroll-behavior": ["overscroll-behavior-x", "overscroll-behavior-y"],
  "overscroll-behavior-x": ["overscroll-behavior-x"],
  "overscroll-behavior-y": ["overscroll-behavior-y"],

  // Text flow shorthands and multi-property helpers.
  "line-clamp": ["-webkit-line-clamp", "overflow-x", "overflow-y", "display", "-webkit-box-orient"],
  "text-overflow": ["text-overflow"],
  "text-wrap": textWrapAtoms,
  "text-wrap-mode": ["text-wrap-mode"],
  "text-wrap-style": ["text-wrap-style"],
  "white-space": whiteSpaceAtoms,
  "white-space-collapse": ["white-space-collapse"],

  // Font/text shorthands.
  "font-variant": fontVariantAtoms,
  ...aliases("font-variant-caps", ["font-variant-caps"]),
  ...aliases("font-variant-ligatures", ["font-variant-ligatures"]),
  ...aliases("font-variant-numeric", ["font-variant-numeric"]),
  ...aliases("font-variant-east-asian", ["font-variant-east-asian"]),
  ...aliases("font-variant-alternates", ["font-variant-alternates"]),
  ...aliases("font-variant-position", ["font-variant-position"]),
  "text-stroke": ["-webkit-text-stroke-width", "-webkit-text-stroke-color"],
  "text-stroke-width": ["-webkit-text-stroke-width"],
  "text-stroke-color": ["-webkit-text-stroke-color"],
  emphasis: ["text-emphasis-style", "text-emphasis-color"],
  "emphasis-style": ["text-emphasis-style"],
  "emphasis-color": ["text-emphasis-color"],

  // Border/outline/radius families.
  ...borderLonghand("width"),
  ...borderLonghand("style"),
  ...borderLonghand("color"),
  ...borderShorthand(),
  ...roundedOverlaps(),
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

  // Filter aliases. The composite `filter:` / `backdrop-filter:` reset only
  // their own CSS property atom; component utilities keep separate component
  // atoms so they can stack with each other.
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

  // Shadow/ring width aliases.
  "ring-width": ["ring-width"],
  "inset-ring-width": ["inset-ring-width"],

  // Transform component axes.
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

  // Transition/animation shorthands.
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

  // Timeline shorthands.
  "scroll-timeline": ["scroll-timeline-name", "scroll-timeline-axis"],
  "scroll-timeline-name": ["scroll-timeline-name"],
  "scroll-timeline-axis": ["scroll-timeline-axis"],
  "view-timeline": ["view-timeline-name", "view-timeline-axis"],
  "view-timeline-name": ["view-timeline-name"],
  "view-timeline-axis": ["view-timeline-axis"],

  // Containment shorthand.
  "contain-intrinsic-size": ["contain-intrinsic-width", "contain-intrinsic-height"],
  "contain-intrinsic-width": ["contain-intrinsic-width"],
  "contain-intrinsic-height": ["contain-intrinsic-height"],
  "contain-intrinsic-inline-size": ["contain-intrinsic-width"],
  "contain-intrinsic-block-size": ["contain-intrinsic-height"],

  // Accessibility helper footprint.
  sr: ["position", "width", "height", ...sideAtoms("padding", allSides), ...sideAtoms("margin", allSides), "overflow-x", "overflow-y", "clip", ...whiteSpaceAtoms, ...sideAtoms("border-width", allSides)],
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
keyword("visible", "visibility");
keyword("invisible", "visibility");
keyword("collapse", "visibility");

for (const value of constants.flexDirectionValues) keyword(`flex-${value}`, "flex-direction");
keyword("flex-wrap", "flex-wrap");
keyword("flex-nowrap", "flex-wrap");
keyword("flex-wrap-reverse", "flex-wrap");
keyword("border-collapse", "border-collapse");
keyword("border-separate", "border-collapse");

for (const key of directionKeys) {
  keyword(`border${key ? `-${key}` : ""}`, borderWidthKeywordAtoms(key));
}
keyword("outline", "outline-width");
for (const key of radiusKeys) keyword(`rounded${key ? `-${key}` : ""}`, radiusAtoms(key));
keyword("divide-x", "divide-x-width");
keyword("divide-y", "divide-y-width");

keyword("text-truncate", ["overflow-x", "overflow-y", "text-overflow", ...whiteSpaceAtoms]);
keyword("filter", "filter");
keyword("backdrop-filter", "backdrop-filter");
keyword("grayscale", filterComponentAtoms.grayscale);
keyword("filter-grayscale", filterComponentAtoms.grayscale);
keyword("invert", filterComponentAtoms.invert);
keyword("filter-invert", filterComponentAtoms.invert);
keyword("sepia", filterComponentAtoms.sepia);
keyword("filter-sepia", filterComponentAtoms.sepia);
keyword("ring", "ring-width");
keyword("inset-ring", "inset-ring-width");
keyword("transition", transitionAtoms);

/** The standard preset's conflict metadata, consumed by core's class merger. */
export const conflicts: ConflictMeta = { keywords, overlaps };
