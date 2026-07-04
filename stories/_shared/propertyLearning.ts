import { cssLearningDeclarations } from "./cssValueLearning";

export type LearningTokenRow = {
  class: string;
  css: string;
};

const directIntros: Record<string, string> = {
  "aspect-ratio": "Sets the preferred ratio between an element's width and height, so media boxes and cards keep a stable shape.",
  "background-color": "Sets the color painted behind an element's content and padding.",
  "background-position-x": "Sets only the horizontal component of background image positioning.",
  "background-position-y": "Sets only the vertical component of background image positioning.",
  "block-ellipsis": "Chooses the marker shown when block content is clamped and clipped.",
  "bookmark-label": "Sets the text label used for a generated document or PDF bookmark.",
  "bookmark-level": "Sets the outline depth for generated document or PDF bookmarks.",
  "bookmark-state": "Chooses whether a generated document bookmark starts open or closed.",
  "border-width": "Sets the thickness of the border line.",
  "border-radius": "Rounds border corners. The rounded-* helpers write corner longhands, while direct border-*-radius prefixes expose CSS side-radius shorthands for two-corner values.",
  "border-shape": "Replaces the normal rectangular border path with one or two CSS basic shapes. It is separate from border-radius and corner-shape.",
  "box-shadow": "Adds shadow layers around the element's border box, often for elevation or focus emphasis.",
  "box-shadow-blur": "Sets the blur radius for each CSS box-shadow layer.",
  "box-shadow-color": "Sets the color list for CSS box-shadow layers.",
  "box-shadow-offset": "Sets the horizontal and vertical offset list for CSS box-shadow layers.",
  "box-shadow-position": "Chooses whether CSS box-shadow layers are outer shadows or inset shadows.",
  "box-shadow-spread": "Sets how far CSS box-shadow layers expand or contract before blur is applied.",
  "box-decoration-break": "Controls whether borders, padding, backgrounds, and shadows are drawn as one continuous box or separately for each fragment when inline content wraps.",
  "box-sizing": "Chooses whether width and height include padding and border or measure only the content box.",
  "break-after": "Controls whether a page, column, or region break should happen after the element.",
  "break-before": "Controls whether a page, column, or region break should happen before the element.",
  "break-inside": "Controls whether the browser may split the element across pages, columns, or regions.",
  reset: "Resets nearly all CSS properties on the element through the CSS all property.",
  all: "Resets nearly all CSS properties on the element through a CSS-wide cascade keyword.",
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
  "column-count": "Sets the preferred number of columns for multi-column content.",
  "column-fill": "Chooses whether multi-column content is balanced across columns or filled sequentially.",
  "column-span": "Controls whether an element stays in one column or spans across all columns in a multi-column layout.",
  "column-width": "Sets the preferred width of columns in a multi-column container.",
  columns: "Defines the preferred column count or column width for multi-column text layout.",
  corner: "Sets corner radius and corner shape together. Use it when a radius and a bevel, notch, scoop, or superellipse curve belong to the same corner group.",
  "corner-shape": "Changes the curve used inside nonzero border-radius corners, such as bevel, notch, scoop, squircle, or superellipse().",
  content: "Sets generated content for pseudo-elements, such as labels, icons, or quoted strings.",
  contain: "Limits how much the element's layout, paint, size, and style work can affect the rest of the page.",
  "content-visibility": "Lets the browser skip or delay rendering work for off-screen or hidden content.",
  "container-type": "Declares which axes of this element can be queried by container queries.",
  "container-name": "Names this element as a query container so container rules can target it.",
  "contain-intrinsic-size": "Provides fallback intrinsic size information while contained content is skipped.",
  "contain-intrinsic-width": "Provides fallback intrinsic width information while contained content is skipped.",
  "contain-intrinsic-height": "Provides fallback intrinsic height information while contained content is skipped.",
  "contain-intrinsic-block-size": "Provides fallback logical block size information while contained content is skipped.",
  "contain-intrinsic-inline-size": "Provides fallback logical inline size information while contained content is skipped.",
  "caption-side": "Places a table caption above or below the table box.",
  "caret-animation": "Controls whether the text insertion caret blinks automatically or stays under script/user-agent control.",
  "counter-increment": "Adds to a named CSS counter when the element appears.",
  "counter-reset": "Creates or resets a named CSS counter at the element.",
  "counter-set": "Sets a named CSS counter to an exact value.",
  continue: "Controls what happens to fragmented or clamped content after the box runs out of room.",
  "clip-rule": "Chooses the fill algorithm used when an SVG clip path has overlapping regions.",
  cursor: "Chooses the mouse cursor shown when the pointer is over the element.",
  appearance: "Chooses whether form controls use native browser appearance or are reset for custom styling.",
  "caret-shape": "Chooses the shape of the text insertion caret where the browser supports it.",
  "color-scheme": "Advertises which color schemes this subtree supports for native UI and form controls.",
  direction: "Sets the base writing direction for inline content, such as left-to-right or right-to-left.",
  display: "Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none.",
  "dynamic-range-limit": "Limits how much HDR headroom descendants may use when rendering high dynamic range colors.",
  "empty-cells": "Controls whether borders and backgrounds are drawn for empty table cells.",
  "field-sizing": "Controls whether form controls keep a fixed size or grow to fit their contents.",
  "fill-rule": "Chooses the algorithm that decides which parts of an SVG shape count as the inside of the fill.",
  "footnote-display": "Chooses whether footnotes are laid out as blocks, inline runs, or compactly when possible.",
  "footnote-policy": "Controls how much of a referenced footnote must fit in the same page fragment.",
  float: "Takes an element out of normal block flow so inline content can wrap around it.",
  "font-language-override": "Overrides the OpenType language system tag used for language-specific glyph substitution.",
  "font-palette": "Selects which palette a color font should use, including named palettes and palette mixes.",
  "font-synthesis-position": "Controls whether the browser may synthesize missing subscript or superscript glyphs.",
  "font-synthesis-small-caps": "Controls whether the browser may synthesize missing small-cap glyphs.",
  "font-synthesis-style": "Controls whether the browser may synthesize missing italic or oblique faces.",
  "font-synthesis-weight": "Controls whether the browser may synthesize missing bold faces.",
  "font-variant-emoji": "Chooses text, emoji, or Unicode-default presentation for emoji-capable code points.",
  "font-width": "Selects a condensed, normal, expanded, or percentage width face using the CSS Fonts 4 property name.",
  "forced-color-adjust": "Controls whether forced-colors mode may override the element's colors for accessibility.",
  "flow-tolerance": "Sets the Grid 3 placement slack used when candidate tracks are close enough to be treated as tied.",
  gap: "Sets gutters between grid or flex items without adding extra spacing at the container edges.",
  "column-rule-break": "Controls where column-direction gap decoration segments stop when items span across gaps.",
  "row-rule-break": "Controls where row-direction gap decoration segments stop when items span across gaps.",
  "column-rule-inset-cap-start": "Moves the start cap endpoint of column-direction gap decorations inward or outward.",
  "column-rule-inset-cap-end": "Moves the end cap endpoint of column-direction gap decorations inward or outward.",
  "column-rule-inset-junction-start": "Moves the start endpoint of column-direction gap decorations at row/column junctions.",
  "column-rule-inset-junction-end": "Moves the end endpoint of column-direction gap decorations at row/column junctions.",
  "row-rule-inset-cap-start": "Moves the start cap endpoint of row-direction gap decorations inward or outward.",
  "row-rule-inset-cap-end": "Moves the end cap endpoint of row-direction gap decorations inward or outward.",
  "row-rule-inset-junction-start": "Moves the start endpoint of row-direction gap decorations at row/column junctions.",
  "row-rule-inset-junction-end": "Moves the end endpoint of row-direction gap decorations at row/column junctions.",
  "column-rule-visibility-items": "Chooses which column-direction gap decorations are drawn around or between layout items.",
  "row-rule-visibility-items": "Chooses which row-direction gap decorations are drawn around or between layout items.",
  "rule-overlap": "Chooses whether row-direction or column-direction gap decorations paint on top at intersections.",
  "column-rule-color": "Sets the color list used by column-direction gap decorations.",
  "row-rule-color": "Sets the color list used by row-direction gap decorations.",
  "column-rule-style": "Sets the line style list used by column-direction gap decorations.",
  "row-rule-style": "Sets the line style list used by row-direction gap decorations.",
  "column-rule-width": "Sets the line width list used by column-direction gap decorations.",
  "row-rule-width": "Sets the line width list used by row-direction gap decorations.",
  "hanging-punctuation": "Controls whether punctuation may hang outside the line box for more even text edges.",
  height: "Sets an explicit physical block dimension for the element.",
  hyphens: "Controls whether words may be hyphenated when they wrap across lines.",
  "hyphenate-character": "Sets the character inserted when the browser hyphenates a word.",
  "hyphenate-limit-chars": "Sets how many characters must remain around hyphenation points before a word may be split.",
  "hyphenate-limit-last": "Controls whether hyphenation is allowed on the last line of a column, page, or spread.",
  "hyphenate-limit-lines": "Limits how many consecutive lines may end with hyphenated words.",
  "hyphenate-limit-zone": "Sets the end-of-line zone where the browser may prefer hyphenation over extra spacing.",
  "image-orientation": "Controls whether image metadata orientation is applied before the image is rendered.",
  "image-rendering": "Chooses the scaling algorithm for images, useful for crisp pixel art or smoother photos.",
  "image-resolution": "Overrides the preferred pixel density used to size raster images.",
  interactivity: "Controls whether an element and its subtree participate in user interaction.",
  "interpolate-size": "Controls whether intrinsic size keywords can participate in CSS interpolation and transitions.",
  "interest-delay": "Sets the delay before showing and hiding interest-triggered UI such as hover-triggered popovers.",
  "interest-delay-start": "Sets the delay before interest-triggered UI opens.",
  "interest-delay-end": "Sets the delay before interest-triggered UI closes.",
  "item-cross": "Draft track-oriented control for whether generic layout items wrap and which cross-axis direction they use.",
  "item-direction": "Draft flow-oriented control for whether generic layout items are placed as rows or columns.",
  "item-pack": "Chooses how generic layout items are packed into tracks, including dense backfilling and balancing.",
  "item-track": "Draft track-oriented counterpart to item-direction for generic item placement.",
  "item-wrap": "Draft flow-oriented control for generic item wrapping and cross-axis wrap direction.",
  "initial-letter": "Sizes and sinks the first letter of a block, commonly for drop-cap typography.",
  "initial-letter-align": "Chooses the font metrics used to align a CSS initial-letter drop cap.",
  "initial-letter-wrap": "Controls whether text wraps against the rectangular or glyph shape of an initial letter.",
  inset: "Sets one or more offsets for a positioned element, such as top, right, bottom, and left.",
  "inset-shadow": "Adds inset shadow layers inside the element's box.",
  "inline-size": "Sets the element's logical inline dimension, which follows the writing mode.",
  "inline-sizing": "Chooses whether an inline box keeps normal text metrics or stretches to its line box.",
  isolation: "Creates a new stacking context so blending inside the element can be isolated from the backdrop.",
  "letter-spacing": "Adds or removes space between text glyphs.",
  "line-height": "Sets the height of each line box, affecting text rhythm and vertical readability.",
  "line-break": "Controls line breaking strictness for East Asian typography.",
  "line-clamp": "Limits text to a fixed number of lines and clips the overflow.",
  "line-fit-edge": "Chooses the font metrics used to measure inline box height in a line.",
  "line-grid": "Defines whether a block creates its own baseline grid or follows the parent grid.",
  "line-snap": "Controls whether line boxes snap their baselines or containment edges to a line grid.",
  "line-padding": "Adds inline padding at the start and end of each formatted text line.",
  "box-snap": "Controls how block boxes align to a baseline grid.",
  "block-step-size": "Sets the rhythm step used to round a block's outer height.",
  "block-step-insert": "Chooses where extra rhythm space is inserted around or inside a block.",
  "block-step-align": "Chooses which side receives extra rhythm space when a block is adjusted.",
  "block-step-round": "Chooses whether rhythm adjustment grows, shrinks, or uses the nearest step.",
  "block-step": "Sets block rhythm size, insertion, alignment, and rounding in one shorthand.",
  "line-height-step": "Rounds line boxes up to a fixed vertical rhythm step.",
  "list-style-image": "Uses an image as the marker for list items.",
  "list-style-position": "Controls whether list markers sit inside or outside the list item's content box.",
  "list-style-type": "Chooses the marker style used by list items, such as discs, decimals, or custom symbols.",
  "marker-side": "Chooses whether outside list markers follow each item direction or the parent list direction.",
  "marker-start": "Attaches an SVG marker to the first vertex of a shape or path.",
  "marker-mid": "Attaches SVG markers to every middle vertex of a shape or path.",
  "marker-end": "Attaches an SVG marker to the final vertex of a shape or path.",
  margin: "Adds outside spacing between the element and neighboring boxes.",
  "margin-trim": "Lets a container trim child margins at its own block or inline edges.",
  "mix-blend-mode": "Controls how the element's pixels blend with the backdrop behind it.",
  "max-lines": "Limits how many line boxes may be kept before block overflow handling applies.",
  "max-x-size": "Caps the logical inline dimension, which follows the element's writing mode.",
  "max-y-size": "Caps the logical block dimension, which follows the element's writing mode.",
  "min-intrinsic-sizing": "Controls how scroll containers and extrinsic sizing affect an element's minimum intrinsic size.",
  "min-x-size": "Sets the smallest logical inline dimension, which follows the element's writing mode.",
  "min-y-size": "Sets the smallest logical block dimension, which follows the element's writing mode.",
  "nav-up": "Declares the spatial navigation target when focus moves upward.",
  "nav-right": "Declares the spatial navigation target when focus moves rightward.",
  "nav-down": "Declares the spatial navigation target when focus moves downward.",
  "nav-left": "Declares the spatial navigation target when focus moves leftward.",
  "spatial-navigation-action": "Chooses whether directional navigation in a scroll container moves focus or scrolls.",
  "spatial-navigation-contain": "Creates an extra boundary for directional focus navigation.",
  "spatial-navigation-function": "Chooses the algorithm used to pick the next directional focus target.",
  "object-fit": "Controls how replaced content, such as an image or video, fits inside its content box.",
  "object-position": "Positions replaced content inside its content box when it does not fill the box exactly.",
  opacity: "Sets the transparency of the whole element, including its descendants.",
  order: "Changes the visual order of a flex or grid item without changing the source order.",
  "outline-color": "Sets the color of the outline drawn outside the border edge.",
  outline: "Sets outline width, style, and color as a focus-friendly line outside the border edge.",
  "outline-offset": "Moves the outline inward or outward from the border edge.",
  "outline-style": "Sets the stroke style used by an outline.",
  "outline-width": "Sets the thickness of an outline.",
  "overscroll-behavior": "Controls whether scroll gestures chain to a parent scroller when this scroller reaches an edge.",
  overlay: "Controls whether a top-layer element remains rendered as an overlay during transitions.",
  orphans: "Sets the minimum number of lines that must remain before a page or column break.",
  overflow: "Controls what happens when content is larger than the box on one or both axes.",
  "overflow-anchor": "Controls whether the browser may use the element to stabilize scroll position when content changes.",
  "overflow-clip-margin": "Extends the clip edge used when overflow is clipped, giving effects a little room to paint.",
  "overflow-wrap": "Controls whether long words may break to avoid overflowing their line.",
  page: "Assigns an element to a named page type for paged media and print output.",
  padding: "Adds inside spacing between the content and border edges.",
  "paint-order": "Controls the order in which SVG fill, stroke, and markers are painted.",
  "print-color-adjust": "Controls whether the browser may simplify colors and backgrounds for printing.",
  position: "Chooses how the element participates in layout and whether inset offsets can move it.",
  "position-anchor": "Selects the anchor element that an anchor-positioned box should use for placement.",
  "position-area": "Places an anchor-positioned element into a named region around its anchor.",
  "anchor-scope": "Limits which named anchors are visible to descendants for CSS anchor positioning.",
  "anchor-name": "Names an element as a CSS anchor so other positioned elements can refer to it.",
  "position-try-fallbacks": "Lists fallback anchor-positioning strategies the browser may try when the preferred position overflows.",
  "position-try-order": "Chooses how the browser ranks anchor-position fallbacks when several could fit.",
  "position-visibility": "Controls when an anchor-positioned element is hidden because its anchor is invalid, invisible, or overflowing.",
  quotes: "Sets the quotation marks inserted by open-quote and close-quote content.",
  "reading-flow": "Controls the order used for speech and sequential navigation in block, flex, or grid containers.",
  "reading-order": "Moves a child within its parent's reading flow without changing visual layout.",
  resize: "Controls whether the user can resize an element and along which axis.",
  "ring-offset": "Adds space between a ring effect and the element by setting the ring offset width.",
  ring: "Draws the default outside ring layer through TeaCSS's box-shadow stack.",
  "inset-ring": "Draws the default inside ring layer through TeaCSS's box-shadow stack.",
  "ruby-align": "Aligns ruby annotations against their base text.",
  "ruby-merge": "Controls whether adjacent ruby annotations stay separate or merge across bases.",
  "ruby-overhang": "Controls whether ruby annotation text may overhang adjacent base text.",
  "ruby-position": "Places ruby annotation text above, below, alternate, or between base characters.",
  running: "Names an element as a running header or footer source for paged media.",
  "scrollbar-width": "Selects whether a scrollbar keeps its normal width, becomes thinner, or is hidden while the area remains scrollable.",
  "scroll-marker-group": "Places generated scroll marker controls before or after a scroll container.",
  "scroll-target-group": "Controls whether scroll targets are grouped for scroll marker navigation.",
  "scroll-start-target": "Marks the element that a scroll container should start scrolled to on first layout.",
  "scroll-initial-target": "Marks the element that the nearest scroll container should initially scroll to.",
  "screen-reader": "Provides utilities for visually hiding content while keeping it available to assistive technology, or restoring it visually.",
  "border-boundary": "Constrains border drawing to a parent or round display boundary.",
  "shape-image-threshold": "Sets the alpha threshold used when a shape is extracted from an image.",
  "shape-inside": "Shapes content inside a block, including fitting content to a round display edge.",
  "shape-margin": "Adds extra space around a shape-outside float shape.",
  "shape-outside": "Defines the shape that inline content wraps around for a floated element.",
  space: "Adds space between sibling children on one axis without adding space before the first child or after the last child.",
  "string-set": "Captures text into a named string that paged media can reuse in running headers or footers.",
  "stroke-dasharray": "Sets the dash and gap pattern used to draw an SVG stroke.",
  "stroke-dashoffset": "Shifts the starting point of an SVG stroke dash pattern.",
  "stroke-linecap": "Chooses the shape drawn at the ends of open SVG stroke segments.",
  "stroke-linejoin": "Chooses the shape drawn where SVG stroke segments meet at a corner.",
  "stroke-miterlimit": "Limits how far a sharp miter join may extend before it is beveled.",
  "table-layout": "Controls whether table column widths are calculated from all content or from the first row and explicit widths.",
  "tab-size": "Sets the visual width of tab characters in text.",
  "text-align": "Aligns inline content within each line box.",
  "text-align-all": "Sets alignment for every line, including behavior normally split out from text-align.",
  "text-autospace": "Controls automatic spacing inserted between ideographs, Latin text, numbers, and punctuation.",
  "text-decoration-color": "Sets the color used by text decoration lines.",
  "text-decoration-inset": "Offsets text decoration lines inward from their normal start and end positions.",
  "text-decoration-line": "Chooses which decoration lines, such as underline or line-through, are drawn.",
  "text-decoration-skip": "Controls the text decoration skip shorthand for where decoration lines are omitted.",
  "text-decoration-skip-box": "Controls whether text decoration lines skip box edges.",
  "text-decoration-skip-inset": "Controls whether text decoration lines use automatic inset skipping.",
  "text-decoration-skip-self": "Controls whether an element's own decoration lines skip selected decoration types.",
  "text-decoration-skip-spaces": "Controls whether text decoration lines skip spaces at line starts, ends, or throughout.",
  "text-decoration-style": "Sets the stroke style for text decoration lines.",
  "text-decoration-thickness": "Sets the thickness of text decoration lines.",
  "text-emphasis-skip": "Controls which characters are skipped when drawing text emphasis marks.",
  "text-group-align": "Aligns groups of text, useful for layout-sensitive inline typography.",
  "text-indent": "Indents the first formatted line of a block of text.",
  "text-overflow": "Controls how clipped inline content is signaled, commonly with an ellipsis.",
  "text-spacing": "Sets the CSS Text spacing shorthand for trimming and automatic inter-script spacing.",
  "text-spacing-trim": "Controls trimming around punctuation and spacing at the edges of text runs.",
  "text-underline-position": "Chooses where underline decoration is positioned relative to the text.",
  transform: "Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow.",
  "offset-path": "Places the element on a motion path for offset-positioned animation.",
  "offset-distance": "Moves the element along its motion path by a length or percentage.",
  "offset-rotate": "Controls how the element rotates while it follows its motion path.",
  "offset-anchor": "Chooses the point on the element that attaches to the motion path.",
  "offset-position": "Sets the starting position used before the motion path is applied.",
  variable: "Defines or consumes CSS custom properties with TeaCSS variable syntax.",
  "vertical-align": "Aligns an inline-level or table-cell box relative to its line or table row.",
  "timeline-scope": "Extends named scroll or view timeline lookup across an element's subtree.",
  "view-timeline": "Creates a named view progress timeline for scroll-driven animations.",
  "view-timeline-axis": "Chooses the axis used to measure a view progress timeline.",
  "view-timeline-inset": "Offsets the start or end edges used by a view progress timeline.",
  "view-timeline-name": "Names a view progress timeline so animations can reference it.",
  "view-transition-name": "Names an element for the View Transitions API so old and new states can be matched.",
  "view-transition-class": "Assigns one or more classes to generated view-transition pseudo-elements.",
  "view-transition-group": "Controls how an element participates in View Transition grouping.",
  "view-transition-scope": "Limits the scope that contributes to a View Transition.",
  keyframes: "Lists the named keyframe animations TeaCSS can expose for animation-name utilities.",
  visibility: "Controls whether an element is visible while still keeping or collapsing its layout space.",
  "will-change": "Hints that a property is likely to change soon, letting the browser prepare optimizations carefully.",
  "window-drag": "Controls whether a region can drag the application window in supporting window environments.",
  "white-space": "Controls how spaces and line breaks are collapsed, preserved, or allowed to wrap.",
  "white-space-collapse": "Controls how consecutive spaces and line breaks are collapsed or preserved before wrapping.",
  "white-space-trim": "Controls whether leading, trailing, or inner white space is discarded before layout.",
  widows: "Sets the minimum number of lines that must remain after a page or column break.",
  width: "Sets an explicit physical inline dimension for the element.",
  "x-size": "Sets the element's logical inline dimension through the x-size alias, following the writing mode.",
  "unicode-bidi": "Controls bidirectional text embedding, isolation, overrides, and plaintext handling.",
  "word-break": "Controls where words may break when text needs to wrap.",
  "word-space-transform": "Controls whether word-separating spaces transform into spaces, ideographic spaces, or phrase-aware spacing.",
  "word-spacing": "Adds or removes space between words.",
  "writing-mode": "Controls whether text and layout flow horizontally or vertically.",
  "y-size": "Sets the element's logical block dimension through the y-size alias, following the writing mode.",
  "dominant-baseline": "Chooses the dominant baseline used for aligning inline and SVG text.",
  "baseline-source": "Chooses whether baseline alignment uses the first or last baseline set.",
  "alignment-baseline": "Chooses which baseline of an inline box aligns to its alignment context.",
  "baseline-shift": "Offsets an inline box after baseline alignment, such as for subscript or superscript.",
  "text-box-edge": "Chooses the font metrics used when text-box trimming removes leading space.",
  "text-box-trim": "Trims leading space from the start or end edge of a text box.",
  "wrap-flow": "Turns a block-level element into an exclusion that inline content can flow around.",
  "wrap-through": "Controls whether descendants inherit surrounding exclusion wrap areas.",
  "wrap-after": "Controls line, flex, or fragmentation break opportunities after an element.",
  "wrap-before": "Controls line, flex, or fragmentation break opportunities before an element.",
  "wrap-inside": "Controls whether wrapping is allowed inside an element.",
  "z-index": "Controls stacking order for positioned and overlapping elements.",
};

function declaredProperties(rows: readonly LearningTokenRow[]) {
  const properties = new Set<string>();
  for (const row of rows) {
    for (const declaration of cssLearningDeclarations(row.css)) properties.add(declaration.property);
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

function prefixSummaryFor(prefixes: readonly string[]) {
  if (prefixes.length === 0) return "TeaCSS exposes the property as utility classes.";
  if (prefixes.length === 1) {
    const prefix = prefixes[0] ?? "";
    if (prefix === "bare values") return "TeaCSS exposes it through bare values.";
    return `TeaCSS exposes it through the ${prefix} token prefix.`;
  }
  if (prefixes.length > 4) return `TeaCSS exposes it through several token prefixes, including the ${formatList(prefixes.slice(0, 3))} forms.`;
  return `TeaCSS exposes it through the ${formatList(prefixes)} token prefixes.`;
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
  if (category === "adjustments") return `Controls ${readable}, changing how users can interact with the element.`;
  if (category === "speech") return `Controls ${readable}, one part of CSS Speech aural rendering and speech synthesis.`;

  return `Controls CSS ${cssTarget}. Use these classes when that property needs to be set directly from markup.`;
}

export function learningIntroForProperty(category: string, property: string, rows: readonly LearningTokenRow[]) {
  const cssProperties = declaredProperties(rows);
  const prefixes = tokenPrefixes(rows);
  return `${introByPattern(category, property, cssProperties)} ${prefixSummaryFor(prefixes)} Hover tokens for exact CSS.`;
}
