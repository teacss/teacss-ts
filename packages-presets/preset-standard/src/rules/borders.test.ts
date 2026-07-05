import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("border bare width (1px + default-style var) — full + every direction", () => {
  assertRule("border", ".border{border-width:1px;border-style:var(--T-border-style, solid);}");

  assertRule("border-t", ".border-t{border-top-width:1px;border-top-style:var(--T-border-style, solid);}");
  assertRule("border-r", ".border-r{border-right-width:1px;border-right-style:var(--T-border-style, solid);}");
  assertRule("border-b", ".border-b{border-bottom-width:1px;border-bottom-style:var(--T-border-style, solid);}");
  assertRule("border-l", ".border-l{border-left-width:1px;border-left-style:var(--T-border-style, solid);}");

  assertRule("border-x", ".border-x{border-inline-width:1px;border-inline-style:var(--T-border-style, solid);}");
  assertRule("border-y", ".border-y{border-block-width:1px;border-block-style:var(--T-border-style, solid);}");

  assertRule("border-is", ".border-is{border-inline-start-width:1px;border-inline-start-style:var(--T-border-style, solid);}");
  assertRule("border-ie", ".border-ie{border-inline-end-width:1px;border-inline-end-style:var(--T-border-style, solid);}");
  assertRule("border-bs", ".border-bs{border-block-start-width:1px;border-block-start-style:var(--T-border-style, solid);}");
  assertRule("border-be", ".border-be{border-block-end-width:1px;border-block-end-style:var(--T-border-style, solid);}");

  assertRule("border-s", "");
  assertRule("border-e", "");

  assertRule("b", "");
  assertRule("b-y:2", "");

  assertMerge(["border", "border-x-width:2"], "border border-x-width:2");
  assertMerge(["border-x-width:2", "border"], "border");
  assertMerge(["border", "border-t-width:2"], "border border-t-width:2");
  assertMerge(["border-t-width:2", "border"], "border");
  assertMerge(["border", "border-is-width:2"], "border border-is-width:2");
  assertMerge(["border-is-width:2", "border"], "border");
  assertMerge(["border", "border-width:2"], "border-width:2");
  assertMerge(["border-width:2", "border"], "border");
  assertMerge(["border-t", "border-t-width:2"], "border-t-width:2");
  assertMerge(["border-t-width:2", "border-t"], "border-t");
  assertMerge(["border!", "border-t-width:2"], "border!");
  assertMerge(["border-t-width:2", "border!"], "border!");
  assertMerge(["border@hover", "border-t-width:2"], "border@hover border-t-width:2");
  assertMerge(["border-t-width:2@hover", "border@hover"], "border@hover");
  assertMerge(["border-style:dashed", "border"], "border-style:dashed border");
  assertMerge(["border-t-color:red-800", "border"], "border-t-color:red-800 border");
});

describe("border: shorthand escape — only []/$var/global resolve (v00.01, no value overload)", () => {
  assertRule("border:[1px_solid_red]", ".border\\:\\[1px_solid_red\\]{border:1px solid red;}");
  assertRule("border:[3px]", ".border\\:\\[3px\\]{border:3px;}");
  assertRule("border:$x", ".border\\:\\$x{border:var(--x);}");
  assertRule("border:inherit", ".border\\:inherit{border:inherit;}");
  assertRule("border:2", "");

  assertMerge(["border:[1px_solid_red]", "border-t-width:2"], "border:[1px_solid_red] border-t-width:2");
  assertMerge(["border-t-width:2", "border:[1px_solid_red]"], "border:[1px_solid_red]");
  assertMerge(["border:[1px_solid_red]", "border-x-color:blue"], "border:[1px_solid_red] border-x-color:blue");
  assertMerge(["border-x-color:blue", "border:[1px_solid_red]"], "border:[1px_solid_red]");
  assertMerge(["border:[1px_solid_red]", "border-y-style:dotted"], "border:[1px_solid_red] border-y-style:dotted");
  assertMerge(["border-y-style:dotted", "border:[1px_solid_red]"], "border:[1px_solid_red]");
  assertMerge(["border:[1px_solid_red]", "border:[2px_dashed_blue]"], "border:[2px_dashed_blue]");
  assertMerge(["border:[1px_solid_red]!", "border-t-color:blue-800"], "border:[1px_solid_red]!");
  assertMerge(["border-t-color:blue-800", "border:[1px_solid_red]!"], "border:[1px_solid_red]!");
  assertMerge(["border:[1px_solid_red]@hover", "border-t-color:blue-800"], "border:[1px_solid_red]@hover border-t-color:blue-800");
  assertMerge(["border-t-color:blue-800@hover", "border:[1px_solid_red]@hover"], "border:[1px_solid_red]@hover");
});

describe("border-<dir>: directional shorthand escape — only []/$var/global resolve (v00.01)", () => {
  assertRule("border-t:[2px_solid_red]", ".border-t\\:\\[2px_solid_red\\]{border-top:2px solid red;}");
  assertRule("border-r:[1px_dashed]", ".border-r\\:\\[1px_dashed\\]{border-right:1px dashed;}");
  assertRule("border-x:$x", ".border-x\\:\\$x{border-inline:var(--x);}");
  assertRule("border-y:inherit", ".border-y\\:inherit{border-block:inherit;}");
  assertRule("border-is:[2px]", ".border-is\\:\\[2px\\]{border-inline-start:2px;}");
  assertRule("border-ie:$x", ".border-ie\\:\\$x{border-inline-end:var(--x);}");
  assertRule("border-bs:[2px]", ".border-bs\\:\\[2px\\]{border-block-start:2px;}");
  assertRule("border-t:2", "");

  assertMerge(["border-t:[2px_solid_red]", "border-t-width:4"], "border-t:[2px_solid_red] border-t-width:4");
  assertMerge(["border-t-width:4", "border-t:[2px_solid_red]"], "border-t:[2px_solid_red]");
  assertMerge(["border-x:$x", "border-l-color:red-800"], "border-x:$x border-l-color:red-800");
  assertMerge(["border-l-color:red-800", "border-x:$x"], "border-x:$x");
  assertMerge(["border-y:inherit!", "border-t-style:dashed"], "border-y:inherit!");
  assertMerge(["border-t-style:dashed@hover", "border-y:inherit@hover"], "border-y:inherit@hover");
});

describe("border width/style/color explicit escapes — every direction", () => {
  assertRule("border-width:2", ".border-width\\:2{border-width:2px;border-style:var(--T-border-style, solid);}");
  assertRule("border-width:1x", ".border-width\\:1x{border-width:var(--spacing-1x);border-style:var(--T-border-style, solid);}");
  assertRule("border-width:[3px]", ".border-width\\:\\[3px\\]{border-width:3px;border-style:var(--T-border-style, solid);}");
  assertRule("border-width:$x", ".border-width\\:\\$x{border-width:var(--x);border-style:var(--T-border-style, solid);}");
  assertRule("border-width:inherit", ".border-width\\:inherit{border-width:inherit;border-style:var(--T-border-style, solid);}");
  assertRule("border-t-width:$x", ".border-t-width\\:\\$x{border-top-width:var(--x);border-top-style:var(--T-border-style, solid);}");
  assertRule("border-r-width:$x", ".border-r-width\\:\\$x{border-right-width:var(--x);border-right-style:var(--T-border-style, solid);}");
  assertRule("border-b-width:$x", ".border-b-width\\:\\$x{border-bottom-width:var(--x);border-bottom-style:var(--T-border-style, solid);}");
  assertRule("border-l-width:$x", ".border-l-width\\:\\$x{border-left-width:var(--x);border-left-style:var(--T-border-style, solid);}");
  assertRule("border-x-width:[2px]", ".border-x-width\\:\\[2px\\]{border-inline-width:2px;border-inline-style:var(--T-border-style, solid);}");
  assertRule("border-y-width:[2px]", ".border-y-width\\:\\[2px\\]{border-block-width:2px;border-block-style:var(--T-border-style, solid);}");
  assertRule("border-is-width:1x", ".border-is-width\\:1x{border-inline-start-width:var(--spacing-1x);border-inline-start-style:var(--T-border-style, solid);}");
  assertRule("border-ie-width:inherit", ".border-ie-width\\:inherit{border-inline-end-width:inherit;border-inline-end-style:var(--T-border-style, solid);}");
  assertRule("border-bs-width:$x", ".border-bs-width\\:\\$x{border-block-start-width:var(--x);border-block-start-style:var(--T-border-style, solid);}");
  assertRule("border-be-width:$x", ".border-be-width\\:\\$x{border-block-end-width:var(--x);border-block-end-style:var(--T-border-style, solid);}");
  assertRule("border-s-width:1x", "");
  assertRule("border-e-width:inherit", "");
  assertRule("border-t-style:dashed", ".border-t-style\\:dashed{--T-border-style:dashed;border-top-style:dashed;}");
  assertRule("border-x-style:$x", ".border-x-style\\:\\$x{--T-border-style:var(--x);border-inline-style:var(--x);}");
  assertRule("border-bs-style:dotted", ".border-bs-style\\:dotted{--T-border-style:dotted;border-block-start-style:dotted;}");
  assertRule("border-t-color:blue-800", ".border-t-color\\:blue-800{border-top-color:var(--color-blue-800);}");
  assertRule("border-x-color:blue", ".border-x-color\\:blue{border-inline-color:blue;}");
  assertRule("border-be-color:[#abc]", ".border-be-color\\:\\[\\#abc\\]{border-block-end-color:#abc;}");

  assertMerge(["border-width:1", "border-x-width:2"], "border-width:1 border-x-width:2");
  assertMerge(["border-x-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-width:1", "border-t-width:2"], "border-width:1 border-t-width:2");
  assertMerge(["border-t-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-width:1", "border-is-width:2"], "border-width:1 border-is-width:2");
  assertMerge(["border-is-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-x-width:1", "border-l-width:2"], "border-x-width:1 border-l-width:2");
  assertMerge(["border-l-width:2", "border-x-width:1"], "border-x-width:1");
  assertMerge(["border-y-width:1", "border-t-width:2"], "border-y-width:1 border-t-width:2");
  assertMerge(["border-t-width:2", "border-y-width:1"], "border-y-width:1");
  assertMerge(["border-width:1", "border-width:2"], "border-width:2");
  assertMerge(["border-width:1!", "border-t-width:2"], "border-width:1!");
  assertMerge(["border-t-width:2", "border-width:1!"], "border-width:1!");
  assertMerge(["border-width:1@hover", "border-t-width:2"], "border-width:1@hover border-t-width:2");
  assertMerge(["border-t-width:2@hover", "border-width:1@hover"], "border-width:1@hover");

  assertMerge(["border-style:solid", "border-x-style:dashed"], "border-style:solid border-x-style:dashed");
  assertMerge(["border-x-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-style:solid", "border-t-style:dashed"], "border-style:solid border-t-style:dashed");
  assertMerge(["border-t-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-style:solid", "border-bs-style:dashed"], "border-style:solid border-bs-style:dashed");
  assertMerge(["border-bs-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-style:solid", "border-style:dashed"], "border-style:dashed");
  assertMerge(["border-style:solid!", "border-t-style:dashed"], "border-style:solid!");
  assertMerge(["border-t-style:dashed@hover", "border-style:solid@hover"], "border-style:solid@hover");

  assertMerge(["border-color:red-800", "border-x-color:blue"], "border-color:red-800 border-x-color:blue");
  assertMerge(["border-x-color:blue", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-color:red-800", "border-t-color:blue-800"], "border-color:red-800 border-t-color:blue-800");
  assertMerge(["border-t-color:blue-800", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-color:red-800", "border-bs-color:blue-800"], "border-color:red-800 border-bs-color:blue-800");
  assertMerge(["border-bs-color:blue-800", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-color:red-800", "border-color:blue-800"], "border-color:blue-800");
  assertMerge(["border-color:red-800!", "border-t-color:blue-800"], "border-color:red-800!");
  assertMerge(["border-t-color:blue-800@hover", "border-color:red-800@hover"], "border-color:red-800@hover");
});

describe("border-color (full + directional, full color grammar)", () => {
  assertRule("border-color:red-800", ".border-color\\:red-800{border-color:var(--color-red-800);}");
  assertRule("border-color:red", ".border-color\\:red{border-color:red;}");
  assertRule("border-color:current", ".border-color\\:current{border-color:currentColor;}");
  assertRule("border-color:[#abc]", ".border-color\\:\\[\\#abc\\]{border-color:#abc;}");
  assertRule("border-color:$x", ".border-color\\:\\$x{border-color:var(--x);}");
  assertRule("border-color:red-800/50", ".border-color\\:red-800\\/50{border-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("border-t-color:blue-800", ".border-t-color\\:blue-800{border-top-color:var(--color-blue-800);}");
  assertRule("border-x-color:blue", ".border-x-color\\:blue{border-inline-color:blue;}");
});

describe("border-style (sets shared --T-border-style var + concrete style)", () => {
  assertRule("border-style:solid", ".border-style\\:solid{--T-border-style:solid;border-style:solid;}");
  assertRule("border-style:dashed", ".border-style\\:dashed{--T-border-style:dashed;border-style:dashed;}");
  assertRule("border-style:dotted", ".border-style\\:dotted{--T-border-style:dotted;border-style:dotted;}");
  assertRule("border-style:double", ".border-style\\:double{--T-border-style:double;border-style:double;}");
  assertRule("border-style:none", ".border-style\\:none{--T-border-style:none;border-style:none;}");
  assertRule("border-style:[dotted]", ".border-style\\:\\[dotted\\]{--T-border-style:dotted;border-style:dotted;}");
  assertRule("border-style:$x", ".border-style\\:\\$x{--T-border-style:var(--x);border-style:var(--x);}");
  assertRule("border-style:inherit", ".border-style\\:inherit{--T-border-style:inherit;border-style:inherit;}");
  assertRule("border-t-style:dashed", ".border-t-style\\:dashed{--T-border-style:dashed;border-top-style:dashed;}");
  assertRule("border-x-style:$x", ".border-x-style\\:\\$x{--T-border-style:var(--x);border-inline-style:var(--x);}");
});

describe("border-radius (rounded)", () => {
  assertRule("rounded", ".rounded{border-radius:0.25rem;}");
  assertRule("rd", "");
  assertRule("rounded:3x", ".rounded\\:3x{border-radius:var(--radius-3x);}");
  assertRule("rounded:full", ".rounded\\:full{border-radius:calc(infinity * 1px);}");
  assertRule("rounded:none", ".rounded\\:none{border-radius:0px;}");
  assertRule("rounded-t:2x", ".rounded-t\\:2x{border-top-left-radius:var(--radius-2x);border-top-right-radius:var(--radius-2x);}");
  assertRule("rounded-r:2x", ".rounded-r\\:2x{border-top-right-radius:var(--radius-2x);border-bottom-right-radius:var(--radius-2x);}");
  assertRule("rounded-b:2x", ".rounded-b\\:2x{border-bottom-left-radius:var(--radius-2x);border-bottom-right-radius:var(--radius-2x);}");
  assertRule("rounded-l:2x", ".rounded-l\\:2x{border-top-left-radius:var(--radius-2x);border-bottom-left-radius:var(--radius-2x);}");
  assertRule("rounded-tl:1x", ".rounded-tl\\:1x{border-top-left-radius:var(--radius-1x);}");
  assertRule("rounded-br:1x", ".rounded-br\\:1x{border-bottom-right-radius:var(--radius-1x);}");
  assertRule("rounded-bs:2x", ".rounded-bs\\:2x{border-start-start-radius:var(--radius-2x);border-start-end-radius:var(--radius-2x);}");
  assertRule("rounded-be:2x", ".rounded-be\\:2x{border-end-start-radius:var(--radius-2x);border-end-end-radius:var(--radius-2x);}");
  assertRule("rounded-is:2x", ".rounded-is\\:2x{border-end-start-radius:var(--radius-2x);border-start-start-radius:var(--radius-2x);}");
  assertRule("rounded-ie:2x", ".rounded-ie\\:2x{border-start-end-radius:var(--radius-2x);border-end-end-radius:var(--radius-2x);}");
  assertRule("rounded:[10px]", ".rounded\\:\\[10px\\]{border-radius:10px;}");
  assertRule("rounded:$x", ".rounded\\:\\$x{border-radius:var(--x);}");
  assertRule("rounded:1/2", ".rounded\\:1\\/2{border-radius:50%;}");
  assertRule("rounded:inherit", ".rounded\\:inherit{border-radius:inherit;}");
  assertRule("border-top-radius:2x", ".border-top-radius\\:2x{border-top-radius:var(--radius-2x);}");
  assertRule("border-right-radius:2x", ".border-right-radius\\:2x{border-right-radius:var(--radius-2x);}");
  assertRule("border-bottom-radius:2x", ".border-bottom-radius\\:2x{border-bottom-radius:var(--radius-2x);}");
  assertRule("border-left-radius:2x", ".border-left-radius\\:2x{border-left-radius:var(--radius-2x);}");
  assertRule("border-block-start-radius:2x", ".border-block-start-radius\\:2x{border-block-start-radius:var(--radius-2x);}");
  assertRule("border-block-end-radius:2x", ".border-block-end-radius\\:2x{border-block-end-radius:var(--radius-2x);}");
  assertRule("border-inline-start-radius:2x", ".border-inline-start-radius\\:2x{border-inline-start-radius:var(--radius-2x);}");
  assertRule("border-inline-end-radius:2x", ".border-inline-end-radius\\:2x{border-inline-end-radius:var(--radius-2x);}");
  assertRule("border-top-radius:[10px_20px]", ".border-top-radius\\:\\[10px_20px\\]{border-top-radius:10px 20px;}");
  assertRule("border-block-start-radius:[10px_20px/30px_40px]", ".border-block-start-radius\\:\\[10px_20px\\/30px_40px\\]{border-block-start-radius:10px 20px/30px 40px;}");
  assertRule("border-inline-start-radius:$edge-radius", ".border-inline-start-radius\\:\\$edge-radius{border-inline-start-radius:var(--edge-radius);}");
  assertRule("border-bottom-radius:inherit", ".border-bottom-radius\\:inherit{border-bottom-radius:inherit;}");

  assertMerge(["rounded:2x", "rounded-x:4x"], "rounded-x:4x");
  assertMerge(["rounded-x:4x", "rounded:2x"], "rounded:2x");
  assertMerge(["rounded:2x", "rounded-y:4x"], "rounded-y:4x");
  assertMerge(["rounded-y:4x", "rounded:2x"], "rounded:2x");
  assertMerge(["rounded:2x", "rounded-t:4x"], "rounded:2x rounded-t:4x");
  assertMerge(["rounded-t:4x", "rounded:2x"], "rounded:2x");
  assertMerge(["rounded:2x", "rounded-tl:4x"], "rounded:2x rounded-tl:4x");
  assertMerge(["rounded-tl:4x", "rounded:2x"], "rounded:2x");
  assertMerge(["rounded:2x", "rounded-lt:4x"], "rounded:2x rounded-lt:4x");
  assertMerge(["rounded-lt:4x", "rounded:2x"], "rounded:2x");
  assertMerge(["rounded:2x", "rounded-bs:4x"], "rounded:2x rounded-bs:4x");
  assertMerge(["rounded-bs:4x", "rounded:2x"], "rounded-bs:4x rounded:2x");
  assertMerge(["rounded:2x", "rounded-bs-is:4x"], "rounded:2x rounded-bs-is:4x");
  assertMerge(["rounded-bs-is:4x", "rounded:2x"], "rounded-bs-is:4x rounded:2x");
  assertRule("rounded-s:4x", "");
  assertRule("rounded-e:4x", "");
  assertRule("rounded-ss:4x", "");
  assertRule("rounded-se:4x", "");
  assertRule("rounded-es:4x", "");
  assertRule("rounded-ee:4x", "");
  assertMerge(["rounded-t:2x", "rounded-tl:4x"], "rounded-t:2x rounded-tl:4x");
  assertMerge(["rounded-tl:4x", "rounded-t:2x"], "rounded-t:2x");
  assertMerge(["rounded:2x", "rounded:4x"], "rounded:4x");
  assertMerge(["rounded:2x!", "rounded-t:4x"], "rounded:2x!");
  assertMerge(["rounded-t:4x", "rounded:2x!"], "rounded:2x!");
  assertMerge(["rounded:2x@hover", "rounded-t:4x"], "rounded:2x@hover rounded-t:4x");
  assertMerge(["rounded-t:4x@hover", "rounded:2x@hover"], "rounded:2x@hover");
  assertMerge(["border-top-radius:2x", "rounded-tl:4x"], "border-top-radius:2x rounded-tl:4x");
  assertMerge(["rounded-tl:4x", "border-top-radius:2x"], "border-top-radius:2x");
  assertMerge(["border-block-start-radius:2x", "rounded-bs-is:4x"], "border-block-start-radius:2x rounded-bs-is:4x");
  assertMerge(["rounded-bs-is:4x", "border-block-start-radius:2x"], "border-block-start-radius:2x");
});

describe("CSS Borders 4 corner shape, corner, and border-shape", () => {
  assertRule("corner-shape:bevel", ".corner-shape\\:bevel{corner-shape:bevel;}");
  assertRule("corner-shape:[round_scoop_bevel_notch]", ".corner-shape\\:\\[round_scoop_bevel_notch\\]{corner-shape:round scoop bevel notch;}");
  assertRule("corner-top-shape:scoop", ".corner-top-shape\\:scoop{corner-top-shape:scoop;}");
  assertRule("corner-right-shape:[round_bevel]", ".corner-right-shape\\:\\[round_bevel\\]{corner-right-shape:round bevel;}");
  assertRule("corner-block-start-shape:notch", ".corner-block-start-shape\\:notch{corner-block-start-shape:notch;}");
  assertRule("corner-inline-end-shape:[squircle_square]", ".corner-inline-end-shape\\:\\[squircle_square\\]{corner-inline-end-shape:squircle square;}");
  assertRule("corner-top-left-shape:superellipse(2)", ".corner-top-left-shape\\:superellipse\\(2\\){corner-top-left-shape:superellipse(2);}");
  assertRule("corner-bottom-right-shape:[superellipse(-1)]", ".corner-bottom-right-shape\\:\\[superellipse\\(-1\\)\\]{corner-bottom-right-shape:superellipse(-1);}");
  assertRule("corner-start-start-shape:$cornerShape", ".corner-start-start-shape\\:\\$cornerShape{corner-start-start-shape:var(--cornerShape);}");
  assertRule("corner-end-end-shape:inherit", ".corner-end-end-shape\\:inherit{corner-end-end-shape:inherit;}");
  assertRule("corner-top-left-shape:none", "");

  assertRule("corner:2x", ".corner\\:2x{corner:var(--radius-2x);}");
  assertRule("corner:bevel", ".corner\\:bevel{corner:bevel;}");
  assertRule("corner:[10px_bevel]", ".corner\\:\\[10px_bevel\\]{corner:10px bevel;}");
  assertRule("corner:inherit", ".corner\\:inherit{corner:inherit;}");
  assertRule("corner-top:[10px_20px_scoop_notch]", ".corner-top\\:\\[10px_20px_scoop_notch\\]{corner-top:10px 20px scoop notch;}");
  assertRule("corner-inline-start:2x", ".corner-inline-start\\:2x{corner-inline-start:var(--radius-2x);}");
  assertRule("corner-start-end:[12px_superellipse(2)]", ".corner-start-end\\:\\[12px_superellipse\\(2\\)\\]{corner-start-end:12px superellipse(2);}");
  assertRule("corner-bottom-left:$corner", ".corner-bottom-left\\:\\$corner{corner-bottom-left:var(--corner);}");
  assertRule("corner-top-left:none", ".corner-top-left\\:none{corner-top-left:0px;}");

  assertRule("border-shape:none", ".border-shape\\:none{border-shape:none;}");
  assertRule("border-shape:[circle(50%)]", ".border-shape\\:\\[circle\\(50\\%\\)\\]{border-shape:circle(50%);}");
  assertRule("border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]", ".border-shape\\:\\[circle\\(50\\%\\)_padding-box\\,_inset\\(10\\%\\)_content-box\\]{border-shape:circle(50%) padding-box, inset(10%) content-box;}");
  assertRule("border-shape:$shape", ".border-shape\\:\\$shape{border-shape:var(--shape);}");
  assertRule("border-shape:inherit", ".border-shape\\:inherit{border-shape:inherit;}");
  assertRule("border-shape:circle(50%)", "");

  assertMerge(["corner-top-shape:bevel", "corner-top-left-shape:scoop"], "corner-top-shape:bevel corner-top-left-shape:scoop");
  assertMerge(["corner-top-left-shape:scoop", "corner-top-shape:bevel"], "corner-top-shape:bevel");
  assertMerge(["corner-top:2x", "corner-top-left-shape:scoop"], "corner-top:2x corner-top-left-shape:scoop");
  assertMerge(["corner-top-left-shape:scoop", "corner-top:2x"], "corner-top:2x");
  assertMerge(["corner-top-left:2x", "corner-top-left-shape:bevel"], "corner-top-left:2x corner-top-left-shape:bevel");
  assertMerge(["corner-top-left-shape:bevel", "corner-top-left:2x"], "corner-top-left:2x");
  assertMerge(["corner-top-left:bevel", "rounded-tl:2x"], "corner-top-left:bevel rounded-tl:2x");
  assertMerge(["rounded-tl:2x", "corner-top-left:bevel"], "corner-top-left:bevel");
  assertMerge(["corner-top-left:2x", "corner-shape:bevel"], "corner-top-left:2x corner-shape:bevel");
  assertMerge(["corner-shape:bevel", "corner-top-left:2x"], "corner-shape:bevel corner-top-left:2x");
  assertMerge(["border-shape:none", "border-shape:[circle(50%)]"], "border-shape:[circle(50%)]");
});

describe("outline (--T-outline-style mechanism, no value overload — v00.01)", () => {
  assertRule("outline", ".outline{outline-width:1px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline:[2px_solid_red]", ".outline\\:\\[2px_solid_red\\]{outline:2px solid red;}");
  assertRule("outline:[2px]", ".outline\\:\\[2px\\]{outline:2px;}");
  assertRule("outline:$x", ".outline\\:\\$x{outline:var(--x);}");
  assertRule("outline:inherit", ".outline\\:inherit{outline:inherit;}");
  assertRule("outline:2", "");

  assertMerge(["outline:[1px_solid_red]", "outline-width:2"], "outline:[1px_solid_red] outline-width:2");
  assertMerge(["outline-width:2", "outline:[1px_solid_red]"], "outline:[1px_solid_red]");
  assertMerge(["outline:[1px_solid_red]", "outline-style:dashed"], "outline:[1px_solid_red] outline-style:dashed");
  assertMerge(["outline-style:dashed", "outline:[1px_solid_red]"], "outline:[1px_solid_red]");
  assertMerge(["outline:[1px_solid_red]", "outline-color:red-800"], "outline:[1px_solid_red] outline-color:red-800");
  assertMerge(["outline-color:red-800", "outline:[1px_solid_red]"], "outline:[1px_solid_red]");
  assertMerge(["outline", "outline-width:2"], "outline-width:2");
  assertMerge(["outline-width:2", "outline"], "outline");
  assertMerge(["outline-color:red-800", "outline"], "outline-color:red-800 outline");
  assertMerge(["outline:[1px_solid_red]!", "outline-color:red-800"], "outline:[1px_solid_red]!");
  assertMerge(["outline-color:red-800@hover", "outline:[1px_solid_red]@hover"], "outline:[1px_solid_red]@hover");
});

describe("outline-width / -offset / -color / -style longhands (--T-outline-style)", () => {
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:thin", ".outline-width\\:thin{outline-width:thin;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:medium", ".outline-width\\:medium{outline-width:medium;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:thick", ".outline-width\\:thick{outline-width:thick;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:[3px]", ".outline-width\\:\\[3px\\]{outline-width:3px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:$x", ".outline-width\\:\\$x{outline-width:var(--x);outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:inherit", ".outline-width\\:inherit{outline-width:inherit;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-offset:[2px]", ".outline-offset\\:\\[2px\\]{outline-offset:2px;}");
  assertRule("outline-color:red-800", ".outline-color\\:red-800{outline-color:var(--color-red-800);}");
  assertRule("outline-color:current", ".outline-color\\:current{outline-color:currentColor;}");
  assertRule("outline-color:$x", ".outline-color\\:\\$x{outline-color:var(--x);}");
  assertRule("outline-color:auto", ".outline-color\\:auto{outline-color:auto;}");
  assertRule("outline-color:invert", ".outline-color\\:invert{outline-color:invert;}");
  assertRule("outline-style:solid", ".outline-style\\:solid{--T-outline-style:solid;outline-style:solid;}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:auto", ".outline-style\\:auto{--T-outline-style:auto;outline-style:auto;}");
  assertRule("outline-style:[dashed]", ".outline-style\\:\\[dashed\\]{--T-outline-style:dashed;outline-style:dashed;}");
  assertRule("outline-style:$x", ".outline-style\\:\\$x{--T-outline-style:var(--x);outline-style:var(--x);}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{--T-outline-style:inherit;outline-style:inherit;}");
  assertRule("outline-style:hidden", "");

  assertMerge(["outline-width:1", "outline-width:2"], "outline-width:2");
  assertMerge(["outline-style:solid", "outline-style:dashed"], "outline-style:dashed");
  assertMerge(["outline-color:red-800", "outline-color:blue-800"], "outline-color:blue-800");
  assertMerge(["outline-width:1!", "outline-width:2"], "outline-width:1!");
  assertMerge(["outline-style:solid@hover", "outline-style:dashed"], "outline-style:solid@hover outline-style:dashed");
  assertMerge(["outline-style:solid@hover", "outline-style:dashed@hover"], "outline-style:dashed@hover");
});

describe("divide-x / divide-y: bare 1px only — no value overload (v00.01)", () => {
  assertRule("divide-x", ":where(.divide-x>:not(:last-child)){border-left-width:1px;border-right-width:1px;}");
  assertRule("divide-y", ":where(.divide-y>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-x:2", "");

  assertMerge(["divide-x", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-x-width:2", "divide-x"], "divide-x");
  assertMerge(["divide-y", "divide-y-width:2"], "divide-y-width:2");
  assertMerge(["divide-y-width:2", "divide-y"], "divide-y");
  assertMerge(["divide-x!", "divide-x-width:2"], "divide-x!");
  assertMerge(["divide-x@hover", "divide-x-width:2"], "divide-x@hover divide-x-width:2");
  assertMerge(["divide-x-width:2@hover", "divide-x@hover"], "divide-x@hover");
});

describe("divide escapes: axis width + all-edges color / style", () => {
  assertRule("divide-x-width:2", ":where(.divide-x-width\\:2>:not(:last-child)){border-left-width:2px;border-right-width:2px;}");
  assertRule("divide-x-width:[3px]", ":where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){border-left-width:3px;border-right-width:3px;}");
  assertRule("divide-x-width:$x", ":where(.divide-x-width\\:\\$x>:not(:last-child)){border-left-width:var(--x);border-right-width:var(--x);}");
  assertRule("divide-y-width:1", ":where(.divide-y-width\\:1>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-x-width:0", ":where(.divide-x-width\\:0>:not(:last-child)){border-left-width:0px;border-right-width:0px;}");
  assertRule("divide-color:red-800", ":where(.divide-color\\:red-800>:not(:last-child)){border-color:var(--color-red-800);}");
  assertRule("divide-color:current", ":where(.divide-color\\:current>:not(:last-child)){border-color:currentColor;}");
  assertRule("divide-color:$x", ":where(.divide-color\\:\\$x>:not(:last-child)){border-color:var(--x);}");
  assertRule("divide-style:dashed", ":where(.divide-style\\:dashed>:not(:last-child)){border-style:dashed;}");
  assertRule("divide-style:dotted", ":where(.divide-style\\:dotted>:not(:last-child)){border-style:dotted;}");

  assertMerge(["divide-x-width:1", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-y-width:1", "divide-y-width:2"], "divide-y-width:2");
  assertMerge(["divide-x-width:1", "divide-y-width:2"], "divide-x-width:1 divide-y-width:2");
  assertMerge(["divide-x-width:1!", "divide-x-width:2"], "divide-x-width:1!");
  assertMerge(["divide-y-width:1@hover", "divide-y-width:2"], "divide-y-width:1@hover divide-y-width:2");
  assertMerge(["divide-y-width:1@hover", "divide-y-width:2@hover"], "divide-y-width:2@hover");
});

describe("border-image (source / slice / width / outset / repeat + shorthand)", () => {
  assertRule("border-image-source:none", ".border-image-source\\:none{border-image-source:none;}");
  assertRule("border-image-source:[url(b.png)]", ".border-image-source\\:\\[url\\(b\\.png\\)\\]{border-image-source:url(b.png);}");
  assertRule("border-image-slice:30", ".border-image-slice\\:30{border-image-slice:30;}");
  assertRule("border-image-slice:[30%_fill]", ".border-image-slice\\:\\[30\\%_fill\\]{border-image-slice:30% fill;}");
  assertRule("border-image-width:3", ".border-image-width\\:3{border-image-width:3;}");
  assertRule("border-image-outset:[2]", ".border-image-outset\\:\\[2\\]{border-image-outset:2;}");
  assertRule("border-repeat:round", ".border-repeat\\:round{border-image-repeat:round;}");
  assertRule("border-repeat:stretch", ".border-repeat\\:stretch{border-image-repeat:stretch;}");
  assertRule("border-repeat:space", ".border-repeat\\:space{border-image-repeat:space;}");
  assertRule("border-repeat:[stretch_round]", ".border-repeat\\:\\[stretch_round\\]{border-image-repeat:stretch round;}");
  assertRule("border-repeat:$x", ".border-repeat\\:\\$x{border-image-repeat:var(--x);}");
  assertRule("border-repeat:inherit", ".border-repeat\\:inherit{border-image-repeat:inherit;}");
  assertRule("border-repeat:foo", "");
  assertRule("border-image-repeat:round", "");
  assertRule("border-image:[url(b.png)_30_round]", ".border-image\\:\\[url\\(b\\.png\\)_30_round\\]{border-image:url(b.png) 30 round;}");

  assertMerge(["border-image:[url(border.png)_30]", "border-image-source:none"], "border-image:[url(border.png)_30] border-image-source:none");
  assertMerge(["border-image-source:none", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(border.png)_30]", "border-image-slice:30"], "border-image:[url(border.png)_30] border-image-slice:30");
  assertMerge(["border-image-slice:30", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(border.png)_30]", "border-repeat:round"], "border-image:[url(border.png)_30] border-repeat:round");
  assertMerge(["border-repeat:round", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(a.png)_20]", "border-image:[url(b.png)_30]"], "border-image:[url(b.png)_30]");
  assertMerge(["border-image-source:none", "border-image-source:[url(b.png)]"], "border-image-source:[url(b.png)]");
  assertMerge(["border-repeat:round", "border-repeat:stretch"], "border-repeat:stretch");
  assertMerge(["border-image:[url(border.png)_30]!", "border-repeat:round"], "border-image:[url(border.png)_30]!");
  assertMerge(["border-repeat:round@hover", "border-image:[url(border.png)_30]@hover"], "border-image:[url(border.png)_30]@hover");
});

const FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const STOPS = `var(--T-border-gradient-via-stops, ${FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const VIA_STOPS = `${FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

describe("border-conic — every scenario", () => {
  assertRule("border-conic", ".border-conic{border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-conic:0", ".border-conic\\:0{--T-border-gradient-position:from 0deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:90", ".border-conic\\:90{--T-border-gradient-position:from 90deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:-45", ".border-conic\\:-45{--T-border-gradient-position:from -45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:45deg", ".border-conic\\:45deg{--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:-45deg", ".border-conic\\:-45deg{--T-border-gradient-position:from -45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:0.5turn", ".border-conic\\:0\\.5turn{--T-border-gradient-position:from 0.5turn;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:1.5rad", ".border-conic\\:1\\.5rad{--T-border-gradient-position:from 1.5rad;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:100grad", ".border-conic\\:100grad{--T-border-gradient-position:from 100grad;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-conic-at:center", ".border-conic-at\\:center{--T-border-gradient-at:at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:top", ".border-conic-at\\:top{--T-border-gradient-at:at top;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:bottom", ".border-conic-at\\:bottom{--T-border-gradient-at:at bottom;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:left", ".border-conic-at\\:left{--T-border-gradient-at:at left;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:right", ".border-conic-at\\:right{--T-border-gradient-at:at right;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:top-left", ".border-conic-at\\:top-left{--T-border-gradient-at:at top left;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:top-right", ".border-conic-at\\:top-right{--T-border-gradient-at:at top right;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:bottom-left", ".border-conic-at\\:bottom-left{--T-border-gradient-at:at bottom left;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:bottom-right", ".border-conic-at\\:bottom-right{--T-border-gradient-at:at bottom right;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:[10px_20px]", ".border-conic-at\\:\\[10px_20px\\]{--T-border-gradient-at:at 10px 20px;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:left-10px-top-20px", ".border-conic-at\\:left-10px-top-20px{--T-border-gradient-at:at left 10px top 20px;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:$x", ".border-conic-at\\:\\$x{--T-border-gradient-at:at var(--x);border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:foo-bar", "");

  assertRule("border-conic:[from_45deg]", ".border-conic\\:\\[from_45deg\\]{--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:[from_45deg_at_center]", ".border-conic\\:\\[from_45deg_at_center\\]{--T-border-gradient-position:from 45deg at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-conic:oklch", ".border-conic\\:oklch{--T-border-gradient-interp:in oklch;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:longer", ".border-conic\\:longer{--T-border-gradient-interp:in oklch longer hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:hsl-shorter", ".border-conic\\:hsl-shorter{--T-border-gradient-interp:in hsl shorter hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic:srgb-linear", ".border-conic\\:srgb-linear{--T-border-gradient-interp:in srgb-linear;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-conic:90/oklch", ".border-conic\\:90\\/oklch{--T-border-gradient-position:from 90deg;--T-border-gradient-interp:in oklch;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-conic-at:center/hsl", ".border-conic-at\\:center\\/hsl{--T-border-gradient-at:at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in hsl;}");
  assertRule("border-conic:[from_45deg_at_center]/longer", ".border-conic\\:\\[from_45deg_at_center\\]\\/longer{--T-border-gradient-position:from 45deg at center;--T-border-gradient-interp:in oklch longer hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-conic:/oklch", "");
});

describe("border-linear — every scenario", () => {
  assertRule("border-linear", ".border-linear{border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-linear:0", ".border-linear\\:0{--T-border-gradient-position:0deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:45", ".border-linear\\:45{--T-border-gradient-position:45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:45.5", ".border-linear\\:45\\.5{--T-border-gradient-position:45.5deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:-45", ".border-linear\\:-45{--T-border-gradient-position:-45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:30deg", ".border-linear\\:30deg{--T-border-gradient-position:30deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:-30deg", ".border-linear\\:-30deg{--T-border-gradient-position:-30deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:0.5turn", ".border-linear\\:0\\.5turn{--T-border-gradient-position:0.5turn;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:-0.5turn", ".border-linear\\:-0\\.5turn{--T-border-gradient-position:-0.5turn;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:1.5rad", ".border-linear\\:1\\.5rad{--T-border-gradient-position:1.5rad;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:100grad", ".border-linear\\:100grad{--T-border-gradient-position:100grad;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:[0.5turn]", ".border-linear\\:\\[0\\.5turn\\]{--T-border-gradient-position:0.5turn;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:[30deg]", ".border-linear\\:\\[30deg\\]{--T-border-gradient-position:30deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-linear-to:top", ".border-linear-to\\:top{--T-border-gradient-position:to top;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:bottom", ".border-linear-to\\:bottom{--T-border-gradient-position:to bottom;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:left", ".border-linear-to\\:left{--T-border-gradient-position:to left;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:right", ".border-linear-to\\:right{--T-border-gradient-position:to right;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:top-right", ".border-linear-to\\:top-right{--T-border-gradient-position:to top right;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:top-left", ".border-linear-to\\:top-left{--T-border-gradient-position:to top left;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:bottom-right", ".border-linear-to\\:bottom-right{--T-border-gradient-position:to bottom right;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:bottom-left", ".border-linear-to\\:bottom-left{--T-border-gradient-position:to bottom left;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:left-top", ".border-linear-to\\:left-top{--T-border-gradient-position:to left top;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:[10deg]", ".border-linear-to\\:\\[10deg\\]{--T-border-gradient-position:to 10deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:$x", ".border-linear-to\\:\\$x{--T-border-gradient-position:to var(--x);border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:foo-bar", "");

  assertRule("border-linear:oklch", ".border-linear\\:oklch{--T-border-gradient-interp:in oklch;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:srgb", ".border-linear\\:srgb{--T-border-gradient-interp:in srgb;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:hsl", ".border-linear\\:hsl{--T-border-gradient-interp:in hsl;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:longer", ".border-linear\\:longer{--T-border-gradient-interp:in oklch longer hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:shorter", ".border-linear\\:shorter{--T-border-gradient-interp:in oklch shorter hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:increasing", ".border-linear\\:increasing{--T-border-gradient-interp:in oklch increasing hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:decreasing", ".border-linear\\:decreasing{--T-border-gradient-interp:in oklch decreasing hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:oklch-longer", ".border-linear\\:oklch-longer{--T-border-gradient-interp:in oklch longer hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:hsl-shorter", ".border-linear\\:hsl-shorter{--T-border-gradient-interp:in hsl shorter hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:srgb-linear", ".border-linear\\:srgb-linear{--T-border-gradient-interp:in srgb-linear;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:display-p3", ".border-linear\\:display-p3{--T-border-gradient-interp:in display-p3;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:rec2020", ".border-linear\\:rec2020{--T-border-gradient-interp:in rec2020;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:foo", "");
  assertRule("border-linear-to:top/[in_oklch_longer_hue]", ".border-linear-to\\:top\\/\\[in_oklch_longer_hue\\]{--T-border-gradient-position:to top;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in oklch longer hue;}");

  assertRule("border-linear:45/oklch", ".border-linear\\:45\\/oklch{--T-border-gradient-position:45deg;--T-border-gradient-interp:in oklch;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:30deg/longer", ".border-linear\\:30deg\\/longer{--T-border-gradient-position:30deg;--T-border-gradient-interp:in oklch longer hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:top/longer", ".border-linear-to\\:top\\/longer{--T-border-gradient-position:to top;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in oklch longer hue;}");
  assertRule("border-linear-to:right/hsl", ".border-linear-to\\:right\\/hsl{--T-border-gradient-position:to right;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in hsl;}");
  assertRule("border-linear:[0.5turn]/hsl-shorter", ".border-linear\\:\\[0\\.5turn\\]\\/hsl-shorter{--T-border-gradient-position:0.5turn;--T-border-gradient-interp:in hsl shorter hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-linear:/oklch", "");
});

describe("border-radial — every scenario", () => {
  assertRule("border-radial", ".border-radial{border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial:circle", ".border-radial\\:circle{--T-border-gradient-shape:circle;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:ellipse", ".border-radial\\:ellipse{--T-border-gradient-shape:ellipse;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial:closest-side", ".border-radial\\:closest-side{--T-border-gradient-size:closest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:closest-corner", ".border-radial\\:closest-corner{--T-border-gradient-size:closest-corner;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:farthest-side", ".border-radial\\:farthest-side{--T-border-gradient-size:farthest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:farthest-corner", ".border-radial\\:farthest-corner{--T-border-gradient-size:farthest-corner;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial-at:center", ".border-radial-at\\:center{--T-border-gradient-at:at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:top", ".border-radial-at\\:top{--T-border-gradient-at:at top;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:bottom", ".border-radial-at\\:bottom{--T-border-gradient-at:at bottom;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:left", ".border-radial-at\\:left{--T-border-gradient-at:at left;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:right", ".border-radial-at\\:right{--T-border-gradient-at:at right;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:top-left", ".border-radial-at\\:top-left{--T-border-gradient-at:at top left;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:top-right", ".border-radial-at\\:top-right{--T-border-gradient-at:at top right;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:bottom-left", ".border-radial-at\\:bottom-left{--T-border-gradient-at:at bottom left;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:bottom-right", ".border-radial-at\\:bottom-right{--T-border-gradient-at:at bottom right;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:[10px_20px]", ".border-radial-at\\:\\[10px_20px\\]{--T-border-gradient-at:at 10px 20px;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:left-10px-top-20px", ".border-radial-at\\:left-10px-top-20px{--T-border-gradient-at:at left 10px top 20px;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:$x", ".border-radial-at\\:\\$x{--T-border-gradient-at:at var(--x);border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:foo-bar", "");

  assertRule("border-radial:[circle_at_top]", ".border-radial\\:\\[circle_at_top\\]{--T-border-gradient-size:circle at top;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:[ellipse_closest-side_at_center]", ".border-radial\\:\\[ellipse_closest-side_at_center\\]{--T-border-gradient-size:ellipse closest-side at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial:oklch", ".border-radial\\:oklch{--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:hsl", ".border-radial\\:hsl{--T-border-gradient-interp:in hsl;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:longer", ".border-radial\\:longer{--T-border-gradient-interp:in oklch longer hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:hsl-shorter", ".border-radial\\:hsl-shorter{--T-border-gradient-interp:in hsl shorter hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:srgb-linear", ".border-radial\\:srgb-linear{--T-border-gradient-interp:in srgb-linear;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial:circle/oklch", ".border-radial\\:circle\\/oklch{--T-border-gradient-shape:circle;--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial:closest-side/longer", ".border-radial\\:closest-side\\/longer{--T-border-gradient-size:closest-side;--T-border-gradient-interp:in oklch longer hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-radial-at:center/hsl", ".border-radial-at\\:center\\/hsl{--T-border-gradient-at:at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in hsl;}");
  assertRule("border-radial:[circle_at_top]/oklch", ".border-radial\\:\\[circle_at_top\\]\\/oklch{--T-border-gradient-size:circle at top;--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");

  assertRule("border-radial:/oklch", "");
});

describe("border-gradient composability — independent component vars stack (no overwrite)", () => {
  assertRule(
    ["border-linear:45", "border-linear:oklch"],
    ".border-linear\\:45{--T-border-gradient-position:45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}.border-linear\\:oklch{--T-border-gradient-interp:in oklch;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}",
  );
  assertRule(
    ["border-radial:circle", "border-radial:closest-side", "border-radial-at:center"],
    ".border-radial-at\\:center{--T-border-gradient-at:at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}.border-radial\\:circle{--T-border-gradient-shape:circle;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}.border-radial\\:closest-side{--T-border-gradient-size:closest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;}",
  );
  assertRule(
    ["border-conic:90", "border-conic-at:center"],
    ".border-conic-at\\:center{--T-border-gradient-at:at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}.border-conic\\:90{--T-border-gradient-position:from 90deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;}",
  );
});

describe("border-from — every scenario", () => {
  assertRule("border-from:red-800", `.border-from\\:red-800{--T-border-gradient-from:var(--color-red-800);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:slate-950", `.border-from\\:slate-950{--T-border-gradient-from:var(--color-slate-950);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:red", `.border-from\\:red{--T-border-gradient-from:red;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:transparent", `.border-from\\:transparent{--T-border-gradient-from:transparent;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:current", `.border-from\\:current{--T-border-gradient-from:currentColor;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:[#abc]", `.border-from\\:\\[\\#abc\\]{--T-border-gradient-from:#abc;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:$x", `.border-from\\:\\$x{--T-border-gradient-from:var(--x);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:red-800/50", `.border-from\\:red-800\\/50{--T-border-gradient-from:color-mix(in oklab, var(--color-red-800) 50%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:current/50", `.border-from\\:current\\/50{--T-border-gradient-from:color-mix(in oklab, currentColor 50%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:[#abc]/30", `.border-from\\:\\[\\#abc\\]\\/30{--T-border-gradient-from:color-mix(in oklab, #abc 30%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:$x/50", `.border-from\\:\\$x\\/50{--T-border-gradient-from:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-from:red-13", "");

  assertRule("border-from:50%", ".border-from\\:50\\%{--T-border-gradient-from-position:50%;}");
  assertRule("border-from-position:20%", ".border-from-position\\:20\\%{--T-border-gradient-from-position:20%;}");
});

describe("border-via — every scenario", () => {
  assertRule("border-via:blue-800", `.border-via\\:blue-800{--T-border-gradient-via:var(--color-blue-800);--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:slate-950", `.border-via\\:slate-950{--T-border-gradient-via:var(--color-slate-950);--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:red", `.border-via\\:red{--T-border-gradient-via:red;--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:transparent", `.border-via\\:transparent{--T-border-gradient-via:transparent;--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:current", `.border-via\\:current{--T-border-gradient-via:currentColor;--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:[#abc]", `.border-via\\:\\[\\#abc\\]{--T-border-gradient-via:#abc;--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:$x", `.border-via\\:\\$x{--T-border-gradient-via:var(--x);--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:blue-800/50", `.border-via\\:blue-800\\/50{--T-border-gradient-via:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:$x/50", `.border-via\\:\\$x\\/50{--T-border-gradient-via:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-via-stops:${VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:blue-99", "");

  assertRule("border-via:50%", ".border-via\\:50\\%{--T-border-gradient-via-position:50%;}");
  assertRule("border-via-position:30%", ".border-via-position\\:30\\%{--T-border-gradient-via-position:30%;}");
  assertRule("border-via-position:[10px]", ".border-via-position\\:\\[10px\\]{--T-border-gradient-via-position:10px;}");
});

describe("border-to — every scenario", () => {
  assertRule("border-to:blue-800", `.border-to\\:blue-800{--T-border-gradient-to:var(--color-blue-800);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:slate-950", `.border-to\\:slate-950{--T-border-gradient-to:var(--color-slate-950);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:red", `.border-to\\:red{--T-border-gradient-to:red;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:transparent", `.border-to\\:transparent{--T-border-gradient-to:transparent;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:current", `.border-to\\:current{--T-border-gradient-to:currentColor;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:[#abc]", `.border-to\\:\\[\\#abc\\]{--T-border-gradient-to:#abc;--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:$x", `.border-to\\:\\$x{--T-border-gradient-to:var(--x);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:blue-800/50", `.border-to\\:blue-800\\/50{--T-border-gradient-to:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:$x/50", `.border-to\\:\\$x\\/50{--T-border-gradient-to:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-stops:${STOPS};}`);
  assertRule("border-to:blue-99", "");

  assertRule("border-to:50%", ".border-to\\:50\\%{--T-border-gradient-to-position:50%;}");
  assertRule("border-to-position:80%", ".border-to-position\\:80\\%{--T-border-gradient-to-position:80%;}");
  assertRule("border-to-position:[10px]", ".border-to-position\\:\\[10px\\]{--T-border-gradient-to-position:10px;}");
});

describe("border-from-position — every scenario", () => {
  assertRule("border-from-position:20%", ".border-from-position\\:20\\%{--T-border-gradient-from-position:20%;}");
  assertRule("border-from-position:0%", ".border-from-position\\:0\\%{--T-border-gradient-from-position:0%;}");
  assertRule("border-from-position:100%", ".border-from-position\\:100\\%{--T-border-gradient-from-position:100%;}");
  assertRule("border-from-position:20", ".border-from-position\\:20{--T-border-gradient-from-position:20%;}");
  assertRule("border-from-position:-10%", ".border-from-position\\:-10\\%{--T-border-gradient-from-position:-10%;}");
  assertRule("border-from-position:[10px]", ".border-from-position\\:\\[10px\\]{--T-border-gradient-from-position:10px;}");
  assertRule("border-from-position:[2rem]", ".border-from-position\\:\\[2rem\\]{--T-border-gradient-from-position:2rem;}");
  assertRule("border-from-position:[calc(50%-1rem)]", ".border-from-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-border-gradient-from-position:calc(50% - 1rem);}");
  assertRule("border-from-position:$x", ".border-from-position\\:\\$x{--T-border-gradient-from-position:var(--x);}");
});

describe("border-via-position — every scenario", () => {
  assertRule("border-via-position:50%", ".border-via-position\\:50\\%{--T-border-gradient-via-position:50%;}");
  assertRule("border-via-position:0%", ".border-via-position\\:0\\%{--T-border-gradient-via-position:0%;}");
  assertRule("border-via-position:100%", ".border-via-position\\:100\\%{--T-border-gradient-via-position:100%;}");
  assertRule("border-via-position:30", ".border-via-position\\:30{--T-border-gradient-via-position:30%;}");
  assertRule("border-via-position:-10%", ".border-via-position\\:-10\\%{--T-border-gradient-via-position:-10%;}");
  assertRule("border-via-position:[10px]", ".border-via-position\\:\\[10px\\]{--T-border-gradient-via-position:10px;}");
  assertRule("border-via-position:[calc(50%-1rem)]", ".border-via-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-border-gradient-via-position:calc(50% - 1rem);}");
  assertRule("border-via-position:$x", ".border-via-position\\:\\$x{--T-border-gradient-via-position:var(--x);}");
});

describe("border-to-position — every scenario", () => {
  assertRule("border-to-position:80%", ".border-to-position\\:80\\%{--T-border-gradient-to-position:80%;}");
  assertRule("border-to-position:0%", ".border-to-position\\:0\\%{--T-border-gradient-to-position:0%;}");
  assertRule("border-to-position:100%", ".border-to-position\\:100\\%{--T-border-gradient-to-position:100%;}");
  assertRule("border-to-position:90", ".border-to-position\\:90{--T-border-gradient-to-position:90%;}");
  assertRule("border-to-position:-10%", ".border-to-position\\:-10\\%{--T-border-gradient-to-position:-10%;}");
  assertRule("border-to-position:[10px]", ".border-to-position\\:\\[10px\\]{--T-border-gradient-to-position:10px;}");
  assertRule("border-to-position:[calc(50%-1rem)]", ".border-to-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-border-gradient-to-position:calc(50% - 1rem);}");
  assertRule("border-to-position:$x", ".border-to-position\\:\\$x{--T-border-gradient-to-position:var(--x);}");
});

describe("border-gradient merge behavior", () => {
  assertMerge(["border-linear:45", "border-linear:90"], "border-linear:90");
  assertMerge(["border-linear:45", "border-linear:oklch"], "border-linear:45 border-linear:oklch");
  assertMerge(["border-conic:45deg", "border-conic:90deg"], "border-conic:90deg");
  assertMerge(["border-conic:45deg", "border-conic:oklch"], "border-conic:45deg border-conic:oklch");
  assertMerge(["border-radial:closest-side", "border-radial:farthest-side"], "border-radial:farthest-side");
  assertMerge(["border-radial:circle", "border-radial:closest-side", "border-radial-at:center"], "border-radial:circle border-radial:closest-side border-radial-at:center");
  assertMerge(["border-linear:45", "border-radial:circle"], "border-radial:circle");
  assertMerge(["border-linear:45!", "border-radial:circle"], "border-linear:45!");
  assertMerge(["border-image-source:none", "border-linear:45"], "border-linear:45");
  assertMerge(["border-linear:45", "border-image-source:none"], "border-linear:45 border-image-source:none");
  assertMerge(["border-from:red-800", "border-from:blue-800"], "border-from:blue-800");
  assertMerge(["border-from:red-800", "border-from:50%"], "border-from:red-800 border-from:50%");
  assertMerge(["border-via:red-800", "border-via:50%"], "border-via:red-800 border-via:50%");
  assertMerge(["border-to:red-800", "border-to:50%"], "border-to:red-800 border-to:50%");
  assertMerge(["border-from:40%", "border-from-position:50%"], "border-from-position:50%");
});
