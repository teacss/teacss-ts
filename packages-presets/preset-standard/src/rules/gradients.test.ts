import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertPrimitives, assertUtilities, tester } from "../../tests/testers";

const bgLinearHead = "var(--T-g-bg-linear,var(--T-g-linear,)) var(--T-g-bg-space,var(--T-g-space,in oklab))";
const bgRadialHead = "var(--T-g-bg-shape,var(--T-g-shape,)) var(--T-g-bg-at,var(--T-g-at,)) var(--T-g-bg-space,var(--T-g-space,in oklab))";
const bgConicHead = "var(--T-g-bg-conic,var(--T-g-conic,)) var(--T-g-bg-at,var(--T-g-at,)) var(--T-g-bg-space,var(--T-g-space,in oklab))";

const borderLinearHead = "var(--T-g-border-linear,var(--T-g-linear,)) var(--T-g-border-space,var(--T-g-space,in oklab))";
const borderRadialHead = "var(--T-g-border-shape,var(--T-g-shape,)) var(--T-g-border-at,var(--T-g-at,)) var(--T-g-border-space,var(--T-g-space,in oklab))";
const borderConicHead = "var(--T-g-border-conic,var(--T-g-conic,)) var(--T-g-border-at,var(--T-g-at,)) var(--T-g-border-space,var(--T-g-space,in oklab))";

const maskBorderLinearHead = "var(--T-g-mask-border-linear,var(--T-g-linear,)) var(--T-g-mask-border-space,var(--T-g-space,in oklab))";
const maskBorderRadialHead = "var(--T-g-mask-border-shape,var(--T-g-shape,)) var(--T-g-mask-border-at,var(--T-g-at,)) var(--T-g-mask-border-space,var(--T-g-space,in oklab))";
const maskBorderConicHead = "var(--T-g-mask-border-conic,var(--T-g-conic,)) var(--T-g-mask-border-at,var(--T-g-at,)) var(--T-g-mask-border-space,var(--T-g-space,in oklab))";

const bgMiddleLp = "var(--T-g-bg-1-lp,var(--T-g-1-lp,))var(--T-g-bg-2-lp,var(--T-g-2-lp,))var(--T-g-bg-3-lp,var(--T-g-3-lp,))var(--T-g-bg-4-lp,var(--T-g-4-lp,))var(--T-g-bg-5-lp,var(--T-g-5-lp,))var(--T-g-bg-6-lp,var(--T-g-6-lp,))var(--T-g-bg-7-lp,var(--T-g-7-lp,))var(--T-g-bg-8-lp,var(--T-g-8-lp,))";
const bgMiddleAp = "var(--T-g-bg-1-ap,var(--T-g-1-ap,))var(--T-g-bg-2-ap,var(--T-g-2-ap,))var(--T-g-bg-3-ap,var(--T-g-3-ap,))var(--T-g-bg-4-ap,var(--T-g-4-ap,))var(--T-g-bg-5-ap,var(--T-g-5-ap,))var(--T-g-bg-6-ap,var(--T-g-6-ap,))var(--T-g-bg-7-ap,var(--T-g-7-ap,))var(--T-g-bg-8-ap,var(--T-g-8-ap,))";
const borderMiddleLp =
  "var(--T-g-border-1-lp,var(--T-g-1-lp,))var(--T-g-border-2-lp,var(--T-g-2-lp,))var(--T-g-border-3-lp,var(--T-g-3-lp,))var(--T-g-border-4-lp,var(--T-g-4-lp,))var(--T-g-border-5-lp,var(--T-g-5-lp,))var(--T-g-border-6-lp,var(--T-g-6-lp,))var(--T-g-border-7-lp,var(--T-g-7-lp,))var(--T-g-border-8-lp,var(--T-g-8-lp,))";
const borderMiddleAp =
  "var(--T-g-border-1-ap,var(--T-g-1-ap,))var(--T-g-border-2-ap,var(--T-g-2-ap,))var(--T-g-border-3-ap,var(--T-g-3-ap,))var(--T-g-border-4-ap,var(--T-g-4-ap,))var(--T-g-border-5-ap,var(--T-g-5-ap,))var(--T-g-border-6-ap,var(--T-g-6-ap,))var(--T-g-border-7-ap,var(--T-g-7-ap,))var(--T-g-border-8-ap,var(--T-g-8-ap,))";
const maskBorderMiddleLp =
  "var(--T-g-mask-border-1-lp,var(--T-g-1-lp,))var(--T-g-mask-border-2-lp,var(--T-g-2-lp,))var(--T-g-mask-border-3-lp,var(--T-g-3-lp,))var(--T-g-mask-border-4-lp,var(--T-g-4-lp,))var(--T-g-mask-border-5-lp,var(--T-g-5-lp,))var(--T-g-mask-border-6-lp,var(--T-g-6-lp,))var(--T-g-mask-border-7-lp,var(--T-g-7-lp,))var(--T-g-mask-border-8-lp,var(--T-g-8-lp,))";
const maskBorderMiddleAp =
  "var(--T-g-mask-border-1-ap,var(--T-g-1-ap,))var(--T-g-mask-border-2-ap,var(--T-g-2-ap,))var(--T-g-mask-border-3-ap,var(--T-g-3-ap,))var(--T-g-mask-border-4-ap,var(--T-g-4-ap,))var(--T-g-mask-border-5-ap,var(--T-g-5-ap,))var(--T-g-mask-border-6-ap,var(--T-g-6-ap,))var(--T-g-mask-border-7-ap,var(--T-g-7-ap,))var(--T-g-mask-border-8-ap,var(--T-g-8-ap,))";

const bgStop0 = "var(--T-g-bg-0-color,var(--T-g-0-color,transparent)) var(--T-g-bg-0-at-lp,var(--T-g-0-at-lp,0%))";
const bgStop9 = "var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-lp,var(--T-g-9-at-lp,100%))";
const bgConicStop0 = "var(--T-g-bg-0-color,var(--T-g-0-color,transparent)) var(--T-g-bg-0-at-ap,var(--T-g-0-at-ap,0%))";
const bgConicStop9 = "var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-ap,var(--T-g-9-at-ap,100%))";

const borderStop0 = "var(--T-g-border-0-color,var(--T-g-0-color,transparent)) var(--T-g-border-0-at-lp,var(--T-g-0-at-lp,0%))";
const borderStop9 = "var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-lp,var(--T-g-9-at-lp,100%))";
const borderConicStop0 = "var(--T-g-border-0-color,var(--T-g-0-color,transparent)) var(--T-g-border-0-at-ap,var(--T-g-0-at-ap,0%))";
const borderConicStop9 = "var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-ap,var(--T-g-9-at-ap,100%))";

const maskBorderStop0 = "var(--T-g-mask-border-0-color,var(--T-g-0-color,var(--color-border, #D9D9D9))) var(--T-g-mask-border-0-at-lp,var(--T-g-0-at-lp,0%))";
const maskBorderStop9 = "var(--T-g-mask-border-9-color,var(--T-g-9-color,var(--color-border, #D9D9D9))) var(--T-g-mask-border-9-at-lp,var(--T-g-9-at-lp,100%))";
const maskBorderConicStop0 = "var(--T-g-mask-border-0-color,var(--T-g-0-color,var(--color-border, #D9D9D9))) var(--T-g-mask-border-0-at-ap,var(--T-g-0-at-ap,0%))";
const maskBorderConicStop9 = "var(--T-g-mask-border-9-color,var(--T-g-9-color,var(--color-border, #D9D9D9))) var(--T-g-mask-border-9-at-ap,var(--T-g-9-at-ap,100%))";

function bgImage(type: string, head: string, stop0 = bgStop0, stop9 = bgStop9) {
  const middle = type.endsWith("conic") ? bgMiddleAp : bgMiddleLp;
  return `background-image:${type}-gradient(${head}, ${stop0}${middle}, ${stop9});`;
}

function borderImage(type: string, head: string, stop0 = borderStop0, stop9 = borderStop9) {
  const middle = type.endsWith("conic") ? borderMiddleAp : borderMiddleLp;
  return `border-image-source:${type}-gradient(${head}, ${stop0}${middle}, ${stop9});`;
}

function maskBorderImage(type: string, head: string, stop0 = maskBorderStop0, stop9 = maskBorderStop9) {
  const middle = type.endsWith("conic") ? maskBorderMiddleAp : maskBorderMiddleLp;
  return `mask-border-source:${type}-gradient(${head}, ${stop0}${middle}, ${stop9});`;
}

describe("generated gradient surface tokens", () => {
  assertUtilities("bg-gradient:linear", `.bg-gradient\\:linear{${bgImage("linear", bgLinearHead)}}`);
  assertUtilities("bg-gradient:radial", `.bg-gradient\\:radial{${bgImage("radial", bgRadialHead)}}`);
  assertUtilities("bg-gradient:conic", `.bg-gradient\\:conic{${bgImage("conic", bgConicHead, bgConicStop0, bgConicStop9)}}`);
  assertUtilities("bg-gradient:repeating-linear", `.bg-gradient\\:repeating-linear{${bgImage("repeating-linear", bgLinearHead)}}`);
  assertUtilities("bg-gradient:repeating-radial", `.bg-gradient\\:repeating-radial{${bgImage("repeating-radial", bgRadialHead)}}`);
  assertUtilities("bg-gradient:repeating-conic", `.bg-gradient\\:repeating-conic{${bgImage("repeating-conic", bgConicHead, bgConicStop0, bgConicStop9)}}`);

  assertUtilities("border-gradient:linear", `.border-gradient\\:linear{${borderImage("linear", borderLinearHead)}}`);
  assertUtilities("border-gradient:radial", `.border-gradient\\:radial{${borderImage("radial", borderRadialHead)}}`);
  assertUtilities("border-gradient:conic", `.border-gradient\\:conic{${borderImage("conic", borderConicHead, borderConicStop0, borderConicStop9)}}`);
  assertUtilities("border-gradient:repeating-linear", `.border-gradient\\:repeating-linear{${borderImage("repeating-linear", borderLinearHead)}}`);
  assertUtilities("border-gradient:repeating-radial", `.border-gradient\\:repeating-radial{${borderImage("repeating-radial", borderRadialHead)}}`);
  assertUtilities("border-gradient:repeating-conic", `.border-gradient\\:repeating-conic{${borderImage("repeating-conic", borderConicHead, borderConicStop0, borderConicStop9)}}`);

  assertUtilities("mask-border-gradient:linear", `.mask-border-gradient\\:linear{${maskBorderImage("linear", maskBorderLinearHead)}}`);
  assertUtilities("mask-border-gradient:radial", `.mask-border-gradient\\:radial{${maskBorderImage("radial", maskBorderRadialHead)}}`);
  assertUtilities("mask-border-gradient:conic", `.mask-border-gradient\\:conic{${maskBorderImage("conic", maskBorderConicHead, maskBorderConicStop0, maskBorderConicStop9)}}`);
  assertUtilities("mask-border-gradient:repeating-linear", `.mask-border-gradient\\:repeating-linear{${maskBorderImage("repeating-linear", maskBorderLinearHead)}}`);
  assertUtilities("mask-border-gradient:repeating-radial", `.mask-border-gradient\\:repeating-radial{${maskBorderImage("repeating-radial", maskBorderRadialHead)}}`);
  assertUtilities("mask-border-gradient:repeating-conic", `.mask-border-gradient\\:repeating-conic{${maskBorderImage("repeating-conic", maskBorderConicHead, maskBorderConicStop0, maskBorderConicStop9)}}`);

  assertPrimitives("border-gradient:linear", ".border-gradient\\:linear{border-image-slice:1;}");
  assertPrimitives("mask-border-gradient:linear", ".mask-border-gradient\\:linear{mask-border-slice:1;}");
});

describe("generated gradient shared components", () => {
  assertUtilities("g-to:right", ".g-to\\:right{--T-g-linear:to right;}");
  assertUtilities("g-to:top-right", ".g-to\\:top-right{--T-g-linear:to top right;}");
  assertUtilities("g-angle:45deg", ".g-angle\\:45deg{--T-g-linear:45deg;}");
  assertUtilities("g-from:90deg", ".g-from\\:90deg{--T-g-conic:from 90deg;}");
  assertUtilities("g-at:center", ".g-at\\:center{--T-g-at:at center;}");
  assertUtilities("g-at:[left_2rem_top_25%]", ".g-at\\:\\[left_2rem_top_25\\%\\]{--T-g-at:at left 2rem top 25%;}");
  assertUtilities("g-shape:circle", ".g-shape\\:circle{--T-g-shape:circle;}");
  assertUtilities("g-shape:closest-side", ".g-shape\\:closest-side{--T-g-shape:closest-side;}");
  assertUtilities("g-shape:[40px_60%]", ".g-shape\\:\\[40px_60\\%\\]{--T-g-shape:40px 60%;}");
  assertUtilities("g-space:oklab", ".g-space\\:oklab{--T-g-space:in oklab;}");
  assertUtilities("g-space:display-p3-linear", ".g-space\\:display-p3-linear{--T-g-space:in display-p3-linear;}");
  assertUtilities("g-space:oklch-longer", ".g-space\\:oklch-longer{--T-g-space:in oklch longer hue;}");
  assertUtilities("g-to/border:left", ".g-to\\/border\\:left{--T-g-border-linear:to left;}");
  assertUtilities("g-space/mask-border:hsl-shorter", ".g-space\\/mask-border\\:hsl-shorter{--T-g-mask-border-space:in hsl shorter hue;}");

  assertMatched("g-angle:45", []);
  assertMatched("g-from:90", []);
  assertMatched("g-to:right-top", []);
  assertMatched("g-size:closest-side", []);
  assertMatched("g-hue:shorter", []);
  assertMatched("g-space:srgb-longer", []);
  assertMatched("g-at/mask:center", []);
});

describe("generated gradient indexed stops", () => {
  assertUtilities("g-0:teal-500_0%", ".g-0\\:teal-500_0\\%{--T-g-0-color:var(--color-teal-500);--T-g-0-at-lp:0%;--T-g-0-at-ap:0%;}");
  assertUtilities("g-9:pink-500_100%", ".g-9\\:pink-500_100\\%{--T-g-9-color:var(--color-pink-500);--T-g-9-at-lp:100%;--T-g-9-at-ap:100%;}");
  assertUtilities("g-5:orange-400_50%", ".g-5\\:orange-400_50\\%{--T-g-5-color:var(--color-orange-400);--T-g-5-at-lp:50%;--T-g-5-at-ap:50%;--T-g-5-lp:, var(--T-g-5-color,transparent) var(--T-g-5-at-lp,50%);--T-g-5-ap:, var(--T-g-5-color,transparent) var(--T-g-5-at-ap,50%);}");
  assertUtilities("g-2-color:yellow-400", ".g-2-color\\:yellow-400{--T-g-2-color:var(--color-yellow-400);--T-g-2-lp:, var(--T-g-2-color,transparent) var(--T-g-2-at-lp,20%);--T-g-2-ap:, var(--T-g-2-color,transparent) var(--T-g-2-at-ap,20%);}");
  assertUtilities("g-3-at:30%", ".g-3-at\\:30\\%{--T-g-3-at-lp:30%;--T-g-3-at-ap:30%;--T-g-3-lp:, var(--T-g-3-color,transparent) var(--T-g-3-at-lp,30%);--T-g-3-ap:, var(--T-g-3-color,transparent) var(--T-g-3-at-ap,30%);}");
  assertUtilities("g-4-at:180deg", ".g-4-at\\:180deg{--T-g-4-at-ap:180deg;--T-g-4-ap:, var(--T-g-4-color,transparent) var(--T-g-4-at-ap,40%);}");
  assertUtilities("g-0/border:red-500_0deg", ".g-0\\/border\\:red-500_0deg{--T-g-border-0-color:var(--color-red-500);--T-g-border-0-at-ap:0deg;}");
  assertUtilities("g-5/mask-border:none", ".g-5\\/mask-border\\:none{--T-g-mask-border-5-lp: ;--T-g-mask-border-5-ap: ;}");

  assertMatched("g-0:red-500_0", []);
  assertMatched("g-0:none", []);
  assertMatched("g-9:none", []);
  assertMatched("g0:red-500_0%", []);
  assertMatched("g-10:red-500_100%", []);
  assertMatched("g-stops:[red_0%,blue_100%]", []);
});

describe("generated gradient merge behavior", () => {
  assertMerge(["bg-gradient:linear", "bg-gradient:conic"], "bg-gradient:conic");
  assertMerge(["bg-gradient:linear", "border-gradient:conic"], "bg-gradient:linear border-gradient:conic");
  assertMerge(["bg-gradient:linear", "bg-image:none"], "bg-image:none");
  assertMerge(["bg-image:none", "bg-gradient:linear"], "bg-gradient:linear");
  assertMerge(["border-gradient:linear", "border-image-source:none"], "border-image-source:none");
  assertMerge(["border-image-source:none", "border-gradient:linear"], "border-gradient:linear");
  assertMerge(["border-gradient:linear", "border-image:[linear-gradient(red,blue)_1]"], "border-image:[linear-gradient(red,blue)_1]");
  assertMerge(["border-image:[linear-gradient(red,blue)_1]", "border-gradient:linear"], "border-gradient:linear");
  assertMerge(["border-gradient:linear", "border-image-slice:30"], "border-gradient:linear border-image-slice:30");
  assertMerge(["border-image-slice:30", "border-gradient:linear"], "border-image-slice:30 border-gradient:linear");
  assertMerge(["mask-border-gradient:linear", "mask-border-source:none"], "mask-border-source:none");
  assertMerge(["mask-border-source:none", "mask-border-gradient:linear"], "mask-border-gradient:linear");
  assertMerge(["mask-border-gradient:linear", "mask-border-slice:30"], "mask-border-gradient:linear mask-border-slice:30");
  assertMerge(["mask-border-slice:30", "mask-border-gradient:linear"], "mask-border-slice:30 mask-border-gradient:linear");

  assertMerge(["g-to:right", "g-angle:45deg"], "g-angle:45deg");
  assertMerge(["g-angle:45deg", "g-to:right"], "g-to:right");
  assertMerge(["g-to:right", "g-to/border:left"], "g-to:right g-to/border:left");
  assertMerge(["g-5:orange-400_50%", "g-5:none"], "g-5:none");
  assertMerge(["g-5:none", "g-5-color:orange-400"], "g-5-color:orange-400");
  assertMerge(["g-5-color:orange-400", "g-5-at:60%"], "g-5-color:orange-400 g-5-at:60%");
});

describe("removed gradient vocabulary", () => {
  assertMatched("bg-linear", []);
  assertMatched("bg-linear:oklch", []);
  assertMatched("bg-linear-to:right", []);
  assertMatched("bg-from:teal-500", []);
  assertMatched("bg-from-position:0%", []);
  assertMatched("border-linear", []);
  assertMatched("border-linear:45/oklch", []);
  assertMatched("border-from:red-500", []);
  assertMatched("border-to-position:100%", []);
  assertMatched("mask-gradient:linear", []);
  assertMatched("mask-border:linear", []);
});

describe("generated gradient component properties", () => {
  it("registers component variables as non-inheriting without theme-dependent initial values", async () => {
    const css = await tester.css("mask-border-gradient:linear g-0-color:red-500");

    expect(css).toContain('@property --T-g-0-color{syntax:"*";inherits:false;}');
    expect(css).toContain('@property --T-g-mask-border-0-color{syntax:"*";inherits:false;}');
    expect(css).not.toContain('@property --T-g-mask-border-0-color{syntax:"*";inherits:false;initial-value:var(--color-border');
  });
});
