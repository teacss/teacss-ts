export type LearningTokenRow = {
  class: string;
  css: string;
};

const directIntros: Record<string, string> = {
  "aspect-ratio": "Sets the preferred ratio between an element's width and height, so media boxes and cards keep a stable shape.",
  "background-color": "Sets the color painted behind an element's content and padding.",
  "border-width": "Sets the thickness of the border line.",
  "box-shadow": "Adds shadow layers around the element's border box, often for elevation or focus emphasis.",
  "box-decoration-break": "Controls whether borders, padding, backgrounds, and shadows are drawn as one continuous box or separately for each fragment when inline content wraps.",
  "box-sizing": "Chooses whether width and height include padding and border or measure only the content box.",
  "break-after": "Controls whether a page, column, or region break should happen after the element.",
  "break-before": "Controls whether a page, column, or region break should happen before the element.",
  "break-inside": "Controls whether the browser may split the element across pages, columns, or regions.",
  "bg-conic": "Builds a conic-gradient background whose colors sweep around a center point.",
  "bg-from": "Sets the starting color stop for a generated background gradient.",
  "bg-linear": "Builds a linear-gradient background that fades colors along a straight line.",
  "bg-radial": "Builds a radial-gradient background that spreads colors outward from a center point.",
  "bg-to": "Sets the ending color stop for a generated background gradient.",
  "bg-via": "Sets the middle color stop for a generated background gradient.",
  "block-size": "Sets the element's logical block dimension, which follows the writing mode.",
  clear: "Moves an element below earlier floated boxes instead of letting it wrap beside them.",
  "clip-path": "Clips the painted area to a shape, hiding anything outside that path.",
  color: "Sets the foreground color used by text, decorations, and currentColor-based effects.",
  "column-span": "Controls whether an element stays in one column or spans across all columns in a multi-column layout.",
  columns: "Defines the preferred column count or column width for multi-column text layout.",
  content: "Sets generated content for pseudo-elements, such as labels, icons, or quoted strings.",
  "caption-side": "Places a table caption above or below the table box.",
  "counter-increment": "Adds to a named CSS counter when the element appears.",
  "counter-reset": "Creates or resets a named CSS counter at the element.",
  "counter-set": "Sets a named CSS counter to an exact value.",
  "clip-rule": "Chooses the fill algorithm used when an SVG clip path has overlapping regions.",
  cursor: "Chooses the mouse cursor shown when the pointer is over the element.",
  direction: "Sets the base writing direction for inline content, such as left-to-right or right-to-left.",
  display: "Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none.",
  "empty-cells": "Controls whether borders and backgrounds are drawn for empty table cells.",
  "field-sizing": "Controls whether form controls keep a fixed size or grow to fit their contents.",
  "fill-rule": "Chooses the algorithm that decides which parts of an SVG shape count as the inside of the fill.",
  float: "Takes an element out of normal block flow so inline content can wrap around it.",
  "forced-color-adjust": "Controls whether forced-colors mode may override the element's colors for accessibility.",
  gap: "Sets gutters between grid or flex items without adding extra spacing at the container edges.",
  "hanging-punctuation": "Controls whether punctuation may hang outside the line box for more even text edges.",
  height: "Sets an explicit physical block dimension for the element.",
  hyphens: "Controls whether words may be hyphenated when they wrap across lines.",
  "hyphenate-character": "Sets the character inserted when the browser hyphenates a word.",
  "image-orientation": "Controls whether image metadata orientation is applied before the image is rendered.",
  "image-rendering": "Chooses the scaling algorithm for images, useful for crisp pixel art or smoother photos.",
  "initial-letter": "Sizes and sinks the first letter of a block, commonly for drop-cap typography.",
  inset: "Sets one or more offsets for a positioned element, such as top, right, bottom, and left.",
  "inset-shadow": "Adds inset shadow layers inside the element's box.",
  "inline-size": "Sets the element's logical inline dimension, which follows the writing mode.",
  isolation: "Creates a new stacking context so blending inside the element can be isolated from the backdrop.",
  "letter-spacing": "Adds or removes space between text glyphs.",
  "line-height": "Sets the height of each line box, affecting text rhythm and vertical readability.",
  "line-break": "Controls line breaking strictness for East Asian typography.",
  "line-clamp": "Limits text to a fixed number of lines and clips the overflow.",
  "list-style-image": "Uses an image as the marker for list items.",
  "list-style-position": "Controls whether list markers sit inside or outside the list item's content box.",
  "list-style-type": "Chooses the marker style used by list items, such as discs, decimals, or custom symbols.",
  margin: "Adds outside spacing between the element and neighboring boxes.",
  "mix-blend-mode": "Controls how the element's pixels blend with the backdrop behind it.",
  "object-fit": "Controls how replaced content, such as an image or video, fits inside its content box.",
  "object-position": "Positions replaced content inside its content box when it does not fill the box exactly.",
  opacity: "Sets the transparency of the whole element, including its descendants.",
  order: "Changes the visual order of a flex or grid item without changing the source order.",
  "outline-color": "Sets the color of the outline drawn outside the border edge.",
  "outline-offset": "Moves the outline inward or outward from the border edge.",
  "outline-style": "Sets the stroke style used by an outline.",
  "outline-width": "Sets the thickness of an outline.",
  "overscroll-behavior": "Controls whether scroll gestures chain to a parent scroller when this scroller reaches an edge.",
  overflow: "Controls what happens when content is larger than the box on one or both axes.",
  "overflow-anchor": "Controls whether the browser may use the element to stabilize scroll position when content changes.",
  "overflow-clip-margin": "Extends the clip edge used when overflow is clipped, giving effects a little room to paint.",
  "overflow-wrap": "Controls whether long words may break to avoid overflowing their line.",
  padding: "Adds inside spacing between the content and border edges.",
  "paint-order": "Controls the order in which SVG fill, stroke, and markers are painted.",
  position: "Chooses how the element participates in layout and whether inset offsets can move it.",
  "position-anchor": "Selects the anchor element that an anchor-positioned box should use for placement.",
  "position-area": "Places an anchor-positioned element into a named region around its anchor.",
  "anchor-name": "Names an element as a CSS anchor so other positioned elements can refer to it.",
  quotes: "Sets the quotation marks inserted by open-quote and close-quote content.",
  resize: "Controls whether the user can resize an element and along which axis.",
  "ring-offset": "Adds space between a ring effect and the element by setting the ring offset width.",
  "scrollbar-width": "Selects whether a scrollbar keeps its normal width, becomes thinner, or is hidden while the area remains scrollable.",
  "screen-reader": "Provides utilities for visually hiding content while keeping it available to assistive technology, or restoring it visually.",
  "shape-image-threshold": "Sets the alpha threshold used when a shape is extracted from an image.",
  "shape-margin": "Adds extra space around a shape-outside float shape.",
  "shape-outside": "Defines the shape that inline content wraps around for a floated element.",
  space: "Adds space between sibling children on one axis without adding space before the first child or after the last child.",
  square: "Sets width and height together using the same value, useful for icons, avatars, and fixed equal-axis boxes.",
  "stroke-dasharray": "Sets the dash and gap pattern used to draw an SVG stroke.",
  "stroke-dashoffset": "Shifts the starting point of an SVG stroke dash pattern.",
  "stroke-linecap": "Chooses the shape drawn at the ends of open SVG stroke segments.",
  "stroke-linejoin": "Chooses the shape drawn where SVG stroke segments meet at a corner.",
  "stroke-miterlimit": "Limits how far a sharp miter join may extend before it is beveled.",
  "table-layout": "Controls whether table column widths are calculated from all content or from the first row and explicit widths.",
  "tab-size": "Sets the visual width of tab characters in text.",
  "text-align": "Aligns inline content within each line box.",
  "text-decoration-color": "Sets the color used by text decoration lines.",
  "text-decoration-line": "Chooses which decoration lines, such as underline or line-through, are drawn.",
  "text-decoration-style": "Sets the stroke style for text decoration lines.",
  "text-decoration-thickness": "Sets the thickness of text decoration lines.",
  "text-indent": "Indents the first formatted line of a block of text.",
  "text-overflow": "Controls how clipped inline content is signaled, commonly with an ellipsis.",
  transform: "Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow.",
  variable: "Defines or consumes CSS custom properties with TeaCSS variable syntax.",
  "vertical-align": "Aligns an inline-level or table-cell box relative to its line or table row.",
  "view-timeline": "Creates a named view progress timeline for scroll-driven animations.",
  "view-timeline-axis": "Chooses the axis used to measure a view progress timeline.",
  "view-timeline-inset": "Offsets the start or end edges used by a view progress timeline.",
  "view-timeline-name": "Names a view progress timeline so animations can reference it.",
  "view-transition-name": "Names an element for the View Transitions API so old and new states can be matched.",
  visibility: "Controls whether an element is visible while still keeping or collapsing its layout space.",
  "will-change": "Hints that a property is likely to change soon, letting the browser prepare optimizations carefully.",
  "white-space": "Controls how spaces and line breaks are collapsed, preserved, or allowed to wrap.",
  "white-space-collapse": "Controls how consecutive spaces and line breaks are collapsed or preserved before wrapping.",
  width: "Sets an explicit physical inline dimension for the element.",
  "word-break": "Controls where words may break when text needs to wrap.",
  "word-spacing": "Adds or removes space between words.",
  "writing-mode": "Controls whether text and layout flow horizontally or vertically.",
  "z-index": "Controls stacking order for positioned and overlapping elements.",
};

function declaredProperties(rows: readonly LearningTokenRow[]) {
  const properties = new Set<string>();
  for (const row of rows) {
    for (const match of row.css.matchAll(/(^|;)\s*([-\w]+)\s*:/g)) properties.add(match[2]);
  }
  return Array.from(properties);
}

function tokenPrefixes(rows: readonly LearningTokenRow[]) {
  const prefixes = new Set<string>();
  for (const row of rows) {
    const colonIndex = row.class.indexOf(":");
    prefixes.add(colonIndex === -1 ? "bare values" : `${row.class.slice(0, colonIndex)}:`);
  }
  return Array.from(prefixes);
}

function formatList(values: readonly string[]) {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0] ?? "";
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
}

function introByPattern(category: string, property: string, cssProperties: readonly string[]) {
  if (directIntros[property]) return directIntros[property];

  const readable = property.replace(/-/g, " ");
  const cssTarget = cssProperties.length > 0 ? formatList(cssProperties) : property;

  if (property.startsWith("min-")) return `Sets the smallest ${property.slice(4).replace(/-/g, " ")} an element may shrink to, protecting content from becoming too narrow or short.`;
  if (property.startsWith("max-")) return `Sets the largest ${property.slice(4).replace(/-/g, " ")} an element may grow to, keeping layouts from stretching too far.`;
  if (property.endsWith("-color")) return `Sets the color used by ${property.slice(0, -6).replace(/-/g, " ")}.`;
  if (property.endsWith("-opacity")) return `Sets the opacity used by ${property.slice(0, -8).replace(/-/g, " ")}.`;
  if (property.endsWith("-width")) return `Sets the width used by ${property.slice(0, -6).replace(/-/g, " ")}.`;
  if (property.endsWith("-style")) return `Sets the visual style used by ${property.slice(0, -6).replace(/-/g, " ")}.`;
  if (property.startsWith("animation")) return `Controls ${readable}, one part of how CSS animations run over time.`;
  if (property.startsWith("background")) return `Controls ${readable}, one layer of the element's background painting.`;
  if (property.startsWith("border")) return `Controls ${readable}, one part of the border drawn around the element.`;
  if (category === "filters") {
    if (property.startsWith("backdrop-")) {
      return `Applies a ${property.slice(9).replace(/-/g, " ")} backdrop filter to pixels behind the element, useful for glassy overlays and frosted panels.`;
    }
    return `Applies a ${readable} filter to the element, changing rendered pixels without changing layout.`;
  }
  if (property.startsWith("filter") || property.includes("filter")) return `Controls ${readable}, changing the rendered pixels without changing layout.`;
  if (property.startsWith("flex")) return `Controls ${readable}, one part of how flex containers or flex items distribute space.`;
  if (property.startsWith("font")) return `Controls ${readable}, one part of text face selection or glyph rendering.`;
  if (property.startsWith("grid")) return `Controls ${readable}, one part of CSS Grid track sizing or item placement.`;
  if (property.startsWith("mask")) return `Controls ${readable}, one part of how a mask hides or reveals painted pixels.`;
  if (property.startsWith("scroll") || property.includes("scrollbar")) return `Controls ${readable}, one part of scrolling behavior or scrollbar presentation.`;
  if (property.startsWith("text")) return `Controls ${readable}, one part of inline text layout, decoration, or rendering.`;
  if (category === "transforms") {
    if (property.startsWith("translate")) return `Moves an element visually along one or more axes without changing the surrounding layout flow.`;
    if (property.startsWith("rotate")) return `Rotates an element visually around its transform origin without changing the surrounding layout flow.`;
    if (property.startsWith("scale")) return `Scales an element visually along one or more axes without changing the surrounding layout flow.`;
    if (property.startsWith("skew")) return `Skews an element visually along one or more axes without changing the surrounding layout flow.`;
    if (property.includes("origin")) return `Sets the origin point used by transforms, changing where rotation, scale, or perspective pivots from.`;
    return `Controls ${readable}, one part of how CSS transforms alter the element's rendered geometry.`;
  }
  if (property.startsWith("transition")) return `Controls ${readable}, one part of how property changes animate between states.`;
  if (category === "alignments") return `Controls ${readable}, positioning items or tracks along an alignment axis.`;
  if (category === "containment") return `Controls ${readable}, helping the browser isolate layout, paint, size, or rendering work.`;
  if (category === "interactivity") return `Controls ${readable}, changing how users can interact with the element.`;

  return `Controls CSS ${cssTarget}. Use these classes when that property needs to be set directly from markup.`;
}

export function learningIntroForProperty(category: string, property: string, rows: readonly LearningTokenRow[]) {
  const cssProperties = declaredProperties(rows);
  const prefixes = tokenPrefixes(rows);
  const prefixSummary = prefixes.length > 4 ? `TeaCSS exposes it through prefixes such as ${formatList(prefixes.slice(0, 3))}.` : prefixes.length > 0 ? `TeaCSS exposes it through ${formatList(prefixes)}.` : "TeaCSS exposes the property as utility classes.";
  return `${introByPattern(category, property, cssProperties)} ${prefixSummary} Hover any token to inspect the exact CSS it emits.`;
}
