export type LearningTokenRow = {
  class: string;
  css: string;
};

const directIntros: Record<string, string> = {
  "aspect-ratio": "Sets the preferred ratio between an element's width and height, so media boxes and cards keep a stable shape.",
  "background-color": "Sets the color painted behind an element's content and padding.",
  "border-width": "Sets the thickness of the border line.",
  "box-shadow": "Adds shadow layers around the element's border box, often for elevation or focus emphasis.",
  "break-after": "Controls whether a page, column, or region break should happen after the element.",
  "break-before": "Controls whether a page, column, or region break should happen before the element.",
  "break-inside": "Controls whether the browser may split the element across pages, columns, or regions.",
  clear: "Moves an element below earlier floated boxes instead of letting it wrap beside them.",
  "clip-path": "Clips the painted area to a shape, hiding anything outside that path.",
  color: "Sets the foreground color used by text, decorations, and currentColor-based effects.",
  "column-span": "Controls whether an element stays in one column or spans across all columns in a multi-column layout.",
  columns: "Defines the preferred column count or column width for multi-column text layout.",
  cursor: "Chooses the mouse cursor shown when the pointer is over the element.",
  display: "Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none.",
  "field-sizing": "Controls whether form controls keep a fixed size or grow to fit their contents.",
  float: "Takes an element out of normal block flow so inline content can wrap around it.",
  height: "Sets an explicit physical block dimension for the element.",
  "inline-size": "Sets the element's logical inline dimension, which follows the writing mode.",
  "letter-spacing": "Adds or removes space between text glyphs.",
  "line-height": "Sets the height of each line box, affecting text rhythm and vertical readability.",
  margin: "Adds outside spacing between the element and neighboring boxes.",
  "object-fit": "Controls how replaced content, such as an image or video, fits inside its content box.",
  "object-position": "Positions replaced content inside its content box when it does not fill the box exactly.",
  opacity: "Sets the transparency of the whole element, including its descendants.",
  "outline-color": "Sets the color of the outline drawn outside the border edge.",
  "outline-offset": "Moves the outline inward or outward from the border edge.",
  "outline-style": "Sets the stroke style used by an outline.",
  "outline-width": "Sets the thickness of an outline.",
  overflow: "Controls what happens when content is larger than the box on one or both axes.",
  padding: "Adds inside spacing between the content and border edges.",
  position: "Chooses how the element participates in layout and whether inset offsets can move it.",
  resize: "Controls whether the user can resize an element and along which axis.",
  "scrollbar-width": "Selects whether a scrollbar keeps its normal width, becomes thinner, or is hidden while the area remains scrollable.",
  "shape-image-threshold": "Sets the alpha threshold used when a shape is extracted from an image.",
  "shape-margin": "Adds extra space around a shape-outside float shape.",
  "shape-outside": "Defines the shape that inline content wraps around for a floated element.",
  "table-layout": "Controls whether table column widths are calculated from all content or from the first row and explicit widths.",
  "text-align": "Aligns inline content within each line box.",
  "text-decoration-color": "Sets the color used by text decoration lines.",
  "text-decoration-line": "Chooses which decoration lines, such as underline or line-through, are drawn.",
  "text-decoration-style": "Sets the stroke style for text decoration lines.",
  "text-decoration-thickness": "Sets the thickness of text decoration lines.",
  "text-indent": "Indents the first formatted line of a block of text.",
  "text-overflow": "Controls how clipped inline content is signaled, commonly with an ellipsis.",
  transform: "Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow.",
  "vertical-align": "Aligns an inline-level or table-cell box relative to its line or table row.",
  visibility: "Controls whether an element is visible while still keeping or collapsing its layout space.",
  "white-space": "Controls how spaces and line breaks are collapsed, preserved, or allowed to wrap.",
  width: "Sets an explicit physical inline dimension for the element.",
  "word-break": "Controls where words may break when text needs to wrap.",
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
  if (property.startsWith("filter") || property.includes("filter")) return `Controls ${readable}, changing the rendered pixels without changing layout.`;
  if (property.startsWith("flex")) return `Controls ${readable}, one part of how flex containers or flex items distribute space.`;
  if (property.startsWith("font")) return `Controls ${readable}, one part of text face selection or glyph rendering.`;
  if (property.startsWith("grid")) return `Controls ${readable}, one part of CSS Grid track sizing or item placement.`;
  if (property.startsWith("mask")) return `Controls ${readable}, one part of how a mask hides or reveals painted pixels.`;
  if (property.startsWith("scroll") || property.includes("scrollbar")) return `Controls ${readable}, one part of scrolling behavior or scrollbar presentation.`;
  if (property.startsWith("text")) return `Controls ${readable}, one part of inline text layout, decoration, or rendering.`;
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
