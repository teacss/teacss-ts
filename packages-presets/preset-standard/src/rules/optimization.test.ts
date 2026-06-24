import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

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

// ── accessibility (merged in from the former accessibility.ts) ────────────────
describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:initial", ".forced-color-adjust\\:initial{forced-color-adjust:initial;}");
  assertRule("forced-color-adjust:revert", ".forced-color-adjust\\:revert{forced-color-adjust:revert;}");
  assertRule("forced-color-adjust:revert-layer", ".forced-color-adjust\\:revert-layer{forced-color-adjust:revert-layer;}");
  assertRule("forced-color-adjust:unset", ".forced-color-adjust\\:unset{forced-color-adjust:unset;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
  assertRule("forced-color-adjust:preserve-parent-color", ".forced-color-adjust\\:preserve-parent-color{forced-color-adjust:preserve-parent-color;}");
});

describe("screen reader", () => {
  // `screen-reader:` prefix removed — yields nothing for any value
  assertRule("screen-reader:only", "");
  assertRule("sr:only", ".sr\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("sr:visible", ".sr\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  // trailing `!` → !important on every declaration in the group
  assertRule("sr:only!", ".sr\\:only\\!{position:absolute !important;width:1px !important;height:1px !important;padding:0 !important;margin:-1px !important;overflow:hidden !important;clip:rect(0,0,0,0) !important;white-space:nowrap !important;border-width:0 !important;}");
  // only `only` / `visible` are valid → anything else produces nothing
  assertRule("sr:auto", "");
});
