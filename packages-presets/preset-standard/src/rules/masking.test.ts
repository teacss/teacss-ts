import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertRule, tester } from "../../tests/testers";

const BASE = "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;";
const TOP = "--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));";
const RIGHT = "--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));";
const BOTTOM = "--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));";
const LEFT = "--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));";

describe("removed typed mask gradient family", () => {
  assertMatched("mask-linear", []);
  assertMatched("mask-radial", []);
  assertMatched("mask-conic", []);
  assertMatched("mask-linear-to:right", []);
  assertMatched("mask-radial-shape:circle", []);
  assertMatched("mask-radial-at:center", []);
  assertMatched("mask-conic-from:45deg", []);
  assertMatched("mask-conic-at:center", []);
  assertMatched("mask-linear-1-color:black", []);
  assertMatched("mask-radial-5-position:50%", []);
  assertMatched("mask-conic-9-angle:360deg", []);
  assertMatched("mask-linear:[45deg,black,transparent]", []);
  assertMatched("mask-radial:[circle,black,transparent]", []);
  assertMatched("mask-conic:[black,transparent]", []);
});

describe("mask edge compatibility aliases", () => {
  assertRule("mask-t-from:50%", `.mask-t-from\\:50\\%{${BASE}${TOP}--T-mask-top-1-position:50%;}`);
  assertRule("mask-t-from:red-800", `.mask-t-from\\:red-800{${BASE}${TOP}--T-mask-top-1-color:var(--color-red-800);}`);
  assertRule("mask-r-to:red-800", `.mask-r-to\\:red-800{${BASE}${RIGHT}--T-mask-right-9-color:var(--color-red-800);}`);
  assertRule("mask-b-to:red-800/50", `.mask-b-to\\:red-800\\/50{${BASE}${BOTTOM}--T-mask-bottom-9-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-l-from:4", `.mask-l-from\\:4{${BASE}${LEFT}--T-mask-left-1-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-x-from:20%", `.mask-x-from\\:20\\%{${BASE}${LEFT}--T-mask-left-1-position:20%;${RIGHT}--T-mask-right-1-position:20%;}`);
  assertRule("mask-y-to:30%", `.mask-y-to\\:30\\%{${BASE}${TOP}--T-mask-top-9-position:30%;${BOTTOM}--T-mask-bottom-9-position:30%;}`);
  assertRule("mask-x-via:red", "");
  assertRule("mask-a-from:20%", "");
});

describe("mask edge indexed explicit stops", () => {
  assertRule("mask-t-1-color:red-800", `.mask-t-1-color\\:red-800{${BASE}${TOP}--T-mask-top-1-color:var(--color-red-800);}`);
  assertRule("mask-t-1-position:20%", `.mask-t-1-position\\:20\\%{${BASE}${TOP}--T-mask-top-1-position:20%;}`);
  assertRule("mask-t-9-color:transparent", `.mask-t-9-color\\:transparent{${BASE}${TOP}--T-mask-top-9-color:transparent;}`);
  assertRule("mask-t-9-position:$fade|80%", `.mask-t-9-position\\:\\$fade\\|80\\%{${BASE}${TOP}--T-mask-top-9-position:var(--fade, 80%);}`);
  assertRule("mask-x-1-color:black", `.mask-x-1-color\\:black{${BASE}${LEFT}--T-mask-left-1-color:black;${RIGHT}--T-mask-right-1-color:black;}`);
  assertRule("mask-y-9-position:85%", `.mask-y-9-position\\:85\\%{${BASE}${TOP}--T-mask-top-9-position:85%;${BOTTOM}--T-mask-bottom-9-position:85%;}`);
  assertMatched("mask-t-0-color:black", []);
  assertMatched("mask-t-5-color:black", []);
  assertMatched("mask-t-1-angle:0deg", []);
});

describe("mask edge custom property registrations", () => {
  it("registers only the two edge stop indexes", async () => {
    const css = (await tester.properties("mask-t-9-position:80%")) ?? "";
    expect(css.includes('@property --T-mask-top-1-position{syntax:"<length-percentage>";inherits:false;initial-value:0%;}')).toEqual(true);
    expect(css.includes('@property --T-mask-top-9-position{syntax:"<length-percentage>";inherits:false;initial-value:100%;}')).toEqual(true);
    expect(css.includes('@property --T-mask-top-1-color{syntax:"<color>";inherits:false;initial-value:black;}')).toEqual(true);
    expect(css.includes('@property --T-mask-top-9-color{syntax:"<color>";inherits:false;initial-value:transparent;}')).toEqual(true);
    expect(css.includes("--T-mask-linear")).toEqual(false);
    expect(css.includes("--T-mask-radial")).toEqual(false);
    expect(css.includes("--T-mask-conic")).toEqual(false);
  });
});

describe("standard mask properties", () => {
  assertRule("clip-path:none", ".clip-path\\:none{clip-path:none;}");
  assertRule("clip-path:[circle(50%)]", ".clip-path\\:\\[circle\\(50\\%\\)\\]{clip-path:circle(50%);}");
  assertRule("mask-clip:border", ".mask-clip\\:border{mask-clip:border-box;}");
  assertRule("mask-origin:content", ".mask-origin\\:content{mask-origin:content-box;}");
  assertRule("mask-repeat:none", ".mask-repeat\\:none{mask-repeat:no-repeat;}");
  assertRule("mask-type:luminance", ".mask-type\\:luminance{mask-type:luminance;}");
  assertRule("mask-mode:match", ".mask-mode\\:match{mask-mode:match-source;}");
  assertRule("mask-size:full", ".mask-size\\:full{mask-size:100%;}");
  assertRule("mask-position:top-left", ".mask-position\\:top-left{mask-position:top left;}");
  assertRule("mask-composite:intersect", ".mask-composite\\:intersect{mask-composite:intersect;}");
  assertRule("mask-image:none", ".mask-image\\:none{mask-image:none;}");
  assertRule("mask-image:[linear-gradient(red,blue)]", ".mask-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{mask-image:linear-gradient(red,blue);}");
});

describe("merge behavior", () => {
  assertMerge(["mask-t-from:red-800", "mask-t-from:blue-800"], "mask-t-from:blue-800");
  assertMerge(["mask-x-to:red", "mask-x-to:blue"], "mask-x-to:blue");
  assertMerge(["mask-x-from:red", "mask-l-from:blue"], "mask-x-from:red mask-l-from:blue");
  assertMerge(["mask-l-from:red", "mask-x-from:blue"], "mask-x-from:blue");
  assertMerge(["mask-t-from:red", "mask-t-1-color:blue"], "mask-t-1-color:blue");
  assertMerge(["mask-t-from:1/2", "mask-t-1-position:20%"], "mask-t-1-position:20%");
  assertMerge(["mask-x-1-color:red", "mask-l-1-color:blue"], "mask-x-1-color:red mask-l-1-color:blue");
  assertMerge(["mask-l-1-color:red", "mask-x-1-color:blue"], "mask-x-1-color:blue");
  assertMerge(["mask-image:none", "mask-image:[url(x.png)]"], "mask-image:[url(x.png)]");
  assertMerge(["mask-composite:add", "mask-composite:subtract"], "mask-composite:subtract");
  assertMerge(["mask-linear", "mask-linear-to:right"], "mask-linear mask-linear-to:right");
  assertMerge(["mask-g:linear", "mask-conic:[black,transparent]"], "mask-g:linear mask-conic:[black,transparent]");
});

describe("removed mask-border vocabulary", () => {
  assertRule("mask-border-source:none", "");
  assertRule("mask-border-slice:30", "");
  assertRule("mask-border-width:10px", "");
  assertRule("mask-border-outset:2", "");
  assertRule("mask-border-repeat:repeat", "");
  assertRule("mask-border-mode:alpha", "");
});
