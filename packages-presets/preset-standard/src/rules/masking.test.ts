import { describe, expect, it } from "bun:test";
import { assertMerge, assertRule, tester } from "../../tests/testers";

const BASE = "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;";
const LINEAR_SETUP = "--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));";
const RADIAL_SETUP = "--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));";
const CONIC_SETUP = "--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));";

const LINEAR_STOPS = "--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));";
const RADIAL_STOPS =
  "--T-mask-radial-stops:var(--T-mask-radial-via-stops, var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position));--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));";
const CONIC_STOPS = "--T-mask-conic-stops:var(--T-mask-conic-via-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));";

const LINEAR_VIA =
  "--T-mask-linear-via-stops:var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-via-color) var(--T-mask-linear-via-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position);--T-mask-linear-stops:var(--T-mask-linear-via-stops);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));";
const RADIAL_VIA =
  "--T-mask-radial-via-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-via-color) var(--T-mask-radial-via-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial-stops:var(--T-mask-radial-via-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));";
const CONIC_VIA =
  "--T-mask-conic-via-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-via-color) var(--T-mask-conic-via-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic-stops:var(--T-mask-conic-via-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));";
const EDGE = "--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);";
const TOP = "--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));";
const RIGHT = "--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));";
const BOTTOM = "--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));";
const LEFT = "--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));";

describe("mask-linear (angle)", () => {
  assertRule("mask-linear", `.mask-linear{${BASE}${LINEAR_SETUP}--T-mask-linear-position:;}`);
  assertRule("mask-linear:0", `.mask-linear\\:0{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * 0);}`);
  assertRule("mask-linear:45", `.mask-linear\\:45{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * 45);}`);
  assertRule("mask-linear:-45", `.mask-linear\\:-45{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * -45);}`);
  assertRule("mask-linear:0.5", `.mask-linear\\:0\\.5{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * 0.5);}`);
  assertRule("mask-linear:30deg", `.mask-linear\\:30deg{${BASE}${LINEAR_SETUP}--T-mask-linear-position:30deg;}`);
  assertRule("mask-linear:-30deg", `.mask-linear\\:-30deg{${BASE}${LINEAR_SETUP}--T-mask-linear-position:-30deg;}`);
  assertRule("mask-linear:0.5turn", `.mask-linear\\:0\\.5turn{${BASE}${LINEAR_SETUP}--T-mask-linear-position:0.5turn;}`);
  assertRule("mask-linear:-0.5turn", `.mask-linear\\:-0\\.5turn{${BASE}${LINEAR_SETUP}--T-mask-linear-position:-0.5turn;}`);
  assertRule("mask-linear:1.5rad", `.mask-linear\\:1\\.5rad{${BASE}${LINEAR_SETUP}--T-mask-linear-position:1.5rad;}`);
  assertRule("mask-linear:[30deg]", `.mask-linear\\:\\[30deg\\]{${BASE}${LINEAR_SETUP}--T-mask-linear-position:30deg;}`);
  assertRule("mask-linear:[0.5turn]", `.mask-linear\\:\\[0\\.5turn\\]{${BASE}${LINEAR_SETUP}--T-mask-linear-position:0.5turn;}`);
  assertRule("mask-linear:foo", "");
});

describe("mask-linear-from (color / position stop)", () => {
  assertRule("mask-linear-from:black", `.mask-linear-from\\:black{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:black;}`);
  assertRule("mask-linear-from:red-800", `.mask-linear-from\\:red-800{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:var(--color-red-800);}`);
  assertRule("mask-linear-from:[#abc]", `.mask-linear-from\\:\\[\\#abc\\]{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:#abc;}`);
  assertRule("mask-linear-from:red-800/50", `.mask-linear-from\\:red-800\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-linear-from:current", `.mask-linear-from\\:current{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:currentColor;}`);
  assertRule("mask-linear-from:$x", `.mask-linear-from\\:\\$x{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:var(--x);}`);
  assertRule("mask-linear-from:50%", `.mask-linear-from\\:50\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:50%;}`);
  assertRule("mask-linear-from:4", `.mask-linear-from\\:4{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:calc(var(--spacing) * 4);}`);
});

describe("mask-linear-to (color / position stop)", () => {
  assertRule("mask-linear-to:transparent", `.mask-linear-to\\:transparent{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:transparent;}`);
  assertRule("mask-linear-to:red-800", `.mask-linear-to\\:red-800{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:var(--color-red-800);}`);
  assertRule("mask-linear-to:[#abc]", `.mask-linear-to\\:\\[\\#abc\\]{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:#abc;}`);
  assertRule("mask-linear-to:current/50", `.mask-linear-to\\:current\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:color-mix(in oklab, currentColor 50%, transparent);}`);
  assertRule("mask-linear-to:$x", `.mask-linear-to\\:\\$x{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:var(--x);}`);
  assertRule("mask-linear-to:80%", `.mask-linear-to\\:80\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-to-position:80%;}`);
});

describe("mask-linear-via (middle stop)", () => {
  assertRule("mask-linear-via:red-800", `.mask-linear-via\\:red-800{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:var(--color-red-800);}`);
  assertRule("mask-linear-via:transparent", `.mask-linear-via\\:transparent{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:transparent;}`);
  assertRule("mask-linear-via:[#abc]", `.mask-linear-via\\:\\[\\#abc\\]{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:#abc;}`);
  assertRule("mask-linear-via:current/50", `.mask-linear-via\\:current\\/50{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:color-mix(in oklab, currentColor 50%, transparent);}`);
  assertRule("mask-linear-via:$x", `.mask-linear-via\\:\\$x{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:var(--x);}`);
  assertRule("mask-linear-via:50%", `.mask-linear-via\\:50\\%{${BASE}${LINEAR_VIA}--T-mask-linear-via-position:50%;}`);
});

describe("mask-linear indexed explicit stops", () => {
  assertRule("mask-linear-0-color:black", `.mask-linear-0-color\\:black{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:black;}`);
  assertRule("mask-linear-0-color:red-800/50", `.mask-linear-0-color\\:red-800\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-linear-0-color:$fade|black", `.mask-linear-0-color\\:\\$fade\\|black{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:var(--fade, black);}`);
  assertRule("mask-linear-0-position:4", `.mask-linear-0-position\\:4{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-linear-0-position:20px", `.mask-linear-0-position\\:20px{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:20px;}`);
  assertRule("mask-linear-0-position:$stop|20%", `.mask-linear-0-position\\:\\$stop\\|20\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:var(--stop, 20%);}`);
  assertRule("mask-linear-1-color:black", `.mask-linear-1-color\\:black{${BASE}${LINEAR_VIA}--T-mask-linear-via-color:black;}`);
  assertRule("mask-linear-1-position:50%", `.mask-linear-1-position\\:50\\%{${BASE}${LINEAR_VIA}--T-mask-linear-via-position:50%;}`);
  assertRule("mask-linear-2-color:transparent", `.mask-linear-2-color\\:transparent{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:transparent;}`);
  assertRule("mask-linear-2-position:80%", `.mask-linear-2-position\\:80\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-to-position:80%;}`);
  assertRule("mask-linear-0-color:50%", "");
  assertRule("mask-linear-0-position:red", "");
  assertRule("mask-linear-3-color:black", "");
  assertRule("mask-linear-0-angle:20deg", "");
});

describe("mask-radial (size) + mask-radial-at (position)", () => {
  assertRule("mask-radial", `.mask-radial{${BASE}${RADIAL_SETUP}--T-mask-radial-size:;}`);
  assertRule("mask-radial:circle", `.mask-radial\\:circle{${BASE}${RADIAL_SETUP}--T-mask-radial-shape:circle;}`);
  assertRule("mask-radial:ellipse", `.mask-radial\\:ellipse{${BASE}${RADIAL_SETUP}--T-mask-radial-shape:ellipse;}`);
  assertRule("mask-radial:closest-side", `.mask-radial\\:closest-side{${BASE}${RADIAL_SETUP}--T-mask-radial-size:closest-side;}`);
  assertRule("mask-radial:farthest-corner", `.mask-radial\\:farthest-corner{${BASE}${RADIAL_SETUP}--T-mask-radial-size:farthest-corner;}`);
  assertRule("mask-radial:50%", `.mask-radial\\:50\\%{${BASE}${RADIAL_SETUP}--T-mask-radial-size:50%;}`);
  assertRule("mask-radial:[100px]", `.mask-radial\\:\\[100px\\]{${BASE}${RADIAL_SETUP}--T-mask-radial-size:100px;}`);
  assertRule("mask-radial:foo-bar", "");
  assertRule("mask-radial-at:center", ".mask-radial-at\\:center{--T-mask-radial-position:center;}");
  assertRule("mask-radial-at:top-left", ".mask-radial-at\\:top-left{--T-mask-radial-position:top left;}");
  assertRule("mask-radial-at:left-top", ".mask-radial-at\\:left-top{--T-mask-radial-position:left top;}");
  assertRule("mask-radial-at:left-10px-top-20px", ".mask-radial-at\\:left-10px-top-20px{--T-mask-radial-position:left 10px top 20px;}");
  assertRule("mask-radial-at:[10px_20px]", ".mask-radial-at\\:\\[10px_20px\\]{--T-mask-radial-position:10px 20px;}");
  assertRule("mask-radial-at:$x", ".mask-radial-at\\:\\$x{--T-mask-radial-position:var(--x);}");
  assertRule("mask-radial-at:foo-bar", "");
});

describe("mask-radial-from (color / position stop)", () => {
  assertRule("mask-radial-from:red-800", `.mask-radial-from\\:red-800{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:var(--color-red-800);}`);
  assertRule("mask-radial-from:[#abc]", `.mask-radial-from\\:\\[\\#abc\\]{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:#abc;}`);
  assertRule("mask-radial-from:current/50", `.mask-radial-from\\:current\\/50{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:color-mix(in oklab, currentColor 50%, transparent);}`);
  assertRule("mask-radial-from:$x", `.mask-radial-from\\:\\$x{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:var(--x);}`);
  assertRule("mask-radial-from:20%", `.mask-radial-from\\:20\\%{${BASE}${RADIAL_STOPS}--T-mask-radial-from-position:20%;}`);
});

describe("mask-radial-to (color / position stop)", () => {
  assertRule("mask-radial-to:transparent", `.mask-radial-to\\:transparent{${BASE}${RADIAL_STOPS}--T-mask-radial-to-color:transparent;}`);
  assertRule("mask-radial-to:red-800", `.mask-radial-to\\:red-800{${BASE}${RADIAL_STOPS}--T-mask-radial-to-color:var(--color-red-800);}`);
  assertRule("mask-radial-to:50%", `.mask-radial-to\\:50\\%{${BASE}${RADIAL_STOPS}--T-mask-radial-to-position:50%;}`);
});

describe("mask-radial-via (middle stop)", () => {
  assertRule("mask-radial-via:red-800", `.mask-radial-via\\:red-800{${BASE}${RADIAL_VIA}--T-mask-radial-via-color:var(--color-red-800);}`);
  assertRule("mask-radial-via:transparent", `.mask-radial-via\\:transparent{${BASE}${RADIAL_VIA}--T-mask-radial-via-color:transparent;}`);
  assertRule("mask-radial-via:$x", `.mask-radial-via\\:\\$x{${BASE}${RADIAL_VIA}--T-mask-radial-via-color:var(--x);}`);
  assertRule("mask-radial-via:40%", `.mask-radial-via\\:40\\%{${BASE}${RADIAL_VIA}--T-mask-radial-via-position:40%;}`);
});

describe("mask-radial indexed explicit stops", () => {
  assertRule("mask-radial-0-color:black", `.mask-radial-0-color\\:black{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:black;}`);
  assertRule("mask-radial-1-color:transparent", `.mask-radial-1-color\\:transparent{${BASE}${RADIAL_VIA}--T-mask-radial-via-color:transparent;}`);
  assertRule("mask-radial-1-position:[calc(40%+10px)]", `.mask-radial-1-position\\:\\[calc\\(40\\%\\+10px\\)\\]{${BASE}${RADIAL_VIA}--T-mask-radial-via-position:calc(40% + 10px);}`);
  assertRule("mask-radial-2-position:100%", `.mask-radial-2-position\\:100\\%{${BASE}${RADIAL_STOPS}--T-mask-radial-to-position:100%;}`);
  assertRule("mask-radial-1-angle:180deg", "");
});

describe("mask-conic (angle) + mask-conic-at (position)", () => {
  assertRule("mask-conic", `.mask-conic{${BASE}${CONIC_SETUP}--T-mask-conic-position:;}`);
  assertRule("mask-conic:90", `.mask-conic\\:90{${BASE}${CONIC_SETUP}--T-mask-conic-position:calc(1deg * 90);}`);
  assertRule("mask-conic:-90", `.mask-conic\\:-90{${BASE}${CONIC_SETUP}--T-mask-conic-position:calc(1deg * -90);}`);
  assertRule("mask-conic:0.25", `.mask-conic\\:0\\.25{${BASE}${CONIC_SETUP}--T-mask-conic-position:calc(1deg * 0.25);}`);
  assertRule("mask-conic:90grad", `.mask-conic\\:90grad{${BASE}${CONIC_SETUP}--T-mask-conic-position:90grad;}`);
  assertRule("mask-conic:-90grad", `.mask-conic\\:-90grad{${BASE}${CONIC_SETUP}--T-mask-conic-position:-90grad;}`);
  assertRule("mask-conic:0.25turn", `.mask-conic\\:0\\.25turn{${BASE}${CONIC_SETUP}--T-mask-conic-position:0.25turn;}`);
  assertRule("mask-conic:-0.25turn", `.mask-conic\\:-0\\.25turn{${BASE}${CONIC_SETUP}--T-mask-conic-position:-0.25turn;}`);
  assertRule("mask-conic:[0.25turn]", `.mask-conic\\:\\[0\\.25turn\\]{${BASE}${CONIC_SETUP}--T-mask-conic-position:0.25turn;}`);
  assertRule("mask-conic:foo", "");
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
  assertRule("mask-conic-at:foo-bar", "");
});

describe("mask-conic-from (color / position stop)", () => {
  assertRule("mask-conic-from:red-800", `.mask-conic-from\\:red-800{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:var(--color-red-800);}`);
  assertRule("mask-conic-from:current", `.mask-conic-from\\:current{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:currentColor;}`);
  assertRule("mask-conic-from:red-800/50", `.mask-conic-from\\:red-800\\/50{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-conic-from:$x", `.mask-conic-from\\:\\$x{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:var(--x);}`);
  assertRule("mask-conic-from:30%", `.mask-conic-from\\:30\\%{${BASE}${CONIC_STOPS}--T-mask-conic-from-position:30%;}`);
});

describe("mask-conic-to (color / position stop)", () => {
  assertRule("mask-conic-to:transparent", `.mask-conic-to\\:transparent{${BASE}${CONIC_STOPS}--T-mask-conic-to-color:transparent;}`);
  assertRule("mask-conic-to:red-800", `.mask-conic-to\\:red-800{${BASE}${CONIC_STOPS}--T-mask-conic-to-color:var(--color-red-800);}`);
  assertRule("mask-conic-to:75%", `.mask-conic-to\\:75\\%{${BASE}${CONIC_STOPS}--T-mask-conic-to-position:75%;}`);
});

describe("mask-conic-via (middle stop)", () => {
  assertRule("mask-conic-via:red-800", `.mask-conic-via\\:red-800{${BASE}${CONIC_VIA}--T-mask-conic-via-color:var(--color-red-800);}`);
  assertRule("mask-conic-via:current", `.mask-conic-via\\:current{${BASE}${CONIC_VIA}--T-mask-conic-via-color:currentColor;}`);
  assertRule("mask-conic-via:$x", `.mask-conic-via\\:\\$x{${BASE}${CONIC_VIA}--T-mask-conic-via-color:var(--x);}`);
  assertRule("mask-conic-via:60%", `.mask-conic-via\\:60\\%{${BASE}${CONIC_VIA}--T-mask-conic-via-position:60%;}`);
});

describe("mask-conic indexed explicit stops", () => {
  assertRule("mask-conic-0-color:black", `.mask-conic-0-color\\:black{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:black;}`);
  assertRule("mask-conic-0-angle:0deg", `.mask-conic-0-angle\\:0deg{${BASE}${CONIC_STOPS}--T-mask-conic-from-position:0deg;}`);
  assertRule("mask-conic-1-color:transparent", `.mask-conic-1-color\\:transparent{${BASE}${CONIC_VIA}--T-mask-conic-via-color:transparent;}`);
  assertRule("mask-conic-1-angle:50%", `.mask-conic-1-angle\\:50\\%{${BASE}${CONIC_VIA}--T-mask-conic-via-position:50%;}`);
  assertRule("mask-conic-1-angle:$sweep|180deg", `.mask-conic-1-angle\\:\\$sweep\\|180deg{${BASE}${CONIC_VIA}--T-mask-conic-via-position:var(--sweep, 180deg);}`);
  assertRule("mask-conic-2-color:transparent", `.mask-conic-2-color\\:transparent{${BASE}${CONIC_STOPS}--T-mask-conic-to-color:transparent;}`);
  assertRule("mask-conic-2-angle:[1turn]", `.mask-conic-2-angle\\:\\[1turn\\]{${BASE}${CONIC_STOPS}--T-mask-conic-to-position:1turn;}`);
  assertRule("mask-conic-0-angle:45", "");
  assertRule("mask-conic-0-angle:20px", "");
  assertRule("mask-conic-0-position:20%", "");
  assertRule("mask-conic-0-color:180deg", "");
});

describe("mask placement emission order", () => {
  it("keeps radial placement before conic placement", async () => {
    const css = await tester.rule(new Set(["mask-conic-at:center", "mask-radial-at:center"]));
    expect(css).toEqual(".mask-radial-at\\:center{--T-mask-radial-position:center;}.mask-conic-at\\:center{--T-mask-conic-at:center;}");
  });
});

describe("mask edge masks (mask-t/r/b/l — from & to, color & position)", () => {
  assertRule("mask-t-from:50%", `.mask-t-from\\:50\\%{${BASE}${EDGE}${TOP}--T-mask-top-from-position:50%;}`);
  assertRule("mask-t-to:30%", `.mask-t-to\\:30\\%{${BASE}${EDGE}${TOP}--T-mask-top-to-position:30%;}`);
  assertRule("mask-t-from:red-800", `.mask-t-from\\:red-800{${BASE}${EDGE}${TOP}--T-mask-top-from-color:var(--color-red-800);}`);
  assertRule("mask-r-from:red", `.mask-r-from\\:red{${BASE}${EDGE}${RIGHT}--T-mask-right-from-color:red;}`);
  assertRule("mask-r-to:red-800", `.mask-r-to\\:red-800{${BASE}${EDGE}${RIGHT}--T-mask-right-to-color:var(--color-red-800);}`);
  assertRule("mask-b-from:red", `.mask-b-from\\:red{${BASE}${EDGE}${BOTTOM}--T-mask-bottom-from-color:red;}`);
  assertRule("mask-b-to:red-800/50", `.mask-b-to\\:red-800\\/50{${BASE}${EDGE}${BOTTOM}--T-mask-bottom-to-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);
  assertRule("mask-l-from:4", `.mask-l-from\\:4{${BASE}${EDGE}${LEFT}--T-mask-left-from-position:calc(var(--spacing) * 4);}`);
  assertRule("mask-l-to:80%", `.mask-l-to\\:80\\%{${BASE}${EDGE}${LEFT}--T-mask-left-to-position:80%;}`);
});

describe("mask edge masks (mask-x/y — both axes)", () => {
  assertRule("mask-x-from:20%", `.mask-x-from\\:20\\%{${BASE}${EDGE}${LEFT}--T-mask-left-from-position:20%;${RIGHT}--T-mask-right-from-position:20%;}`);
  assertRule("mask-x-to:red", `.mask-x-to\\:red{${BASE}${EDGE}${LEFT}--T-mask-left-to-color:red;${RIGHT}--T-mask-right-to-color:red;}`);
  assertRule("mask-y-to:30%", `.mask-y-to\\:30\\%{${BASE}${EDGE}${TOP}--T-mask-top-to-position:30%;${BOTTOM}--T-mask-bottom-to-position:30%;}`);
  assertRule("mask-y-from:10%", `.mask-y-from\\:10\\%{${BASE}${EDGE}${TOP}--T-mask-top-from-position:10%;${BOTTOM}--T-mask-bottom-from-position:10%;}`);
  assertRule("mask-x-via:red", "");
  assertRule("mask-t-via:50%", "");
  assertRule("mask-a-from:20%", "");
  assertRule("mask-c-to:red", "");
  assertRule("mask-s-from:20%", "");
  assertRule("mask-d-to:red", "");
});

describe("mask edge indexed explicit stops", () => {
  assertRule("mask-t-0-color:red-800", `.mask-t-0-color\\:red-800{${BASE}${EDGE}${TOP}--T-mask-top-from-color:var(--color-red-800);}`);
  assertRule("mask-t-0-position:20%", `.mask-t-0-position\\:20\\%{${BASE}${EDGE}${TOP}--T-mask-top-from-position:20%;}`);
  assertRule("mask-t-1-color:transparent", `.mask-t-1-color\\:transparent{${BASE}${EDGE}${TOP}--T-mask-top-to-color:transparent;}`);
  assertRule("mask-t-1-position:$fade|80%", `.mask-t-1-position\\:\\$fade\\|80\\%{${BASE}${EDGE}${TOP}--T-mask-top-to-position:var(--fade, 80%);}`);
  assertRule("mask-x-0-color:black", `.mask-x-0-color\\:black{${BASE}${EDGE}${LEFT}--T-mask-left-from-color:black;${RIGHT}--T-mask-right-from-color:black;}`);
  assertRule("mask-y-1-position:85%", `.mask-y-1-position\\:85\\%{${BASE}${EDGE}${TOP}--T-mask-top-to-position:85%;${BOTTOM}--T-mask-bottom-to-position:85%;}`);
  assertRule("mask-t-2-color:black", "");
  assertRule("mask-t-0-angle:0deg", "");
  assertRule("mask-x-0-color:20%", "");
});

describe("mask angle is a typed <angle> @property (interpolable)", () => {
  it("linear/conic -position registered as <angle>", async () => {
    const linear = (await tester.properties("mask-linear:45")) ?? "";
    const conic = (await tester.properties("mask-conic:90")) ?? "";
    expect(linear).toContain('@property --T-mask-linear-position{syntax:"<angle>"');
    expect(conic).toContain('@property --T-mask-conic-position{syntax:"<angle>"');
  });
  it("radial -position stays universal (it is the center, not an angle)", async () => {
    const radial = (await tester.properties("mask-radial-from:black")) ?? "";
    expect(radial).toContain('@property --T-mask-radial-position{syntax:"*"');
  });
  it("conic indexed stop locations use <angle-percentage>", async () => {
    const conic = (await tester.properties("mask-conic-1-angle:180deg")) ?? "";
    expect(conic).toContain('@property --T-mask-conic-via-position{syntax:"<angle-percentage>"');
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
  assertMerge(["mask-linear:45", "mask-linear:90"], "mask-linear:90");
  assertMerge(["mask-linear-from:red-800", "mask-linear-from:50%"], "mask-linear-from:red-800 mask-linear-from:50%");
  assertMerge(["mask-linear-from:red-800", "mask-linear-from:blue-800"], "mask-linear-from:blue-800");
  assertMerge(["mask-linear-to:transparent", "mask-linear-to:red-800"], "mask-linear-to:red-800");
  assertMerge(["mask-linear-via:red-800", "mask-linear-via:transparent"], "mask-linear-via:transparent");
  assertMerge(["mask-radial:50%", "mask-radial:[100px]"], "mask-radial:[100px]");
  assertMerge(["mask-radial:circle", "mask-radial:closest-side"], "mask-radial:circle mask-radial:closest-side");
  assertMerge(["mask-radial-at:center", "mask-radial-at:top-left"], "mask-radial-at:top-left");
  assertMerge(["mask-linear:45", "mask-radial:circle"], "mask-linear:45 mask-radial:circle");
  assertMerge(["mask-image:none", "mask-linear-from:red"], "mask-linear-from:red");
  assertMerge(["mask-linear-from:red", "mask-image:none"], "mask-image:none");
  assertMerge(["mask-composite:exclude", "mask-linear:45"], "mask-linear:45");
  assertMerge(["mask-linear:45", "mask-composite:exclude"], "mask-linear:45 mask-composite:exclude");
  assertMerge(["mask-conic:90", "mask-conic:-90"], "mask-conic:-90");
  assertMerge(["mask-conic-at:center", "mask-conic-at:top"], "mask-conic-at:top");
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
  assertMerge(["mask-linear:45!", "mask-linear:90"], "mask-linear:45!");
  assertMerge(["mask-x-from:red!", "mask-l-from:blue"], "mask-x-from:red!");
  assertMerge(["mask-linear:45@hover", "mask-linear:90"], "mask-linear:45@hover mask-linear:90");
  assertMerge(["mask-linear:45@hover", "mask-linear:90@hover"], "mask-linear:90@hover");
  assertMerge(["mask-linear:45", "mask-linear-from:red-800", "mask-linear-to:transparent"], "mask-linear:45 mask-linear-from:red-800 mask-linear-to:transparent");
  assertMerge(["mask-linear-0-color:red", "mask-linear-0-color:blue"], "mask-linear-0-color:blue");
  assertMerge(["mask-linear-0-color:black", "mask-linear-0-position:20%"], "mask-linear-0-color:black mask-linear-0-position:20%");
  assertMerge(["mask-conic-1-color:black", "mask-conic-1-angle:180deg"], "mask-conic-1-color:black mask-conic-1-angle:180deg");
  assertMerge(["mask-x-0-color:red", "mask-l-0-color:blue"], "mask-x-0-color:red mask-l-0-color:blue");
  assertMerge(["mask-l-0-color:red", "mask-x-0-color:blue"], "mask-x-0-color:blue");
  assertMerge(["mask-linear-from:red", "mask-linear-0-color:blue"], "mask-linear-0-color:blue");
  assertMerge(["mask-linear-0-color:red", "mask-linear-from:blue"], "mask-linear-from:blue");
  assertMerge(["mask-conic-via:50%", "mask-conic-1-angle:60%"], "mask-conic-1-angle:60%");
  assertMerge(["mask-t-from:red", "mask-t-0-color:blue"], "mask-t-0-color:blue");
  assertMerge(["mask-x-0-color:black!", "mask-l-0-color:transparent"], "mask-x-0-color:black!");
  assertMerge(["mask-linear-0-color:black@hover", "mask-linear-0-color:blue"], "mask-linear-0-color:black@hover mask-linear-0-color:blue");
  assertMerge(["mask-linear-0-color:black@hover", "mask-linear-0-color:blue@hover"], "mask-linear-0-color:blue@hover");
});

describe("removed mask-border vocabulary", () => {
  assertRule("mask-border-source:none", "");
  assertRule("mask-border-slice:30", "");
  assertRule("mask-border-width:10px", "");
  assertRule("mask-border-outset:2", "");
  assertRule("mask-border-repeat:repeat", "");
  assertRule("mask-border-mode:alpha", "");
});
