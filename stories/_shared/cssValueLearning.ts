export type CssLearningDeclaration = {
  property: string;
  value: string;
};

function findTopLevelDelimiter(css: string, start: number, delimiter: ":" | ";"): number {
  const blockEndings: string[] = [];
  let quote = "";

  for (let index = start; index < css.length; index++) {
    const char = css[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }

    if (char === "\\") index++;
    else if (char === "/" && css[index + 1] === "*") {
      const commentEnd = css.indexOf("*/", index + 2);
      if (commentEnd < 0) break;
      index = commentEnd + 1;
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "(") blockEndings.push(")");
    else if (char === "[") blockEndings.push("]");
    else if (char === "{") blockEndings.push("}");
    else if (char === blockEndings[blockEndings.length - 1]) blockEndings.pop();
    else if (char === delimiter && blockEndings.length === 0) return index;
  }

  return css.length;
}

function splitCssDeclarations(css: string): string[] {
  const declarations: string[] = [];
  let start = 0;

  while (start <= css.length) {
    const end = findTopLevelDelimiter(css, start, ";");
    declarations.push(css.slice(start, end));
    if (end === css.length) break;
    start = end + 1;
  }

  return declarations;
}

function stripCssComments(css: string): string {
  let result = "";
  let start = 0;
  let quote = "";

  for (let index = 0; index < css.length; index++) {
    const char = css[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }

    if (char === "\\") index++;
    else if (char === '"' || char === "'") quote = char;
    else if (char === "/" && css[index + 1] === "*") {
      result += css.slice(start, index);
      const commentEnd = css.indexOf("*/", index + 2);
      if (commentEnd < 0) return result;
      index = commentEnd + 1;
      start = index + 1;
    }
  }

  return result + css.slice(start);
}

export function cssLearningDeclarations(css: string): CssLearningDeclaration[] {
  return splitCssDeclarations(css)
    .map((decl) => {
      const i = findTopLevelDelimiter(decl, 0, ":");
      if (i === decl.length) return null;
      return {
        property: stripCssComments(decl.slice(0, i)).trim(),
        value: decl.slice(i + 1).trim(),
      };
    })
    .filter((decl): decl is CssLearningDeclaration => Boolean(decl?.property));
}

function formatList(values: readonly string[]) {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0] ?? "";
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
}

const cssWideKeywordExplanations: Record<string, string> = {
  inherit: "Copies this property value from the parent element.",
  initial: "Resets this property to the CSS initial value.",
  revert: "Rolls this property back to the value from a lower cascade origin.",
  "revert-layer": "Rolls this property back across earlier cascade layers.",
  unset: "Acts like inherit for inherited properties and initial for non-inherited properties.",
};

const exactValueExplanations: Record<string, Record<string, string>> = {
  all: {
    initial: "Resets nearly all properties to their CSS initial values.",
    inherit: "Makes nearly all properties inherit from the parent.",
    unset: "Resets nearly all properties using inherit for inherited properties and initial for others.",
    revert: "Rolls nearly all properties back to the value from a lower cascade origin.",
    "revert-layer": "Rolls nearly all properties back across earlier cascade layers.",
  },
  "background-repeat": {
    repeat: "Tiles the background image in both directions.",
    "repeat-x": "Tiles the background image horizontally.",
    "repeat-y": "Tiles the background image vertically.",
    "no-repeat": "Draws the background image once without tiling.",
    space: "Tiles the background image and distributes extra space between tiles.",
    round: "Tiles the background image and scales tiles so they fit without clipping.",
  },
  "box-sizing": {
    "border-box": "Includes padding and border inside the element's declared width and height.",
    "content-box": "Measures the declared width and height as content only, with padding and border added outside.",
  },
  "column-fill": {
    auto: "Fills columns sequentially.",
    balance: "Balances content across columns as evenly as possible.",
    "balance-all": "Balances content across all fragments when fragmentation applies.",
  },
  "bookmark-level": {
    none: "Does not create a document bookmark from this element.",
    "1": "Creates a top-level document bookmark.",
    "2": "Creates a second-level document bookmark nested under level 1.",
    "3": "Creates a third-level document bookmark nested under level 2.",
  },
  "bookmark-label": {
    "content(text)": "Uses this element's text as the generated bookmark label.",
    "attr(title)": "Uses the title attribute as the generated bookmark label.",
  },
  "bookmark-state": {
    open: "Starts the generated bookmark expanded.",
    closed: "Starts the generated bookmark collapsed.",
  },
  "color-interpolation-filters": {
    auto: "Lets the browser choose the color space for SVG filter primitive operations.",
    sRGB: "Runs SVG filter primitive color operations in sRGB.",
    linearRGB: "Runs SVG filter primitive color operations in linear RGB, the W3C initial value.",
  },
  clear: {
    none: "Allows the element to sit beside previous floated content.",
    left: "Moves the element below previous left-floated content.",
    right: "Moves the element below previous right-floated content.",
    both: "Moves the element below previous floats on both sides.",
    "inline-start": "Moves the element below previous floats on the inline-start side.",
    "inline-end": "Moves the element below previous floats on the inline-end side.",
  },
  display: {
    block: "Creates a block box that starts on a new line and can fill the row.",
    inline: "Keeps the element in the text flow without a standalone width or height.",
    "inline-block": "Keeps the element inline while allowing width, height, padding, and margins like a box.",
    flex: "Creates a flex container so its children can lay out along one axis.",
    "inline-flex": "Creates a flex container that itself stays inline with surrounding text.",
    grid: "Creates a grid container so children can be placed into rows and columns.",
    "inline-grid": "Creates a grid container that itself stays inline with surrounding text.",
    "inline-table": "Creates a table wrapper that itself stays inline with surrounding text.",
    table: "Creates a table formatting context.",
    "table-caption": "Makes the element behave like a table caption.",
    "table-cell": "Makes the element behave like a table cell.",
    "table-column": "Makes the element behave like a table column.",
    "table-column-group": "Makes the element behave like a group of table columns.",
    "table-footer-group": "Makes the element behave like a table footer row group.",
    "table-header-group": "Makes the element behave like a table header row group.",
    "table-row": "Makes the element behave like a table row.",
    "table-row-group": "Makes the element behave like a table body row group.",
    none: "Removes the element from layout and painting.",
    contents: "Removes the element's own box while leaving its children in the parent layout.",
    flow: "Uses normal flow layout for the element.",
    "flow-root": "Creates a block formatting context that contains floats.",
    "list-item": "Creates a list-item box with marker behavior.",
    ruby: "Creates a ruby annotation container.",
    "ruby-base": "Makes the element behave like ruby base text.",
    "ruby-text": "Makes the element behave like ruby annotation text.",
    "ruby-base-container": "Groups ruby base boxes.",
    "ruby-text-container": "Groups ruby annotation boxes.",
  },
  "flex-direction": {
    row: "Lays flex items left-to-right in the inline direction.",
    "row-reverse": "Lays flex items in the reverse inline direction.",
    column: "Stacks flex items vertically from top to bottom.",
    "column-reverse": "Stacks flex items vertically in reverse order.",
  },
  "flex-wrap": {
    nowrap: "Keeps flex items on one line, even when they overflow.",
    wrap: "Allows flex items to move onto additional lines.",
    "wrap-reverse": "Allows flex items to wrap, placing new lines in the reverse cross direction.",
  },
  float: {
    none: "Leaves the element in normal flow without text wrapping around it.",
    left: "Floats the element to the left so following inline content can wrap around it.",
    right: "Floats the element to the right so following inline content can wrap around it.",
    "inline-start": "Floats the element to the inline-start side for the writing direction.",
    "inline-end": "Floats the element to the inline-end side for the writing direction.",
  },
  "font-language-override": {
    normal: "Uses the element language to choose OpenType language-specific glyph behavior.",
    '"SRB"': "Overrides the OpenType language system tag with SRB.",
  },
  "font-palette": {
    normal: "Uses the color font's default palette.",
    light: "Selects a color-font palette intended for light backgrounds.",
    dark: "Selects a color-font palette intended for dark backgrounds.",
    "--brand": "Selects a named palette declared with @font-palette-values.",
  },
  "font-synthesis-position": {
    auto: "Allows the browser to synthesize missing subscript or superscript glyphs.",
    none: "Prevents synthetic subscript and superscript glyphs.",
  },
  "font-synthesis-small-caps": {
    auto: "Allows the browser to synthesize missing small-cap glyphs.",
    none: "Prevents synthetic small-cap glyphs.",
  },
  "font-synthesis-style": {
    auto: "Allows the browser to synthesize missing italic or oblique faces.",
    none: "Prevents synthetic italic and oblique faces.",
    "oblique-only": "Allows synthetic oblique faces but blocks synthetic italic faces.",
  },
  "font-synthesis-weight": {
    auto: "Allows the browser to synthesize missing bold faces.",
    none: "Prevents synthetic bold faces.",
  },
  "font-variant-emoji": {
    normal: "Uses the browser and text defaults for emoji presentation.",
    text: "Prefers monochrome text presentation for emoji-capable code points.",
    emoji: "Prefers colorful emoji presentation for emoji-capable code points.",
    unicode: "Uses Unicode variation defaults for emoji-capable code points.",
  },
  "font-width": {
    normal: "Uses the font's normal width face.",
    condensed: "Requests a condensed width face when the font supports it.",
    expanded: "Requests an expanded width face when the font supports it.",
  },
  "footnote-display": {
    block: "Lays each footnote as a separate block.",
    inline: "Lays footnotes inline in the footnote area.",
    compact: "Uses inline footnotes when they fit and block layout when they do not.",
  },
  "footnote-policy": {
    auto: "Lets the formatter decide how much footnote content must stay with the reference.",
    line: "Keeps at least the first line of the footnote with the reference.",
    block: "Keeps the whole footnote block with the reference when possible.",
  },
  "object-fit": {
    fill: "Stretches replaced content to fill the box, even if the aspect ratio changes.",
    contain: "Scales replaced content to fit inside the box without cropping.",
    cover: "Scales replaced content to cover the box, cropping when needed.",
    none: "Uses the content's natural size without scaling it to the box.",
    "scale-down": "Uses the smaller result of none or contain.",
  },
  overflow: {
    visible: "Lets overflowing content paint outside the box.",
    hidden: "Clips overflowing content and hides scrollbars.",
    clip: "Clips overflowing content without creating a scroll container.",
    scroll: "Always creates scrollbars for overflowing content.",
    auto: "Adds scrollbars only when content overflows.",
    overlay: "Adds overlay-style scrollbars when content overflows, where the browser still supports it.",
  },
  "block-ellipsis": {
    "no-ellipsis": "Clamps without drawing a marker at the clipping point.",
    auto: "Lets the browser choose the ellipsis marker.",
  },
  continue: {
    auto: "Uses the default continuation behavior for the formatting context.",
    discard: "Drops content after the box has no more room.",
    collapse: "Collapses remaining content after the box has no more room.",
  },
  "min-intrinsic-sizing": {
    legacy: "Uses legacy minimum intrinsic sizing behavior.",
    "zero-if-scroll": "Treats the minimum intrinsic contribution as zero when scroll containment applies.",
    "zero-if-extrinsic": "Treats the minimum intrinsic contribution as zero in extrinsic sizing cases.",
  },
  "interpolate-size": {
    "numeric-only": "Interpolates only numeric size values.",
    "allow-keywords": "Allows intrinsic size keywords to interpolate when the browser supports it.",
  },
  "margin-trim": {
    none: "Leaves child margins unchanged at the container edges.",
    block: "Trims child margins at both block-axis edges.",
    inline: "Trims child margins at both inline-axis edges.",
    "block-start": "Trims child margins at the block-start edge.",
    "block-end": "Trims child margins at the block-end edge.",
    "inline-start": "Trims child margins at the inline-start edge.",
    "inline-end": "Trims child margins at the inline-end edge.",
  },
  "overscroll-behavior": {
    auto: "Allows scroll chaining and default boundary behavior.",
    contain: "Stops scroll chaining while keeping local boundary effects.",
    none: "Stops scroll chaining and suppresses boundary effects.",
  },
  "caret-animation": {
    auto: "Lets the browser animate the caret normally.",
    manual: "Disables automatic caret blinking so updates can be controlled manually.",
  },
  interactivity: {
    auto: "Allows normal hit testing, focus, and interaction.",
    inert: "Makes the element subtree non-interactive.",
  },
  "spatial-navigation-contain": {
    auto: "Uses the browser's default spatial navigation container behavior.",
    contain: "Creates a spatial navigation container at this element.",
  },
  "spatial-navigation-action": {
    auto: "Lets the browser choose between moving focus and scrolling.",
    focus: "Moves focus to the nearest candidate instead of directional scrolling.",
    scroll: "Scrolls the focused scroll container instead of moving focus to descendants.",
  },
  "spatial-navigation-function": {
    normal: "Uses the default distance-based spatial navigation algorithm.",
    grid: "Uses a grid-oriented algorithm that favors aligned candidates.",
  },
  "window-drag": {
    none: "Does not treat the region as draggable window chrome.",
    move: "Allows the region to move the window in supporting environments.",
  },
  position: {
    static: "Keeps the element in normal flow; inset offsets do not move it.",
    relative: "Keeps the element's original space but lets inset offsets visually nudge it.",
    absolute: "Removes the element from normal flow and positions it against the nearest positioned ancestor.",
    fixed: "Positions the element against the viewport so it stays put while scrolling.",
    sticky: "Keeps the element in normal flow until scrolling reaches an inset edge, then sticks there.",
  },
  "reading-flow": {
    normal: "Uses the DOM source order for speech and sequential navigation.",
    "source-order": "Creates a reading flow container while preserving source order unless children use reading-order.",
    "flex-visual": "Reads flex items in visual order, taking writing mode into account.",
    "flex-flow": "Reads flex items following the flex-flow direction.",
    "grid-rows": "Reads grid items by visual rows.",
    "grid-columns": "Reads grid items by visual columns.",
    "grid-order": "Reads grid items in order-modified document order.",
  },
  running: {
    none: "Does not make this element a running header or footer source.",
    chapter: "Names this element as the chapter running element source.",
    "--folio": "Names this element as the --folio running element source.",
  },
  "string-set": {
    none: "Clears named string capture on this element.",
    "heading content(text)": "Stores this element's text in the heading named string.",
    "chapter ' 'counter(chapter)": "Stores a chapter label built from text and a counter.",
  },
  "text-align": {
    left: "Aligns inline content to the left edge of the line box.",
    right: "Aligns inline content to the right edge of the line box.",
    center: "Centers inline content within the line box.",
    justify: "Spreads inline content so each full line touches both edges.",
    "justify-all": "Justifies every line, including the last line when supported.",
    "match-parent": "Matches the parent's text alignment after resolving start or end.",
    start: "Aligns inline content to the start edge for the writing direction.",
    end: "Aligns inline content to the end edge for the writing direction.",
  },
  visibility: {
    visible: "Shows the element normally.",
    hidden: "Hides the element visually while it still occupies layout space.",
    collapse: "Collapses table rows or columns when supported; otherwise behaves like hidden.",
  },
};

const colorProperties = new Set(["color", "fill", "stroke"]);
const alignmentProperties = new Set(["align-content", "align-items", "align-self", "justify-content", "justify-items", "justify-self", "place-content", "place-items", "place-self"]);
const sizeProperties = new Set(["width", "min-width", "max-width", "height", "min-height", "max-height", "inline-size", "min-inline-size", "max-inline-size", "block-size", "min-block-size", "max-block-size", "flex-basis"]);
const positionLikeProperties = new Set(["background-position", "mask-position", "perspective-origin", "transform-origin"]);

function humanizeProperty(property: string) {
  if (property === "color") return "text color";
  if (property === "fill") return "SVG fill";
  if (property === "stroke") return "SVG stroke";
  return property.replace(/-/g, " ");
}

function isColorProperty(property: string) {
  return colorProperties.has(property) || property.endsWith("-color");
}

function isRadiusProperty(property: string) {
  return property === "border-radius" || /^border-(?:top|right|bottom|left|block-start|block-end|inline-start|inline-end|start-start|start-end|end-start|end-end|top-left|top-right|bottom-left|bottom-right)-radius$/.test(property);
}

function isCornerShapeProperty(property: string) {
  return property === "corner-shape" || /^corner-(?:top|right|bottom|left|block-start|block-end|inline-start|inline-end|top-left|top-right|bottom-right|bottom-left|start-start|start-end|end-start|end-end)-shape$/.test(property);
}

function isCornerShorthandProperty(property: string) {
  return property === "corner" || /^corner-(?:top|right|bottom|left|block-start|block-end|inline-start|inline-end|top-left|top-right|bottom-right|bottom-left|start-start|start-end|end-start|end-end)$/.test(property);
}

function boxKeywordExplanation(property: string, value: string) {
  if (property === "background-clip" && value === "text") return "Clips the background painting area to the text shape.";

  const boxLabel: Record<string, string> = {
    "border-box": "border box",
    "padding-box": "padding box",
    "content-box": "content box",
    "fill-box": "SVG fill box",
    "stroke-box": "SVG stroke box",
    "view-box": "SVG view box",
  };
  const label = boxLabel[value];
  if (!label) return null;

  if (property.endsWith("-clip")) return `Clips painting to the ${label}.`;
  if (property.endsWith("-origin")) return `Uses the ${label} as the positioning area.`;
  return null;
}

function designTokenExplanation({ property, value }: CssLearningDeclaration) {
  const token = value.match(/^var\(--([^)]+)\)$/);
  if (!token) return null;

  const [, name] = token;
  if (name.startsWith("word-spacing-")) return `Applies the ${name.slice("word-spacing-".length)} word-spacing token.`;
  if (name.startsWith("radius-") && isRadiusProperty(property)) return `Rounds ${humanizeProperty(property)} with the ${name.slice("radius-".length)} radius token.`;
  if (name.startsWith("text-shadow-")) return `Applies the ${name.slice("text-shadow-".length)} text-shadow token.`;
  if (name.startsWith("timing-") && (property === "transition-timing-function" || property === "animation-timing-function")) return `Applies the ${name.slice("timing-".length)} timing-function token.`;

  return null;
}

function exactExplanationFor({ property, value }: CssLearningDeclaration) {
  return exactValueExplanations[property]?.[value] ?? (property.startsWith("overflow-") ? exactValueExplanations.overflow?.[value] : undefined) ?? (property.startsWith("overscroll-behavior") ? exactValueExplanations["overscroll-behavior"]?.[value] : undefined);
}

function compositeExplanationFor({ property, value }: CssLearningDeclaration) {
  if (property === "scrollbar-color" && value.includes("--T-scrollbar-thumb") && value.includes("--T-scrollbar-track")) {
    return "Combines scrollbar thumb and track color variables into one scrollbar-color declaration.";
  }

  if (property === "filter" && value.includes("--T-blur")) {
    return "Composes the active filter utilities into one filter chain.";
  }

  if (property === "box-shadow" && value.includes("--T-shadow")) {
    return "Composes inset shadow, shadow outline, and shadow variables into one box-shadow stack.";
  }

  if (property === "border-spacing" && value.includes("--T-bsp-x") && value.includes("--T-bsp-y")) {
    return "Combines horizontal and vertical table-cell spacing variables.";
  }

  if (property === "transform" && value.includes("--T-rotate")) {
    return "Composes rotate and skew utilities into one transform declaration.";
  }

  if (property === "scale" && value.includes("--T-scale-x")) {
    return "Composes x, y, and z scale utilities into one scale declaration.";
  }

  if (property === "translate" && value.includes("--T-translate-x")) {
    return "Composes x, y, and z translate utilities into one translate declaration.";
  }

  if (property === "background-image") {
    if (value.startsWith("linear-gradient(var(--T-bg-gradient-stops)")) return "Builds a linear gradient from the current gradient stop variables.";
    if (value.startsWith("radial-gradient(var(--T-bg-gradient-stops)")) return "Builds a radial gradient from the current gradient stop variables.";
    if (value.startsWith("conic-gradient(var(--T-bg-gradient-stops)")) return "Builds a conic gradient from the current gradient stop variables.";
  }

  return null;
}

type SemanticExplainer = (decl: CssLearningDeclaration) => string | null;

function foundationalExplanationFor(decl: CssLearningDeclaration): string | null {
  const exact = exactExplanationFor(decl);
  if (exact) return exact;

  const composite = compositeExplanationFor(decl);
  if (composite) return composite;

  const cssWide = cssWideKeywordExplanations[decl.value];
  if (cssWide) return cssWide;

  const token = designTokenExplanation(decl);
  if (token) return token;

  const spacing = decl.value.match(/^var\(--spacing-([^)]+)\)$/);
  if (spacing) return `Applies the ${spacing[1]} spacing token to ${humanizeProperty(decl.property)}.`;

  const negativeSpacing = decl.value.match(/^calc\(var\(--spacing-([^)]+)\) \* -1\)$/);
  if (negativeSpacing) return `Applies the negative ${negativeSpacing[1]} spacing token to ${humanizeProperty(decl.property)}.`;

  const container = decl.value.match(/^var\(--container-([^)]+)\)$/);
  if (container) return `Applies the ${container[1]} container size token to ${humanizeProperty(decl.property)}.`;

  const fontSize = decl.value.match(/^var\(--font-size-([^)]+)\)$/);
  if (fontSize) return `Applies the ${fontSize[1]} font size token.`;

  const fontWeight = decl.value.match(/^var\(--font-weight-([^)]+)\)$/);
  if (fontWeight) return `Applies the ${fontWeight[1]} font weight token.`;

  const fontFamily = decl.value.match(/^var\(--font-family-([^)]+)\)$/);
  if (fontFamily) return `Applies the ${fontFamily[1]} font family token.`;

  const lineHeight = decl.value.match(/^var\(--line-height-([^)]+)\)$/);
  if (lineHeight) return `Applies the ${lineHeight[1]} line-height token.`;

  const letterSpacing = decl.value.match(/^var\(--letter-spacing-([^)]+)\)$/);
  if (letterSpacing) return `Applies the ${letterSpacing[1]} letter-spacing token.`;

  if (isColorProperty(decl.property) && /^var\(--color-[^)]+\)$/.test(decl.value)) {
    return `Applies a design-system color token as the ${humanizeProperty(decl.property)}.`;
  }

  if (isColorProperty(decl.property) && /^(?:transparent|currentColor|black|white)$/.test(decl.value)) {
    return `Uses ${decl.value} as the ${humanizeProperty(decl.property)}.`;
  }

  if (decl.property === "opacity" && /^\d+(?:\.\d+)?%$/.test(decl.value)) {
    return `Makes the element ${decl.value} opaque.`;
  }

  if (decl.property === "opacity" && /^\.?\d+(?:\.\d+)?\}?$/.test(decl.value)) {
    return `Sets keyframe opacity to ${decl.value.replace(/\}+$/, "")}.`;
  }

  if (decl.property.endsWith("opacity") && /^\d+(?:\.\d+)?%$/.test(decl.value)) {
    return `Uses ${decl.value} opacity for ${humanizeProperty(decl.property)}.`;
  }

  return null;
}

function interfaceAndTypeExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "cursor") return `Shows the ${decl.value} cursor to communicate pointer interaction.`;
  if (decl.property === "appearance") return `Uses the ${decl.value} native appearance mode for form/control rendering.`;
  if (decl.property === "border-style" || /^border-.+-style$/.test(decl.property) || decl.property === "outline-style") {
    if (decl.value === "none" || decl.value === "hidden") return `Suppresses border rendering with the ${decl.value} style.`;
    return `Draws border lines with the ${decl.value} style.`;
  }
  if (decl.property === "font-size") return `Uses the ${decl.value} CSS font-size keyword.`;
  if (decl.property === "font-weight") return `Uses the ${decl.value} CSS font-weight keyword.`;
  if (decl.property === "font-family") return `Uses the ${decl.value} font family stack.`;
  if (decl.property === "line-height") return `Sets line box height with ${decl.value}.`;
  if (decl.property === "line-grid") return `Sets the baseline grid source to ${decl.value}.`;
  if (decl.property === "line-snap") return `Snaps line boxes to the baseline grid using ${decl.value}.`;
  if (decl.property === "box-snap") return `Snaps block boxes to the baseline grid using ${decl.value}.`;
  if (decl.property === "block-step-size") return `Sets the block rhythm step to ${decl.value}.`;
  if (decl.property === "block-step-insert") return `Inserts rhythm adjustment space at the ${decl.value}.`;
  if (decl.property === "block-step-align") return `Aligns block rhythm adjustment with ${decl.value}.`;
  if (decl.property === "block-step-round") return `Rounds block rhythm adjustment with ${decl.value}.`;
  if (decl.property === "block-step") return `Sets block rhythm adjustment with ${decl.value}.`;
  if (decl.property === "line-height-step") return `Rounds line boxes to the ${decl.value} rhythm step.`;
  if (decl.property === "letter-spacing") return `Adjusts spacing between text characters with ${decl.value}.`;
  if (decl.property === "column-count") return `Uses ${decl.value} as the preferred number of columns.`;
  if (decl.property === "column-width") return `Uses ${decl.value} as the preferred multi-column measure.`;
  if (decl.property === "column-fill") return `Controls multi-column filling with ${decl.value}.`;
  if (decl.property === "columns") return `Uses ${decl.value} for CSS multi-column layout.`;
  if (decl.property === "list-style-type") return `Uses ${decl.value} as the list item marker style.`;
  if (decl.property === "list-style-position") return `Places list item markers with the ${decl.value} position.`;
  if (decl.property === "list-style-image") return `Uses ${decl.value} as the list item marker image.`;
  if (decl.property === "marker-side") return `Positions outside list markers using the ${decl.value} direction source.`;

  return null;
}

function publishingAndLayoutExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "string-set") {
    if (decl.value === "none") return "Clears named string capture for paged media.";
    return `Captures generated text into a named string using ${decl.value}.`;
  }
  if (decl.property === "bookmark-level") {
    if (decl.value === "none") return "Does not create a generated document bookmark.";
    return `Creates a generated document bookmark at outline level ${decl.value}.`;
  }
  if (decl.property === "bookmark-label") return `Builds the generated document bookmark label from ${decl.value}.`;
  if (decl.property === "bookmark-state") return `Starts the generated document bookmark ${decl.value}.`;
  if (decl.property === "running") {
    if (decl.value === "none") return "Does not capture this element as a running header or footer source.";
    return `Captures this element as the ${decl.value} running element source for paged media.`;
  }
  if (decl.property === "footnote-display") return `Lays out footnotes with the ${decl.value} display mode.`;
  if (decl.property === "footnote-policy") return `Keeps footnote references and notes together using the ${decl.value} policy.`;
  if (decl.property === "text-decoration-line") {
    if (decl.value === "none") return "Removes visible text decoration lines.";
    if (decl.value === "blink") return "Requests the deprecated blink decoration; conforming browsers may keep it visually static.";
    if (decl.value === "spelling-error" || decl.value === "grammar-error") return `Uses the browser's ${decl.value} decoration, whose rendering is user-agent defined.`;
    if (decl.value === "underline" || decl.value === "overline") return `Draws an ${decl.value} text decoration line.`;
    return `Draws a ${decl.value} text decoration line.`;
  }
  if (decl.property === "outline-offset") return `Offsets the outline by ${decl.value} from the border edge.`;
  if (decl.property === "-webkit-text-stroke-width") return `Draws text stroke with ${decl.value} width where supported.`;
  if (decl.property === "mix-blend-mode") return `Blends the element with its backdrop using the ${decl.value} blend mode.`;
  if (decl.property === "dynamic-range-limit") {
    if (decl.value === "standard") return "Keeps rendered HDR highlights at standard dynamic range white.";
    if (decl.value === "no-limit") return "Allows HDR content to use the available display headroom.";
    if (decl.value === "constrained") return "Keeps HDR highlights above white but moderated for mixed SDR and HDR content.";
    return `Uses ${decl.value} as the dynamic range limit.`;
  }
  if (decl.property === "background-blend-mode") return `Blends background layers using the ${decl.value} blend mode.`;
  if (decl.property === "box-decoration-break") return `Renders fragmented inline box decorations with ${decl.value}.`;
  if (decl.property === "scroll-snap-type") return `Controls scroll snapping with the ${decl.value} mode.`;
  if (decl.property === "scroll-snap-stop") return `Controls whether scrolling may skip snap points with ${decl.value}.`;
  if (decl.property === "break-before") return `Controls fragmentation behavior before the box with ${decl.value}.`;
  if (decl.property === "break-after") return `Controls fragmentation behavior after the box with ${decl.value}.`;
  if (decl.property === "break-inside") return `Controls fragmentation behavior inside the box with ${decl.value}.`;
  if (decl.property === "margin-trim") return `Trims child margins at container edges using ${decl.value}.`;
  if (decl.property === "orphans") return `Requires at least ${decl.value} line boxes before a fragmentation break.`;
  if (decl.property === "page") {
    if (decl.value === "auto") return "Uses the nearest non-auto named page in the paged-media ancestor chain.";
    return `Assigns this element to the ${decl.value} named page type.`;
  }
  if (decl.property === "widows") return `Requires at least ${decl.value} line boxes after a fragmentation break.`;
  if (decl.property === "column-span") return `Controls whether a multi-column element spans columns with ${decl.value}.`;
  if (decl.property === "all") return `Resets almost all properties with ${decl.value}.`;
  if (decl.property === "item-direction") return `Controls generic item flow direction with ${decl.value}.`;
  if (decl.property === "item-track") return `Controls generic item track direction with ${decl.value}.`;
  if (decl.property === "item-wrap") return `Controls generic item wrapping with ${decl.value}.`;
  if (decl.property === "item-cross") return `Controls generic item cross-axis placement with ${decl.value}.`;
  if (decl.property === "item-pack") return `Packs generic layout items with ${decl.value}.`;
  if (decl.property === "flow-tolerance") return `Uses ${decl.value} as Grid 3 placement slack.`;
  if (decl.property === "column-rule-break" || decl.property === "row-rule-break") {
    if (decl.value === "normal") return `Uses the default gap decoration break behavior for ${humanizeProperty(decl.property)}.`;
    if (decl.value === "none") return `Keeps ${humanizeProperty(decl.property)} decorations continuous behind spanning items.`;
    if (decl.value === "intersection") return `Breaks ${humanizeProperty(decl.property)} decorations at each visible gap segment intersection.`;
    return `Controls ${humanizeProperty(decl.property)} break behavior with ${decl.value}.`;
  }
  if (decl.property === "rule-overlap") {
    if (decl.value === "row-over-column") return "Paints row-direction gap decorations above column-direction decorations at intersections.";
    if (decl.value === "column-over-row") return "Paints column-direction gap decorations above row-direction decorations at intersections.";
    return `Controls gap decoration paint order with ${decl.value}.`;
  }
  if (decl.property === "column-rule" || decl.property === "row-rule") return `Sets ${humanizeProperty(decl.property)} decorations with the ${decl.value} rule list.`;
  if (decl.property === "column-rule-color" || decl.property === "row-rule-color") return `Colors ${humanizeProperty(decl.property)} decorations with ${decl.value}.`;
  if (decl.property === "column-rule-inset" || decl.property === "row-rule-inset") return `Insets ${humanizeProperty(decl.property)} decorations with ${decl.value}.`;
  if (decl.property === "column-rule-style" || decl.property === "row-rule-style") return `Draws ${humanizeProperty(decl.property)} decorations with the ${decl.value} style.`;
  if (decl.property === "column-rule-visibility-items" || decl.property === "row-rule-visibility-items") return `Controls ${humanizeProperty(decl.property)} item visibility with ${decl.value}.`;
  if (decl.property === "column-rule-width" || decl.property === "row-rule-width") return `Draws ${humanizeProperty(decl.property)} decorations with ${decl.value} width.`;

  return null;
}

function interactionAndSpeechExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "position-area") return `Places an anchor-positioned element in the ${decl.value} position area.`;
  if (decl.property === "anchor-name") return `Names an anchor positioning target as ${decl.value}.`;
  if (decl.property === "anchor-scope") return `Limits anchor-name visibility with ${decl.value}.`;
  if (decl.property === "position-anchor") return `Positions against the ${decl.value} anchor target.`;
  if (decl.property === "position-try") return `Sets anchor-position fallback order and candidates with ${decl.value}.`;
  if (decl.property === "position-visibility") return `Controls anchor-position visibility with ${decl.value}.`;
  if (decl.property === "overlay") return `Controls top-layer overlay rendering with ${decl.value}.`;
  if (decl.property === "reading-flow") return `Controls speech and sequential navigation order with ${decl.value}.`;
  if (decl.property === "reading-order") return `Places the item in reading-order group ${decl.value}.`;
  if (decl.property === "pointer-events") return `Controls hit testing with the ${decl.value} pointer-events mode.`;
  if (decl.property === "touch-action") return `Allows touch behavior using ${decl.value}.`;
  if (decl.property === "marker-start") return `Draws the referenced SVG marker at the first vertex with ${decl.value}.`;
  if (decl.property === "marker-mid") return `Draws the referenced SVG marker at each middle vertex with ${decl.value}.`;
  if (decl.property === "marker-end") return `Draws the referenced SVG marker at the final vertex with ${decl.value}.`;
  if (decl.property.startsWith("pause-")) return `Controls the outer aural pause boundary with ${decl.value}.`;
  if (decl.property.startsWith("rest-")) return `Controls the inner aural rest boundary with ${decl.value}.`;
  if (decl.property.startsWith("cue-")) return `Controls an aural audio cue with ${decl.value}.`;
  if (decl.property === "speak") return `Controls whether the element is rendered aurally with ${decl.value}.`;
  if (decl.property === "speak-as") return `Controls speech pronunciation mode with ${decl.value}.`;
  if (decl.property.startsWith("voice-")) return `Controls ${humanizeProperty(decl.property)} for speech synthesis with ${decl.value}.`;

  return null;
}

function alignmentAndContainmentExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "object-position") return `Positions replaced content at ${decl.value} inside its box.`;
  if (decl.property === "mask-repeat") return `Repeats the mask image using ${decl.value}.`;
  if (alignmentProperties.has(decl.property)) return `Uses ${decl.value} for ${humanizeProperty(decl.property)} alignment.`;
  if (positionLikeProperties.has(decl.property)) return `Positions the ${humanizeProperty(decl.property)} reference at ${decl.value}.`;
  if (decl.property === "z-index") return `Controls stacking order with z-index ${decl.value}.`;
  if (decl.property.startsWith("overflow-clip-margin")) return `Extends the ${humanizeProperty(decl.property)} edge by ${decl.value}.`;
  if (decl.property === "contain") return `Limits layout, paint, style, or size effects with the ${decl.value} containment mode.`;
  if (decl.property.startsWith("contain-intrinsic-")) return `Provides ${decl.value} as the fallback intrinsic ${humanizeProperty(decl.property.replace("contain-intrinsic-", ""))}.`;
  if (decl.property === "content-visibility") return `Controls whether the browser renders off-screen content with ${decl.value}.`;
  if (decl.property === "container-type") return `Creates a query container with the ${decl.value} containment type.`;

  return null;
}

function typographyExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "vertical-align") return `Aligns an inline or table-cell box to the ${decl.value} vertical position.`;
  if (decl.property === "dominant-baseline") return `Uses ${decl.value} as the dominant baseline for inline or SVG text alignment.`;
  if (decl.property === "baseline-source") return `Uses the ${decl.value} baseline set as the source for baseline alignment.`;
  if (decl.property === "alignment-baseline") return `Aligns this box using the ${decl.value} baseline.`;
  if (decl.property === "baseline-shift") return `Shifts the aligned inline box by ${decl.value}.`;
  if (decl.property === "line-fit-edge") return `Measures inline layout bounds with the ${decl.value} text edge metric.`;
  if (decl.property === "text-box-trim") return `Trims text box leading with ${decl.value}.`;
  if (decl.property === "text-box-edge") return `Uses ${decl.value} as the metric for text-box trimming.`;
  if (decl.property === "inline-sizing") return `Measures the inline box with ${decl.value} sizing.`;
  if (decl.property === "initial-letter-align") return `Aligns the initial letter using ${decl.value}.`;
  if (decl.property === "initial-letter-wrap") return `Wraps text around the initial letter using ${decl.value}.`;
  if (decl.property === "text-emphasis-style") return `Draws text emphasis marks with the ${decl.value} style.`;
  if (decl.property === "text-emphasis-position") return `Places text emphasis marks ${decl.value} the text.`;
  if (decl.property === "font-stretch") return `Selects the ${decl.value} width variant of the font face.`;
  if (decl.property === "font-width") return `Selects the ${decl.value} width variant of the font face using the CSS Fonts 4 standard property.`;
  if (decl.property === "font-language-override") return `Overrides the OpenType language system tag with ${decl.value}.`;
  if (decl.property === "font-palette") return `Selects the color-font palette value ${decl.value}.`;
  if (decl.property.startsWith("font-synthesis-")) return `Controls synthetic ${decl.property.slice("font-synthesis-".length).replace("-", " ")} font behavior with ${decl.value}.`;
  if (decl.property.startsWith("font-variant-")) return `Controls ${humanizeProperty(decl.property)} with ${decl.value}.`;
  if (decl.property === "font-kerning") return `Controls kerning behavior with ${decl.value}.`;
  if (decl.property === "font-optical-sizing") return `Controls optical font sizing with ${decl.value}.`;
  if (decl.property === "font-size-adjust") return `Preserves apparent text size using ${decl.value}.`;
  if (decl.property === "white-space") return `Controls how spaces and line breaks collapse or wrap with ${decl.value}.`;
  if (decl.property === "white-space-collapse") return `Controls how whitespace sequences collapse with ${decl.value}.`;
  if (decl.property === "white-space-trim") return `Controls which white-space edges are trimmed with ${decl.value}.`;
  if (decl.property === "word-break") return `Controls where words may break with ${decl.value}.`;
  if (decl.property === "word-space-transform") return `Transforms word-separating spaces with ${decl.value}.`;
  if (decl.property === "overflow-wrap") return `Controls emergency word wrapping with ${decl.value}.`;
  if (decl.property === "line-break") return `Controls line breaking strictness with ${decl.value}.`;
  if (decl.property === "line-padding") return `Adds line start/end padding of ${decl.value}.`;
  if (decl.property === "wrap-before") return `Controls wrapping opportunities before the element with ${decl.value}.`;
  if (decl.property === "wrap-after") return `Controls wrapping opportunities after the element with ${decl.value}.`;
  if (decl.property === "wrap-inside") return `Controls wrapping opportunities inside the element with ${decl.value}.`;
  if (decl.property === "wrap-flow") return `Creates or shapes an exclusion flow with ${decl.value}.`;
  if (decl.property === "wrap-through") return `Controls inherited exclusion wrapping with ${decl.value}.`;
  if (decl.property === "tab-size") return `Renders tab characters with a ${decl.value} column advance.`;
  if (decl.property === "initial-letter") return `Creates an initial-letter effect using ${decl.value}.`;
  if (decl.property === "text-wrap") return `Controls text wrapping quality with ${decl.value}.`;
  if (decl.property === "text-wrap-mode") return `Controls whether text wraps with ${decl.value}.`;
  if (decl.property === "text-wrap-style") return `Chooses the text wrapping style ${decl.value}.`;
  if (decl.property === "text-align-all") return `Aligns every text line with ${decl.value}.`;
  if (decl.property === "text-group-align") return `Aligns grouped inline text with ${decl.value}.`;
  if (decl.property === "text-justify") return `Controls justification spacing with ${decl.value}.`;
  if (decl.property === "text-autospace") return `Controls automatic inter-script spacing with ${decl.value}.`;
  if (decl.property === "text-spacing-trim") return `Controls text spacing trim behavior with ${decl.value}.`;
  if (decl.property === "text-spacing") return `Applies the text spacing shorthand ${decl.value}.`;
  if (decl.property === "text-orientation") return `Orients glyphs in vertical writing with ${decl.value}.`;
  if (decl.property === "writing-mode") return `Sets the text flow direction with ${decl.value}.`;
  if (decl.property === "direction") return `Sets inline text direction to ${decl.value}.`;
  if (decl.property === "unicode-bidi") return `Controls bidirectional text handling with ${decl.value}.`;
  if (decl.property === "text-combine-upright") return `Combines characters upright in vertical writing with ${decl.value}.`;
  if (decl.property === "hanging-punctuation") return `Allows punctuation to hang with the ${decl.value} behavior.`;
  if (decl.property === "ruby-position") return `Places ruby annotations with ${decl.value}.`;
  if (decl.property === "ruby-merge") return `Controls ruby annotation merging with ${decl.value}.`;
  if (decl.property === "ruby-align") return `Aligns ruby annotations with ${decl.value}.`;
  if (decl.property === "ruby-overhang") return `Controls ruby annotation overhang with ${decl.value}.`;
  if (decl.property === "content") return `Generates pseudo-element content using ${decl.value}.`;
  if (decl.property === "text-transform") return `Transforms text casing with ${decl.value}.`;
  if (decl.property === "text-align-last") return `Aligns the final line of text with ${decl.value}.`;
  if (decl.property === "text-decoration-style") return `Draws text decoration lines with the ${decl.value} style.`;
  if (decl.property === "text-decoration-thickness") return `Sets text decoration line thickness with ${decl.value}.`;
  if (decl.property === "text-underline-offset") return `Offsets underline decoration by ${decl.value}.`;
  if (decl.property === "text-underline-position") return `Positions underline decoration with ${decl.value}.`;
  if (decl.property === "text-decoration-inset") return `Insets text decoration lines by ${decl.value}.`;
  if (decl.property === "text-decoration-skip") return `Applies text decoration skip behavior ${decl.value}.`;
  if (decl.property === "text-decoration-skip-box") return `Controls how an ancestor's decoration crosses this element's box with ${decl.value}.`;
  if (decl.property === "text-decoration-skip-self") return `Controls whether an ancestor's decoration skips this element with ${decl.value}.`;
  if (decl.property === "text-decoration-skip-spaces") return `Controls whether decoration skips spaces with ${decl.value}.`;
  if (decl.property === "text-overflow") return `Shows clipped inline overflow with ${decl.value}.`;
  if (decl.property === "text-indent") return `Indents the first formatted line by ${decl.value}.`;
  if (decl.property === "text-decoration-skip-ink") return `Controls whether underlines skip glyph ink with ${decl.value}.`;
  if (decl.property === "text-emphasis-skip") return `Controls which characters skip emphasis marks with ${decl.value}.`;
  if (decl.property === "text-emphasis") return `Applies text emphasis shorthand ${decl.value}.`;
  if (decl.property === "-webkit-text-stroke") return `Draws text stroke with ${decl.value} where supported.`;
  if (decl.property === "font-style") return `Selects the ${decl.value} font style.`;
  if (decl.property === "hyphenate-character") return `Uses ${decl.value} as the character inserted at hyphenation points.`;
  if (decl.property === "color-scheme") return `Advertises supported color schemes with ${decl.value}.`;
  if (decl.property === "resize") return `Lets the user resize the element using the ${decl.value} mode.`;
  if (decl.property === "field-sizing") return `Sizes form controls with the ${decl.value} field-sizing mode.`;
  if (decl.property === "forced-color-adjust") return `Controls forced-colors adjustments with ${decl.value}.`;
  if (decl.property === "print-color-adjust") return `Controls print color adjustment with ${decl.value}.`;
  if (decl.property === "text-rendering") return `Hints text rendering quality with ${decl.value}.`;
  if (decl.property === "image-rendering") return `Hints image scaling quality with ${decl.value}.`;
  if (decl.property === "image-orientation") return `Controls image orientation metadata handling with ${decl.value}.`;
  if (decl.property === "image-resolution") return `Sets raster image density handling with ${decl.value}.`;
  if (decl.property === "font-feature-settings") return `Controls low-level OpenType features with ${decl.value}.`;
  if (decl.property === "font-variation-settings") return `Controls variable font axes with ${decl.value}.`;

  return null;
}

function wrappingAndGridExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "zoom") return `Scales the element visually to ${decl.value}.`;
  if (decl.property === "shape-outside") return `Shapes inline content wrapping around the float with ${decl.value}.`;
  if (decl.property === "shape-inside") return `Shapes content inside the block with ${decl.value}.`;
  if (decl.property === "shape-margin") return `Adds ${decl.value} margin around the float shape.`;
  if (decl.property === "shape-image-threshold") return `Uses ${decl.value} as the alpha threshold for image-based float shapes.`;
  if (decl.property === "border-boundary") return `Constrains border drawing with the ${decl.value} boundary mode.`;
  if (decl.property === "container-name") return `Names the query container ${decl.value}.`;
  if (decl.property === "grid-column" || decl.property === "grid-row") return `Places the grid item on ${humanizeProperty(decl.property)} lines using ${decl.value}.`;
  if (/^grid-(?:column|row)-(?:start|end)$/.test(decl.property)) return `Places the grid item ${humanizeProperty(decl.property)} line at ${decl.value}.`;
  if (decl.property === "grid-area") return `Places or names the grid area with ${decl.value}.`;
  if (decl.property === "grid-auto-flow") return `Auto-places grid items using ${decl.value} flow.`;
  if (decl.property === "grid-auto-columns" || decl.property === "grid-auto-rows") return `Sizes implicit grid tracks with ${decl.value}.`;
  if (decl.property === "grid-template-areas") return `Defines named grid areas with ${decl.value}.`;

  return null;
}

function motionAndEffectsExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "transition-property") return `Limits transitions to ${decl.value}.`;
  if (decl.property === "transition-behavior") return `Controls whether transitions can animate discrete properties with ${decl.value}.`;
  if (decl.property === "transition-timing-function" || decl.property === "animation-timing-function") return `Uses ${decl.value} easing for the timing curve.`;
  if (decl.property === "transition-duration" || decl.property === "animation-duration") return `Runs the ${decl.property.startsWith("transition") ? "transition" : "animation"} for ${decl.value}.`;
  if (decl.property === "transition-delay" || decl.property === "animation-delay") return `Waits ${decl.value} before starting the ${decl.property.startsWith("transition") ? "transition" : "animation"}.`;
  if (decl.property === "animation") return `Applies the animation shorthand ${decl.value}.`;
  if (decl.property.startsWith("animation-range")) return `Limits scroll-driven animation attachment with ${decl.value}.`;
  if (decl.property.startsWith("animation-")) return `Controls ${humanizeProperty(decl.property)} with ${decl.value}.`;
  if (decl.property === "border-image") return `Applies the border image shorthand ${decl.value}.`;
  if (decl.property.startsWith("border-image-")) return `Controls ${humanizeProperty(decl.property)} with ${decl.value}.`;
  if (decl.property === "background-image") return `Uses ${decl.value} as the background image.`;
  if (decl.property === "background-size") return `Scales the background image with ${decl.value}.`;
  if (decl.property === "background-attachment") return `Controls whether the background scrolls with ${decl.value}.`;
  if (decl.property === "filter") return `Applies the filter effect chain ${decl.value}.`;
  if (decl.property === "backdrop-filter") return `Applies the backdrop filter effect chain ${decl.value}.`;
  if (decl.property === "transform") return `Applies the transform function list ${decl.value}.`;
  if (decl.property === "scale") return `Scales the element with ${decl.value}.`;
  if (decl.property === "perspective") return `Sets 3D perspective depth with ${decl.value}.`;
  if (decl.property === "transform-box") return `Uses ${decl.value} as the transform reference box.`;
  if (decl.property === "transform-style") return `Controls whether child transforms keep their 3D space with ${decl.value}.`;
  if (decl.property === "offset-path") return `Places the element on a motion path defined by ${decl.value}.`;
  if (decl.property === "offset-distance") return `Moves the element ${decl.value} along its motion path.`;
  if (decl.property === "offset-rotate") return `Rotates the element along its motion path using ${decl.value}.`;
  if (decl.property === "offset-anchor") return `Anchors the element to its motion path using ${decl.value}.`;
  if (decl.property === "offset-position") return `Sets the starting position for the motion path with ${decl.value}.`;
  if (decl.property === "user-select") return `Controls text selection with ${decl.value}.`;
  if (decl.property === "isolation") return `Controls stacking-context isolation with ${decl.value}.`;
  if (decl.property === "backface-visibility") return `Controls whether a transformed back face is visible with ${decl.value}.`;
  if (decl.property === "clip-path") return `Clips the element to ${decl.value}.`;
  if (decl.property === "caret-shape") return `Draws the text caret with the ${decl.value} shape.`;

  return null;
}

function scrollingAndSvgExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "scroll-snap-align") return `Aligns the snap area with ${decl.value}.`;
  if (decl.property === "scroll-behavior") return `Controls scrolling animation behavior with ${decl.value}.`;
  if (decl.property.startsWith("overscroll-behavior")) return `Controls scroll chaining at the edge with ${decl.value}.`;
  if (decl.property === "overflow-anchor") return `Controls scroll anchoring adjustments with ${decl.value}.`;
  if (decl.property === "scrollbar-gutter") return `Reserves scrollbar gutter space with ${decl.value}.`;
  if (decl.property === "scrollbar-width") return `Chooses scrollbar thickness with ${decl.value}.`;
  if (decl.property === "scroll-timeline-name") return `Names the scroll timeline ${decl.value}.`;
  if (decl.property === "view-timeline-name") return `Names the view timeline ${decl.value}.`;
  if (decl.property === "timeline-scope") return `Extends timeline name lookup for ${decl.value}.`;
  if (decl.property === "scroll-timeline-axis") return `Uses the ${decl.value} axis for the scroll timeline.`;
  if (decl.property === "view-timeline-axis") return `Uses the ${decl.value} axis for the view timeline.`;
  if (decl.property === "view-timeline-inset") return `Insets the view timeline range by ${decl.value}.`;
  if (decl.property === "scroll-marker-group") return `Places scroll marker controls with ${decl.value}.`;
  if (decl.property === "scroll-target-group") return `Groups scroll targets with ${decl.value}.`;
  if (decl.property === "scroll-start-target") return `Marks a first-layout scroll target with ${decl.value}.`;
  if (decl.property === "scroll-initial-target") return `Marks an initial scroll target with ${decl.value}.`;
  if (decl.property === "paint-order") return `Paints SVG fill, stroke, and markers in ${decl.value} order.`;
  if (decl.property === "mask-mode") return `Interprets the mask as ${decl.value}.`;
  if (decl.property === "mask-composite") return `Combines mask layers with the ${decl.value} operator.`;
  if (decl.property === "mask-image") return `Uses ${decl.value} as the mask image.`;
  if (decl.property === "mask-clip") return `Clips mask painting with ${decl.value}.`;
  if (decl.property === "mask-size") return `Scales the mask image with ${decl.value}.`;
  if (decl.property === "mask-type") return `Interprets an SVG mask using ${decl.value}.`;
  if (decl.property === "stroke-width") return `Draws SVG strokes with ${decl.value} width.`;
  if (decl.property === "stroke-dasharray") return `Creates an SVG stroke dash pattern with ${decl.value}.`;
  if (decl.property === "stroke-dashoffset") return `Offsets the SVG stroke dash pattern by ${decl.value}.`;
  if (decl.property === "stroke-linecap") return `Caps SVG stroke endpoints with ${decl.value}.`;
  if (decl.property === "stroke-linejoin") return `Joins SVG stroke corners with ${decl.value}.`;
  if (decl.property === "stroke-miterlimit") return `Limits sharp SVG miter joins to ${decl.value}.`;
  if (decl.property === "fill-rule") return `Determines the inside of an SVG fill using ${decl.value}.`;
  if (decl.property === "clip-rule") return `Determines the inside of an SVG clip path using ${decl.value}.`;
  if (decl.property === "border-collapse") return `Uses the ${decl.value} table border model.`;
  if (decl.property === "caption-side") return `Places the table caption on the ${decl.value} side.`;
  if (decl.property === "table-layout") return `Lays out table columns with the ${decl.value} algorithm.`;
  if (decl.property === "empty-cells") return `Controls rendering of empty table cells with ${decl.value}.`;
  if (decl.property === "will-change") return `Hints that ${decl.value} may change soon.`;
  if (decl.property === "view-transition-name") return `Names the element for view transitions as ${decl.value}.`;
  if (decl.property === "view-transition-class") return `Assigns view-transition classes with ${decl.value}.`;
  if (decl.property === "view-transition-group") return `Controls view-transition grouping with ${decl.value}.`;
  if (decl.property === "view-transition-scope") return `Scopes view-transition participation with ${decl.value}.`;

  return null;
}

function flexAndPositioningExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "aspect-ratio") return `Reserves a preferred aspect ratio of ${decl.value}.`;
  if (decl.property === "flex") return `Sets the flex grow, shrink, and basis shorthand to ${decl.value}.`;
  if (decl.property === "flex-basis") return `Sets the flex item's starting main size to ${decl.value}.`;
  if (decl.property === "flex-grow") return `Allows the flex item to grow by ${decl.value}.`;
  if (decl.property === "flex-shrink") return `Allows the flex item to shrink by ${decl.value}.`;
  if (decl.property === "gap" || decl.property === "column-gap" || decl.property === "row-gap") return `Sets ${humanizeProperty(decl.property)} between grid or flex items to ${decl.value}.`;
  if (decl.property === "order") return `Orders the flex or grid item with ${decl.value}.`;
  if (decl.property === "hyphens") return `Controls automatic hyphenation with ${decl.value}.`;
  if (decl.property === "hyphenate-limit-zone") return `Uses ${decl.value} as the hyphenation zone near line ends.`;
  if (decl.property === "hyphenate-limit-chars") return `Requires hyphenated words to satisfy the character limit ${decl.value}.`;
  if (decl.property === "hyphenate-limit-lines") return `Limits consecutive hyphenated lines with ${decl.value}.`;
  if (decl.property === "hyphenate-limit-last") return `Controls last-line hyphenation with ${decl.value}.`;
  if (decl.property.startsWith("counter-")) return `Controls CSS counters with ${decl.value}.`;
  if (decl.property === "quotes") return `Controls generated quote marks with ${decl.value}.`;
  if (/^(?:margin|margin-inline|margin-block|margin-top|margin-right|margin-bottom|margin-left|margin-inline-start|margin-inline-end|margin-block-start|margin-block-end)$/.test(decl.property) && decl.value === "auto") {
    return `Lets the browser resolve ${humanizeProperty(decl.property)} automatically, often absorbing extra space.`;
  }
  if (/^(?:inset|top|right|bottom|left|inset-block|inset-inline|inset-block-start|inset-block-end|inset-inline-start|inset-inline-end)$/.test(decl.property)) return `Offsets the positioned element's ${humanizeProperty(decl.property)} edge with ${decl.value}.`;

  if (decl.property === "min-intrinsic-sizing") return `Controls minimum intrinsic sizing behavior with ${decl.value}.`;
  if (decl.property === "block-ellipsis") return `Uses ${decl.value} as the block overflow ellipsis marker.`;
  if (decl.property === "max-lines") return `Keeps at most ${decl.value} block lines before overflow handling.`;
  if (decl.property.startsWith("interest-delay")) return `Controls interest-trigger delay timing with ${decl.value}.`;
  if (/^nav-(?:up|right|down|left)$/.test(decl.property)) return `Targets ${decl.value} for ${humanizeProperty(decl.property)} spatial navigation.`;

  return null;
}

function geometryAndFallbackExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.property === "border-shape") {
    if (decl.value === "none") return "Uses the normal rectangular border path.";
    if (decl.value.includes(",")) return "Draws the border between two explicit basic-shape paths.";
    return `Draws the border along the ${decl.value} basic shape.`;
  }

  if (isCornerShapeProperty(decl.property)) {
    if (decl.value.includes(" ")) return `Shapes ${humanizeProperty(decl.property)} with separate values for each affected corner.`;
    if (decl.value.startsWith("superellipse(")) return `Shapes ${humanizeProperty(decl.property)} with a custom superellipse curve.`;
    return `Shapes ${humanizeProperty(decl.property)} as ${decl.value}.`;
  }

  if (isCornerShorthandProperty(decl.property)) {
    if (decl.value.includes(" ")) return `Sets radius and corner shape together for ${humanizeProperty(decl.property)}.`;
    if (decl.value.startsWith("var(") || decl.value.endsWith("px") || decl.value.endsWith("rem") || decl.value.endsWith("%")) return `Sets the radius part of ${humanizeProperty(decl.property)} to ${decl.value}.`;
    return `Sets the shape part of ${humanizeProperty(decl.property)} to ${decl.value}.`;
  }

  if (isRadiusProperty(decl.property)) {
    if (decl.value === "0px") return `Removes rounding from ${humanizeProperty(decl.property)}.`;
    if (decl.value === "calc(infinity * 1px)") return `Rounds ${humanizeProperty(decl.property)} into a fully pill-like corner.`;
    if (decl.value.includes("/")) return `Rounds ${humanizeProperty(decl.property)} with separate horizontal and vertical radius values.`;
    if (decl.value.includes(" ")) return `Rounds ${humanizeProperty(decl.property)} with separate corner radius values.`;
    return `Rounds ${humanizeProperty(decl.property)} with ${decl.value}.`;
  }

  const gridRepeat = decl.value.match(/^repeat\((\d+),minmax\(0,1fr\)\)$/);
  if ((decl.property === "grid-template-columns" || decl.property === "grid-template-rows") && gridRepeat) {
    return `Creates ${gridRepeat[1]} equal grid tracks that can shrink to 0 and grow to 1fr.`;
  }

  if ((decl.property === "grid-template-columns" || decl.property === "grid-template-rows") && decl.value === "minmax(0, 1fr)") {
    return "Creates one flexible grid track that can shrink to 0 and grow to 1fr.";
  }

  if ((decl.property === "grid-template-columns" || decl.property === "grid-template-rows") && (decl.value === "none" || decl.value === "subgrid")) {
    return `Uses ${decl.value} for the explicit grid track list.`;
  }

  if (decl.property === "rotate") return `Rotates the element by ${decl.value}.`;

  const box = boxKeywordExplanation(decl.property, decl.value);
  if (box) return box;

  if (sizeProperties.has(decl.property)) {
    if (decl.value === "none" && decl.property.startsWith("max-")) return `Removes the upper limit for ${humanizeProperty(decl.property)}.`;
    if (decl.value === "auto") return `Lets the browser calculate ${humanizeProperty(decl.property)} automatically.`;
    if (decl.value === "100%") return `Makes ${humanizeProperty(decl.property)} fill the available parent size.`;
    if (decl.value === "min-content") return `Shrinks ${humanizeProperty(decl.property)} to the smallest content-based size.`;
    if (decl.value === "max-content") return `Expands ${humanizeProperty(decl.property)} to the preferred content size.`;
    if (decl.value === "fit-content") return `Fits ${humanizeProperty(decl.property)} to content while respecting available space.`;
    if (decl.value === "stretch") return `Stretches ${humanizeProperty(decl.property)} across the available space.`;
    if (/^\d+(?:d|l|s)?v[wh]$/.test(decl.value)) return `Sizes ${humanizeProperty(decl.property)} against the ${decl.value} viewport unit.`;
  }

  const customProperty = decl.value.match(/^var\((--[^),]+)(?:,[^)]+)?\)$/);
  if (customProperty) return `Uses the ${customProperty[1]} custom property as the ${humanizeProperty(decl.property)} value.`;

  return null;
}

const semanticExplainers: readonly SemanticExplainer[] = [
  foundationalExplanationFor,
  interfaceAndTypeExplanationFor,
  publishingAndLayoutExplanationFor,
  interactionAndSpeechExplanationFor,
  alignmentAndContainmentExplanationFor,
  typographyExplanationFor,
  wrappingAndGridExplanationFor,
  motionAndEffectsExplanationFor,
  scrollingAndSvgExplanationFor,
  flexAndPositioningExplanationFor,
  geometryAndFallbackExplanationFor,
];

function semanticExplanationFor(decl: CssLearningDeclaration): string | null {
  if (decl.value.endsWith("}")) {
    const normalized = semanticExplanationFor({ ...decl, value: decl.value.replace(/\}+$/, "") });
    if (normalized) return normalized;
  }

  for (const explain of semanticExplainers) {
    const explanation = explain(decl);
    if (explanation) return explanation;
  }

  return null;
}

function explainSingleDeclaration(decl: CssLearningDeclaration) {
  const semantic = semanticExplanationFor(decl);
  if (semantic) return `${semantic} Emits ${decl.property}: ${decl.value}.`;
  return `Sets ${decl.property} to ${decl.value}.`;
}

export function explainCssDeclarations(css: string) {
  const declarations = cssLearningDeclarations(css);
  if (declarations.length === 0) return "No CSS declarations are emitted for this token.";

  const publicDeclarations = declarations.filter((decl) => !decl.property.startsWith("--"));
  const helperDeclarations = declarations.filter((decl) => decl.property.startsWith("--"));

  if (publicDeclarations.length === 1) {
    const [decl] = publicDeclarations;
    return explainSingleDeclaration(decl);
  }

  if (publicDeclarations.length > 1) {
    const publicSummary = `Sets ${formatList(publicDeclarations.map((decl) => decl.property))} together.`;
    if (helperDeclarations.length === 0) return publicSummary;
    return `${publicSummary} Helper ${formatList(helperDeclarations.map((decl) => decl.property))} custom ${helperDeclarations.length === 1 ? "property supports" : "properties support"} the generated value.`;
  }

  if (helperDeclarations.length === 1) {
    const [decl] = helperDeclarations;
    return `Defines ${decl.property} as ${decl.value}.`;
  }

  return `Defines ${formatList(helperDeclarations.map((decl) => decl.property))} custom properties.`;
}
