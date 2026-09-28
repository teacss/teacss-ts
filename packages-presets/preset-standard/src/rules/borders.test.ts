import { describe, expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { assertMerge, assertPrimitives, assertRule, assertUtilities, testerPromise } from "../../tests/testers";

describe("border bare defaults removed", () => {
  assertPrimitives("border", "");
  assertUtilities("border", "");
  assertPrimitives("border-x", "");
  assertPrimitives("border-t", "");
  assertPrimitives("border-l", "");
  assertPrimitives("border-d", "");
});

describe("border shorthand accepts only bracketed, variable, or global-keyword values", () => {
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

describe("directional border shorthands accept only bracketed, variable, or global-keyword values", () => {
  assertRule("border-t:[2px_solid_red]", ".border-t\\:\\[2px_solid_red\\]{border-top:2px solid red;}");
  assertRule("border-r:[1px_dashed]", ".border-r\\:\\[1px_dashed\\]{border-right:1px dashed;}");
  assertRule("border-x:$x", ".border-x\\:\\$x{border-left:var(--x);border-right:var(--x);}");
  assertRule("border-y:inherit", ".border-y\\:inherit{border-top:inherit;border-bottom:inherit;}");
  assertRule("border-inline:$x", ".border-inline\\:\\$x{border-inline:var(--x);}");
  assertRule("border-block:inherit", ".border-block\\:inherit{border-block:inherit;}");
  assertRule("border-s:[2px]", ".border-s\\:\\[2px\\]{border-inline-start:2px;}");
  assertRule("border-e:$x", ".border-e\\:\\$x{border-inline-end:var(--x);}");
  assertRule("border-u:[2px]", ".border-u\\:\\[2px\\]{border-block-start:2px;}");
  assertRule("border-n:inherit", ".border-n\\:inherit{border-block-end:inherit;}");
  assertRule("border-d:inherit", "");
  assertRule("border-t:2", "");

  assertMerge(["border-t:[2px_solid_red]", "border-t-width:4"], "border-t:[2px_solid_red] border-t-width:4");
  assertMerge(["border-t-width:4", "border-t:[2px_solid_red]"], "border-t:[2px_solid_red]");
  assertMerge(["border-x:$x", "border-l-color:red-800"], "border-x:$x border-l-color:red-800");
  assertMerge(["border-l-color:red-800", "border-x:$x"], "border-x:$x");
  assertMerge(["border-y:inherit!", "border-t-style:dashed"], "border-y:inherit!");
  assertMerge(["border-t-style:dashed@hover", "border-y:inherit@hover"], "border-y:inherit@hover");
  assertMerge(["border-inline:$x", "border-e-color:red-800"], "border-inline:$x border-e-color:red-800");
  assertMerge(["border-e-color:red-800", "border-inline:$x"], "border-inline:$x");
});

describe("border width/style/color explicit escapes — every direction", () => {
  assertRule("border-width:1", ".border-width\\:1{border-width:1px;}");
  assertRule("border-width:px", "");
  assertRule("border-width:2", ".border-width\\:2{border-width:2px;}");
  assertRule("border-width:1x", ".border-width\\:1x{border-width:var(--spacing-1x);}");
  assertRule("border-width:[3px]", ".border-width\\:\\[3px\\]{border-width:3px;}");
  assertRule("border-width:[calc(1px_+_2px)]", ".border-width\\:\\[calc\\(1px_\\+_2px\\)\\]{border-width:calc(1px + 2px);}");
  // Raw escape hatch: structural checks plus the native component budget
  // (border-width takes one to four components; sides take one).
  assertRule("border-width:[-3px]", ".border-width\\:\\[-3px\\]{border-width:-3px;}");
  assertRule("border-width:[3px_4px]", ".border-width\\:\\[3px_4px\\]{border-width:3px 4px;}");
  assertRule("border-width:[10%]", ".border-width\\:\\[10\\%\\]{border-width:10%;}");
  assertRule("border-width:[1rpx]", ".border-width\\:\\[1rpx\\]{border-width:1rpx;}");
  assertRule("border-width:[1px_2px_3px_4px_5px]", "");
  assertRule("border-t-width:[3px_4px]", "");
  assertRule("border-width:-3", "");
  assertRule("border-width:10%", "");
  assertRule("border-width:$x", ".border-width\\:\\$x{border-width:var(--x);}");
  assertRule("border-width:inherit", ".border-width\\:inherit{border-width:inherit;}");
  assertRule("border-t-width:$x", ".border-t-width\\:\\$x{border-top-width:var(--x);}");
  assertRule("border-r-width:$x", ".border-r-width\\:\\$x{border-right-width:var(--x);}");
  assertRule("border-b-width:$x", ".border-b-width\\:\\$x{border-bottom-width:var(--x);}");
  assertRule("border-l-width:$x", ".border-l-width\\:\\$x{border-left-width:var(--x);}");
  assertRule("border-x-width:[2px]", ".border-x-width\\:\\[2px\\]{border-left-width:2px;border-right-width:2px;}");
  assertRule("border-y-width:[2px]", ".border-y-width\\:\\[2px\\]{border-top-width:2px;border-bottom-width:2px;}");
  assertRule("border-inline-width:[2px]", ".border-inline-width\\:\\[2px\\]{border-inline-width:2px;}");
  assertRule("border-block-width:[2px]", ".border-block-width\\:\\[2px\\]{border-block-width:2px;}");
  assertRule("border-s-width:1x", ".border-s-width\\:1x{border-inline-start-width:var(--spacing-1x);}");
  assertRule("border-e-width:inherit", ".border-e-width\\:inherit{border-inline-end-width:inherit;}");
  assertRule("border-u-width:$x", ".border-u-width\\:\\$x{border-block-start-width:var(--x);}");
  assertRule("border-n-width:$x", ".border-n-width\\:\\$x{border-block-end-width:var(--x);}");
  assertRule("border-d-width:$x", "");
  assertRule("border-style:[foo]", ".border-style\\:\\[foo\\]{border-style:foo;}");
  assertRule("border-style:[solid_dashed]", ".border-style\\:\\[solid_dashed\\]{border-style:solid dashed;}");
  assertRule("border-t-style:[solid_dashed]", "");
  assertRule("border-u-style:dotted", ".border-u-style\\:dotted{border-block-start-style:dotted;}");
  assertRule("border-n-style:dotted", ".border-n-style\\:dotted{border-block-end-style:dotted;}");
  assertRule("border-d-style:dotted", "");
  assertRule("border-n-color:[#abc]", ".border-n-color\\:\\[\\#abc\\]{border-block-end-color:#abc;}");
  assertRule("border-d-color:[#abc]", "");

  assertMerge(["border-width:1", "border-x-width:2"], "border-width:1 border-x-width:2");
  assertMerge(["border-x-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-width:1", "border-t-width:2"], "border-width:1 border-t-width:2");
  assertMerge(["border-t-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-width:1", "border-s-width:2"], "border-width:1 border-s-width:2");
  assertMerge(["border-s-width:2", "border-width:1"], "border-width:1");
  assertMerge(["border-x-width:1", "border-l-width:2"], "border-x-width:1 border-l-width:2");
  assertMerge(["border-l-width:2", "border-x-width:1"], "border-x-width:1");
  assertMerge(["border-y-width:1", "border-t-width:2"], "border-y-width:1 border-t-width:2");
  assertMerge(["border-t-width:2", "border-y-width:1"], "border-y-width:1");
  assertMerge(["border-inline-width:1", "border-s-width:2"], "border-inline-width:1 border-s-width:2");
  assertMerge(["border-s-width:2", "border-inline-width:1"], "border-inline-width:1");
  assertMerge(["border-width:1", "border-width:2"], "border-width:2");
  assertMerge(["border-width:1", "border-width:[calc(1px_+_2px)]"], "border-width:[calc(1px_+_2px)]");
  assertMerge(["border-width:1!", "border-t-width:2"], "border-width:1!");
  assertMerge(["border-t-width:2", "border-width:1!"], "border-width:1!");
  assertMerge(["border-width:1@hover", "border-t-width:2"], "border-width:1@hover border-t-width:2");
  assertMerge(["border-t-width:2@hover", "border-width:1@hover"], "border-width:1@hover");

  assertMerge(["border-style:solid", "border-x-style:dashed"], "border-style:solid border-x-style:dashed");
  assertMerge(["border-x-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-style:solid", "border-t-style:dashed"], "border-style:solid border-t-style:dashed");
  assertMerge(["border-t-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-style:solid", "border-u-style:dashed"], "border-style:solid border-u-style:dashed");
  assertMerge(["border-u-style:dashed", "border-style:solid"], "border-style:solid");
  assertMerge(["border-inline-style:solid", "border-e-style:dashed"], "border-inline-style:solid border-e-style:dashed");
  assertMerge(["border-e-style:dashed", "border-inline-style:solid"], "border-inline-style:solid");
  assertMerge(["border-style:solid", "border-style:dashed"], "border-style:dashed");
  assertMerge(["border-style:solid!", "border-t-style:dashed"], "border-style:solid!");
  assertMerge(["border-t-style:dashed@hover", "border-style:solid@hover"], "border-style:solid@hover");

  assertMerge(["border-color:red-800", "border-x-color:blue"], "border-color:red-800 border-x-color:blue");
  assertMerge(["border-x-color:blue", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-color:red-800", "border-t-color:blue-800"], "border-color:red-800 border-t-color:blue-800");
  assertMerge(["border-t-color:blue-800", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-color:red-800", "border-u-color:blue-800"], "border-color:red-800 border-u-color:blue-800");
  assertMerge(["border-u-color:blue-800", "border-color:red-800"], "border-color:red-800");
  assertMerge(["border-inline-color:red-800", "border-e-color:blue-800"], "border-inline-color:red-800 border-e-color:blue-800");
  assertMerge(["border-e-color:blue-800", "border-inline-color:red-800"], "border-inline-color:red-800");
  assertMerge(["border-color:red-800", "border-color:blue-800"], "border-color:blue-800");
  assertMerge(["border-color:red-800", "border-color:[#abc]/30"], "border-color:[#abc]/30");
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
  assertRule("border-x-color:blue", ".border-x-color\\:blue{border-left-color:blue;border-right-color:blue;}");
  assertRule("border-inline-color:blue", ".border-inline-color\\:blue{border-inline-color:blue;}");
  assertRule("border-y-color:blue", ".border-y-color\\:blue{border-top-color:blue;border-bottom-color:blue;}");
  assertRule("border-block-color:blue", ".border-block-color\\:blue{border-block-color:blue;}");
  assertRule("border-s-color:blue", ".border-s-color\\:blue{border-inline-start-color:blue;}");
  assertRule("border-e-color:blue", ".border-e-color\\:blue{border-inline-end-color:blue;}");
  assertRule("border-u-color:blue", ".border-u-color\\:blue{border-block-start-color:blue;}");
  assertRule("border-n-color:blue", ".border-n-color\\:blue{border-block-end-color:blue;}");
  assertRule("border-r-color:blue", ".border-r-color\\:blue{border-right-color:blue;}");
  assertRule("border-b-color:blue", ".border-b-color\\:blue{border-bottom-color:blue;}");
  assertRule("border-l-color:blue", ".border-l-color\\:blue{border-left-color:blue;}");

  // The direction segment is all-or-nothing: an empty `border--color:` form is malformed.
  assertRule("border--color:red", "");
  assertRule("border--color:red/50", "");
  assertRule("border--color:blue-800", "");
  assertRule("border--color:[#abc]", "");
  assertRule("border--color:$x", "");
});

describe("dynamic directional border CSS order", () => {
  assertRule(["border-x:[1px_solid_red]", "border-l:[2px_solid_blue]"], ".border-x\\:\\[1px_solid_red\\]{border-left:1px solid red;border-right:1px solid red;}.border-l\\:\\[2px_solid_blue\\]{border-left:2px solid blue;}");
  assertRule(["border-l:[2px_solid_blue]", "border-x:[1px_solid_red]"], ".border-x\\:\\[1px_solid_red\\]{border-left:1px solid red;border-right:1px solid red;}.border-l\\:\\[2px_solid_blue\\]{border-left:2px solid blue;}");
  assertRule(["border-width:1x", "border-x-width:2x", "border-l-width:3x"], ".border-width\\:1x{border-width:var(--spacing-1x);}.border-x-width\\:2x{border-left-width:var(--spacing-2x);border-right-width:var(--spacing-2x);}.border-l-width\\:3x{border-left-width:var(--spacing-3x);}");
  assertRule(["border-l-width:3x", "border-x-width:2x", "border-width:1x"], ".border-width\\:1x{border-width:var(--spacing-1x);}.border-x-width\\:2x{border-left-width:var(--spacing-2x);border-right-width:var(--spacing-2x);}.border-l-width\\:3x{border-left-width:var(--spacing-3x);}");
  assertRule(["border-width:1x", "border-x-width:2", "border-l-width:3x"], ".border-width\\:1x{border-width:var(--spacing-1x);}.border-x-width\\:2{border-left-width:2px;border-right-width:2px;}.border-l-width\\:3x{border-left-width:var(--spacing-3x);}");
  assertRule(["border-l-width:3x", "border-x-width:2", "border-width:1x"], ".border-width\\:1x{border-width:var(--spacing-1x);}.border-x-width\\:2{border-left-width:2px;border-right-width:2px;}.border-l-width\\:3x{border-left-width:var(--spacing-3x);}");
  assertRule(["border-width:1", "border-x-width:2x", "border-l-width:3"], ".border-width\\:1{border-width:1px;}.border-x-width\\:2x{border-left-width:var(--spacing-2x);border-right-width:var(--spacing-2x);}.border-l-width\\:3{border-left-width:3px;}");
  assertRule(["border-l-width:3", "border-x-width:2x", "border-width:1"], ".border-width\\:1{border-width:1px;}.border-x-width\\:2x{border-left-width:var(--spacing-2x);border-right-width:var(--spacing-2x);}.border-l-width\\:3{border-left-width:3px;}");
  assertRule(["border-style:$root", "border-x-style:$axis", "border-l-style:$edge"], ".border-style\\:\\$root{border-style:var(--root);}.border-x-style\\:\\$axis{border-left-style:var(--axis);border-right-style:var(--axis);}.border-l-style\\:\\$edge{border-left-style:var(--edge);}");
  assertRule(["border-l-style:$edge", "border-x-style:$axis", "border-style:$root"], ".border-style\\:\\$root{border-style:var(--root);}.border-x-style\\:\\$axis{border-left-style:var(--axis);border-right-style:var(--axis);}.border-l-style\\:\\$edge{border-left-style:var(--edge);}");
  assertRule(["border-style:$root", "border-x-style:dashed", "border-l-style:$edge"], ".border-style\\:\\$root{border-style:var(--root);}.border-x-style\\:dashed{border-left-style:dashed;border-right-style:dashed;}.border-l-style\\:\\$edge{border-left-style:var(--edge);}");
  assertRule(["border-l-style:$edge", "border-x-style:dashed", "border-style:$root"], ".border-style\\:\\$root{border-style:var(--root);}.border-x-style\\:dashed{border-left-style:dashed;border-right-style:dashed;}.border-l-style\\:\\$edge{border-left-style:var(--edge);}");
  assertRule(["border-style:solid", "border-x-style:$axis", "border-l-style:dotted"], ".border-style\\:solid{border-style:solid;}.border-x-style\\:\\$axis{border-left-style:var(--axis);border-right-style:var(--axis);}.border-l-style\\:dotted{border-left-style:dotted;}");
  assertRule(["border-l-style:dotted", "border-x-style:$axis", "border-style:solid"], ".border-style\\:solid{border-style:solid;}.border-x-style\\:\\$axis{border-left-style:var(--axis);border-right-style:var(--axis);}.border-l-style\\:dotted{border-left-style:dotted;}");
  assertRule(["border-color:red", "border-x-color:blue", "border-l-color:green"], ".border-color\\:red{border-color:red;}.border-x-color\\:blue{border-left-color:blue;border-right-color:blue;}.border-l-color\\:green{border-left-color:green;}");
  assertRule(["border-l-color:green", "border-x-color:blue", "border-color:red"], ".border-color\\:red{border-color:red;}.border-x-color\\:blue{border-left-color:blue;border-right-color:blue;}.border-l-color\\:green{border-left-color:green;}");
});

describe("border-style", () => {
  assertRule("border-style:solid", ".border-style\\:solid{border-style:solid;}");
  assertRule("border-style:dashed", ".border-style\\:dashed{border-style:dashed;}");
  assertRule("border-style:dotted", ".border-style\\:dotted{border-style:dotted;}");
  assertRule("border-style:double", ".border-style\\:double{border-style:double;}");
  assertRule("border-style:none", ".border-style\\:none{border-style:none;}");
  assertRule("border-style:[dotted]", ".border-style\\:\\[dotted\\]{border-style:dotted;}");
  assertRule("border-style:[inherit]", ".border-style\\:\\[inherit\\]{border-style:inherit;}");
  assertRule("border-style:$x", ".border-style\\:\\$x{border-style:var(--x);}");
  assertRule("border-style:inherit", ".border-style\\:inherit{border-style:inherit;}");
  assertRule("border-t-style:dashed", ".border-t-style\\:dashed{border-top-style:dashed;}");
  assertRule("border-x-style:inherit", ".border-x-style\\:inherit{border-left-style:inherit;border-right-style:inherit;}");
  assertRule(["border-x-style:inherit", "border-r-style:initial"], ".border-x-style\\:inherit{border-left-style:inherit;border-right-style:inherit;}.border-r-style\\:initial{border-right-style:initial;}");
  assertRule("border-x-style:$x", ".border-x-style\\:\\$x{border-left-style:var(--x);border-right-style:var(--x);}");
  assertRule("border-inline-style:$x", ".border-inline-style\\:\\$x{border-inline-style:var(--x);}");
});

describe("border-radius (rd family)", () => {
  assertRule("rd", "");
  assertRule("radius:3x", "");
  assertRule("radius-t:2x", "");
  assertRule("radius-tl:1x", "");
  assertRule("rd:3x", ".rd\\:3x{border-radius:var(--radius-3x);}");
  assertRule("rd:full", "");
  assertRule("rd:100%", ".rd\\:100\\%{border-radius:100%;}");
  assertRule("rd:50%", ".rd\\:50\\%{border-radius:50%;}");
  assertRule("rd-tl:100%", ".rd-tl\\:100\\%{border-top-left-radius:100%;}");
  assertRule("rd:[calc(infinity*1px)]", ".rd\\:\\[calc\\(infinity\\*1px\\)\\]{border-radius:calc(infinity*1px);}");
  assertRule("rd:none", ".rd\\:none{border-radius:0px;}");
  assertRule("rd:[10px]", ".rd\\:\\[10px\\]{border-radius:10px;}");
  assertRule("rd:[10px_20px_30px_40px]", ".rd\\:\\[10px_20px_30px_40px\\]{border-radius:10px 20px 30px 40px;}");
  assertRule("rd:[-10px]", ".rd\\:\\[-10px\\]{border-radius:-10px;}");
  assertRule("rd:[10px_20px_30px_40px_50px]", "");
  assertRule("rd:[1rpx]", ".rd\\:\\[1rpx\\]{border-radius:1rpx;}");
  assertRule("rd:$x", ".rd\\:\\$x{border-radius:var(--x);}");
  assertRule("rd:1/2", ".rd\\:1\\/2{border-radius:50%;}");
  assertRule("rd:inherit", ".rd\\:inherit{border-radius:inherit;}");

  assertRule("rd-t:2x", ".rd-t\\:2x{border-top-left-radius:var(--radius-2x);border-top-right-radius:var(--radius-2x);}");
  assertRule("rd-t:[10px_28px]", ".rd-t\\:\\[10px_28px\\]{border-top-left-radius:10px;border-top-right-radius:28px;}");
  assertRule("rd-t:[10px_20px_30px]", "");
  assertRule("rd-r:[10px_28px]", ".rd-r\\:\\[10px_28px\\]{border-top-right-radius:10px;border-bottom-right-radius:28px;}");
  assertRule("rd-b:[10px_28px]", ".rd-b\\:\\[10px_28px\\]{border-bottom-left-radius:10px;border-bottom-right-radius:28px;}");
  assertRule("rd-l:[10px_28px]", ".rd-l\\:\\[10px_28px\\]{border-top-left-radius:10px;border-bottom-left-radius:28px;}");
  assertRule("rd-u:[10px_28px]", ".rd-u\\:\\[10px_28px\\]{border-start-start-radius:10px;border-start-end-radius:28px;}");
  assertRule("rd-n:[10px_28px]", ".rd-n\\:\\[10px_28px\\]{border-end-start-radius:10px;border-end-end-radius:28px;}");
  assertRule("rd-s:[10px_28px]", ".rd-s\\:\\[10px_28px\\]{border-start-start-radius:10px;border-end-start-radius:28px;}");
  assertRule("rd-e:[10px_28px]", ".rd-e\\:\\[10px_28px\\]{border-start-end-radius:10px;border-end-end-radius:28px;}");
  assertRule("rd-b:inherit", ".rd-b\\:inherit{border-bottom-left-radius:inherit;border-bottom-right-radius:inherit;}");
  assertRule("rd-l:$edge-radius", ".rd-l\\:\\$edge-radius{border-top-left-radius:var(--edge-radius);border-bottom-left-radius:var(--edge-radius);}");
  assertRule("rd-s:2x", ".rd-s\\:2x{border-start-start-radius:var(--radius-2x);border-end-start-radius:var(--radius-2x);}");
  assertRule("rd-e:$edge-radius", ".rd-e\\:\\$edge-radius{border-start-end-radius:var(--edge-radius);border-end-end-radius:var(--edge-radius);}");
  assertRule("rd-u:[10px_20px/30px_40px]", ".rd-u\\:\\[10px_20px\\/30px_40px\\]{border-start-start-radius:10px 30px;border-start-end-radius:20px 40px;}");
  assertRule("rd-n:2x", ".rd-n\\:2x{border-end-start-radius:var(--radius-2x);border-end-end-radius:var(--radius-2x);}");
  assertRule("rd-d:2x", "");

  assertRule("rd-tl:1x", ".rd-tl\\:1x{border-top-left-radius:var(--radius-1x);}");
  assertRule("rd-tl:[10px_20px]", ".rd-tl\\:\\[10px_20px\\]{border-top-left-radius:10px 20px;}");
  assertRule("rd-tl:[10px_20px/30px_40px]", "");
  assertRule("rd-tr:1x", ".rd-tr\\:1x{border-top-right-radius:var(--radius-1x);}");
  assertRule("rd-br:1x", ".rd-br\\:1x{border-bottom-right-radius:var(--radius-1x);}");
  assertRule("rd-bl:1x", ".rd-bl\\:1x{border-bottom-left-radius:var(--radius-1x);}");
  assertRule("rd-ss:2x", ".rd-ss\\:2x{border-start-start-radius:var(--radius-2x);}");
  assertRule("rd-ss:[10px_20px/30px_40px]", "");
  assertRule("rd-se:2x", ".rd-se\\:2x{border-start-end-radius:var(--radius-2x);}");
  assertRule("rd-es:2x", ".rd-es\\:2x{border-end-start-radius:var(--radius-2x);}");
  assertRule("rd-ee:2x", ".rd-ee\\:2x{border-end-end-radius:var(--radius-2x);}");
  assertRule("rd-x:2x", "");
  assertRule("rd-a:2x", "");

  assertMerge(["rd:2x", "rd-t:4x"], "rd:2x rd-t:4x");
  assertMerge(["rd-t:4x", "rd:2x"], "rd:2x");
  assertMerge(["rd:2x", "rd-ss:4x"], "rd:2x rd-ss:4x");
  assertMerge(["rd-ss:4x", "rd:2x"], "rd:2x");
  assertMerge(["rd-t:2x", "rd-tl:4x"], "rd-t:2x rd-tl:4x");
  assertMerge(["rd-tl:4x", "rd-t:2x"], "rd-t:2x");
  assertMerge(["rd-u:2x", "rd-ss:4x"], "rd-u:2x rd-ss:4x");
  assertMerge(["rd-ss:4x", "rd-u:2x"], "rd-u:2x");
  assertMerge(["rd-tl:2x", "rd-ss:4x"], "rd-tl:2x rd-ss:4x");
  assertMerge(["rd:2x", "rd:4x"], "rd:4x");
  assertMerge(["rd:2x!", "rd-t:4x"], "rd:2x!");
  assertMerge(["rd-t:4x", "rd:2x!"], "rd:2x!");
  assertMerge(["rd:2x@hover", "rd-t:4x"], "rd:2x@hover rd-t:4x");
  assertMerge(["rd-t:4x@hover", "rd:2x@hover"], "rd:2x@hover");
});

it("suggests only the rd radius family", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);
  const rootSuggestions = await autocomplete.suggest("rd:");
  const sideSuggestions = await autocomplete.suggest("rd-t:");
  const cornerSuggestions = await autocomplete.suggest("rd-tl:");

  expect(rootSuggestions.includes("rd:full")).toEqual(false);
  expect(rootSuggestions.includes("rd:none")).toEqual(true);
  expect(rootSuggestions.includes("rd:9x")).toEqual(true);
  expect(sideSuggestions.includes("rd-t:9x")).toEqual(true);
  expect(cornerSuggestions.includes("rd-tl:9x")).toEqual(true);
  expect(await autocomplete.suggest("radius:")).toEqual([]);
});

describe("CSS Borders 4 corner shape, corner, and border-shape", () => {
  assertRule("corner-shape:bevel", ".corner-shape\\:bevel{corner-shape:bevel;}");
  assertRule("corner-shape:[round_scoop_bevel_notch]", ".corner-shape\\:\\[round_scoop_bevel_notch\\]{corner-shape:round scoop bevel notch;}");
  assertRule("corner-t-shape:scoop", ".corner-t-shape\\:scoop{corner-top-shape:scoop;}");
  assertRule("corner-r-shape:[round_bevel]", ".corner-r-shape\\:\\[round_bevel\\]{corner-right-shape:round bevel;}");
  assertRule("corner-u-shape:notch", ".corner-u-shape\\:notch{corner-block-start-shape:notch;}");
  assertRule("corner-n-shape:scoop", ".corner-n-shape\\:scoop{corner-block-end-shape:scoop;}");
  assertRule("corner-d-shape:scoop", "");
  assertRule("corner-e-shape:[squircle_square]", ".corner-e-shape\\:\\[squircle_square\\]{corner-inline-end-shape:squircle square;}");
  assertRule("corner-tl-shape:superellipse(2)", ".corner-tl-shape\\:superellipse\\(2\\){corner-top-left-shape:superellipse(2);}");
  assertRule("corner-br-shape:[superellipse(-1)]", ".corner-br-shape\\:\\[superellipse\\(-1\\)\\]{corner-bottom-right-shape:superellipse(-1);}");
  assertRule("corner-ss-shape:$cornerShape", ".corner-ss-shape\\:\\$cornerShape{corner-start-start-shape:var(--cornerShape);}");
  assertRule("corner-se-shape:scoop", ".corner-se-shape\\:scoop{corner-start-end-shape:scoop;}");
  assertRule("corner-es-shape:bevel", ".corner-es-shape\\:bevel{corner-end-start-shape:bevel;}");
  assertRule("corner-ee-shape:inherit", ".corner-ee-shape\\:inherit{corner-end-end-shape:inherit;}");
  assertRule("corner-top-shape:scoop", "");
  assertRule("corner-block-start-shape:notch", "");
  assertRule("corner-top-left-shape:none", "");
  assertRule("corner-top-left-shape:superellipse(2)", "");
  assertRule("corner-x-shape:bevel", "");
  assertRule("corner-a-shape:bevel", "");

  assertRule("corner:2x", ".corner\\:2x{corner:var(--radius-2x);}");
  assertRule("corner:bevel", ".corner\\:bevel{corner:bevel;}");
  assertRule("corner:100%", ".corner\\:100\\%{corner:100%;}");
  assertRule("corner-tl:100%", ".corner-tl\\:100\\%{corner-top-left:100%;}");
  assertRule("corner:[10px_bevel]", ".corner\\:\\[10px_bevel\\]{corner:10px bevel;}");
  assertRule("corner:inherit", ".corner\\:inherit{corner:inherit;}");
  assertRule("corner-t:[10px_20px_scoop_notch]", ".corner-t\\:\\[10px_20px_scoop_notch\\]{corner-top:10px 20px scoop notch;}");
  assertRule("corner-s:2x", ".corner-s\\:2x{corner-inline-start:var(--radius-2x);}");
  assertRule("corner-n:2x", ".corner-n\\:2x{corner-block-end:var(--radius-2x);}");
  assertRule("corner-d:2x", "");
  assertRule("corner-ss:2x", ".corner-ss\\:2x{corner-start-start:var(--radius-2x);}");
  assertRule("corner-se:[12px_superellipse(2)]", ".corner-se\\:\\[12px_superellipse\\(2\\)\\]{corner-start-end:12px superellipse(2);}");
  assertRule("corner-es:bevel", ".corner-es\\:bevel{corner-end-start:bevel;}");
  assertRule("corner-ee:inherit", ".corner-ee\\:inherit{corner-end-end:inherit;}");
  assertRule("corner-bl:$corner", ".corner-bl\\:\\$corner{corner-bottom-left:var(--corner);}");
  assertRule("corner-tl:none", ".corner-tl\\:none{corner-top-left:0px;}");
  assertRule("corner-top:[10px_20px_scoop_notch]", "");
  assertRule("corner-inline-start:2x", "");
  assertRule("corner-bottom-left:$corner", "");
  assertRule("corner-top-left:none", "");
  assertRule("corner-x:2x", "");
  assertRule("corner-a:2x", "");

  assertRule("border-shape:none", ".border-shape\\:none{border-shape:none;}");
  assertRule("border-shape:[circle(50%)]", ".border-shape\\:\\[circle\\(50\\%\\)\\]{border-shape:circle(50%);}");
  assertRule("border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]", ".border-shape\\:\\[circle\\(50\\%\\)_padding-box\\,_inset\\(10\\%\\)_content-box\\]{border-shape:circle(50%) padding-box, inset(10%) content-box;}");
  assertRule("border-shape:$shape", ".border-shape\\:\\$shape{border-shape:var(--shape);}");
  assertRule("border-shape:inherit", ".border-shape\\:inherit{border-shape:inherit;}");
  assertRule("border-shape:circle(50%)", "");

  assertMerge(["corner-t-shape:bevel", "corner-tl-shape:scoop"], "corner-t-shape:bevel corner-tl-shape:scoop");
  assertMerge(["corner-tl-shape:scoop", "corner-t-shape:bevel"], "corner-t-shape:bevel");
  assertMerge(["corner-t:2x", "corner-tl-shape:scoop"], "corner-t:2x corner-tl-shape:scoop");
  assertMerge(["corner-tl-shape:scoop", "corner-t:2x"], "corner-t:2x");
  assertMerge(["corner-tl:2x", "corner-tl-shape:bevel"], "corner-tl:2x corner-tl-shape:bevel");
  assertMerge(["corner-tl-shape:bevel", "corner-tl:2x"], "corner-tl:2x");
  assertMerge(["corner-tl:bevel", "rd-tl:2x"], "corner-tl:bevel rd-tl:2x");
  assertMerge(["rd-tl:2x", "corner-tl:bevel"], "corner-tl:bevel");
  assertMerge(["corner-ss:bevel", "rd-ss:2x"], "corner-ss:bevel rd-ss:2x");
  assertMerge(["rd-ss:2x", "corner-ss:bevel"], "corner-ss:bevel");
  assertMerge(["corner-shape:bevel", "corner-ss-shape:scoop"], "corner-shape:bevel corner-ss-shape:scoop");
  assertMerge(["corner-ss-shape:scoop", "corner-shape:bevel"], "corner-shape:bevel");
  assertMerge(["corner:bevel", "rd-ss:2x"], "corner:bevel rd-ss:2x");
  assertMerge(["rd-ss:2x", "corner:bevel"], "corner:bevel");
  assertMerge(["corner:bevel", "corner-ss:2x"], "corner:bevel corner-ss:2x");
  assertMerge(["corner-ss:2x", "corner:bevel"], "corner:bevel");
  assertMerge(["corner-tl:2x", "corner-shape:bevel"], "corner-tl:2x corner-shape:bevel");
  assertMerge(["corner-shape:bevel", "corner-tl:2x"], "corner-shape:bevel corner-tl:2x");
  assertMerge(["border-shape:none", "border-shape:[circle(50%)]"], "border-shape:[circle(50%)]");
});

const DIVIDE_X = "border-right-width:var(--T-divide-x-width);border-right-style:var(--T-divide-style);border-right-color:var(--T-divide-color, currentColor);";
const DIVIDE_Y = "border-bottom-width:var(--T-divide-y-width);border-bottom-style:var(--T-divide-style);border-bottom-color:var(--T-divide-color, currentColor);";
const DIVIDE_INLINE = "border-inline-end-width:var(--T-divide-inline-width);border-inline-end-style:var(--T-divide-inline-style, var(--T-divide-style));border-inline-end-color:var(--T-divide-inline-color, var(--T-divide-color, currentColor));";
const DIVIDE_BLOCK = "border-block-end-width:var(--T-divide-block-width);border-block-end-style:var(--T-divide-block-style, var(--T-divide-style));border-block-end-color:var(--T-divide-block-color, var(--T-divide-color, currentColor));";

describe("explicit 1px divide widths replace retired bare activators", () => {
  assertRule("divide-x-width:1", `:where(.divide-x-width\\:1>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_X}}`);
  assertRule("divide-y-width:1", `:where(.divide-y-width\\:1>:not(:last-child)){--T-divide-y-width:1px;${DIVIDE_Y}}`);
  assertRule("divide-x:2", "");

  assertMerge(["divide-x-width:1", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-x-width:2", "divide-x-width:1"], "divide-x-width:1");
  assertMerge(["divide-y-width:1", "divide-y-width:2"], "divide-y-width:2");
  assertMerge(["divide-y-width:2", "divide-y-width:1"], "divide-y-width:1");
  assertMerge(["divide-x-width:1!", "divide-x-width:2"], "divide-x-width:1!");
  assertMerge(["divide-x-width:1@hover", "divide-x-width:2"], "divide-x-width:1@hover divide-x-width:2");
  assertMerge(["divide-x-width:2@hover", "divide-x-width:1@hover"], "divide-x-width:1@hover");
});

describe("divide escapes: composable axis width + shared color / style", () => {
  assertRule("divide-x-width:px", "");
  assertRule("divide-x-width:2", `:where(.divide-x-width\\:2>:not(:last-child)){--T-divide-x-width:2px;${DIVIDE_X}}`);
  assertRule("divide-x-width:[3px]", `:where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){--T-divide-x-width:3px;${DIVIDE_X}}`);
  assertRule("divide-x-width:$x", `:where(.divide-x-width\\:\\$x>:not(:last-child)){--T-divide-x-width:var(--x);${DIVIDE_X}}`);
  assertRule("divide-y-width:1", `:where(.divide-y-width\\:1>:not(:last-child)){--T-divide-y-width:1px;${DIVIDE_Y}}`);
  assertRule("divide-x-width:0", `:where(.divide-x-width\\:0>:not(:last-child)){--T-divide-x-width:0px;${DIVIDE_X}}`);
  assertRule("divide-color:red-800", `:where(.divide-color\\:red-800>:not(:last-child)){--T-divide-color:var(--color-red-800);}`);
  assertRule("divide-color:current", `:where(.divide-color\\:current>:not(:last-child)){--T-divide-color:currentColor;}`);
  assertRule("divide-color:$x", `:where(.divide-color\\:\\$x>:not(:last-child)){--T-divide-color:var(--x);}`);
  assertRule("divide-style:dashed", `:where(.divide-style\\:dashed>:not(:last-child)){--T-divide-style:dashed;}`);
  assertRule("divide-style:dotted", `:where(.divide-style\\:dotted>:not(:last-child)){--T-divide-style:dotted;}`);
  assertRule("divide-style:[wavy]", `:where(.divide-style\\:\\[wavy\\]>:not(:last-child)){--T-divide-style:wavy;}`);
  assertRule("divide-style:$style", `:where(.divide-style\\:\\$style>:not(:last-child)){--T-divide-style:var(--style);}`);
  // Slot prefixes reject CSS-wide values.
  assertRule("divide-style:inherit", "");

  assertMerge(["divide-x-width:1", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-y-width:1", "divide-y-width:2"], "divide-y-width:2");
  assertMerge(["divide-x-width:1", "divide-y-width:2"], "divide-x-width:1 divide-y-width:2");
  assertMerge(["divide-x-width:1!", "divide-x-width:2"], "divide-x-width:1!");
  assertMerge(["divide-y-width:1@hover", "divide-y-width:2"], "divide-y-width:1@hover divide-y-width:2");
  assertMerge(["divide-y-width:1@hover", "divide-y-width:2@hover"], "divide-y-width:2@hover");
});

describe("logical dividers and isolated axis settings", () => {
  assertRule("divide-inline-width:1", `:where(.divide-inline-width\\:1>:not(:last-child)){--T-divide-inline-width:1px;${DIVIDE_INLINE}}`);
  assertRule("divide-block-width:2", `:where(.divide-block-width\\:2>:not(:last-child)){--T-divide-block-width:2px;${DIVIDE_BLOCK}}`);
  assertRule("divide-inline-width:0", `:where(.divide-inline-width\\:0>:not(:last-child)){--T-divide-inline-width:0px;${DIVIDE_INLINE}}`);
  assertRule("divide-inline-color:primary-500", ":where(.divide-inline-color\\:primary-500>:not(:last-child)){--T-divide-inline-color:var(--color-primary-500);}");
  assertRule("divide-block-color:neutral-500", ":where(.divide-block-color\\:neutral-500>:not(:last-child)){--T-divide-block-color:var(--color-neutral-500);}");
  assertRule("divide-inline-style:dashed", ":where(.divide-inline-style\\:dashed>:not(:last-child)){--T-divide-inline-style:dashed;}");
  assertRule("divide-block-style:dotted", ":where(.divide-block-style\\:dotted>:not(:last-child)){--T-divide-block-style:dotted;}");
  assertRule("divide-inline-width:-1", "");
  assertRule("divide-inline-color:bogus", "");
  assertMerge(["divide-inline-color:primary-400", "divide-inline-color:primary-500"], "divide-inline-color:primary-500");
  assertMerge(["divide-inline-color:primary-500", "divide-color:neutral-500!"], "divide-inline-color:primary-500 divide-color:neutral-500!");
  assertMerge(["divide-inline-style:dashed", "divide-block-style:dotted"], "divide-inline-style:dashed divide-block-style:dotted");
  assertMerge(["divide-inline-width:1", "divide-block-width:1"], "divide-inline-width:1 divide-block-width:1");
});

describe("border-image (source / slice / width / outset / repeat + shorthand)", () => {
  assertRule("border-image-source:none", ".border-image-source\\:none{border-image-source:none;}");
  assertRule("border-image-source:[url(b.png)]", ".border-image-source\\:\\[url\\(b\\.png\\)\\]{border-image-source:url(b.png);}");
  assertRule("border-image-slice:30", ".border-image-slice\\:30{border-image-slice:30;}");
  assertRule("border-image-slice:[30%_fill]", ".border-image-slice\\:\\[30\\%_fill\\]{border-image-slice:30% fill;}");
  assertRule("border-image-slice:[fill_10_20_30_40]", ".border-image-slice\\:\\[fill_10_20_30_40\\]{border-image-slice:fill 10 20 30 40;}");
  assertRule("border-image-slice:[-30]", "");
  assertRule("border-image-slice:[10_20_30_40_50]", "");
  assertRule("border-image-slice:[fill_fill_30]", "");
  assertRule("border-image-width:3", ".border-image-width\\:3{border-image-width:3;}");
  assertRule("border-image-width:[10%_auto_2]", ".border-image-width\\:\\[10\\%_auto_2\\]{border-image-width:10% auto 2;}");
  assertRule("border-image-width:[-1]", "");
  assertRule("border-image-width:[1_2_3_4_5]", "");
  assertRule("border-image-outset:[2]", ".border-image-outset\\:\\[2\\]{border-image-outset:2;}");
  assertRule("border-image-outset:[2_4px]", ".border-image-outset\\:\\[2_4px\\]{border-image-outset:2 4px;}");
  assertRule("border-image-outset:[10%]", "");
  assertRule("border-image-outset:[-2]", "");
  assertRule("border-image-repeat:round", ".border-image-repeat\\:round{border-image-repeat:round;}");
  assertRule("border-image-repeat:stretch", ".border-image-repeat\\:stretch{border-image-repeat:stretch;}");
  assertRule("border-image-repeat:space", ".border-image-repeat\\:space{border-image-repeat:space;}");
  assertRule("border-image-repeat:[stretch_round]", ".border-image-repeat\\:\\[stretch_round\\]{border-image-repeat:stretch round;}");
  assertRule("border-image-repeat:[inherit]", ".border-image-repeat\\:\\[inherit\\]{border-image-repeat:inherit;}");
  assertRule("border-image-repeat:[inherit_round]", ".border-image-repeat\\:\\[inherit_round\\]{border-image-repeat:inherit round;}");
  assertRule("border-image-repeat:[stretch_round_space]", "");
  assertRule("border-image-repeat:[stretch_foo]", ".border-image-repeat\\:\\[stretch_foo\\]{border-image-repeat:stretch foo;}");
  assertRule("border-image-repeat:$x", ".border-image-repeat\\:\\$x{border-image-repeat:var(--x);}");
  assertRule("border-image-repeat:inherit", ".border-image-repeat\\:inherit{border-image-repeat:inherit;}");
  assertRule("border-image-repeat:foo", "");
  assertRule("border-repeat:round", "");
  assertRule("border-image:[url(b.png)_30_round]", ".border-image\\:\\[url\\(b\\.png\\)_30_round\\]{border-image:url(b.png) 30 round;}");

  assertMerge(["border-image:[url(border.png)_30]", "border-image-source:none"], "border-image:[url(border.png)_30] border-image-source:none");
  assertMerge(["border-image-source:none", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(border.png)_30]", "border-image-slice:30"], "border-image:[url(border.png)_30] border-image-slice:30");
  assertMerge(["border-image-slice:30", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(border.png)_30]", "border-image-repeat:round"], "border-image:[url(border.png)_30] border-image-repeat:round");
  assertMerge(["border-image-repeat:round", "border-image:[url(border.png)_30]"], "border-image:[url(border.png)_30]");
  assertMerge(["border-image:[url(a.png)_20]", "border-image:[url(b.png)_30]"], "border-image:[url(b.png)_30]");
  assertMerge(["border-image-source:none", "border-image-source:[url(b.png)]"], "border-image-source:[url(b.png)]");
  assertMerge(["border-image-repeat:round", "border-image-repeat:stretch"], "border-image-repeat:stretch");
  assertMerge(["border-image:[url(border.png)_30]!", "border-image-repeat:round"], "border-image:[url(border.png)_30]!");
  assertMerge(["border-image-repeat:round@hover", "border-image:[url(border.png)_30]@hover"], "border-image:[url(border.png)_30]@hover");
});
