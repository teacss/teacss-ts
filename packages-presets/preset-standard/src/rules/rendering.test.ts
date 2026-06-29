import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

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

describe("image-orientation", () => {
  // W3C `from-image | none | [<angle>? flip?]`
  assertRule("image-orientation:from-image", ".image-orientation\\:from-image{image-orientation:from-image;}");
  assertRule("image-orientation:none", ".image-orientation\\:none{image-orientation:none;}");
  assertRule("image-orientation:[90deg]", ".image-orientation\\:\\[90deg\\]{image-orientation:90deg;}");
  assertRule("image-orientation:[flip]", ".image-orientation\\:\\[flip\\]{image-orientation:flip;}");
  assertRule("image-orientation:[90deg_flip]", ".image-orientation\\:\\[90deg_flip\\]{image-orientation:90deg flip;}");
  assertRule("image-orientation:$x", ".image-orientation\\:\\$x{image-orientation:var(--x);}");
  assertRule("image-orientation:inherit", ".image-orientation\\:inherit{image-orientation:inherit;}");
  assertRule("image-orientation:initial", ".image-orientation\\:initial{image-orientation:initial;}");
  assertRule("image-orientation:revert", ".image-orientation\\:revert{image-orientation:revert;}");
  assertRule("image-orientation:revert-layer", ".image-orientation\\:revert-layer{image-orientation:revert-layer;}");
  assertRule("image-orientation:unset", ".image-orientation\\:unset{image-orientation:unset;}");
});

describe("view-transition-name", () => {
  // W3C `none | <custom-ident>`; custom idents pass through
  assertRule("view-transition-name:none", ".view-transition-name\\:none{view-transition-name:none;}");
  assertRule("view-transition-name:header", ".view-transition-name\\:header{view-transition-name:header;}");
  assertRule("view-transition-name:[a]", ".view-transition-name\\:\\[a\\]{view-transition-name:a;}");
  assertRule("view-transition-name:$x", ".view-transition-name\\:\\$x{view-transition-name:var(--x);}");
  assertRule("view-transition-name:inherit", ".view-transition-name\\:inherit{view-transition-name:inherit;}");
  assertRule("view-transition-name:initial", ".view-transition-name\\:initial{view-transition-name:initial;}");
  assertRule("view-transition-name:revert", ".view-transition-name\\:revert{view-transition-name:revert;}");
  assertRule("view-transition-name:revert-layer", ".view-transition-name\\:revert-layer{view-transition-name:revert-layer;}");
  assertRule("view-transition-name:unset", ".view-transition-name\\:unset{view-transition-name:unset;}");
});

describe("merge behavior", () => {
  assertMerge(["will-change:auto", "will-change:transform"], "will-change:transform");
  assertMerge(["text-rendering:auto", "text-rendering:legibility"], "text-rendering:legibility");
  assertMerge(["image-rendering:auto", "image-rendering:pixelated"], "image-rendering:pixelated");
  assertMerge(["image-orientation:none", "image-orientation:[90deg]"], "image-orientation:[90deg]");
  assertMerge(["view-transition-name:none", "view-transition-name:header"], "view-transition-name:header");

  assertMerge(["will-change:auto!", "will-change:transform"], "will-change:auto!");
  assertMerge(["will-change:auto@hover", "will-change:transform"], "will-change:auto@hover will-change:transform");
  assertMerge(["will-change:auto@hover", "will-change:transform@hover"], "will-change:transform@hover");
  assertMerge(["will-change:transform", "text-rendering:legibility", "image-rendering:pixelated"], "will-change:transform text-rendering:legibility image-rendering:pixelated");
});
