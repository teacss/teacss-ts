import { lineWidthKeywords, magnitudeKeywords, placementKeywords } from "./foundations";

export const backgroundPositionValues = [...placementKeywords] as const;
// W3C `<blend-mode>` (16 modes) + `plus-lighter`. Globals via the dynamic fallback.
export const backgroundBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"] as const;
// W3C `scroll | fixed | local`. Globals via the dynamic fallback.
export const backgroundAttachmentValues = ["fixed", "local", "scroll"] as const;
// W3C `border-box | padding-box | content-box | text`. Globals via the dynamic fallback.
export const backgroundClipValues = ["border-box", "padding-box", "content-box", "text"] as const;
// W3C `none | <image>`; images (url / gradient / image-set …) go through the dynamic rule as arbitrary `[…]`. Globals via the dynamic fallback.
export const backgroundImageValues = ["none"] as const;
export const backgroundColorValues = ["transparent", "current", "black", "white"] as const;
// W3C `border-box | padding-box | content-box`. Globals via the dynamic fallback.
export const backgroundOriginValues = ["border-box", "padding-box", "content-box"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`. Globals via the dynamic fallback.
export const backgroundRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%` (valueMap). <length-percentage>/globals via the dynamic fallback.
export const backgroundSizeValues = ["auto", "cover", "contain", "full"] as const;

export const borderStyleValues = ["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none"] as const;
// outline-style (W3C): `auto` + the line styles — no `hidden` (invalid for outline).
export const outlineStyleValues = ["auto", "none", "dotted", "dashed", "solid", "double", "groove", "ridge", "inset", "outset"] as const;
export const outlineWidthValues = [...lineWidthKeywords] as const;
export const borderColorValues = ["transparent", "current", "black", "white"] as const;
export const borderCollapseValues = ["collapse", "separate"] as const;
export const borderRadiusValues = ["none", "full", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const cornerShapeValues = ["round", "scoop", "bevel", "notch", "square", "squircle"] as const;
export const borderShapeValues = ["none"] as const;
export const radiusFactorValues = ["none", ...magnitudeKeywords, "full"] as const;
export const borderWidthValues = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const borderSpacingValues = ["none"] as const;
export const tableLayoutValues = ["auto", "fixed"] as const;
export const captionSideValues = ["top", "bottom", "inline-start", "inline-end"] as const;
export const emptyCellsValues = ["show", "hide"] as const;

export const boxShadowSizeValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
// W3C `<blend-mode>` (16) + `plus-lighter`. Globals via the dynamic fallback.
export const mixBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"] as const;
// W3C `<geometry-box> | no-clip`. Globals via the dynamic fallback.
export const maskClipValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "no-clip"] as const;
// W3C `add | subtract | intersect | exclude`. Globals via the dynamic fallback.
export const maskCompositeValues = ["add", "subtract", "intersect", "exclude"] as const;
export const maskImageValues = ["none"] as const;
// W3C `alpha | luminance | match-source`. Globals via the dynamic fallback.
export const maskModeValues = ["alpha", "luminance", "match-source"] as const;
// W3C `<coord-box>`. Globals via the dynamic fallback.
export const maskOriginValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`. Globals via the dynamic fallback.
export const maskRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%`. <length-percentage>/globals via the dynamic fallback.
export const maskSizeValues = ["auto", "cover", "contain", "full"] as const;
// W3C `luminance | alpha`. Globals via the dynamic fallback.
export const maskTypeValues = ["luminance", "alpha"] as const;
export const maskRadialShapeValues = ["circle", "ellipse", "closest-side", "closest-corner", "farthest-corner", "farthest-side"] as const;
// CSS Images 3 keeps `flip` in `[ <angle> || flip ]`; angle/flip forms are deprecated and optional.
export const imageOrientationValues = ["from-image", "none", "flip"] as const;
// image-resolution: W3C `[ from-image || <resolution> ] && snap?`. Common single values direct; `snap` combinations use `[…]`.
export const imageResolutionValues = ["from-image", "1dppx", "2dppx", "96dpi", "300dpi"] as const;

export const filterValues = ["none"] as const;
export const blurValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const dropShadowValues = ["none", "1x", "2x", "3x", "4x", "5x"] as const;
export const animationValues = ["none", "spin", "ping", "pulse", "bounce"] as const;
