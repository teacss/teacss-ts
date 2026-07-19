import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("aspect-ratio", () => {
  assertRule("aspect:square", "");

  assertRule("aspect-ratio:16/9", ".aspect-ratio\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:0/1", ".aspect-ratio\\:0\\/1{aspect-ratio:0/1;}");
  assertRule("aspect-ratio:auto", ".aspect-ratio\\:auto{aspect-ratio:auto;}");
  assertRule("aspect-ratio:square", ".aspect-ratio\\:square{aspect-ratio:1/1;}");
  assertRule("aspect-ratio:video", ".aspect-ratio\\:video{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:[auto_16/9]", ".aspect-ratio\\:\\[auto_16\\/9\\]{aspect-ratio:auto 16/9;}");
  assertRule("aspect-ratio:$x", ".aspect-ratio\\:\\$x{aspect-ratio:var(--x);}");
  assertRule("aspect-ratio:inherit", ".aspect-ratio\\:inherit{aspect-ratio:inherit;}");
  assertRule("aspect-ratio:garbage", "");
  assertRule("aspect-ratio:-1/2", "");
});

describe("object-fit and object-position utilities; the object shorthand is unsupported", () => {
  assertRule("object-fit:contain", ".object-fit\\:contain{object-fit:contain;}");
  assertRule("object-fit:cover", ".object-fit\\:cover{object-fit:cover;}");
  assertRule("object-fit:fill", ".object-fit\\:fill{object-fit:fill;}");
  assertRule("object-fit:none", ".object-fit\\:none{object-fit:none;}");
  assertRule("object-fit:scale-down", ".object-fit\\:scale-down{object-fit:scale-down;}");
  assertRule("object-fit:[cover_scale-down]", ".object-fit\\:\\[cover_scale-down\\]{object-fit:cover scale-down;}");

  assertRule("object-fit:inherit", ".object-fit\\:inherit{object-fit:inherit;}");
  assertRule("object-fit:initial", ".object-fit\\:initial{object-fit:initial;}");
  assertRule("object-fit:revert", ".object-fit\\:revert{object-fit:revert;}");
  assertRule("object-fit:revert-layer", ".object-fit\\:revert-layer{object-fit:revert-layer;}");
  assertRule("object-fit:unset", ".object-fit\\:unset{object-fit:unset;}");

  assertRule("object-fit:[cover]", ".object-fit\\:\\[cover\\]{object-fit:cover;}");
  assertRule("object-fit:$x", ".object-fit\\:\\$x{object-fit:var(--x);}");
  assertRule("object-fit:foo", "");

  assertRule("object-position:top", ".object-position\\:top{object-position:top;}");
  assertRule("object-position:bottom", ".object-position\\:bottom{object-position:bottom;}");
  assertRule("object-position:left", ".object-position\\:left{object-position:left;}");
  assertRule("object-position:right", ".object-position\\:right{object-position:right;}");
  assertRule("object-position:center", ".object-position\\:center{object-position:center;}");
  assertRule("object-position:top-left", ".object-position\\:top-left{object-position:top left;}");
  assertRule("object-position:top-right", ".object-position\\:top-right{object-position:top right;}");
  assertRule("object-position:bottom-left", ".object-position\\:bottom-left{object-position:bottom left;}");
  assertRule("object-position:bottom-right", ".object-position\\:bottom-right{object-position:bottom right;}");

  assertRule("object-position:[50%_50%]", ".object-position\\:\\[50\\%_50\\%\\]{object-position:50% 50%;}");
  assertRule("object-position:$x", ".object-position\\:\\$x{object-position:var(--x);}");
  assertRule("object-position:inherit", ".object-position\\:inherit{object-position:inherit;}");

  assertRule("object:cover", "");
});

describe("will-change", () => {
  assertRule("will-change:inherit", ".will-change\\:inherit{will-change:inherit;}");
  assertRule("will-change:initial", ".will-change\\:initial{will-change:initial;}");
  assertRule("will-change:revert", ".will-change\\:revert{will-change:revert;}");
  assertRule("will-change:revert-layer", ".will-change\\:revert-layer{will-change:revert-layer;}");
  assertRule("will-change:unset", ".will-change\\:unset{will-change:unset;}");
  assertRule("will-change:auto", ".will-change\\:auto{will-change:auto;}");
  assertRule("will-change:scroll", ".will-change\\:scroll{will-change:scroll;}");
  assertRule("will-change:contents", ".will-change\\:contents{will-change:contents;}");
  assertRule("will-change:transform", ".will-change\\:transform{will-change:transform;}");

  assertRule("will-change:scroll-position", ".will-change\\:scroll-position{will-change:scroll-position;}");
  assertRule("will-change:opacity", ".will-change\\:opacity{will-change:opacity;}");
  assertRule("will-change:top", ".will-change\\:top{will-change:top;}");
  assertRule("will-change:default", "");
  assertRule("will-change:none", "");
  assertRule("will-change:will-change", "");
  assertRule("will-change:None", "");
  assertRule("will-change:ALL", "");
  assertRule("will-change:Will-Change", "");

  assertRule("will-change:[transform,opacity]", ".will-change\\:\\[transform\\,opacity\\]{will-change:transform,opacity;}");
  assertRule("will-change:$x", ".will-change\\:\\$x{will-change:var(--x);}");
});

describe("text-rendering", () => {
  assertRule("text-rendering:auto", ".text-rendering\\:auto{text-rendering:auto;}");
  assertRule("text-rendering:optimizeSpeed", ".text-rendering\\:optimizeSpeed{text-rendering:optimizeSpeed;}");
  assertRule("text-rendering:optimizeLegibility", ".text-rendering\\:optimizeLegibility{text-rendering:optimizeLegibility;}");
  assertRule("text-rendering:geometricPrecision", ".text-rendering\\:geometricPrecision{text-rendering:geometricPrecision;}");

  assertRule("text-rendering:speed", "");
  assertRule("text-rendering:legibility", "");
  assertRule("text-rendering:precision", "");
  assertRule("text-rendering:inherit", ".text-rendering\\:inherit{text-rendering:inherit;}");

  assertRule("text-rendering:$x", ".text-rendering\\:\\$x{text-rendering:var(--x);}");
});

describe("image-rendering", () => {
  assertRule("image-rendering:auto", ".image-rendering\\:auto{image-rendering:auto;}");

  assertRule("image-rendering:edge", "");
  assertRule("image-rendering:crisp-edges", ".image-rendering\\:crisp-edges{image-rendering:crisp-edges;}");
  assertRule("image-rendering:pixelated", ".image-rendering\\:pixelated{image-rendering:pixelated;}");
  assertRule("image-rendering:smooth", ".image-rendering\\:smooth{image-rendering:smooth;}");
  assertRule("image-rendering:high-quality", ".image-rendering\\:high-quality{image-rendering:high-quality;}");

  assertRule("image-rendering:inherit", ".image-rendering\\:inherit{image-rendering:inherit;}");

  assertRule("image-rendering:$x", ".image-rendering\\:\\$x{image-rendering:var(--x);}");
});

describe("image-orientation", () => {
  assertRule("image-orientation:from-image", ".image-orientation\\:from-image{image-orientation:from-image;}");
  assertRule("image-orientation:none", ".image-orientation\\:none{image-orientation:none;}");
  assertRule("image-orientation:flip", ".image-orientation\\:flip{image-orientation:flip;}");
  assertRule("image-orientation:[90deg]", ".image-orientation\\:\\[90deg\\]{image-orientation:90deg;}");
  assertRule("image-orientation:[flip]", ".image-orientation\\:\\[flip\\]{image-orientation:flip;}");
  assertRule("image-orientation:[90deg_flip]", ".image-orientation\\:\\[90deg_flip\\]{image-orientation:90deg flip;}");
  assertRule("image-orientation:[flip_90deg]", ".image-orientation\\:\\[flip_90deg\\]{image-orientation:flip 90deg;}");
  assertRule("image-orientation:[.25turn]", ".image-orientation\\:\\[\\.25turn\\]{image-orientation:.25turn;}");
  assertRule("image-orientation:[calc(45deg_*_2)_flip]", ".image-orientation\\:\\[calc\\(45deg_\\*_2\\)_flip\\]{image-orientation:calc(45deg * 2) flip;}");
  assertRule("image-orientation:[abs(-45deg)]", ".image-orientation\\:\\[abs\\(-45deg\\)\\]{image-orientation:abs(-45deg);}");
  assertRule("image-orientation:[hypot(3deg,_4deg)]", ".image-orientation\\:\\[hypot\\(3deg\\,_4deg\\)\\]{image-orientation:hypot(3deg, 4deg);}");
  assertRule("image-orientation:[attr(data-angle_deg)]", ".image-orientation\\:\\[attr\\(data-angle_deg\\)\\]{image-orientation:attr(data-angle deg);}");
  assertRule("image-orientation:[attr(data-angle_type(<angle>))]", ".image-orientation\\:\\[attr\\(data-angle_type\\(\\<angle\\>\\)\\)\\]{image-orientation:attr(data-angle type(<angle>));}");
  assertRule("image-orientation:[var(--manual-orientation)]", ".image-orientation\\:\\[var\\(--manual-orientation\\)\\]{image-orientation:var(--manual-orientation);}");
  assertRule("image-orientation:[first-valid(90deg,_none)]", ".image-orientation\\:\\[first-valid\\(90deg\\,_none\\)\\]{image-orientation:first-valid(90deg, none);}");
  assertRule("image-orientation:[90deg_none]", "");
  assertRule("image-orientation:[90]", "");
  assertRule("image-orientation:[90px]", "");
  assertRule("image-orientation:[calc(1px)]", "");
  assertRule("image-orientation:[attr(data-angle_px)]", "");
  assertRule("image-orientation:[abs(-1px)]", "");
  assertRule("image-orientation:$x", ".image-orientation\\:\\$x{image-orientation:var(--x);}");
  assertRule("image-orientation:inherit", ".image-orientation\\:inherit{image-orientation:inherit;}");
  assertRule("image-orientation:initial", ".image-orientation\\:initial{image-orientation:initial;}");
  assertRule("image-orientation:revert", ".image-orientation\\:revert{image-orientation:revert;}");
  assertRule("image-orientation:revert-layer", ".image-orientation\\:revert-layer{image-orientation:revert-layer;}");
  assertRule("image-orientation:unset", ".image-orientation\\:unset{image-orientation:unset;}");
});

describe("image-resolution", () => {
  assertRule("image-resolution:from-image", ".image-resolution\\:from-image{image-resolution:from-image;}");
  assertRule("image-resolution:1dppx", ".image-resolution\\:1dppx{image-resolution:1dppx;}");
  assertRule("image-resolution:2dppx", ".image-resolution\\:2dppx{image-resolution:2dppx;}");
  assertRule("image-resolution:96dpi", ".image-resolution\\:96dpi{image-resolution:96dpi;}");
  assertRule("image-resolution:300dpi", ".image-resolution\\:300dpi{image-resolution:300dpi;}");
  assertRule("image-resolution:+96dpi", ".image-resolution\\:\\+96dpi{image-resolution:+96dpi;}");
  assertRule("image-resolution:1e2dpi", ".image-resolution\\:1e2dpi{image-resolution:1e2dpi;}");
  assertRule("image-resolution:118dpcm", ".image-resolution\\:118dpcm{image-resolution:118dpcm;}");
  assertRule("image-resolution:2x", ".image-resolution\\:2x{image-resolution:2x;}");
  assertRule("image-resolution:[from-image_300dpi]", ".image-resolution\\:\\[from-image_300dpi\\]{image-resolution:from-image 300dpi;}");
  assertRule("image-resolution:[from-image_snap]", ".image-resolution\\:\\[from-image_snap\\]{image-resolution:from-image snap;}");
  assertRule("image-resolution:[300dpi_snap]", ".image-resolution\\:\\[300dpi_snap\\]{image-resolution:300dpi snap;}");
  assertRule("image-resolution:$resolution", ".image-resolution\\:\\$resolution{image-resolution:var(--resolution);}");
  assertRule("image-resolution:inherit", ".image-resolution\\:inherit{image-resolution:inherit;}");
  assertRule("image-resolution:snap", "");
  assertRule("image-resolution:auto", "");
  assertRule("image-resolution:fast", "");
  assertRule("image-resolution:-1dppx", "");
});

describe("dynamic-range-limit", () => {
  assertRule("dynamic-range-limit:standard", ".dynamic-range-limit\\:standard{dynamic-range-limit:standard;}");
  assertRule("dynamic-range-limit:no-limit", ".dynamic-range-limit\\:no-limit{dynamic-range-limit:no-limit;}");
  assertRule("dynamic-range-limit:constrained", ".dynamic-range-limit\\:constrained{dynamic-range-limit:constrained;}");
  assertRule("dynamic-range-limit:inherit", ".dynamic-range-limit\\:inherit{dynamic-range-limit:inherit;}");
  assertRule("dynamic-range-limit:$hdr", ".dynamic-range-limit\\:\\$hdr{dynamic-range-limit:var(--hdr);}");
  assertRule("dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]", ".dynamic-range-limit\\:\\[dynamic-range-limit-mix\\(standard_40\\%\\,no-limit_60\\%\\)\\]{dynamic-range-limit:dynamic-range-limit-mix(standard 40%,no-limit 60%);}");
  assertRule("dynamic-range-limit:auto", "");
  assertRule("dynamic-range-limit:dynamic-range-limit-mix(standard_40%,no-limit_60%)", "");
});

describe("merge behavior", () => {
  assertMerge(["will-change:auto", "will-change:transform"], "will-change:transform");
  assertMerge(["text-rendering:auto", "text-rendering:optimizeLegibility"], "text-rendering:optimizeLegibility");
  assertMerge(["image-rendering:auto", "image-rendering:pixelated"], "image-rendering:pixelated");
  assertMerge(["image-orientation:none", "image-orientation:from-image"], "image-orientation:from-image");
  assertMerge(["image-resolution:from-image", "image-resolution:300dpi"], "image-resolution:300dpi");
  assertMerge(["dynamic-range-limit:standard", "dynamic-range-limit:constrained"], "dynamic-range-limit:constrained");

  assertMerge(["will-change:auto!", "will-change:transform"], "will-change:auto!");
  assertMerge(["will-change:auto@hover", "will-change:transform"], "will-change:auto@hover will-change:transform");
  assertMerge(["will-change:auto@hover", "will-change:transform@hover"], "will-change:transform@hover");
  assertMerge(["will-change:transform", "text-rendering:optimizeLegibility", "image-rendering:pixelated"], "will-change:transform text-rendering:optimizeLegibility image-rendering:pixelated");
});
