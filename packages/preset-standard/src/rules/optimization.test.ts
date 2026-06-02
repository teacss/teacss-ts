import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("will-change", () => {
  assertRule("will-change:inherit", ".will-change\\:inherit{will-change:inherit;}");
  assertRule("will-change:initial", ".will-change\\:initial{will-change:initial;}");
  assertRule("will-change:revert", ".will-change\\:revert{will-change:revert;}");
  assertRule("will-change:revert-layer", ".will-change\\:revert-layer{will-change:revert-layer;}");
  assertRule("will-change:unset", ".will-change\\:unset{will-change:unset;}");
  assertRule("will-change:auto", ".will-change\\:auto{will-change:auto;}");
  assertRule("will-change:scroll", ".will-change\\:scroll{will-change:scroll-position;}");
  assertRule("will-change:contents", ".will-change\\:contents{will-change:contents;}");
  assertRule("will-change:transform", ".will-change\\:transform{will-change:transform;}");
  // bare <custom-ident> passthrough (property names + the canonical scroll-position)
  assertRule("will-change:scroll-position", ".will-change\\:scroll-position{will-change:scroll-position;}");
  assertRule("will-change:opacity", ".will-change\\:opacity{will-change:opacity;}");
  assertRule("will-change:top", ".will-change\\:top{will-change:top;}");
  // arbitrary (comma list) / css-var fallback
  assertRule("will-change:[transform,opacity]", ".will-change\\:\\[transform\\,opacity\\]{will-change:transform,opacity;}");
  assertRule("will-change:$x", ".will-change\\:\\$x{will-change:var(--x);}");
});

describe("contain", () => {
  assertRule("contain:inherit", ".contain\\:inherit{contain:inherit;}");
  assertRule("contain:initial", ".contain\\:initial{contain:initial;}");
  assertRule("contain:revert", ".contain\\:revert{contain:revert;}");
  assertRule("contain:revert-layer", ".contain\\:revert-layer{contain:revert-layer;}");
  assertRule("contain:unset", ".contain\\:unset{contain:unset;}");
  assertRule("contain:none", ".contain\\:none{contain:none;}");
  assertRule("contain:strict", ".contain\\:strict{contain:strict;}");
  assertRule("contain:content", ".contain\\:content{contain:content;}");
  assertRule("contain:size", ".contain\\:size{contain:size;}");
  assertRule("contain:inline-size", ".contain\\:inline-size{contain:inline-size;}");
  assertRule("contain:layout", ".contain\\:layout{contain:layout;}");
  assertRule("contain:style", ".contain\\:style{contain:style;}");
  assertRule("contain:paint", ".contain\\:paint{contain:paint;}");
  // arbitrary (multi-value) / css-var fallback
  assertRule("contain:[layout_paint]", ".contain\\:\\[layout_paint\\]{contain:layout paint;}");
  assertRule("contain:$x", ".contain\\:\\$x{contain:var(--x);}");
});

describe("text-rendering", () => {
  assertRule("text-rendering:auto", ".text-rendering\\:auto{text-rendering:auto;}");
  assertRule("text-rendering:optimizeSpeed", ".text-rendering\\:optimizeSpeed{text-rendering:optimizeSpeed;}");
  assertRule("text-rendering:optimizeLegibility", ".text-rendering\\:optimizeLegibility{text-rendering:optimizeLegibility;}");
  assertRule("text-rendering:geometricPrecision", ".text-rendering\\:geometricPrecision{text-rendering:geometricPrecision;}");
  // short aliases
  assertRule("text-rendering:speed", ".text-rendering\\:speed{text-rendering:optimizeSpeed;}");
  assertRule("text-rendering:legibility", ".text-rendering\\:legibility{text-rendering:optimizeLegibility;}");
  assertRule("text-rendering:precision", ".text-rendering\\:precision{text-rendering:geometricPrecision;}");
  assertRule("text-rendering:inherit", ".text-rendering\\:inherit{text-rendering:inherit;}");
  // arbitrary / css-var fallback
  assertRule("text-rendering:$x", ".text-rendering\\:\\$x{text-rendering:var(--x);}");
});

describe("image-rendering", () => {
  assertRule("image-rendering:auto", ".image-rendering\\:auto{image-rendering:auto;}");
  // `edge` is an alias for the standard `crisp-edges`
  assertRule("image-rendering:edge", ".image-rendering\\:edge{image-rendering:crisp-edges;}");
  assertRule("image-rendering:crisp-edges", ".image-rendering\\:crisp-edges{image-rendering:crisp-edges;}");
  assertRule("image-rendering:pixelated", ".image-rendering\\:pixelated{image-rendering:pixelated;}");
  assertRule("image-rendering:smooth", ".image-rendering\\:smooth{image-rendering:smooth;}");
  assertRule("image-rendering:high-quality", ".image-rendering\\:high-quality{image-rendering:high-quality;}");
  // global keyword
  assertRule("image-rendering:inherit", ".image-rendering\\:inherit{image-rendering:inherit;}");
  // arbitrary / css-var fallback
  assertRule("image-rendering:$x", ".image-rendering\\:\\$x{image-rendering:var(--x);}");
});

describe("font-smoothing", () => {
  // no standard property — emits the vendor-prefixed pair
  assertRule("font-smoothing:antialiased", ".font-smoothing\\:antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}");
  assertRule("font-smoothing:subpixel-antialiased", ".font-smoothing\\:subpixel-antialiased{-webkit-font-smoothing:auto;-moz-osx-font-smoothing:auto;}");
  // global keywords must NOT emit a bogus standard `font-smoothing` property
  assertRule("font-smoothing:inherit", "");
  assertRule("font-smoothing:initial", "");
});

describe("font-synthesis", () => {
  // W3C: none | [ weight || style || small-caps || position ]
  assertRule("font-synthesis:none", ".font-synthesis\\:none{font-synthesis:none;}");
  assertRule("font-synthesis:weight", ".font-synthesis\\:weight{font-synthesis:weight;}");
  assertRule("font-synthesis:style", ".font-synthesis\\:style{font-synthesis:style;}");
  assertRule("font-synthesis:small-caps", ".font-synthesis\\:small-caps{font-synthesis:small-caps;}");
  assertRule("font-synthesis:position", ".font-synthesis\\:position{font-synthesis:position;}");
  assertRule("font-synthesis:[weight_style]", ".font-synthesis\\:\\[weight_style\\]{font-synthesis:weight style;}"); // combination via arbitrary
  assertRule("font-synthesis:$x", ".font-synthesis\\:\\$x{font-synthesis:var(--x);}");
  assertRule("font-synthesis:inherit", ".font-synthesis\\:inherit{font-synthesis:inherit;}");
  assertRule("font-synthesis:unset", ".font-synthesis\\:unset{font-synthesis:unset;}");
});
