import { describe, expect, test } from "bun:test";
import tables from "../_vocab/tables.generated.json";
import { cssLearningDeclarations, explainCssDeclarations } from "./cssValueLearning";

type TokenRowsByProperty = Record<string, Record<string, { class: string; css: string }[]>>;

const propertyTables = tables as TokenRowsByProperty;

describe("cssLearningDeclarations", () => {
  test("parses minified CSS declarations into property/value pairs", () => {
    expect(cssLearningDeclarations("padding:var(--spacing-1x);color:red;")).toEqual([
      { property: "padding", value: "var(--spacing-1x)" },
      { property: "color", value: "red" },
    ]);
  });
});

describe("explainCssDeclarations", () => {
  test("falls back to emitted CSS when no value-specific explanation exists", () => {
    expect(explainCssDeclarations("unknown-prop:4;")).toBe("Sets unknown-prop to 4.");
  });

  test("explains spacing tokens by their design-token role", () => {
    expect(explainCssDeclarations("padding:var(--spacing-1x);")).toBe("Applies the 1x spacing token to padding. Emits padding: var(--spacing-1x).");
  });

  test("explains color tokens by their visual role", () => {
    expect(explainCssDeclarations("background-color:var(--color-red-500);")).toBe("Applies a design-system color token as the background color. Emits background-color: var(--color-red-500).");
  });

  test("explains common layout keywords by behavior", () => {
    expect(explainCssDeclarations("display:flex;")).toBe("Creates a flex container so its children can lay out along one axis. Emits display: flex.");
    expect(explainCssDeclarations("position:sticky;")).toBe("Keeps the element in normal flow until scrolling reaches an inset edge, then sticks there. Emits position: sticky.");
    expect(explainCssDeclarations("overflow:hidden;")).toBe("Clips overflowing content and hides scrollbars. Emits overflow: hidden.");
    expect(explainCssDeclarations("box-sizing:border-box;")).toBe("Includes padding and border inside the element's declared width and height. Emits box-sizing: border-box.");
  });

  test("explains composite helper-variable declarations by role", () => {
    expect(explainCssDeclarations("filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,);")).toBe("Composes the active filter utilities into one filter chain. Emits filter: var(--T-blur,) var(--T-brightness,) var(--T-contrast,).");
    expect(explainCssDeclarations("scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);")).toBe(
      "Combines scrollbar thumb and track color variables into one scrollbar-color declaration. Emits scrollbar-color: var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent).",
    );
    expect(explainCssDeclarations("background-image:linear-gradient(var(--T-bg-gradient-stops));")).toBe("Builds a linear gradient from the current gradient stop variables. Emits background-image: linear-gradient(var(--T-bg-gradient-stops)).");
  });

  test("explains common property families with predictable generated copy", () => {
    expect(explainCssDeclarations("width:var(--container-3c);")).toBe("Applies the 3c container size token to width. Emits width: var(--container-3c).");
    expect(explainCssDeclarations("opacity:50%;")).toBe("Makes the element 50% opaque. Emits opacity: 50%.");
    expect(explainCssDeclarations("cursor:pointer;")).toBe("Shows the pointer cursor to communicate pointer interaction. Emits cursor: pointer.");
    expect(explainCssDeclarations("border-style:dashed;")).toBe("Draws border lines with the dashed style. Emits border-style: dashed.");
    expect(explainCssDeclarations("background-clip:text;")).toBe("Clips the background painting area to the text shape. Emits background-clip: text.");
  });

  test("explains layout and interaction property families", () => {
    expect(explainCssDeclarations("mix-blend-mode:multiply;")).toBe("Blends the element with its backdrop using the multiply blend mode. Emits mix-blend-mode: multiply.");
    expect(explainCssDeclarations("scroll-snap-type:x mandatory;")).toBe("Controls scroll snapping with the x mandatory mode. Emits scroll-snap-type: x mandatory.");
    expect(explainCssDeclarations("font-weight:var(--font-weight-4x);")).toBe("Applies the 4x font weight token. Emits font-weight: var(--font-weight-4x).");
    expect(explainCssDeclarations("inset:calc(var(--spacing-2x) * -1);")).toBe("Applies the negative 2x spacing token to inset. Emits inset: calc(var(--spacing-2x) * -1).");
    expect(explainCssDeclarations("grid-template-columns:repeat(3,minmax(0,1fr));")).toBe("Creates 3 equal grid tracks that can shrink to 0 and grow to 1fr. Emits grid-template-columns: repeat(3,minmax(0,1fr)).");
    expect(explainCssDeclarations("justify-content:space-between;")).toBe("Uses space-between for justify content alignment. Emits justify-content: space-between.");
    expect(explainCssDeclarations("pointer-events:none;")).toBe("Controls hit testing with the none pointer-events mode. Emits pointer-events: none.");
  });

  test("explains typography and border property families", () => {
    expect(explainCssDeclarations("font-family:var(--font-family-sans);")).toBe("Applies the sans font family token. Emits font-family: var(--font-family-sans).");
    expect(explainCssDeclarations("line-height:var(--line-height-3x);")).toBe("Applies the 3x line-height token. Emits line-height: var(--line-height-3x).");
    expect(explainCssDeclarations("border-top-style:solid;")).toBe("Draws border lines with the solid style. Emits border-top-style: solid.");
    expect(explainCssDeclarations("text-decoration-line:underline;")).toBe("Draws the underline text decoration line. Emits text-decoration-line: underline.");
    expect(explainCssDeclarations("object-position:top left;")).toBe("Positions replaced content at top left inside its box. Emits object-position: top left.");
    expect(explainCssDeclarations("touch-action:pan-x;")).toBe("Allows touch behavior using pan-x. Emits touch-action: pan-x.");
  });

  test("explains generated token families beyond spacing and color", () => {
    expect(explainCssDeclarations("word-spacing:var(--word-spacing-2x);")).toBe("Applies the 2x word-spacing token. Emits word-spacing: var(--word-spacing-2x).");
    expect(explainCssDeclarations("border-radius:var(--radius-3x);")).toBe("Rounds border radius with the 3x radius token. Emits border-radius: var(--radius-3x).");
    expect(explainCssDeclarations("border-block-start-radius:var(--radius-2x);")).toBe("Rounds border block start radius with the 2x radius token. Emits border-block-start-radius: var(--radius-2x).");
    expect(explainCssDeclarations("border-top-radius:10px 20px/30px 40px;")).toBe("Rounds border top radius with separate horizontal and vertical radius values. Emits border-top-radius: 10px 20px/30px 40px.");
    expect(explainCssDeclarations("corner-shape:bevel;")).toBe("Shapes corner shape as bevel. Emits corner-shape: bevel.");
    expect(explainCssDeclarations("corner-top:10px bevel;")).toBe("Sets radius and corner shape together for corner top. Emits corner-top: 10px bevel.");
    expect(explainCssDeclarations("border-shape:circle(50%);")).toBe("Draws the border along the circle(50%) basic shape. Emits border-shape: circle(50%).");
    expect(explainCssDeclarations("text-shadow:var(--text-shadow-2x);")).toBe("Applies the 2x text-shadow token. Emits text-shadow: var(--text-shadow-2x).");
    expect(explainCssDeclarations("transition-timing-function:var(--timing-ease-in);")).toBe("Applies the ease-in timing-function token. Emits transition-timing-function: var(--timing-ease-in).");
  });

  test("explains high-volume typography, layout, and rendering keywords", () => {
    expect(explainCssDeclarations("font-variant-numeric:tabular-nums;")).toBe("Controls font variant numeric with tabular-nums. Emits font-variant-numeric: tabular-nums.");
    expect(explainCssDeclarations("background-position:top left;")).toBe("Positions the background position reference at top left. Emits background-position: top left.");
    expect(explainCssDeclarations("contain:layout;")).toBe("Limits layout, paint, style, or size effects with the layout containment mode. Emits contain: layout.");
    expect(explainCssDeclarations("vertical-align:middle;")).toBe("Aligns an inline or table-cell box to the middle vertical position. Emits vertical-align: middle.");
    expect(explainCssDeclarations("white-space:pre-wrap;")).toBe("Controls how spaces and line breaks collapse or wrap with pre-wrap. Emits white-space: pre-wrap.");
    expect(explainCssDeclarations("image-rendering:pixelated;")).toBe("Hints image scaling quality with pixelated. Emits image-rendering: pixelated.");
  });

  test("explains motion, border-image, and SVG stroke families", () => {
    expect(explainCssDeclarations("transition-duration:200ms;")).toBe("Runs the transition for 200ms. Emits transition-duration: 200ms.");
    expect(explainCssDeclarations("animation-delay:500ms;")).toBe("Waits 500ms before starting the animation. Emits animation-delay: 500ms.");
    expect(explainCssDeclarations("border-image-slice:30 fill;")).toBe("Controls border image slice with 30 fill. Emits border-image-slice: 30 fill.");
    expect(explainCssDeclarations("stroke-dasharray:4;")).toBe("Creates an SVG stroke dash pattern with 4. Emits stroke-dasharray: 4.");
  });

  test("explains remaining grid, containment, and text wrapping families", () => {
    expect(explainCssDeclarations("z-index:100;")).toBe("Controls stacking order with z-index 100. Emits z-index: 100.");
    expect(explainCssDeclarations("grid-auto-flow:row dense;")).toBe("Auto-places grid items using row dense flow. Emits grid-auto-flow: row dense.");
    expect(explainCssDeclarations("grid-column-start:span 2;")).toBe("Places the grid item grid column start line at span 2. Emits grid-column-start: span 2.");
    expect(explainCssDeclarations("contain-intrinsic-width:auto 300px;")).toBe("Provides auto 300px as the fallback intrinsic width. Emits contain-intrinsic-width: auto 300px.");
    expect(explainCssDeclarations("text-wrap:balance;")).toBe("Controls text wrapping quality with balance. Emits text-wrap: balance.");
    expect(explainCssDeclarations("tab-size:4;")).toBe("Renders tab characters with a 4 column advance. Emits tab-size: 4.");
  });

  test("explains selectable, transform, and generated content families", () => {
    expect(explainCssDeclarations("user-select:none;")).toBe("Controls text selection with none. Emits user-select: none.");
    expect(explainCssDeclarations("transform-box:fill-box;")).toBe("Uses fill-box as the transform reference box. Emits transform-box: fill-box.");
    expect(explainCssDeclarations("content:open-quote;")).toBe("Generates pseudo-element content using open-quote. Emits content: open-quote.");
    expect(explainCssDeclarations("font-synthesis:small-caps;")).toBe("Allows synthetic font features with small-caps. Emits font-synthesis: small-caps.");
    expect(explainCssDeclarations("background-size:cover;")).toBe("Scales the background image with cover. Emits background-size: cover.");
    expect(explainCssDeclarations("stroke-linejoin:round;")).toBe("Joins SVG stroke corners with round. Emits stroke-linejoin: round.");
  });

  test("explains motion path, mask, and timeline families", () => {
    expect(explainCssDeclarations("offset-path:ray(45deg);")).toBe("Places the element on a motion path defined by ray(45deg). Emits offset-path: ray(45deg).");
    expect(explainCssDeclarations("offset-distance:50%;")).toBe("Moves the element 50% along its motion path. Emits offset-distance: 50%.");
    expect(explainCssDeclarations("animation-name:spin;")).toBe("Controls animation name with spin. Emits animation-name: spin.");
    expect(explainCssDeclarations("animation-range-start:entry;")).toBe("Limits scroll-driven animation attachment with entry. Emits animation-range-start: entry.");
    expect(explainCssDeclarations("mask-composite:exclude;")).toBe("Combines mask layers with the exclude operator. Emits mask-composite: exclude.");
    expect(explainCssDeclarations("view-timeline-axis:block;")).toBe("Uses the block axis for the view timeline. Emits view-timeline-axis: block.");
  });

  test("explains advanced typography and SVG paint families", () => {
    expect(explainCssDeclarations("overflow-wrap:anywhere;")).toBe("Controls emergency word wrapping with anywhere. Emits overflow-wrap: anywhere.");
    expect(explainCssDeclarations("text-justify:inter-word;")).toBe("Controls justification spacing with inter-word. Emits text-justify: inter-word.");
    expect(explainCssDeclarations("font-feature-settings:liga 1;")).toBe("Controls low-level OpenType features with liga 1. Emits font-feature-settings: liga 1.");
    expect(explainCssDeclarations("-webkit-text-stroke:2px red;")).toBe("Draws text stroke with 2px red where supported. Emits -webkit-text-stroke: 2px red.");
    expect(explainCssDeclarations("clip-path:circle(50%);")).toBe("Clips the element to circle(50%). Emits clip-path: circle(50%).");
    expect(explainCssDeclarations("paint-order:stroke;")).toBe("Paints SVG fill, stroke, and markers in stroke order. Emits paint-order: stroke.");
  });

  test("explains core positioning, table, and flex basics", () => {
    expect(explainCssDeclarations("inset:auto;")).toBe("Offsets the positioned element's inset edge with auto. Emits inset: auto.");
    expect(explainCssDeclarations("anchor-name:--tooltip;")).toBe("Names an anchor positioning target as --tooltip. Emits anchor-name: --tooltip.");
    expect(explainCssDeclarations("content-visibility:auto;")).toBe("Controls whether the browser renders off-screen content with auto. Emits content-visibility: auto.");
    expect(explainCssDeclarations("border-collapse:collapse;")).toBe("Uses the collapse table border model. Emits border-collapse: collapse.");
    expect(explainCssDeclarations("flex:1 1 auto;")).toBe("Sets the flex grow, shrink, and basis shorthand to 1 1 auto. Emits flex: 1 1 auto.");
    expect(explainCssDeclarations("quotes:var(--q);")).toBe("Controls generated quote marks with var(--q). Emits quotes: var(--q).");
  });

  test("summarizes multi-declaration utilities without hiding helper variables", () => {
    expect(explainCssDeclarations("--T-space-x-reverse:0;margin-inline-start:calc(var(--spacing-2x) * calc(1 - var(--T-space-x-reverse)));margin-inline-end:calc(var(--spacing-2x) * var(--T-space-x-reverse));")).toBe(
      "Sets margin-inline-start and margin-inline-end together. Helper --T-space-x-reverse custom property supports the generated value.",
    );
  });

  test("explains helper-only utilities as custom property definitions", () => {
    expect(explainCssDeclarations("--T-gradient-from:red;")).toBe("Defines --T-gradient-from as red.");
  });

  test("explains every generated token without mechanical property-value fallback copy", () => {
    const generic: string[] = [];

    for (const [category, properties] of Object.entries(propertyTables)) {
      for (const [property, rows] of Object.entries(properties)) {
        for (const row of rows) {
          const explanation = explainCssDeclarations(row.css);
          if (/^Sets [\w-]+ to /.test(explanation)) generic.push(`${category}/${property}/${row.class}`);
        }
      }
    }

    expect(generic).toEqual([]);
  });
});
