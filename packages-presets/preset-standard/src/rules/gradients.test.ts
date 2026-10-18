import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertPrimitives, assertRule, assertUtilities, testerPromise } from "../../tests/testers";

const MASK_EDGE_BASE = "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;";
const MASK_EDGE_TOP = "--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));";
const MASK_EDGE_RIGHT = "--T-mask-r:linear-gradient(to right, var(--T-mask-r-1-color) var(--T-mask-r-1-position), var(--T-mask-r-9-color) var(--T-mask-r-9-position));";
const MASK_EDGE_BOTTOM = "--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));";
const MASK_EDGE_LEFT = "--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));";

const bgLinearHead = "var(--T-g-bg-linear,var(--T-g-linear,)) var(--T-g-bg-in,var(--T-g-in,in oklab))";
const bgRadialHead = "var(--T-g-bg-shape,var(--T-g-shape,)) var(--T-g-bg-at,var(--T-g-at,)) var(--T-g-bg-in,var(--T-g-in,in oklab))";
const bgConicHead = "var(--T-g-bg-conic,var(--T-g-conic,)) var(--T-g-bg-pivot,var(--T-g-pivot,)) var(--T-g-bg-in,var(--T-g-in,in oklab))";

const borderLinearHead = "var(--T-g-border-linear,var(--T-g-linear,)) var(--T-g-border-in,var(--T-g-in,in oklab))";
const borderRadialHead = "var(--T-g-border-shape,var(--T-g-shape,)) var(--T-g-border-at,var(--T-g-at,)) var(--T-g-border-in,var(--T-g-in,in oklab))";
const borderConicHead = "var(--T-g-border-conic,var(--T-g-conic,)) var(--T-g-border-pivot,var(--T-g-pivot,)) var(--T-g-border-in,var(--T-g-in,in oklab))";
const bgMiddlePosition =
  "var(--T-g-bg-2-position,var(--T-g-2-position,))var(--T-g-bg-3-position,var(--T-g-3-position,))var(--T-g-bg-4-position,var(--T-g-4-position,))var(--T-g-bg-5-position,var(--T-g-5-position,))var(--T-g-bg-6-position,var(--T-g-6-position,))var(--T-g-bg-7-position,var(--T-g-7-position,))var(--T-g-bg-8-position,var(--T-g-8-position,))";
const bgMiddleAngle = "var(--T-g-bg-2-angle,var(--T-g-2-angle,))var(--T-g-bg-3-angle,var(--T-g-3-angle,))var(--T-g-bg-4-angle,var(--T-g-4-angle,))var(--T-g-bg-5-angle,var(--T-g-5-angle,))var(--T-g-bg-6-angle,var(--T-g-6-angle,))var(--T-g-bg-7-angle,var(--T-g-7-angle,))var(--T-g-bg-8-angle,var(--T-g-8-angle,))";
const borderMiddlePosition =
  "var(--T-g-border-2-position,var(--T-g-2-position,))var(--T-g-border-3-position,var(--T-g-3-position,))var(--T-g-border-4-position,var(--T-g-4-position,))var(--T-g-border-5-position,var(--T-g-5-position,))var(--T-g-border-6-position,var(--T-g-6-position,))var(--T-g-border-7-position,var(--T-g-7-position,))var(--T-g-border-8-position,var(--T-g-8-position,))";
const borderMiddleAngle =
  "var(--T-g-border-2-angle,var(--T-g-2-angle,))var(--T-g-border-3-angle,var(--T-g-3-angle,))var(--T-g-border-4-angle,var(--T-g-4-angle,))var(--T-g-border-5-angle,var(--T-g-5-angle,))var(--T-g-border-6-angle,var(--T-g-6-angle,))var(--T-g-border-7-angle,var(--T-g-7-angle,))var(--T-g-border-8-angle,var(--T-g-8-angle,))";
const bgStop1 = "var(--T-g-bg-1-position,var(--T-g-1-position,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))))";
const bgStop9 = "var(--T-g-bg-9-position,var(--T-g-9-position,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%))))";
const bgConicStop1 = "var(--T-g-bg-1-angle,var(--T-g-1-angle,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-angle,var(--T-g-1-at-angle,0%))))";
const bgConicStop9 = "var(--T-g-bg-9-angle,var(--T-g-9-angle,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-angle,var(--T-g-9-at-angle,100%))))";

const borderStop1 = "var(--T-g-border-1-position,var(--T-g-1-position,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%))))";
const borderStop9 = "var(--T-g-border-9-position,var(--T-g-9-position,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-position,var(--T-g-9-at-position,100%))))";
const borderConicStop1 = "var(--T-g-border-1-angle,var(--T-g-1-angle,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-angle,var(--T-g-1-at-angle,0%))))";
const borderConicStop9 = "var(--T-g-border-9-angle,var(--T-g-9-angle,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-angle,var(--T-g-9-at-angle,100%))))";

const maskLinearHead = "var(--T-g-mask-linear-direction,var(--T-g-linear,)) var(--T-g-mask-in,var(--T-g-in,in oklab))";
const maskRadialHead = "var(--T-g-mask-shape,var(--T-g-shape,)) var(--T-g-mask-at,var(--T-g-at,)) var(--T-g-mask-in,var(--T-g-in,in oklab))";
const maskConicHead = "var(--T-g-mask-conic-start,var(--T-g-conic,)) var(--T-g-mask-pivot,var(--T-g-pivot,)) var(--T-g-mask-in,var(--T-g-in,in oklab))";
const maskMiddlePosition =
  "var(--T-g-mask-2-position,var(--T-g-2-position,))var(--T-g-mask-3-position,var(--T-g-3-position,))var(--T-g-mask-4-position,var(--T-g-4-position,))var(--T-g-mask-5-position,var(--T-g-5-position,))var(--T-g-mask-6-position,var(--T-g-6-position,))var(--T-g-mask-7-position,var(--T-g-7-position,))var(--T-g-mask-8-position,var(--T-g-8-position,))";
const maskMiddleAngle =
  "var(--T-g-mask-2-angle,var(--T-g-2-angle,))var(--T-g-mask-3-angle,var(--T-g-3-angle,))var(--T-g-mask-4-angle,var(--T-g-4-angle,))var(--T-g-mask-5-angle,var(--T-g-5-angle,))var(--T-g-mask-6-angle,var(--T-g-6-angle,))var(--T-g-mask-7-angle,var(--T-g-7-angle,))var(--T-g-mask-8-angle,var(--T-g-8-angle,))";
const maskStop1 = "var(--T-g-mask-1-position,var(--T-g-1-position,, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%))))";
const maskStop9 = "var(--T-g-mask-9-position,var(--T-g-9-position,, var(--T-g-mask-9-color,var(--T-g-9-color,transparent)) var(--T-g-mask-9-at-position,var(--T-g-9-at-position,100%))))";
const maskConicStop1 = "var(--T-g-mask-1-angle,var(--T-g-1-angle,, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-angle,var(--T-g-1-at-angle,0%))))";
const maskConicStop9 = "var(--T-g-mask-9-angle,var(--T-g-9-angle,, var(--T-g-mask-9-color,var(--T-g-9-color,transparent)) var(--T-g-mask-9-at-angle,var(--T-g-9-at-angle,100%))))";

function bgImage(type: string, head: string, stop1 = bgStop1, stop9 = bgStop9) {
  const middle = type.endsWith("conic") ? bgMiddleAngle : bgMiddlePosition;
  return `background-image:${type}-gradient(${head}${stop1}${middle}${stop9});`;
}

function borderImage(type: string, head: string, stop1 = borderStop1, stop9 = borderStop9) {
  const middle = type.endsWith("conic") ? borderMiddleAngle : borderMiddlePosition;
  return `border-image-source:${type}-gradient(${head}${stop1}${middle}${stop9});`;
}

function maskImage(type: string, head: string, stop1 = maskStop1, stop9 = maskStop9) {
  const middle = type === "conic" ? maskMiddleAngle : maskMiddlePosition;
  return `mask-image:${type}-gradient(${head}${stop1}${middle}${stop9});`;
}

function maskFamilyVar(family: string, name: string, fallback: string) {
  return `var(--T-g-mask-${family}-${name},${fallback})`;
}

function maskFamilyStop(family: string, index: number, kind: "position" | "angle") {
  const defaultPosition = index === 1 ? "0%" : index === 9 ? "100%" : `${index * 10}%`;
  const color = maskFamilyVar(family, `${index}-color`, `var(--T-g-mask-${index}-color,var(--T-g-${index}-color,transparent))`);
  const at = maskFamilyVar(family, `${index}-at-${kind}`, `var(--T-g-mask-${index}-at-${kind},var(--T-g-${index}-at-${kind},${defaultPosition}))`);
  const activeFallback = index === 1 || index === 9 ? `, ${color} ${at}` : "";
  return maskFamilyVar(family, `${index}-${kind}`, `var(--T-g-mask-${index}-${kind},var(--T-g-${index}-${kind},${activeFallback}))`);
}

function generatedMaskImage(family: "linear" | "radial" | "conic", head: string) {
  const source = "mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;";
  const kind = family === "conic" ? "angle" : "position";
  const stops = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => maskFamilyStop(family, index, kind)).join("");
  return `${source}--T-g-mask-${family}:${family}-gradient(${head}${stops});`;
}

describe("removed mask edge endpoint aliases", () => {
  assertRule("mask-t-from:50%", "");
  assertRule("mask-r-to:red-800", "");
  assertRule("mask-x-from:20%", "");
  assertRule("mask-y-to:30%", "");
  assertRule("mask-x-via:red", "");
  assertRule("mask-a-from:20%", "");
});

describe("mask edge indexed explicit stops", () => {
  assertRule("mask-t-1-color:red-800", `.mask-t-1-color\\:red-800{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-color:var(--color-red-800);}`);
  assertRule("mask-t-1-color:red/101", "");
  assertRule("mask-t-1-color:unset/30", "");
  assertRule("mask-t-1-color:inherit", "");
  assertRule("mask-t-1-position:20%", `.mask-t-1-position\\:20\\%{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:20%;}`);
  assertRule("mask-t-1-position:1e1%", `.mask-t-1-position\\:1e1\\%{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:10%;}`);
  assertRule("mask-t-1-position:1q", `.mask-t-1-position\\:1q{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:1q;}`);
  assertRule("mask-t-1-position:2rpx", "");
  assertRule("mask-t-1-position:4", `.mask-t-1-position\\:4{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-t-1-position:1/2", `.mask-t-1-position\\:1\\/2{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:50%;}`);
  assertRule("mask-t-1-position:1/3", `.mask-t-1-position\\:1\\/3{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-1-position:33.3333333333%;}`);
  assertRule("mask-t-9-position:full", "");
  assertRule("mask-t-9-position:100%", `.mask-t-9-position\\:100\\%{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-9-position:100%;}`);
  assertRule("mask-t-9-color:transparent", `.mask-t-9-color\\:transparent{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-9-color:transparent;}`);
  assertRule("mask-t-9-position:$fade|80%", `.mask-t-9-position\\:\\$fade\\|80\\%{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-9-position:var(--fade, 80%);}`);
  assertRule("mask-x-1-color:black", `.mask-x-1-color\\:black{${MASK_EDGE_BASE}${MASK_EDGE_LEFT}--T-mask-l-1-color:black;${MASK_EDGE_RIGHT}--T-mask-r-1-color:black;}`);
  assertRule("mask-y-9-position:85%", `.mask-y-9-position\\:85\\%{${MASK_EDGE_BASE}${MASK_EDGE_TOP}--T-mask-t-9-position:85%;${MASK_EDGE_BOTTOM}--T-mask-b-9-position:85%;}`);
  assertMatched("mask-t-0-color:black", []);
  assertMatched("mask-t-5-color:black", []);
  assertMatched("mask-t-1-angle:0deg", []);
});

describe("mask edge custom property registrations", () => {
  it("registers only the two edge stop indexes", async () => {
    const css = (await (await testerPromise).properties("mask-t-9-position:80%")) ?? "";
    expect(css.includes('@property --T-mask-t-1-position{syntax:"<length-percentage>";inherits:false;initial-value:0%;}')).toEqual(true);
    expect(css.includes('@property --T-mask-t-9-position{syntax:"<length-percentage>";inherits:false;initial-value:100%;}')).toEqual(true);
    expect(css.includes('@property --T-mask-t-1-color{syntax:"<color>";inherits:false;initial-value:black;}')).toEqual(true);
    expect(css.includes('@property --T-mask-t-9-color{syntax:"<color>";inherits:false;initial-value:transparent;}')).toEqual(true);
    expect(css.includes("--T-mask-top")).toEqual(false);
    expect(css.includes("--T-mask-right")).toEqual(false);
    expect(css.includes("--T-mask-bottom")).toEqual(false);
    expect(css.includes("--T-mask-left")).toEqual(false);
    expect(css.includes("--T-mask-linear")).toEqual(false);
    expect(css.includes("--T-mask-radial")).toEqual(false);
    expect(css.includes("--T-mask-conic")).toEqual(false);
  });
});

describe("mask edge merge behavior", () => {
  assertMerge(["mask-x-1-color:red", "mask-l-1-color:blue"], "mask-x-1-color:red mask-l-1-color:blue");
  assertMerge(["mask-l-1-color:red", "mask-x-1-color:blue"], "mask-x-1-color:blue");
});

describe("generated gradient surface tokens", () => {
  assertUtilities("bg-g:linear", `.bg-g\\:linear{${bgImage("linear", bgLinearHead)}}`);
  assertUtilities("bg-g:radial", `.bg-g\\:radial{${bgImage("radial", bgRadialHead)}}`);
  assertUtilities("bg-g:conic", `.bg-g\\:conic{${bgImage("conic", bgConicHead, bgConicStop1, bgConicStop9)}}`);
  assertUtilities("bg-g:repeating-linear", `.bg-g\\:repeating-linear{${bgImage("repeating-linear", bgLinearHead)}}`);
  assertUtilities("bg-g:repeating-radial", `.bg-g\\:repeating-radial{${bgImage("repeating-radial", bgRadialHead)}}`);
  assertUtilities("bg-g:repeating-conic", `.bg-g\\:repeating-conic{${bgImage("repeating-conic", bgConicHead, bgConicStop1, bgConicStop9)}}`);

  assertUtilities("border-g:linear", `.border-g\\:linear{${borderImage("linear", borderLinearHead)}}`);
  assertUtilities("border-g:radial", `.border-g\\:radial{${borderImage("radial", borderRadialHead)}}`);
  assertUtilities("border-g:conic", `.border-g\\:conic{${borderImage("conic", borderConicHead, borderConicStop1, borderConicStop9)}}`);
  assertUtilities("border-g:repeating-linear", `.border-g\\:repeating-linear{${borderImage("repeating-linear", borderLinearHead)}}`);
  assertUtilities("border-g:repeating-radial", `.border-g\\:repeating-radial{${borderImage("repeating-radial", borderRadialHead)}}`);
  assertUtilities("border-g:repeating-conic", `.border-g\\:repeating-conic{${borderImage("repeating-conic", borderConicHead, borderConicStop1, borderConicStop9)}}`);

  assertUtilities("mask-g-linear:on", `.mask-g-linear\\:on{${generatedMaskImage("linear", "var(--T-g-mask-linear-linear,var(--T-g-mask-linear-direction,var(--T-g-linear,))) var(--T-g-mask-linear-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))")}}`);
  assertUtilities("mask-g-radial:on", `.mask-g-radial\\:on{${generatedMaskImage("radial", "var(--T-g-mask-radial-shape,var(--T-g-mask-shape,var(--T-g-shape,))) var(--T-g-mask-radial-at,var(--T-g-mask-at,var(--T-g-at,))) var(--T-g-mask-radial-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))")}}`);
  assertUtilities("mask-g-conic:on", `.mask-g-conic\\:on{${generatedMaskImage("conic", "var(--T-g-mask-conic-conic,var(--T-g-mask-conic-start,var(--T-g-conic,))) var(--T-g-mask-conic-pivot,var(--T-g-mask-pivot,var(--T-g-pivot,))) var(--T-g-mask-conic-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))")}}`);
  assertUtilities("mask-g:linear", `.mask-g\\:linear{${maskImage("linear", maskLinearHead)}}`);
  assertUtilities("mask-g:radial", `.mask-g\\:radial{${maskImage("radial", maskRadialHead)}}`);
  assertUtilities("mask-g:conic", `.mask-g\\:conic{${maskImage("conic", maskConicHead, maskConicStop1, maskConicStop9)}}`);
  assertMatched("mask-g:repeating-linear", []);
  assertMatched("mask-g:repeating-radial", []);
  assertMatched("mask-g:repeating-conic", []);

  assertPrimitives("border-g:linear", ".border-g\\:linear{border-image-slice:1;}");
});

describe("generated mask gradient fixed family layers", () => {
  it("uses one fixed linear-radial-conic source for every mask activator", async () => {
    const css = (await (await testerPromise).rule(new Set(["mask-g-linear:on"]))) ?? "";

    expect(css.includes("mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;")).toEqual(true);
    expect(css.includes("--T-g-mask-linear:linear-gradient(")).toEqual(true);
    expect(css.includes("--T-g-mask-radial:radial-gradient(")).toEqual(false);
    expect(css.includes("--T-g-mask-conic:conic-gradient(")).toEqual(false);
  });

  it("keeps different generated mask families in the same fixed source", async () => {
    const css = (await (await testerPromise).rule(new Set(["mask-g-conic:on", "mask-g-linear:on", "mask-g-radial:on"]))) ?? "";

    expect(css.includes("mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;")).toEqual(true);
    expect(css.includes("--T-g-mask-linear:linear-gradient(")).toEqual(true);
    expect(css.includes("--T-g-mask-radial:radial-gradient(")).toEqual(true);
    expect(css.includes("--T-g-mask-conic:conic-gradient(")).toEqual(true);
    expect(css.includes("-layer")).toEqual(false);
  });

  assertUtilities("mask-g-linear-angle:45deg", ".mask-g-linear-angle\\:45deg{--T-g-mask-linear-linear:45deg;}");
  assertUtilities("mask-g-linear-to:right", ".mask-g-linear-to\\:right{--T-g-mask-linear-linear:to right;}");
  assertUtilities("mask-g-linear-in:oklab", ".mask-g-linear-in\\:oklab{--T-g-mask-linear-in:in oklab;}");
  assertUtilities("mask-g-radial-shape:circle", ".mask-g-radial-shape\\:circle{--T-g-mask-radial-shape:circle;}");
  assertUtilities("mask-g-radial-at:center", ".mask-g-radial-at\\:center{--T-g-mask-radial-at:at center;}");
  assertUtilities("mask-g-radial-in:oklch-longer", ".mask-g-radial-in\\:oklch-longer{--T-g-mask-radial-in:in oklch longer hue;}");
  assertUtilities("mask-g-conic-from:45deg", ".mask-g-conic-from\\:45deg{--T-g-mask-conic-conic:from 45deg;}");
  assertUtilities("mask-g-conic-pivot:center", ".mask-g-conic-pivot\\:center{--T-g-mask-conic-pivot:at center;}");
  assertUtilities("mask-g-conic-in:srgb", ".mask-g-conic-in\\:srgb{--T-g-mask-conic-in:in srgb;}");
  assertUtilities(
    "mask-g-linear-1-position:20%",
    ".mask-g-linear-1-position\\:20\\%{--T-g-mask-linear-1-at-position:20%;--T-g-mask-linear-1-position:, var(--T-g-mask-linear-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-linear-1-at-position,var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%)));}",
  );
  assertUtilities(
    "mask-g-linear-5-color:black",
    ".mask-g-linear-5-color\\:black{--T-g-mask-linear-5-color:black;--T-g-mask-linear-5-position:, var(--T-g-mask-linear-5-color,var(--T-g-mask-5-color,var(--T-g-5-color,transparent))) var(--T-g-mask-linear-5-at-position,var(--T-g-mask-5-at-position,var(--T-g-5-at-position,50%)));}",
  );
  assertUtilities("mask-g-radial-5:none", ".mask-g-radial-5\\:none{--T-g-mask-radial-5-position: ;}");
  assertUtilities("mask-g-linear-9:none", ".mask-g-linear-9\\:none{--T-g-mask-linear-9-position: ;}");
  assertUtilities("mask-g-conic-5-angle:180deg", ".mask-g-conic-5-angle\\:180deg{--T-g-mask-conic-5-at-angle:180deg;--T-g-mask-conic-5-angle:, var(--T-g-mask-conic-5-color,var(--T-g-mask-5-color,var(--T-g-5-color,transparent))) var(--T-g-mask-conic-5-at-angle,var(--T-g-mask-5-at-angle,var(--T-g-5-at-angle,50%)));}");

  assertMatched("mask-g-linear-5-angle:180deg", []);
  assertMatched("mask-g-radial-5-angle:180deg", []);
  assertMatched("mask-g-conic-5-position:50%", []);
  assertMatched("mask-g-conic-at:center", []);
  assertMatched("mask-g-radial-shape:-24px", []);

  it("keeps family, mask-surface, and shared fallback state in order", async () => {
    const css = await (await testerPromise).css("mask-g-linear:on mask-g-radial:on g-1-color:gray-900 mask-g-1-color:black mask-g-radial-1-color:white");

    expect(css.includes("var(--T-g-mask-linear-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent)))")).toEqual(true);
    expect(css.includes("var(--T-g-mask-radial-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent)))")).toEqual(true);
    expect(css.includes("--T-g-mask-radial-1-color:white")).toEqual(true);
  });
});

describe("generated gradient shared components", () => {
  // Bare placements use the published keyword table; offset positions and
  // reordered corners remain available through the bracket escape hatch.
  assertRule("g-at:top-left", ".g-at\\:top-left{--T-g-at:at top left;}");
  assertRule("g-at:bottom-right", ".g-at\\:bottom-right{--T-g-at:at bottom right;}");
  assertRule("g-to:bottom-left", ".g-to\\:bottom-left{--T-g-linear:to bottom left;}");
  assertRule("g-to:[right_top]", ".g-to\\:\\[right_top\\]{--T-g-linear:to right top;}");
  assertRule("g-at:[left_2rem]", ".g-at\\:\\[left_2rem\\]{--T-g-at:at left 2rem;}");
  assertMatched("g-to:center", []);
  assertMatched("g-to:right-top", []);
  assertMatched("g-at:center-left", []);
  assertMatched("g-at:left-2rem", []);
  assertMatched("g-at:left-2rem-top-25%", []);
  assertMatched("g-pivot:bottom-right-25%", []);
  assertUtilities("g-to:right", ".g-to\\:right{--T-g-linear:to right;}");
  assertUtilities("g-to:top-right", ".g-to\\:top-right{--T-g-linear:to top right;}");
  assertUtilities("g-angle:45deg", ".g-angle\\:45deg{--T-g-linear:45deg;}");
  assertUtilities("g-angle:+45deg", ".g-angle\\:\\+45deg{--T-g-linear:+45deg;}");
  assertUtilities("g-from:90deg", ".g-from\\:90deg{--T-g-conic:from 90deg;}");
  assertUtilities("g-at:center", ".g-at\\:center{--T-g-at:at center;}");
  assertUtilities("g-at:[left_2rem_top_25%]", ".g-at\\:\\[left_2rem_top_25\\%\\]{--T-g-at:at left 2rem top 25%;}");
  assertUtilities("g-pivot:center", ".g-pivot\\:center{--T-g-pivot:at center;}");
  assertUtilities("g-pivot:[left_2rem_top_25%]", ".g-pivot\\:\\[left_2rem_top_25\\%\\]{--T-g-pivot:at left 2rem top 25%;}");
  assertUtilities("g-shape:circle", ".g-shape\\:circle{--T-g-shape:circle;}");
  assertUtilities("g-shape:closest-side", ".g-shape\\:closest-side{--T-g-shape:closest-side;}");
  assertUtilities("g-shape:[40px_60%]", ".g-shape\\:\\[40px_60\\%\\]{--T-g-shape:40px 60%;}");
  assertUtilities("g-shape:10cqi", ".g-shape\\:10cqi{--T-g-shape:10cqi;}");
  assertUtilities("g-shape:24px", ".g-shape\\:24px{--T-g-shape:24px;}");
  assertUtilities("g-shape:[-24px]", ".g-shape\\:\\[-24px\\]{--T-g-shape:-24px;}");
  assertUtilities("g-to:$to|[to_right]", ".g-to\\:\\$to\\|\\[to_right\\]{--T-g-linear:var(--to, to right);}");
  assertUtilities("g-angle:$angle|45deg", ".g-angle\\:\\$angle\\|45deg{--T-g-linear:var(--angle, 45deg);}");
  assertUtilities("g-from:$from|[from_45deg]", ".g-from\\:\\$from\\|\\[from_45deg\\]{--T-g-conic:var(--from, from 45deg);}");
  assertUtilities("g-at:$at|[at_center]", ".g-at\\:\\$at\\|\\[at_center\\]{--T-g-at:var(--at, at center);}");
  assertUtilities("g-pivot:$pivot|[at_center]", ".g-pivot\\:\\$pivot\\|\\[at_center\\]{--T-g-pivot:var(--pivot, at center);}");
  assertUtilities("g-shape:$shape|[circle_closest-side]", ".g-shape\\:\\$shape\\|\\[circle_closest-side\\]{--T-g-shape:var(--shape, circle closest-side);}");
  assertUtilities("g-in:$in|[in_oklab]", ".g-in\\:\\$in\\|\\[in_oklab\\]{--T-g-in:var(--in, in oklab);}");
  assertUtilities("g-in:$in|[in_oklch_longer_hue]", ".g-in\\:\\$in\\|\\[in_oklch_longer_hue\\]{--T-g-in:var(--in, in oklch longer hue);}");
  assertUtilities("g-in:oklab", ".g-in\\:oklab{--T-g-in:in oklab;}");
  assertUtilities("g-in:display-p3-linear", ".g-in\\:display-p3-linear{--T-g-in:in display-p3-linear;}");
  assertUtilities("g-in:oklch-longer", ".g-in\\:oklch-longer{--T-g-in:in oklch longer hue;}");
  assertUtilities("bg-g-in:oklab", ".bg-g-in\\:oklab{--T-g-bg-in:in oklab;}");
  assertUtilities("border-g-in:oklch-longer", ".border-g-in\\:oklch-longer{--T-g-border-in:in oklch longer hue;}");
  assertUtilities("bg-g-to:left", ".bg-g-to\\:left{--T-g-bg-linear:to left;}");
  assertUtilities("border-g-to:left", ".border-g-to\\:left{--T-g-border-linear:to left;}");
  assertUtilities("bg-g-angle:45deg", ".bg-g-angle\\:45deg{--T-g-bg-linear:45deg;}");
  assertUtilities("border-g-angle:$angle", ".border-g-angle\\:\\$angle{--T-g-border-linear:var(--angle);}");
  assertUtilities("bg-g-to:$to", ".bg-g-to\\:\\$to{--T-g-bg-linear:var(--to);}");
  assertUtilities("border-g-from:$from", ".border-g-from\\:\\$from{--T-g-border-conic:var(--from);}");
  assertUtilities("bg-g-at:$at", ".bg-g-at\\:\\$at{--T-g-bg-at:var(--at);}");
  assertUtilities("border-g-pivot:$pivot", ".border-g-pivot\\:\\$pivot{--T-g-border-pivot:var(--pivot);}");
  assertUtilities("border-g-shape:$shape", ".border-g-shape\\:\\$shape{--T-g-border-shape:var(--shape);}");
  assertUtilities("bg-g-in:$in", ".bg-g-in\\:\\$in{--T-g-bg-in:var(--in);}");
  assertUtilities("mask-g-to:right", ".mask-g-to\\:right{--T-g-mask-linear-direction:to right;}");
  assertUtilities("mask-g-angle:45deg", ".mask-g-angle\\:45deg{--T-g-mask-linear-direction:45deg;}");
  assertUtilities("mask-g-from:$from|[from_45deg]", ".mask-g-from\\:\\$from\\|\\[from_45deg\\]{--T-g-mask-conic-start:var(--from, from 45deg);}");
  assertUtilities("mask-g-at:center", ".mask-g-at\\:center{--T-g-mask-at:at center;}");
  assertUtilities("mask-g-pivot:center", ".mask-g-pivot\\:center{--T-g-mask-pivot:at center;}");
  assertUtilities("mask-g-shape:circle", ".mask-g-shape\\:circle{--T-g-mask-shape:circle;}");
  assertUtilities("mask-g-in:oklab", ".mask-g-in\\:oklab{--T-g-mask-in:in oklab;}");
  assertMatched("g-to:45deg", []);
  assertMatched("g-angle:right", []);
  assertMatched("g-angle:45", []);
  assertMatched("g-angle:[to_right]", []);
  assertMatched("g-from:90", []);
  assertMatched("g-to:right-top", []);
  assertMatched("g-size:closest-side", []);
  assertMatched("g-hue:shorter", []);
  assertMatched("g-in:srgb-longer", []);
  assertMatched("g-to:$to|right", []);
  assertMatched("g-angle:$angle|right", []);
  assertMatched("g-angle:$angle|[to_right]", []);
  assertMatched("g-from:$from|45deg", []);
  assertMatched("g-at:$at|center", []);
  assertMatched("g-pivot:$pivot|center", []);
  assertMatched("g-in:$in|oklab", []);
  assertMatched("g-shape:-24px", []);
  assertMatched("bg-g-shape:-24px", []);
  assertMatched("border-g-shape:-24px", []);
  assertMatched("mask-g-shape:-24px", []);
  assertMatched("g-shape:$shape|[_]", []);
  assertMatched("g-shape:[circle_at_center]", []);
  assertMatched("g-shape:$shape|[circle_at_center]", []);
  assertMatched("g-shape:$shape|[circle_in_oklab]", []);
});

describe("gradient custom property registrations", () => {
  it("registers each used mask surface component exactly once", async () => {
    const css = (await (await testerPromise).properties("mask-g-linear:on mask-g-conic:on mask-g-to:right")) ?? "";

    expect(css.match(/@property --T-g-mask-linear\{/g)?.length).toEqual(1);
    expect(css.match(/@property --T-g-mask-conic\{/g)?.length).toEqual(1);
    expect(css.match(/@property --T-g-mask-linear-direction\{/g)?.length).toEqual(1);
    expect(css.match(/@property --T-g-mask-conic-start\{/g)?.length).toEqual(1);
  });
});

describe("generated gradient indexed stops", () => {
  assertUtilities("g-1-color:teal-500", ".g-1-color\\:teal-500{--T-g-1-color:var(--color-teal-500);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);--T-g-1-angle:, var(--T-g-1-color,transparent) var(--T-g-1-at-angle,0%);}");
  assertRule("g-1-color:inherit/50", "");
  assertRule("g-1-color:inherit", "");
  assertUtilities("g-2-color:cyan-400", ".g-2-color\\:cyan-400{--T-g-2-color:var(--color-cyan-400);--T-g-2-position:, var(--T-g-2-color,transparent) var(--T-g-2-at-position,20%);--T-g-2-angle:, var(--T-g-2-color,transparent) var(--T-g-2-at-angle,20%);}");
  assertUtilities("g-9-position:100%", ".g-9-position\\:100\\%{--T-g-9-at-position:100%;--T-g-9-position:, var(--T-g-9-color,transparent) var(--T-g-9-at-position,100%);}");
  assertUtilities("g-5-color:orange-400", ".g-5-color\\:orange-400{--T-g-5-color:var(--color-orange-400);--T-g-5-position:, var(--T-g-5-color,transparent) var(--T-g-5-at-position,50%);--T-g-5-angle:, var(--T-g-5-color,transparent) var(--T-g-5-at-angle,50%);}");
  assertUtilities("g-3-position:30%", ".g-3-position\\:30\\%{--T-g-3-at-position:30%;--T-g-3-position:, var(--T-g-3-color,transparent) var(--T-g-3-at-position,30%);}");
  assertUtilities("g-4-angle:180deg", ".g-4-angle\\:180deg{--T-g-4-at-angle:180deg;--T-g-4-angle:, var(--T-g-4-color,transparent) var(--T-g-4-at-angle,40%);}");
  assertUtilities(
    "border-g-1-color:red-500",
    ".border-g-1-color\\:red-500{--T-g-border-1-color:var(--color-red-500);--T-g-border-1-position:, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%));--T-g-border-1-angle:, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-angle,var(--T-g-1-at-angle,0%));}",
  );
  assertUtilities("border-g-1-angle:0deg", ".border-g-1-angle\\:0deg{--T-g-border-1-at-angle:0deg;--T-g-border-1-angle:, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-angle,var(--T-g-1-at-angle,0%));}");
  assertUtilities("g-1:none", ".g-1\\:none{--T-g-1-position: ;--T-g-1-angle: ;}");
  assertUtilities("g-5:none", ".g-5\\:none{--T-g-5-position: ;--T-g-5-angle: ;}");
  assertUtilities("g-9:none", ".g-9\\:none{--T-g-9-position: ;--T-g-9-angle: ;}");
  assertUtilities("bg-g-1:none", ".bg-g-1\\:none{--T-g-bg-1-position: ;--T-g-bg-1-angle: ;}");
  assertUtilities("border-g-8:none", ".border-g-8\\:none{--T-g-border-8-position: ;--T-g-border-8-angle: ;}");
  assertUtilities(
    "mask-g-1-color:black",
    ".mask-g-1-color\\:black{--T-g-mask-1-color:black;--T-g-mask-1-position:, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%));--T-g-mask-1-angle:, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-angle,var(--T-g-1-at-angle,0%));}",
  );
  assertUtilities("mask-g-5-position:50%", ".mask-g-5-position\\:50\\%{--T-g-mask-5-at-position:50%;--T-g-mask-5-position:, var(--T-g-mask-5-color,var(--T-g-5-color,transparent)) var(--T-g-mask-5-at-position,var(--T-g-5-at-position,50%));}");
  assertUtilities("mask-g-5-angle:180deg", ".mask-g-5-angle\\:180deg{--T-g-mask-5-at-angle:180deg;--T-g-mask-5-angle:, var(--T-g-mask-5-color,var(--T-g-5-color,transparent)) var(--T-g-mask-5-at-angle,var(--T-g-5-at-angle,50%));}");
  assertUtilities("mask-g-5:none", ".mask-g-5\\:none{--T-g-mask-5-position: ;--T-g-mask-5-angle: ;}");
  assertMatched("g-1:teal-500_0%", []);
  assertMatched("g1-color:teal-500", []);
  assertMatched("g1-at:0%", []);
  assertMatched("g1:teal-500_0%", []);
  assertMatched("g-5-color:none", []);
  assertMatched("g-5-at:50%", []);
  assertMatched("g-5-at:none", []);
  assertMatched("g-5-offset:50%", []);
  assertMatched("g-5-position:180deg", []);
  assertMatched("g-5-angle:20px", []);
  assertMatched("g-10:none", []);
  assertMatched("g-10:red-500_100%", []);
  assertMatched("g10-color:red-500", []);
  assertMatched("g10-at:100%", []);
  assertMatched("g-stops:[red_0%,blue_100%]", []);
  assertMatched("g-0-color:teal-500", []);
  assertMatched("g-0:none", []);
  assertMatched("bg-g-0-position:0%", []);
});

describe("generated gradient stop math functions", () => {
  assertUtilities("g-1-position:[calc(50%_+_10px)]", ".g-1-position\\:\\[calc\\(50\\%_\\+_10px\\)\\]{--T-g-1-at-position:calc(50% + 10px);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[min(10%,20px)]", ".g-1-position\\:\\[min\\(10\\%\\,20px\\)\\]{--T-g-1-at-position:min(10%,20px);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[clamp(10%,15%,20%)]", ".g-1-position\\:\\[clamp\\(10\\%\\,15\\%\\,20\\%\\)\\]{--T-g-1-at-position:clamp(10%,15%,20%);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-9-angle:[calc(360deg/3)]", ".g-9-angle\\:\\[calc\\(360deg\\/3\\)\\]{--T-g-9-at-angle:calc(360deg / 3);--T-g-9-angle:, var(--T-g-9-color,transparent) var(--T-g-9-at-angle,100%);}");
  assertUtilities("g-1-angle:[max(45deg,0.25turn)]", ".g-1-angle\\:\\[max\\(45deg\\,0\\.25turn\\)\\]{--T-g-1-at-angle:max(45deg,0.25turn);--T-g-1-angle:, var(--T-g-1-color,transparent) var(--T-g-1-at-angle,0%);}");
  assertUtilities("bg-g-1-position:[calc(10%_+_2px)]", ".bg-g-1-position\\:\\[calc\\(10\\%_\\+_2px\\)\\]{--T-g-bg-1-at-position:calc(10% + 2px);--T-g-bg-1-position:, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%));}");
  assertUtilities("border-g-1-position:[calc(10%_+_2px)]", ".border-g-1-position\\:\\[calc\\(10\\%_\\+_2px\\)\\]{--T-g-border-1-at-position:calc(10% + 2px);--T-g-border-1-position:, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%));}");
  assertUtilities("mask-g-1-position:[calc(10%_+_2px)]", ".mask-g-1-position\\:\\[calc\\(10\\%_\\+_2px\\)\\]{--T-g-mask-1-at-position:calc(10% + 2px);--T-g-mask-1-position:, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%));}");
  assertUtilities(
    "mask-g-linear-1-position:[calc(100%-2rem)]",
    ".mask-g-linear-1-position\\:\\[calc\\(100\\%-2rem\\)\\]{--T-g-mask-linear-1-at-position:calc(100% - 2rem);--T-g-mask-linear-1-position:, var(--T-g-mask-linear-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-linear-1-at-position,var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%)));}",
  );
  assertUtilities(
    "mask-g-radial-1-position:[calc(100%-2rem)]",
    ".mask-g-radial-1-position\\:\\[calc\\(100\\%-2rem\\)\\]{--T-g-mask-radial-1-at-position:calc(100% - 2rem);--T-g-mask-radial-1-position:, var(--T-g-mask-radial-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-radial-1-at-position,var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%)));}",
  );
  assertUtilities(
    "mask-g-conic-1-angle:[calc(360deg/3)]",
    ".mask-g-conic-1-angle\\:\\[calc\\(360deg\\/3\\)\\]{--T-g-mask-conic-1-at-angle:calc(360deg / 3);--T-g-mask-conic-1-angle:, var(--T-g-mask-conic-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-conic-1-at-angle,var(--T-g-mask-1-at-angle,var(--T-g-1-at-angle,0%)));}",
  );
  // Raw escape hatch: structural checks plus the single-value budget; the
  // dimension grammar binds bare spellings only.
  assertUtilities("g-1-position:[foo]", ".g-1-position\\:\\[foo\\]{--T-g-1-at-position:foo;--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[calcx(1px)]", ".g-1-position\\:\\[calcx\\(1px\\)\\]{--T-g-1-at-position:calcx(1px);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[calc]", ".g-1-position\\:\\[calc\\]{--T-g-1-at-position:calc;--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[round(up,_50%,_10px)]", ".g-1-position\\:\\[round\\(up\\,_50\\%\\,_10px\\)\\]{--T-g-1-at-position:round(up, 50%, 10px);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-1-position:[env(safe-area-inset-top)]", ".g-1-position\\:\\[env\\(safe-area-inset-top\\)\\]{--T-g-1-at-position:env(safe-area-inset-top);--T-g-1-position:, var(--T-g-1-color,transparent) var(--T-g-1-at-position,0%);}");
  assertUtilities("g-9-angle:[mod(400deg,_360deg)]", ".g-9-angle\\:\\[mod\\(400deg\\,_360deg\\)\\]{--T-g-9-at-angle:mod(400deg, 360deg);--T-g-9-angle:, var(--T-g-9-color,transparent) var(--T-g-9-at-angle,100%);}");
  assertMatched("g-1-position:[1px_2px]", []);
  assertUtilities("g-1-angle:[10px]", ".g-1-angle\\:\\[10px\\]{--T-g-1-at-angle:10px;--T-g-1-angle:, var(--T-g-1-color,transparent) var(--T-g-1-at-angle,0%);}");
  assertMatched("g-1-position:calc(50%+10px)", []);
});

describe("generated gradient merge behavior", () => {
  assertMerge(["bg-g:linear", "bg-g:conic"], "bg-g:conic");
  assertMerge(["bg-g:linear", "border-g:conic"], "bg-g:linear border-g:conic");
  assertMerge(["bg-g:linear", "bg-image:none"], "bg-image:none");
  assertMerge(["bg-image:none", "bg-g:linear"], "bg-g:linear");
  assertMerge(["border-g:linear", "border-image-source:none"], "border-image-source:none");
  assertMerge(["border-image-source:none", "border-g:linear"], "border-g:linear");
  assertMerge(["border-g:linear", "border-image:[linear-gradient(red,blue)_1]"], "border-image:[linear-gradient(red,blue)_1]");
  assertMerge(["border-image:[linear-gradient(red,blue)_1]", "border-g:linear"], "border-g:linear");
  assertMerge(["border-g:linear", "border-image-slice:30"], "border-g:linear border-image-slice:30");
  assertMerge(["border-image-slice:30", "border-g:linear"], "border-image-slice:30 border-g:linear");
  assertMerge(["g-to:right", "g-angle:45deg"], "g-angle:45deg");
  assertMerge(["g-angle:45deg", "g-to:right"], "g-to:right");
  assertMerge(["g-at:left", "g-pivot:right"], "g-at:left g-pivot:right");
  assertMerge(["g-pivot:left", "g-pivot:right"], "g-pivot:right");
  assertMerge(["g-in:oklab", "g-in:srgb"], "g-in:srgb");
  assertMerge(["g-to:right", "bg-g-to:left"], "g-to:right bg-g-to:left");
  assertMerge(["bg-g-to:left", "g-to:right"], "bg-g-to:left g-to:right");
  assertMerge(["bg-g-to:left", "border-g-to:bottom"], "bg-g-to:left border-g-to:bottom");
  assertMerge(["bg-g-to:right", "bg-g-angle:45deg"], "bg-g-angle:45deg");
  assertMerge(["bg-g-to:right!", "bg-g-angle:45deg"], "bg-g-to:right!");
  assertMerge(["bg-g-to:right@hover", "bg-g-angle:45deg@hover"], "bg-g-angle:45deg@hover");
  assertMerge(["bg-g-to:right@hover", "bg-g-angle:45deg"], "bg-g-to:right@hover bg-g-angle:45deg");
  assertMerge(["bg-g-at:left", "bg-g-pivot:right"], "bg-g-at:left bg-g-pivot:right");
  assertMerge(["g-5-color:orange-400", "g-5-color:amber-400"], "g-5-color:amber-400");
  assertMerge(["g-5-position:50%", "g-5-position:60%"], "g-5-position:60%");
  assertMerge(["g-5-angle:50%", "g-5-angle:60%"], "g-5-angle:60%");
  assertMerge(["g-5-position:20px", "g-5-angle:180deg"], "g-5-position:20px g-5-angle:180deg");
  assertMerge(["g-5-color:orange-400", "g-5-position:60%"], "g-5-color:orange-400 g-5-position:60%");
  assertMerge(["g-5-color:orange-400", "g-5-angle:180deg"], "g-5-color:orange-400 g-5-angle:180deg");
  assertMerge(["g-5-color:orange-400", "border-g-5-color:amber-400"], "g-5-color:orange-400 border-g-5-color:amber-400");
  assertMerge(["g-5-color:orange-400", "g-5-position:60%", "g-5-angle:180deg", "g-5:none"], "g-5:none");
  assertMerge(["g-5:none", "g-5-color:orange-400"], "g-5-color:orange-400");
  assertMerge(["g-1-color:teal-500", "g-1:none"], "g-1:none");
  assertMerge(["g-9:none", "g-9-position:80%"], "g-9-position:80%");
  assertMerge(["g-5:none", "bg-g-5-color:red-500"], "g-5:none bg-g-5-color:red-500");
  assertMerge(["g-5-color:red-500", "bg-g-5:none"], "g-5-color:red-500 bg-g-5:none");
  assertMerge(["g-5-color:red-500", "bg-g-5-color:blue-500"], "g-5-color:red-500 bg-g-5-color:blue-500");
  assertMerge(["g-1-color:red", "g-1-color"], "g-1-color:red g-1-color");
  assertMerge(["bg-image:none", "bg-g-0-color:red"], "bg-image:none bg-g-0-color:red");
  assertMerge(["bg-g-5:none", "bg-g-5-color:red-500"], "bg-g-5-color:red-500");
  assertMerge(["bg-g-5-color:red-500", "bg-g-5:none"], "bg-g-5:none");
  assertMerge(["mask-g-linear:on", "mask-g-radial:on"], "mask-g-linear:on mask-g-radial:on");
  assertMerge(["mask-g-conic:on", "mask-g-linear:on", "mask-g-radial:on"], "mask-g-conic:on mask-g-linear:on mask-g-radial:on");
  assertMerge(["mask-g-linear:on", "mask-g-linear:on"], "mask-g-linear:on");
  assertMerge(["mask-g-linear:on", "mask-g-linear-to:right"], "mask-g-linear:on mask-g-linear-to:right");
  assertMerge(["mask-g:linear", "mask-g:radial"], "mask-g:radial");
  assertMerge(["mask-g:conic", "mask-g:linear", "mask-g:radial"], "mask-g:radial");
  assertMerge(["mask-g:linear", "mask-g-radial:on"], "mask-g-radial:on");
  assertMerge(["mask-g-radial:on", "mask-g:linear"], "mask-g:linear");
  assertMerge(["mask-g-linear:on", "bg-g:radial"], "mask-g-linear:on bg-g:radial");
  assertMerge(["mask-g-linear:on", "mask-image:none"], "mask-image:none");
  assertMerge(["mask-image:none", "mask-g-linear:on"], "mask-g-linear:on");
  assertMerge(["mask-g-linear:on", "mask-g-radial:on", "mask-image:none"], "mask-image:none");
  assertMerge(["mask-image:none", "mask-g-linear:on", "mask-g-radial:on"], "mask-g-linear:on mask-g-radial:on");
  assertMerge(["mask-g-linear:on", "mask-radial"], "mask-g-linear:on mask-radial");
  assertMerge(["mask-radial", "mask-g-linear:on"], "mask-radial mask-g-linear:on");
  assertMerge(["mask-g-linear:on", "mask-t-1-position:20%"], "mask-t-1-position:20%");
  assertMerge(["mask-t-1-position:20%", "mask-g-linear:on"], "mask-g-linear:on");
  assertMerge(["mask-g-linear:on", "mask-g-radial:on", "mask-t-1-position:20%"], "mask-t-1-position:20%");
  assertMerge(["mask-t-1-position:20%", "mask-g-linear:on", "mask-g-radial:on"], "mask-g-linear:on mask-g-radial:on");
  assertMerge(["mask-g-linear:on", "mask-composite:exclude"], "mask-g-linear:on mask-composite:exclude");
  assertMerge(["mask-composite:exclude", "mask-g-linear:on"], "mask-g-linear:on");
  assertMerge(["g-to:right", "mask-g-to:left"], "g-to:right mask-g-to:left");
  assertMerge(["mask-g-to:right", "mask-g-angle:45deg"], "mask-g-angle:45deg");
  assertMerge(["mask-g-linear-to:right", "mask-g-linear-angle:45deg"], "mask-g-linear-angle:45deg");
  assertMerge(["mask-g-radial-at:left", "mask-g-conic-pivot:right"], "mask-g-radial-at:left mask-g-conic-pivot:right");
  assertMerge(["g-5-color:red-500", "mask-g-5-color:black"], "g-5-color:red-500 mask-g-5-color:black");
  assertMerge(["mask-g-5-color:black", "mask-g-5:none"], "mask-g-5:none");
  assertMerge(["mask-g-linear-5-color:black", "mask-g-linear-5:none"], "mask-g-linear-5:none");
  assertMerge(["mask-g-linear-5-color:black", "mask-g-linear-5-position:50%"], "mask-g-linear-5-color:black mask-g-linear-5-position:50%");
  assertMerge(["mask-g-linear-5-color:black", "mask-g-linear-5-color:white"], "mask-g-linear-5-color:white");
  assertMerge(["mask-g-linear-5-color:black!", "mask-g-linear-5-color:white"], "mask-g-linear-5-color:black!");
  assertMerge(["mask-g-linear-5-color:black@hover", "mask-g-linear-5-color:white@hover"], "mask-g-linear-5-color:white@hover");
  assertMerge(["mask-g-1-color:black", "mask-g-linear-1-color:white"], "mask-g-1-color:black mask-g-linear-1-color:white");
  assertMerge(["mask-g-linear:on!", "mask-g-radial:on"], "mask-g-linear:on! mask-g-radial:on");
  assertMerge(["mask-g-linear:on@hover", "mask-g-radial:on@hover"], "mask-g-linear:on@hover mask-g-radial:on@hover");
  assertMerge(["g-0-color:teal-500", "g-0:none"], "g-0-color:teal-500 g-0:none");
});

describe("removed gradient vocabulary", () => {
  assertMatched("bg-gradient:linear", []);
  assertMatched("border-gradient:linear", []);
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
  assertMatched("mask-border-gradient:linear", []);
  assertMatched("g-to/mask-border:left", []);
  assertMatched("g-1-color/mask-border:red-500", []);
  assertMatched("g-to/bg:left", []);
  assertMatched("g-angle/border:45deg", []);
  assertMatched("g-pivot/bg:center", []);
  assertMatched("g-1-color/bg:red-500", []);
  assertMatched("g-1-at/border:0deg", []);
  assertMatched("g-5/bg:none", []);
  assertMatched("g-5/border:none", []);
  assertMatched("g-space:oklab", []);
  assertMatched("bg-g-space:oklab", []);
  assertMatched("border-g-space:oklab", []);
});

describe("generated gradient component properties", () => {
  it("registers only the background linear dependencies and shared fallbacks", async () => {
    const css = await (await testerPromise).css("bg-g:linear");

    expect(css.includes('@property --T-g-bg-linear{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-linear{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-bg-1-color{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-at-position{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes("@property --T-g-border-")).toEqual(false);
    expect(css.includes("@property --T-g-mask-")).toEqual(false);
    expect(css.includes("@property --T-g-bg-conic{")).toEqual(false);
    expect(css.includes("@property --T-g-1-at-angle{")).toEqual(false);
  });

  it("registers only the border conic dependencies and shared fallbacks", async () => {
    const css = await (await testerPromise).css("border-g:conic");

    expect(css.includes('@property --T-g-border-conic{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-pivot{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-at-angle{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes("@property --T-g-bg-")).toEqual(false);
    expect(css.includes("@property --T-g-mask-")).toEqual(false);
    expect(css.includes("@property --T-g-border-linear{")).toEqual(false);
    expect(css.includes("@property --T-g-1-at-position{")).toEqual(false);
  });

  it("registers standalone shared stops without activating unrelated surfaces or stops", async () => {
    const css = await (await testerPromise).css("g-1-color:red-500");

    expect(css.includes('@property --T-g-1-color{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-position{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-angle{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-at-position{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-1-at-angle{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes("@property --T-g-bg-")).toEqual(false);
    expect(css.includes("@property --T-g-border-")).toEqual(false);
    expect(css.includes("@property --T-g-mask-")).toEqual(false);
    expect(css.includes("@property --T-g-2-")).toEqual(false);
  });

  it("keeps additive mask layers neutral while registering only active family parameters", async () => {
    const css = await (await testerPromise).css("mask-g-linear:on mask-g-conic:on g-1-color:red-500 mask-g-conic-1-angle:45deg");

    expect(css.includes('@property --T-g-mask-linear{syntax:"*";inherits:false;initial-value:linear-gradient(#fff, #fff);}')).toEqual(true);
    expect(css.includes('@property --T-g-mask-radial{syntax:"*";inherits:false;initial-value:linear-gradient(#fff, #fff);}')).toEqual(true);
    expect(css.includes('@property --T-g-mask-conic{syntax:"*";inherits:false;initial-value:linear-gradient(#fff, #fff);}')).toEqual(true);
    expect(css.includes('@property --T-g-mask-linear-1-at-position{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes('@property --T-g-mask-conic-1-at-angle{syntax:"*";inherits:false;}')).toEqual(true);
    expect(css.includes("var(--T-g-mask-conic-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent)))")).toEqual(true);
    expect(css.includes("--T-g-mask-conic-1-at-angle:45deg")).toEqual(true);
    expect(css.includes("@property --T-g-mask-radial-")).toEqual(false);
    expect(css.includes("@property --T-g-bg-")).toEqual(false);
    expect(css.includes("@property --T-g-border-")).toEqual(false);
  });

  it("uses explicit position and angle stop-position dimensions", async () => {
    const css = await (await testerPromise).css("g-5-position:50% g-5-angle:50% bg-g-5-position:20px border-g-5-angle:180deg g-6:none");

    expect(css.includes("--T-g-5-at-position:50%")).toEqual(true);
    expect(css.includes("--T-g-5-at-angle:50%")).toEqual(true);
    expect(css.includes("--T-g-bg-5-at-position:20px")).toEqual(true);
    expect(css.includes("--T-g-border-5-at-angle:180deg")).toEqual(true);
    expect(css.includes("--T-g-6-position: ")).toEqual(true);
    expect(css.includes("--T-g-6-angle: ")).toEqual(true);
    expect(css.includes("--T-g-1-at-offset")).toEqual(false);
    expect(css.includes("--T-g-1-offset")).toEqual(false);
    expect(css.includes("--T-g-1-at-distance")).toEqual(false);
    expect(css.includes("--T-g-1-distance")).toEqual(false);
    expect(css.includes("--T-g-1-at-lp")).toEqual(false);
    expect(css.includes("--T-g-1-at-ap")).toEqual(false);
    expect(css.includes("--T-g-1-lp")).toEqual(false);
    expect(css.includes("--T-g-1-ap")).toEqual(false);
    expect(css.includes("--T-g-1-at-length")).toEqual(false);
    expect(css.includes("--T-g-1-length")).toEqual(false);
  });

  it("keeps CSS variable positions in their explicitly named domain", async () => {
    const css = await (await testerPromise).css("g-5-position:$position g-5-angle:$rotation");

    expect(css.includes("--T-g-5-at-position:var(--position)")).toEqual(true);
    expect(css.includes("--T-g-5-at-angle:var(--rotation)")).toEqual(true);
    expect(css.includes("--T-g-5-at-angle:var(--position)")).toEqual(false);
    expect(css.includes("--T-g-5-at-position:var(--rotation)")).toEqual(false);
  });

  it("registers component variables as non-inheriting without theme-dependent initial values", async () => {
    const css = await (await testerPromise).css("bg-g:linear border-g:linear g-in:oklab g-1-color:red-500");

    expect(css).toContain('@property --T-g-in{syntax:"*";inherits:false;}');
    expect(css).toContain('@property --T-g-bg-in{syntax:"*";inherits:false;}');
    expect(css).toContain('@property --T-g-border-in{syntax:"*";inherits:false;}');
    expect(css).toContain('@property --T-g-1-color{syntax:"*";inherits:false;}');
    expect(css).toContain('@property --T-g-border-1-color{syntax:"*";inherits:false;}');
    expect(css.includes("--T-g-0-")).toEqual(false);
    expect(css).not.toContain("@property --T-g-space{");
    expect(css).not.toContain("@property --T-g-bg-space{");
    expect(css).not.toContain("@property --T-g-border-space{");
    expect(css).not.toContain('@property --T-g-border-1-color{syntax:"*";inherits:false;initial-value:');
  });

  it("uses endpoint default positions when only stop colors are authored", async () => {
    const css = await (await testerPromise).css("bg-g:linear g-1-color:teal-500 g-9-color:pink-500");

    expect(css).toContain("var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))");
    expect(css).toContain("var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%))");
  });

  it("keeps shared stop defaults consistent when mask only changes a position", async () => {
    const css = await (await testerPromise).css("mask-g-linear:on g-1-position:20%");

    expect(css).toContain("var(--T-g-mask-1-color,var(--T-g-1-color,transparent))");
    expect(css).not.toContain("black");
  });

  it("allows endpoint fragments to be explicitly disabled", async () => {
    const css = await (await testerPromise).css("bg-g:linear g-1:none g-5-color:orange-400 g-9-color:pink-500");

    expect(css).toContain("var(--T-g-bg-1-position,var(--T-g-1-position,");
    expect(css).toContain("--T-g-1-position: ;");
    expect(css).toContain("--T-g-5-position:, var(--T-g-5-color,transparent) var(--T-g-5-at-position,50%);");
  });
});

describe("additive mask activation", () => {
  assertMatched("mask-g-linear!@hover mask-g-radial mask-g-conic", []);
  assertMatched("mask-g-linear:off mask-g-linear:0 mask-g-linear:1 mask-g-linear:true mask-g-linear:false mask-g-linear:inherit mask-g-linear:$mask mask-g-linear:[on] mask-g-linear:ON", []);
  assertMatched("mask-g-radial:off mask-g-radial:0 mask-g-radial:1 mask-g-radial:true mask-g-radial:false mask-g-radial:initial mask-g-radial:$mask mask-g-radial:[on]", []);
  assertMatched("mask-g-conic:off mask-g-conic:0 mask-g-conic:1 mask-g-conic:true mask-g-conic:false mask-g-conic:unset mask-g-conic:$mask mask-g-conic:[on]", []);
  assertMatched("mask-g-linear:on!@hover mask-g-radial:on@focus mask-g-conic:on!", ["mask-g-linear:on!@hover", "mask-g-radial:on@focus", "mask-g-conic:on!"]);
  assertMerge(["mask-g-linear", "mask-image:none"], "mask-g-linear mask-image:none");
  assertMerge(["mask-image:none", "mask-g-radial", "mask-g-conic"], "mask-image:none mask-g-radial mask-g-conic");
  assertMerge(["mask-g-linear:on", "mask-g-linear:off"], "mask-g-linear:off");
  assertMerge(["mask-g-linear:on!", "mask-image:none"], "mask-g-linear:on!");
  // The activators still contribute independent family inputs and mask-composite.
  assertMerge(["mask-image:none!", "mask-g-linear:on", "mask-g-radial:on"], "mask-image:none! mask-g-linear:on mask-g-radial:on");
  assertMerge(["mask-g-linear:on!", "mask-g-radial:on!"], "mask-g-linear:on! mask-g-radial:on!");
  assertMerge(["mask-g-linear:on@hover@focus", "mask-image:none@focus@hover"], "mask-g-linear:on@hover@focus mask-image:none@focus@hover");
  assertMerge(["mask-g-linear:on!@hover", "mask-g:radial!@hover"], "mask-g:radial!@hover");
});
