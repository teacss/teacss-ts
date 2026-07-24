import { lineWidthKeywords } from "./foundations";

// biome-ignore format: display-array-line-length: display array has many values
export const appearanceValues = ["none", "auto", "base", "base-select", "textfield", "menulist-button", "button", "searchfield", "textarea", "checkbox", "radio", "menulist", "listbox", "meter", "progress-bar"] as const;
export const colorSchemeValues = ["normal", "dark", "light", "light-dark", "dark-light", "only-dark", "only-light"] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const cursorValues = ["auto", "default", "none", "context-menu", "help", "pointer", "progress", "wait", "cell", "crosshair", "text", "vertical-text", "alias", "copy", "move", "no-drop", "not-allowed","grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out"] as const;
export const fieldSizingValues = ["fixed", "content"] as const;
export const pointerEventsValues = ["auto", "none", "visiblePainted", "visibleFill", "visibleStroke", "visible", "painted", "fill", "stroke", "all", "bounding-box"] as const;
export const resizeValues = ["none", "both", "horizontal", "vertical", "block", "inline"] as const;
export const scrollBehaviorValues = ["auto", "smooth"] as const;
export const scrollSnapAlignValues = ["none", "start", "end", "center"] as const;
export const scrollSnapStopValues = ["normal", "always"] as const;
export const scrollSnapStrictnessValues = ["proximity", "mandatory"] as const;
// Axis alone, plus axis-strictness combos (`x-mandatory` → `x mandatory`).
export const scrollSnapTypeValues = ["none", "x", "y", "both", "block", "inline", "x-mandatory", "y-mandatory", "both-mandatory", "block-mandatory", "inline-mandatory", "x-proximity", "y-proximity", "both-proximity", "block-proximity", "inline-proximity"] as const;
export const touchActionValues = ["auto", "none", "pan-x", "pan-y", "pan-left", "pan-right", "pan-up", "pan-down", "pinch-zoom", "manipulation"] as const;
export const userSelectValues = ["auto", "text", "none", "contain", "all"] as const;
export const willChangeValues = ["auto", "scroll-position", "contents", "transform"] as const;
export const containValues = ["none", "strict", "content", "size", "inline-size", "layout", "style", "paint"] as const;

export const textRenderingValues = ["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"] as const;
// No standard `font-smoothing` property exists, so global keywords are omitted —
// they would emit a bogus `font-smoothing: inherit`. Only the two vendor-pair utilities.
export const fontSmoothingValues = ["antialiased", "subpixel-antialiased"] as const;

export const strokeWidthValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ...lineWidthKeywords] as const;
export const strokeArrayValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const strokeOffsetValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
// W3C standard values only (no non-standard `auto`/`clip` aliases).
export const strokeLinecapValues = ["butt", "round", "square"] as const;
// Current Fill and Stroke 3 grammar: `[ crop | arcs | miter ] || [ bevel | round | fallback ]`.
export const strokeLinejoinValues = ["miter", "round", "bevel", "crop", "arcs", "fallback"] as const;
// fill-rule / clip-rule share the same value set; paint-order combos beyond these use `[…]`.
export const fillRuleValues = ["nonzero", "evenodd"] as const;
export const paintOrderValues = ["normal", "fill", "stroke", "markers"] as const;
export const markerValues = ["none"] as const;
export const colorInterpolationFiltersValues = ["auto", "sRGB", "linearRGB"] as const;

export const containerTypeValues = ["normal", "size", "inline-size", "scroll-state"] as const;

export const directionValues = ["ltr", "rtl"] as const;
export const textAlignLastValues = ["auto", "start", "end", "left", "right", "center", "justify", "match-parent"] as const;
export const borderImageRepeatValues = ["stretch", "repeat", "round", "space"] as const;
export const textEmphasisStyleValues = ["none", "filled", "open", "dot", "circle", "double-circle", "triangle", "sesame"] as const;
export const textEmphasisPositionValues = ["over", "under"] as const;
