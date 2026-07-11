import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertRule, tester } from "../../tests/testers";

const BASE = "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;";
const LINEAR_STOPS = "--T-mask-linear-stops:var(--T-mask-linear-5-stops, var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));";
const RADIAL_STOPS = "--T-mask-radial-stops:var(--T-mask-radial-5-stops, var(--T-mask-radial-shape) at var(--T-mask-radial-position), var(--T-mask-radial-1-color) var(--T-mask-radial-1-position), var(--T-mask-radial-9-color) var(--T-mask-radial-9-position));--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));";
const CONIC_STOPS = "--T-mask-conic-stops:var(--T-mask-conic-5-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));";

const LINEAR_MIDDLE =
  "--T-mask-linear-5-stops:var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-5-color) var(--T-mask-linear-5-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position);--T-mask-linear-stops:var(--T-mask-linear-5-stops);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));";
const RADIAL_MIDDLE =
  "--T-mask-radial-5-stops:var(--T-mask-radial-shape) at var(--T-mask-radial-position), var(--T-mask-radial-1-color) var(--T-mask-radial-1-position), var(--T-mask-radial-5-color) var(--T-mask-radial-5-position), var(--T-mask-radial-9-color) var(--T-mask-radial-9-position);--T-mask-radial-stops:var(--T-mask-radial-5-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));";
const CONIC_MIDDLE =
  "--T-mask-conic-5-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-5-color) var(--T-mask-conic-5-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position);--T-mask-conic-stops:var(--T-mask-conic-5-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));";
const EDGE = "--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);";
const TOP = "--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));";
const RIGHT = "--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));";
const BOTTOM = "--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));";
const LEFT = "--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));";

describe("removed value-bearing mask gradient setup shorthands", () => {
  assertRule("mask-linear:0", "");
  assertRule("mask-linear:0@hover", "");
  assertRule("mask-linear:30deg", "");
  assertRule("mask-radial:circle", "");
  assertRule("mask-radial:circle!", "");
  assertRule("mask-radial:closest-side", "");
  assertRule("mask-conic:0", "");
  assertRule("mask-conic:90grad", "");
});

describe("mask-linear default setup", () => {
  assertRule("mask-linear", `.mask-linear{${BASE}${LINEAR_STOPS}}`);
});

describe("mask-linear-to explicit setup", () => {
  assertRule("mask-linear-to:right", `.mask-linear-to\\:right{${BASE}${LINEAR_STOPS}--T-mask-linear-position:to right;}`);
  assertRule("mask-linear-to:45deg", `.mask-linear-to\\:45deg{${BASE}${LINEAR_STOPS}--T-mask-linear-position:45deg;}`);
  assertRule("mask-linear-to:[0.25turn]", `.mask-linear-to\\:\\[0\\.25turn\\]{${BASE}${LINEAR_STOPS}--T-mask-linear-position:0.25turn;}`);
  assertRule("mask-linear-to:$direction", `.mask-linear-to\\:\\$direction{${BASE}${LINEAR_STOPS}--T-mask-linear-position:var(--direction);}`);
  assertRule("mask-linear-to:$direction|[to_right]", `.mask-linear-to\\:\\$direction\\|\\[to_right\\]{${BASE}${LINEAR_STOPS}--T-mask-linear-position:var(--direction, to right);}`);
  assertRule("mask-linear-to:$direction|[quoted:45deg]", "");
  assertRule("mask-linear-to:$direction|[quoted:to_right]", "");
  assertRule("mask-linear-to:[_]", "");
  assertRule("mask-linear-to:45", "");
  assertRule("mask-linear-to:center", "");
  assertRule("mask-linear-to:transparent", "");
});

describe("mask-linear indexed explicit stops", () => {
  assertRule("mask-linear-1-color:black", `.mask-linear-1-color\\:black{${BASE}${LINEAR_STOPS}--T-mask-linear-1-color:black;}`);
  assertRule("mask-linear-1-color:red-800/50", `.mask-linear-1-color\\:red-800\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-1-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-linear-1-color:$fade|black", `.mask-linear-1-color\\:\\$fade\\|black{${BASE}${LINEAR_STOPS}--T-mask-linear-1-color:var(--fade, black);}`);
  assertRule("mask-linear-1-position:4", `.mask-linear-1-position\\:4{${BASE}${LINEAR_STOPS}--T-mask-linear-1-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-linear-1-position:20px", `.mask-linear-1-position\\:20px{${BASE}${LINEAR_STOPS}--T-mask-linear-1-position:20px;}`);
  assertRule("mask-linear-1-position:$stop|20%", `.mask-linear-1-position\\:\\$stop\\|20\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-1-position:var(--stop, 20%);}`);
  assertRule("mask-linear-5-color:black", `.mask-linear-5-color\\:black{${BASE}${LINEAR_MIDDLE}--T-mask-linear-5-color:black;}`);
  assertRule("mask-linear-5-position:50%", `.mask-linear-5-position\\:50\\%{${BASE}${LINEAR_MIDDLE}--T-mask-linear-5-position:50%;}`);
  assertRule("mask-linear-9-color:transparent", `.mask-linear-9-color\\:transparent{${BASE}${LINEAR_STOPS}--T-mask-linear-9-color:transparent;}`);
  assertRule("mask-linear-9-position:80%", `.mask-linear-9-position\\:80\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-9-position:80%;}`);
  assertRule("mask-linear-1-color:50%", "");
  assertRule("mask-linear-1-position:red", "");
  assertRule("mask-linear-3-color:black", "");
  assertRule("mask-linear-1-angle:20deg", "");
  assertMatched("mask-linear-0-color:black", []);
  assertMatched("mask-linear-2-position:80%", []);
});

describe("mask-radial default setup + mask-radial-at (position)", () => {
  assertRule("mask-radial", `.mask-radial{${BASE}${RADIAL_STOPS}}`);
  assertRule("mask-radial-at:center", ".mask-radial-at\\:center{--T-mask-radial-position:center;}");
  assertRule("mask-radial-at:top-left", ".mask-radial-at\\:top-left{--T-mask-radial-position:top left;}");
  assertRule("mask-radial-at:left-top", ".mask-radial-at\\:left-top{--T-mask-radial-position:left top;}");
  assertRule("mask-radial-at:left-10px-top-20px", ".mask-radial-at\\:left-10px-top-20px{--T-mask-radial-position:left 10px top 20px;}");
  assertRule("mask-radial-at:[10px_20px]", ".mask-radial-at\\:\\[10px_20px\\]{--T-mask-radial-position:10px 20px;}");
  assertRule("mask-radial-at:$x", ".mask-radial-at\\:\\$x{--T-mask-radial-position:var(--x);}");
  assertRule("mask-radial-at:[_]", "");
  assertRule("mask-radial-at:foo-bar", "");
});

describe("mask-radial-shape explicit shape/size setup", () => {
  assertRule("mask-radial-shape:circle", `.mask-radial-shape\\:circle{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:circle;}`);
  assertRule("mask-radial-shape:ellipse", `.mask-radial-shape\\:ellipse{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:ellipse;}`);
  assertRule("mask-radial-shape:closest-side", `.mask-radial-shape\\:closest-side{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:closest-side;}`);
  assertRule("mask-radial-shape:farthest-corner", `.mask-radial-shape\\:farthest-corner{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:farthest-corner;}`);
  assertRule("mask-radial-shape:[circle_100px]", `.mask-radial-shape\\:\\[circle_100px\\]{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:circle 100px;}`);
  assertRule("mask-radial-shape:$shape", `.mask-radial-shape\\:\\$shape{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:var(--shape);}`);
  assertRule("mask-radial-shape:$shape|[circle_100px]", `.mask-radial-shape\\:\\$shape\\|\\[circle_100px\\]{${BASE}${RADIAL_STOPS}--T-mask-radial-shape:var(--shape, circle 100px);}`);
  assertRule("mask-radial-shape:[_]", "");
  assertRule("mask-radial-shape:[calc(1px)+at_center]", "");
  assertRule("mask-radial-shape:$shape|[calc(1px)+at_center]", "");
  assertRule("mask-radial-shape:[Quoted:at_center]", "");
  assertRule("mask-radial-shape:$shape|[QUOTED:at_center]", "");
  assertRule("mask-radial-shape:[circle_at_center]", "");
  assertRule("mask-radial-shape:center", "");
  assertRule("mask-radial-size:50%", "");
});

describe("mask-radial indexed explicit stops", () => {
  assertRule("mask-radial-1-color:black", `.mask-radial-1-color\\:black{${BASE}${RADIAL_STOPS}--T-mask-radial-1-color:black;}`);
  assertRule("mask-radial-5-color:transparent", `.mask-radial-5-color\\:transparent{${BASE}${RADIAL_MIDDLE}--T-mask-radial-5-color:transparent;}`);
  assertRule("mask-radial-5-position:[calc(40%+10px)]", `.mask-radial-5-position\\:\\[calc\\(40\\%\\+10px\\)\\]{${BASE}${RADIAL_MIDDLE}--T-mask-radial-5-position:calc(40% + 10px);}`);
  assertRule("mask-radial-9-position:100%", `.mask-radial-9-position\\:100\\%{${BASE}${RADIAL_STOPS}--T-mask-radial-9-position:100%;}`);
  assertRule("mask-radial-5-angle:180deg", "");
  assertMatched("mask-radial-0-color:black", []);
  assertMatched("mask-radial-2-position:100%", []);
});

describe("mask-conic default setup + mask-conic-at (position)", () => {
  assertRule("mask-conic", `.mask-conic{${BASE}${CONIC_STOPS}}`);
  assertRule("mask-conic-at:center", ".mask-conic-at\\:center{--T-mask-conic-at:center;}");
  assertRule("mask-conic-at:top", ".mask-conic-at\\:top{--T-mask-conic-at:top;}");
  assertRule("mask-conic-at:bottom", ".mask-conic-at\\:bottom{--T-mask-conic-at:bottom;}");
  assertRule("mask-conic-at:left", ".mask-conic-at\\:left{--T-mask-conic-at:left;}");
  assertRule("mask-conic-at:right", ".mask-conic-at\\:right{--T-mask-conic-at:right;}");
  assertRule("mask-conic-at:top-left", ".mask-conic-at\\:top-left{--T-mask-conic-at:top left;}");
  assertRule("mask-conic-at:left-top", ".mask-conic-at\\:left-top{--T-mask-conic-at:left top;}");
  assertRule("mask-conic-at:top-right", ".mask-conic-at\\:top-right{--T-mask-conic-at:top right;}");
  assertRule("mask-conic-at:bottom-left", ".mask-conic-at\\:bottom-left{--T-mask-conic-at:bottom left;}");
  assertRule("mask-conic-at:bottom-right", ".mask-conic-at\\:bottom-right{--T-mask-conic-at:bottom right;}");
  assertRule("mask-conic-at:[10px_20px]", ".mask-conic-at\\:\\[10px_20px\\]{--T-mask-conic-at:10px 20px;}");
  assertRule("mask-conic-at:left-10px-top-20px", ".mask-conic-at\\:left-10px-top-20px{--T-mask-conic-at:left 10px top 20px;}");
  assertRule("mask-conic-at:$x", ".mask-conic-at\\:\\$x{--T-mask-conic-at:var(--x);}");
  assertRule("mask-conic-at:[_]", "");
  assertRule("mask-conic-at:foo-bar", "");
});

describe("mask-conic-from explicit setup", () => {
  assertRule("mask-conic-from:45deg", `.mask-conic-from\\:45deg{${BASE}${CONIC_STOPS}--T-mask-conic-position:45deg;}`);
  assertRule("mask-conic-from:[0.25turn]", `.mask-conic-from\\:\\[0\\.25turn\\]{${BASE}${CONIC_STOPS}--T-mask-conic-position:0.25turn;}`);
  assertRule("mask-conic-from:[calc(45deg+10deg)]", `.mask-conic-from\\:\\[calc\\(45deg\\+10deg\\)\\]{${BASE}${CONIC_STOPS}--T-mask-conic-position:calc(45deg + 10deg);}`);
  assertRule("mask-conic-from:$start", `.mask-conic-from\\:\\$start{${BASE}${CONIC_STOPS}--T-mask-conic-position:var(--start);}`);
  assertRule("mask-conic-from:$start|[45deg]", `.mask-conic-from\\:\\$start\\|\\[45deg\\]{${BASE}${CONIC_STOPS}--T-mask-conic-position:var(--start, 45deg);}`);
  assertRule("mask-conic-from:$start|[calc(45deg+10deg)]", `.mask-conic-from\\:\\$start\\|\\[calc\\(45deg\\+10deg\\)\\]{${BASE}${CONIC_STOPS}--T-mask-conic-position:var(--start, calc(45deg + 10deg));}`);
  assertRule("mask-conic-from:[_]", "");
  assertRule("mask-conic-from:[calc(1deg)+at_center]", "");
  assertRule("mask-conic-from:$start|[calc(1deg)+from_2deg]", "");
  assertRule("mask-conic-from:[Quoted:from_45deg]", "");
  assertRule("mask-conic-from:$start|[QUOTED:from_45deg]", "");
  assertRule("mask-conic-from:45", "");
  assertRule("mask-conic-from:50%", "");
  assertRule("mask-conic-from:black", "");
});

describe("typed mask gradient argument escape hatches", () => {
  assertRule("mask-linear:[70deg,transparent_10%,black,transparent_80%]", `.mask-linear\\:\\[70deg\\,transparent_10\\%\\,black\\,transparent_80\\%\\]{${BASE}--T-mask-linear:linear-gradient(70deg,transparent 10%,black,transparent 80%);}`);
  assertRule("mask-radial:[circle_at_center,black_0%,transparent_100%]", `.mask-radial\\:\\[circle_at_center\\,black_0\\%\\,transparent_100\\%\\]{${BASE}--T-mask-radial:radial-gradient(circle at center,black 0%,transparent 100%);}`);
  assertRule("mask-conic:[from_45deg_at_center,black_0deg,transparent_1turn]", `.mask-conic\\:\\[from_45deg_at_center\\,black_0deg\\,transparent_1turn\\]{${BASE}--T-mask-conic:conic-gradient(from 45deg at center,black 0deg,transparent 1turn);}`);
  assertRule("mask-linear:45deg", "");
  assertRule("mask-radial:$args", "");
  assertRule("mask-conic:[]", "");
  assertRule("mask-linear:[_]", "");
});

describe("removed typed mask stop aliases", () => {
  assertRule("mask-linear-from:black", "");
  assertRule("mask-linear-via:transparent", "");
  assertRule("mask-radial-from:black", "");
  assertRule("mask-radial-via:transparent", "");
  assertRule("mask-radial-to:100%", "");
  assertRule("mask-conic-via:transparent", "");
  assertRule("mask-conic-to:100%", "");
});

describe("mask-conic indexed explicit stops", () => {
  assertRule("mask-conic-1-color:black", `.mask-conic-1-color\\:black{${BASE}${CONIC_STOPS}--T-mask-conic-1-color:black;}`);
  assertRule("mask-conic-1-angle:0deg", `.mask-conic-1-angle\\:0deg{${BASE}${CONIC_STOPS}--T-mask-conic-1-position:0deg;}`);
  assertRule("mask-conic-5-color:transparent", `.mask-conic-5-color\\:transparent{${BASE}${CONIC_MIDDLE}--T-mask-conic-5-color:transparent;}`);
  assertRule("mask-conic-5-angle:50%", `.mask-conic-5-angle\\:50\\%{${BASE}${CONIC_MIDDLE}--T-mask-conic-5-position:50%;}`);
  assertRule("mask-conic-5-angle:[calc(50%+10deg)]", `.mask-conic-5-angle\\:\\[calc\\(50\\%\\+10deg\\)\\]{${BASE}${CONIC_MIDDLE}--T-mask-conic-5-position:calc(50% + 10deg);}`);
  assertRule("mask-conic-5-angle:$sweep|180deg", `.mask-conic-5-angle\\:\\$sweep\\|180deg{${BASE}${CONIC_MIDDLE}--T-mask-conic-5-position:var(--sweep, 180deg);}`);
  assertRule("mask-conic-9-color:transparent", `.mask-conic-9-color\\:transparent{${BASE}${CONIC_STOPS}--T-mask-conic-9-color:transparent;}`);
  assertRule("mask-conic-9-angle:[1turn]", `.mask-conic-9-angle\\:\\[1turn\\]{${BASE}${CONIC_STOPS}--T-mask-conic-9-position:1turn;}`);
  assertRule("mask-conic-1-angle:45", "");
  assertRule("mask-conic-1-angle:20px", "");
  assertRule("mask-conic-1-position:20%", "");
  assertRule("mask-conic-1-color:180deg", "");
  assertMatched("mask-conic-0-color:black", []);
  assertMatched("mask-conic-2-angle:1turn", []);
});

describe("mask placement emission order", () => {
  it("keeps radial placement before conic placement", async () => {
    const css = await tester.rule(new Set(["mask-conic-at:center", "mask-radial-at:center"]));
    expect(css).toEqual(".mask-radial-at\\:center{--T-mask-radial-position:center;}.mask-conic-at\\:center{--T-mask-conic-at:center;}");
  });
});

describe("mask edge masks (mask-t/r/b/l — from & to, color & position)", () => {
  assertRule("mask-t-from:50%", `.mask-t-from\\:50\\%{${BASE}${EDGE}${TOP}--T-mask-top-1-position:50%;}`);
  assertRule("mask-t-from:1/2", `.mask-t-from\\:1\\/2{${BASE}${EDGE}${TOP}--T-mask-top-1-position:calc(var(--spacing) * 50%);}`);
  assertRule("mask-t-from:full", `.mask-t-from\\:full{${BASE}${EDGE}${TOP}--T-mask-top-1-position:calc(var(--spacing) * 100%);}`);
  assertRule("mask-t-from:-1/2", `.mask-t-from\\:-1\\/2{${BASE}${EDGE}${TOP}--T-mask-top-1-position:calc(var(--spacing) * -50%);}`);
  assertRule("mask-t-to:30%", `.mask-t-to\\:30\\%{${BASE}${EDGE}${TOP}--T-mask-top-9-position:30%;}`);
  assertRule("mask-t-from:red-800", `.mask-t-from\\:red-800{${BASE}${EDGE}${TOP}--T-mask-top-1-color:var(--color-red-800);}`);
  assertRule("mask-r-from:red", `.mask-r-from\\:red{${BASE}${EDGE}${RIGHT}--T-mask-right-1-color:red;}`);
  assertRule("mask-r-to:red-800", `.mask-r-to\\:red-800{${BASE}${EDGE}${RIGHT}--T-mask-right-9-color:var(--color-red-800);}`);
  assertRule("mask-b-from:red", `.mask-b-from\\:red{${BASE}${EDGE}${BOTTOM}--T-mask-bottom-1-color:red;}`);
  assertRule("mask-b-to:red-800/50", `.mask-b-to\\:red-800\\/50{${BASE}${EDGE}${BOTTOM}--T-mask-bottom-9-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-l-from:4", `.mask-l-from\\:4{${BASE}${EDGE}${LEFT}--T-mask-left-1-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-l-to:80%", `.mask-l-to\\:80\\%{${BASE}${EDGE}${LEFT}--T-mask-left-9-position:80%;}`);
  assertRule("mask-t-from:$bad,name", "");
});

describe("mask edge masks (mask-x/y — both axes)", () => {
  assertRule("mask-x-from:20%", `.mask-x-from\\:20\\%{${BASE}${EDGE}${LEFT}--T-mask-left-1-position:20%;${RIGHT}--T-mask-right-1-position:20%;}`);
  assertRule("mask-x-to:red", `.mask-x-to\\:red{${BASE}${EDGE}${LEFT}--T-mask-left-9-color:red;${RIGHT}--T-mask-right-9-color:red;}`);
  assertRule("mask-y-to:30%", `.mask-y-to\\:30\\%{${BASE}${EDGE}${TOP}--T-mask-top-9-position:30%;${BOTTOM}--T-mask-bottom-9-position:30%;}`);
  assertRule("mask-y-from:10%", `.mask-y-from\\:10\\%{${BASE}${EDGE}${TOP}--T-mask-top-1-position:10%;${BOTTOM}--T-mask-bottom-1-position:10%;}`);
  assertRule("mask-x-via:red", "");
  assertRule("mask-t-via:50%", "");
  assertRule("mask-a-from:20%", "");
  assertRule("mask-c-to:red", "");
  assertRule("mask-s-from:20%", "");
  assertRule("mask-d-to:red", "");
});

describe("mask edge indexed explicit stops", () => {
  assertRule("mask-t-1-color:red-800", `.mask-t-1-color\\:red-800{${BASE}${EDGE}${TOP}--T-mask-top-1-color:var(--color-red-800);}`);
  assertRule("mask-t-1-position:20%", `.mask-t-1-position\\:20\\%{${BASE}${EDGE}${TOP}--T-mask-top-1-position:20%;}`);
  assertRule("mask-t-9-color:transparent", `.mask-t-9-color\\:transparent{${BASE}${EDGE}${TOP}--T-mask-top-9-color:transparent;}`);
  assertRule("mask-t-9-position:$fade|80%", `.mask-t-9-position\\:\\$fade\\|80\\%{${BASE}${EDGE}${TOP}--T-mask-top-9-position:var(--fade, 80%);}`);
  assertRule("mask-x-1-color:black", `.mask-x-1-color\\:black{${BASE}${EDGE}${LEFT}--T-mask-left-1-color:black;${RIGHT}--T-mask-right-1-color:black;}`);
  assertRule("mask-y-9-position:85%", `.mask-y-9-position\\:85\\%{${BASE}${EDGE}${TOP}--T-mask-top-9-position:85%;${BOTTOM}--T-mask-bottom-9-position:85%;}`);
  assertMatched("mask-t-0-color:black", []);
  assertRule("mask-t-2-color:black", "");
  assertRule("mask-t-5-color:black", "");
  assertRule("mask-t-1-angle:0deg", "");
  assertRule("mask-x-1-color:20%", "");
});

describe("mask custom property registrations", () => {
  it("registers canonical stops by index instead of legacy labels", async () => {
    const gradient = (await tester.properties("mask-linear-5-position:50%")) ?? "";
    const edge = (await tester.properties("mask-t-9-position:80%")) ?? "";
    expect(gradient.includes("@property --T-mask-linear-1-position")).toEqual(true);
    expect(gradient.includes("@property --T-mask-linear-5-position")).toEqual(true);
    expect(gradient.includes("@property --T-mask-linear-9-position")).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-1-position{syntax:"<length-percentage>";inherits:false;initial-value:0%;}')).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-5-position{syntax:"<length-percentage>";inherits:false;initial-value:50%;}')).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-9-position{syntax:"<length-percentage>";inherits:false;initial-value:100%;}')).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-1-color{syntax:"<color>";inherits:false;initial-value:black;}')).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-5-color{syntax:"<color>";inherits:false;initial-value:transparent;}')).toEqual(true);
    expect(gradient.includes('@property --T-mask-linear-9-color{syntax:"<color>";inherits:false;initial-value:transparent;}')).toEqual(true);
    expect(gradient.includes("@property --T-mask-linear-0-position")).toEqual(false);
    expect(gradient.includes("@property --T-mask-linear-2-position")).toEqual(false);
    expect(gradient.includes("@property --T-mask-linear-5-stops")).toEqual(true);
    expect(gradient.includes("@property --T-mask-linear-1-stops")).toEqual(false);
    expect(/--T-mask-linear-(?:from|via|to)-/.test(gradient)).toEqual(false);
    expect(edge.includes("@property --T-mask-top-1-position")).toEqual(true);
    expect(edge.includes("@property --T-mask-top-9-position")).toEqual(true);
    expect(edge.includes('@property --T-mask-top-1-position{syntax:"<length-percentage>";inherits:false;initial-value:0%;}')).toEqual(true);
    expect(edge.includes('@property --T-mask-top-9-position{syntax:"<length-percentage>";inherits:false;initial-value:100%;}')).toEqual(true);
    expect(edge.includes('@property --T-mask-top-1-color{syntax:"<color>";inherits:false;initial-value:black;}')).toEqual(true);
    expect(edge.includes('@property --T-mask-top-9-color{syntax:"<color>";inherits:false;initial-value:transparent;}')).toEqual(true);
    expect(edge.includes("@property --T-mask-top-0-position")).toEqual(false);
    expect(/--T-mask-top-(?:from|to)-/.test(edge)).toEqual(false);
  });
  it("linear direction accepts side/corner fragments while conic start stays an angle", async () => {
    const linear = (await tester.properties("mask-linear")) ?? "";
    const conic = (await tester.properties("mask-conic")) ?? "";
    expect(linear.includes('@property --T-mask-linear-position{syntax:"*"')).toEqual(true);
    expect(conic.includes('@property --T-mask-conic-position{syntax:"<angle>"')).toEqual(true);
  });
  it("radial -position stays universal (it is the center, not an angle)", async () => {
    const radial = (await tester.properties("mask-radial-1-color:black")) ?? "";
    expect(radial.includes('@property --T-mask-radial-position{syntax:"*"')).toEqual(true);
  });
  it("radial shape owns the complete shape/size fragment", async () => {
    const radial = (await tester.properties("mask-radial-shape:circle")) ?? "";
    expect(radial.includes('@property --T-mask-radial-shape{syntax:"*";inherits:false;initial-value:ellipse farthest-corner;}')).toEqual(true);
    expect(radial.includes("@property --T-mask-radial-size")).toEqual(false);
  });
  it("conic indexed stop locations keep the full angle-percentage domain", async () => {
    const conic = (await tester.properties("mask-conic-5-angle:180deg")) ?? "";
    expect(conic.includes('@property --T-mask-conic-1-position{syntax:"*"')).toEqual(true);
    expect(conic.includes('@property --T-mask-conic-5-position{syntax:"*"')).toEqual(true);
    expect(conic.includes('@property --T-mask-conic-9-position{syntax:"*"')).toEqual(true);
    expect(conic.includes('@property --T-mask-conic-0-position{syntax:"*"')).toEqual(false);
    expect(conic.includes('@property --T-mask-conic-2-position{syntax:"*"')).toEqual(false);
    expect(conic.includes('syntax:"<angle-percentage>"')).toEqual(false);
  });
});

describe("clip-path", () => {
  assertRule("clip-path:none", ".clip-path\\:none{clip-path:none;}");
  assertRule("clip-path:[circle(50%)]", ".clip-path\\:\\[circle\\(50\\%\\)\\]{clip-path:circle(50%);}");
  assertRule("clip-path:[inset(10px)]", ".clip-path\\:\\[inset\\(10px\\)\\]{clip-path:inset(10px);}");
  assertRule("clip-path:$x", ".clip-path\\:\\$x{clip-path:var(--x);}");
  assertRule("clip-path:inherit", ".clip-path\\:inherit{clip-path:inherit;}");
  assertRule("clip-path:foo", "");
});

describe("mask-clip", () => {
  assertRule("mask-clip:border-box", ".mask-clip\\:border-box{mask-clip:border-box;}");
  assertRule("mask-clip:padding-box", ".mask-clip\\:padding-box{mask-clip:padding-box;}");
  assertRule("mask-clip:content-box", ".mask-clip\\:content-box{mask-clip:content-box;}");
  assertRule("mask-clip:fill-box", ".mask-clip\\:fill-box{mask-clip:fill-box;}");
  assertRule("mask-clip:stroke-box", ".mask-clip\\:stroke-box{mask-clip:stroke-box;}");
  assertRule("mask-clip:view-box", ".mask-clip\\:view-box{mask-clip:view-box;}");
  assertRule("mask-clip:no-clip", ".mask-clip\\:no-clip{mask-clip:no-clip;}");
  assertRule("mask-clip:border", ".mask-clip\\:border{mask-clip:border-box;}");
  assertRule("mask-clip:none", ".mask-clip\\:none{mask-clip:no-clip;}");
  assertRule("mask-clip:[fill-box]", ".mask-clip\\:\\[fill-box\\]{mask-clip:fill-box;}");
  assertRule("mask-clip:$x", ".mask-clip\\:\\$x{mask-clip:var(--x);}");
  assertRule("mask-clip:inherit", ".mask-clip\\:inherit{mask-clip:inherit;}");
});

describe("mask-origin", () => {
  assertRule("mask-origin:border-box", ".mask-origin\\:border-box{mask-origin:border-box;}");
  assertRule("mask-origin:content-box", ".mask-origin\\:content-box{mask-origin:content-box;}");
  assertRule("mask-origin:fill-box", ".mask-origin\\:fill-box{mask-origin:fill-box;}");
  assertRule("mask-origin:content", ".mask-origin\\:content{mask-origin:content-box;}");
  assertRule("mask-origin:$x", ".mask-origin\\:\\$x{mask-origin:var(--x);}");
  assertRule("mask-origin:inherit", ".mask-origin\\:inherit{mask-origin:inherit;}");
});

describe("mask-repeat", () => {
  assertRule("mask-repeat:repeat", ".mask-repeat\\:repeat{mask-repeat:repeat;}");
  assertRule("mask-repeat:repeat-x", ".mask-repeat\\:repeat-x{mask-repeat:repeat-x;}");
  assertRule("mask-repeat:repeat-y", ".mask-repeat\\:repeat-y{mask-repeat:repeat-y;}");
  assertRule("mask-repeat:no-repeat", ".mask-repeat\\:no-repeat{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:space", ".mask-repeat\\:space{mask-repeat:space;}");
  assertRule("mask-repeat:round", ".mask-repeat\\:round{mask-repeat:round;}");
  assertRule("mask-repeat:x", ".mask-repeat\\:x{mask-repeat:repeat-x;}");
  assertRule("mask-repeat:y", ".mask-repeat\\:y{mask-repeat:repeat-y;}");
  assertRule("mask-repeat:none", ".mask-repeat\\:none{mask-repeat:no-repeat;}");
  assertRule("mask-repeat:[repeat_space]", ".mask-repeat\\:\\[repeat_space\\]{mask-repeat:repeat space;}");
  assertRule("mask-repeat:$x", ".mask-repeat\\:\\$x{mask-repeat:var(--x);}");
  assertRule("mask-repeat:inherit", ".mask-repeat\\:inherit{mask-repeat:inherit;}");
});

describe("mask-type", () => {
  assertRule("mask-type:luminance", ".mask-type\\:luminance{mask-type:luminance;}");
  assertRule("mask-type:alpha", ".mask-type\\:alpha{mask-type:alpha;}");
  assertRule("mask-type:$x", ".mask-type\\:\\$x{mask-type:var(--x);}");
  assertRule("mask-type:inherit", ".mask-type\\:inherit{mask-type:inherit;}");
});

describe("mask-mode", () => {
  assertRule("mask-mode:alpha", ".mask-mode\\:alpha{mask-mode:alpha;}");
  assertRule("mask-mode:luminance", ".mask-mode\\:luminance{mask-mode:luminance;}");
  assertRule("mask-mode:match-source", ".mask-mode\\:match-source{mask-mode:match-source;}");
  assertRule("mask-mode:match", ".mask-mode\\:match{mask-mode:match-source;}");
  assertRule("mask-mode:inherit", ".mask-mode\\:inherit{mask-mode:inherit;}");
});

describe("mask-size", () => {
  assertRule("mask-size:cover", ".mask-size\\:cover{mask-size:cover;}");
  assertRule("mask-size:contain", ".mask-size\\:contain{mask-size:contain;}");
  assertRule("mask-size:auto", ".mask-size\\:auto{mask-size:auto;}");
  assertRule("mask-size:full", ".mask-size\\:full{mask-size:100%;}");
  assertRule("mask-size:50%", ".mask-size\\:50\\%{mask-size:50%;}");
  assertRule("mask-size:[50%_auto]", ".mask-size\\:\\[50\\%_auto\\]{mask-size:50% auto;}");
  assertRule("mask-size:inherit", ".mask-size\\:inherit{mask-size:inherit;}");
});

describe("mask-position", () => {
  assertRule("mask-position:center", ".mask-position\\:center{mask-position:center;}");
  assertRule("mask-position:top-left", ".mask-position\\:top-left{mask-position:top left;}");
  assertRule("mask-position:50%", ".mask-position\\:50\\%{mask-position:50%;}");
  assertRule("mask-position:[10px_20px]", ".mask-position\\:\\[10px_20px\\]{mask-position:10px 20px;}");
  assertRule("mask-position:inherit", ".mask-position\\:inherit{mask-position:inherit;}");
});

describe("mask-composite", () => {
  assertRule("mask-composite:add", ".mask-composite\\:add{mask-composite:add;}");
  assertRule("mask-composite:subtract", ".mask-composite\\:subtract{mask-composite:subtract;}");
  assertRule("mask-composite:intersect", ".mask-composite\\:intersect{mask-composite:intersect;}");
  assertRule("mask-composite:exclude", ".mask-composite\\:exclude{mask-composite:exclude;}");
  assertRule("mask-composite:inherit", ".mask-composite\\:inherit{mask-composite:inherit;}");
});

describe("mask-image", () => {
  assertRule("mask-image:none", ".mask-image\\:none{mask-image:none;}");
  assertRule("mask-image:[url(x.png)]", ".mask-image\\:\\[url\\(x\\.png\\)\\]{mask-image:url(x.png);}");
  assertRule("mask-image:[linear-gradient(red,blue)]", ".mask-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{mask-image:linear-gradient(red,blue);}");
  assertRule("mask-image:$x", ".mask-image\\:\\$x{mask-image:var(--x);}");
  assertRule("mask-image:inherit", ".mask-image\\:inherit{mask-image:inherit;}");
});

describe("merge behavior", () => {
  assertMerge(["mask-linear", "mask-linear"], "mask-linear");
  assertMerge(["mask-linear-to:right", "mask-linear-to:left"], "mask-linear-to:left");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:closest-side"], "mask-radial-shape:closest-side");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:90deg"], "mask-conic-from:90deg");
  assertMerge(["mask-radial-at:center", "mask-radial-at:top-left"], "mask-radial-at:top-left");
  assertMerge(["mask-radial-shape:circle", "mask-radial-at:center"], "mask-radial-shape:circle mask-radial-at:center");
  assertMerge(["mask-linear-to:right", "mask-linear-1-color:black"], "mask-linear-to:right mask-linear-1-color:black");
  assertMerge(["mask-linear-to:right", "mask-radial-shape:circle", "mask-conic-from:45deg"], "mask-linear-to:right mask-radial-shape:circle mask-conic-from:45deg");
  assertMerge(["mask-linear", "mask-radial"], "mask-linear mask-radial");
  assertMerge(["mask-image:none", "mask-linear-to:right"], "mask-linear-to:right");
  assertMerge(["mask-linear-to:right", "mask-image:none"], "mask-image:none");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-linear:[90deg,black,transparent]"], "mask-linear:[90deg,black,transparent]");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-linear:[string:]"], "mask-linear:[45deg,black,transparent] mask-linear:[string:]");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-radial:[circle,black,transparent]", "mask-conic:[black,transparent]"], "mask-linear:[45deg,black,transparent] mask-radial:[circle,black,transparent] mask-conic:[black,transparent]");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-linear-to:right"], "mask-linear-to:right");
  assertMerge(["mask-linear-to:right", "mask-linear:[45deg,black,transparent]"], "mask-linear:[45deg,black,transparent]");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-linear-1-color:50%"], "mask-linear:[45deg,black,transparent] mask-linear-1-color:50%");
  assertMerge(["mask-radial:[circle,black,transparent]", "mask-radial-at:top"], "mask-radial:[circle,black,transparent] mask-radial-at:top");
  assertMerge(["mask-radial-at:top", "mask-radial:[circle,black,transparent]"], "mask-radial-at:top mask-radial:[circle,black,transparent]");
  assertMerge(["mask-linear:[45deg,black,transparent]", "mask-t-1-color:black"], "mask-t-1-color:black");
  assertMerge(["mask-t-1-color:black", "mask-linear:[45deg,black,transparent]"], "mask-linear:[45deg,black,transparent]");
  assertMerge(["mask-linear:[45deg,black,transparent]!", "mask-linear-to:right"], "mask-linear:[45deg,black,transparent]!");
  assertMerge(["mask-linear:[45deg,black,transparent]@hover", "mask-linear-to:right"], "mask-linear:[45deg,black,transparent]@hover mask-linear-to:right");
  assertMerge(["mask-g:linear", "mask-conic:[black,transparent]"], "mask-conic:[black,transparent]");
  assertMerge(["mask-conic:[black,transparent]", "mask-g:linear"], "mask-g:linear");
  assertMerge(["mask-image:none", "mask-linear-to:transparent"], "mask-image:none mask-linear-to:transparent");
  assertMerge(["mask-image:none", "mask-conic-from:black"], "mask-image:none mask-conic-from:black");
  assertMerge(["mask-image:none", "mask-radial-shape:center"], "mask-image:none mask-radial-shape:center");
  assertMerge(["mask-image:none", "mask-linear:[]"], "mask-image:none mask-linear:[]");
  assertMerge(["mask-image:none", "mask-linear:[_]"], "mask-image:none mask-linear:[_]");
  assertMerge(["mask-image:none", "mask-linear-1-color:50%"], "mask-image:none mask-linear-1-color:50%");
  assertMerge(["mask-linear-to:right", "mask-linear-to:$bad,name"], "mask-linear-to:right mask-linear-to:$bad,name");
  assertMerge(["mask-linear-to:right", "mask-linear-to:$direction|[quoted:45deg]"], "mask-linear-to:right mask-linear-to:$direction|[quoted:45deg]");
  assertMerge(["mask-linear-to:right", "mask-linear-to:$direction|[quoted:to_right]"], "mask-linear-to:right mask-linear-to:$direction|[quoted:to_right]");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:[string:]"], "mask-radial-shape:circle mask-radial-shape:[string:]");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:[calc(1px)+at_center]"], "mask-radial-shape:circle mask-radial-shape:[calc(1px)+at_center]");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:$shape|[calc(1px)+at_center]"], "mask-radial-shape:circle mask-radial-shape:$shape|[calc(1px)+at_center]");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:[Quoted:at_center]"], "mask-radial-shape:circle mask-radial-shape:[Quoted:at_center]");
  assertMerge(["mask-radial-shape:circle", "mask-radial-shape:$shape|[QUOTED:at_center]"], "mask-radial-shape:circle mask-radial-shape:$shape|[QUOTED:at_center]");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:[string:]"], "mask-conic-from:45deg mask-conic-from:[string:]");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:[calc(1deg)+at_center]"], "mask-conic-from:45deg mask-conic-from:[calc(1deg)+at_center]");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:$start|[calc(1deg)+from_2deg]"], "mask-conic-from:45deg mask-conic-from:$start|[calc(1deg)+from_2deg]");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:[Quoted:from_45deg]"], "mask-conic-from:45deg mask-conic-from:[Quoted:from_45deg]");
  assertMerge(["mask-conic-from:45deg", "mask-conic-from:$start|[QUOTED:from_45deg]"], "mask-conic-from:45deg mask-conic-from:$start|[QUOTED:from_45deg]");
  assertMerge(["mask-image:none", "mask-radial-from:black"], "mask-image:none mask-radial-from:black");
  assertMerge(["mask-composite:exclude", "mask-linear"], "mask-linear");
  assertMerge(["mask-linear", "mask-composite:exclude"], "mask-linear mask-composite:exclude");
  assertMerge(["mask-composite:exclude", "mask-linear:45"], "mask-composite:exclude mask-linear:45");
  assertMerge(["mask-image:none", "mask-radial:circle"], "mask-image:none mask-radial:circle");
  assertMerge(["mask-linear:45", "mask-image:none"], "mask-linear:45 mask-image:none");
  assertMerge(["mask-g:linear", "mask-conic:90"], "mask-g:linear mask-conic:90");
  assertMerge(["mask-conic:90", "mask-g:linear"], "mask-conic:90 mask-g:linear");
  assertMerge(["mask-conic-at:center", "mask-conic-at:top"], "mask-conic-at:top");
  assertMerge(["mask-radial-at:center", "mask-radial-at:foo-bar"], "mask-radial-at:center mask-radial-at:foo-bar");
  assertMerge(["mask-radial-at:center", "mask-radial-at:[_]"], "mask-radial-at:center mask-radial-at:[_]");
  assertMerge(["mask-conic-at:center", "mask-conic-at:foo-bar"], "mask-conic-at:center mask-conic-at:foo-bar");
  assertMerge(["mask-conic-at:center", "mask-conic-at:[_]"], "mask-conic-at:center mask-conic-at:[_]");
  assertMerge(["mask-t-from:red-800", "mask-t-from:blue-800"], "mask-t-from:blue-800");
  assertMerge(["mask-x-to:red", "mask-x-to:blue"], "mask-x-to:blue");
  assertMerge(["mask-x-from:red", "mask-l-from:blue"], "mask-x-from:red mask-l-from:blue");
  assertMerge(["mask-l-from:red", "mask-x-from:blue"], "mask-x-from:blue");
  assertMerge(["mask-y-to:10%", "mask-t-to:20%"], "mask-y-to:10% mask-t-to:20%");
  assertMerge(["mask-t-to:10%", "mask-y-to:20%"], "mask-y-to:20%");
  assertMerge(["mask-x-from:red", "mask-l-from:20%"], "mask-x-from:red mask-l-from:20%");

  assertMerge(["clip-path:none", "clip-path:[circle(50%)]"], "clip-path:[circle(50%)]");
  assertMerge(["mask-clip:border", "mask-clip:content"], "mask-clip:content");
  assertMerge(["mask-origin:border-box", "mask-origin:content-box"], "mask-origin:content-box");
  assertMerge(["mask-repeat:repeat", "mask-repeat:no-repeat"], "mask-repeat:no-repeat");
  assertMerge(["mask-type:luminance", "mask-type:alpha"], "mask-type:alpha");
  assertMerge(["mask-mode:alpha", "mask-mode:luminance"], "mask-mode:luminance");
  assertMerge(["mask-size:cover", "mask-size:contain"], "mask-size:contain");
  assertMerge(["mask-position:center", "mask-position:top-left"], "mask-position:top-left");
  assertMerge(["mask-composite:add", "mask-composite:subtract"], "mask-composite:subtract");
  assertMerge(["mask-image:none", "mask-image:[url(x.png)]"], "mask-image:[url(x.png)]");
  assertMerge(["mask-x-from:red!", "mask-l-from:blue"], "mask-x-from:red!");
  assertMerge(["mask-linear", "mask-linear-to:right", "mask-linear-9-color:transparent"], "mask-linear-to:right mask-linear-9-color:transparent");
  assertMerge(["mask-linear-1-color:red", "mask-linear-1-color:blue"], "mask-linear-1-color:blue");
  assertMerge(["mask-linear-1-color:black", "mask-linear-1-color:50%"], "mask-linear-1-color:black mask-linear-1-color:50%");
  assertMerge(["mask-linear-1-position:20%", "mask-linear-1-position:red"], "mask-linear-1-position:20% mask-linear-1-position:red");
  assertMerge(["mask-conic-1-angle:45deg", "mask-conic-1-angle:20px"], "mask-conic-1-angle:45deg mask-conic-1-angle:20px");
  assertMerge(["mask-t-1-color:black", "mask-t-1-color:20%"], "mask-t-1-color:black mask-t-1-color:20%");
  assertMerge(["mask-t-1-position:20%", "mask-t-1-position:red"], "mask-t-1-position:20% mask-t-1-position:red");
  assertMerge(["mask-linear-1-color:black", "mask-linear-1-position:20%"], "mask-linear-1-color:black mask-linear-1-position:20%");
  assertMerge(["mask-conic-5-color:black", "mask-conic-5-angle:180deg"], "mask-conic-5-color:black mask-conic-5-angle:180deg");
  assertMerge(["mask-x-1-color:red", "mask-l-1-color:blue"], "mask-x-1-color:red mask-l-1-color:blue");
  assertMerge(["mask-l-1-color:red", "mask-x-1-color:blue"], "mask-x-1-color:blue");
  assertMerge(["mask-x-9-color:red", "mask-l-9-color:blue"], "mask-x-9-color:red mask-l-9-color:blue");
  assertMerge(["mask-l-9-color:red", "mask-x-9-color:blue"], "mask-x-9-color:blue");
  assertMerge(["mask-t-from:red", "mask-t-1-color:blue"], "mask-t-1-color:blue");
  assertMerge(["mask-t-to:red", "mask-t-9-color:blue"], "mask-t-9-color:blue");
  assertMerge(["mask-t-from:1/2", "mask-t-1-position:20%"], "mask-t-1-position:20%");
  assertMerge(["mask-t-from:full", "mask-t-1-position:20%"], "mask-t-1-position:20%");
  assertMerge(["mask-t-from:-1/2", "mask-t-1-color:black"], "mask-t-from:-1/2 mask-t-1-color:black");
  assertMerge(["mask-t-from:red", "mask-t-from:$bad,name"], "mask-t-from:red mask-t-from:$bad,name");
  assertMerge(["mask-x-1-color:black!", "mask-l-1-color:transparent"], "mask-x-1-color:black!");
  assertMerge(["mask-linear-1-color:black@hover", "mask-linear-1-color:blue"], "mask-linear-1-color:black@hover mask-linear-1-color:blue");
  assertMerge(["mask-linear-1-color:black@hover", "mask-linear-1-color:blue@hover"], "mask-linear-1-color:blue@hover");
  assertMerge(["mask-image:none", "mask-linear-0-color:red"], "mask-image:none mask-linear-0-color:red");
  assertMerge(["mask-image:none", "mask-linear-2-color:red"], "mask-image:none mask-linear-2-color:red");
  assertMerge(["mask-image:none", "mask-t-0-color:red"], "mask-image:none mask-t-0-color:red");
  assertMerge(["mask-linear-1-color:red", "mask-linear-1-color"], "mask-linear-1-color:red mask-linear-1-color");
  assertMerge(["mask-image:none", "mask-linear-1-color-extra:red"], "mask-image:none mask-linear-1-color-extra:red");
  assertMerge(["mask-image:none", "mask-linear-from-extra:red"], "mask-image:none mask-linear-from-extra:red");
  assertMerge(["mask-image:none", "mask-t-1-color-extra:red"], "mask-image:none mask-t-1-color-extra:red");
  assertMerge(["mask-image:none", "mask-conic-at"], "mask-image:none mask-conic-at");
  assertMerge(["mask-image:none", "mask-linear-constructor:red"], "mask-image:none mask-linear-constructor:red");
});

describe("removed mask-border vocabulary", () => {
  assertRule("mask-border-source:none", "");
  assertRule("mask-border-slice:30", "");
  assertRule("mask-border-width:10px", "");
  assertRule("mask-border-outset:2", "");
  assertRule("mask-border-repeat:repeat", "");
  assertRule("mask-border-mode:alpha", "");
});
