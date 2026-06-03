import { describe } from "bun:test";
import { assertRule } from "../testers";

// Boilerplate var chains (fixed per gradient/edge — the value-under-test stays inline below).
const BASE = "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;";
const LINEAR_SETUP = "--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));";
const RADIAL_SETUP = "--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));";
const CONIC_SETUP = "--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));";
const LINEAR_STOPS =
  "--T-mask-linear-stops:var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));";
const RADIAL_STOPS =
  "--T-mask-radial-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));";
const CONIC_STOPS =
  "--T-mask-conic-stops:from var(--T-mask-conic-position), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));";
const EDGE = "--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);";
const TOP = "--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));";
const RIGHT = "--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));";
const BOTTOM = "--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));";
const LEFT = "--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));";

describe("mask-linear (angle)", () => {
  // bare default + angle (bare number → calc(1deg * n)) + arbitrary
  assertRule("mask-linear", `.mask-linear{${BASE}${LINEAR_SETUP}--T-mask-linear-position:;}`);
  assertRule("mask-linear:45", `.mask-linear\\:45{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * 45);}`);
  assertRule("mask-linear:0.5", `.mask-linear\\:0\\.5{${BASE}${LINEAR_SETUP}--T-mask-linear-position:calc(1deg * 0.5);}`);
  assertRule("mask-linear:[30deg]", `.mask-linear\\:\\[30deg\\]{${BASE}${LINEAR_SETUP}--T-mask-linear-position:30deg;}`);
});

describe("mask-linear-from (color / position stop)", () => {
  // color grammar (named/palette/hex/current/$var + /NN opacity)
  assertRule("mask-linear-from:black", `.mask-linear-from\\:black{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:black;}`);
  assertRule("mask-linear-from:red-09", `.mask-linear-from\\:red-09{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:var(--color-red-09);}`);
  assertRule("mask-linear-from:red-09/50", `.mask-linear-from\\:red-09\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}`);
  assertRule("mask-linear-from:current", `.mask-linear-from\\:current{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:currentColor;}`);
  assertRule("mask-linear-from:$x", `.mask-linear-from\\:\\$x{${BASE}${LINEAR_STOPS}--T-mask-linear-from-color:var(--x);}`);
  // position: bare number → spacing, % → position
  assertRule("mask-linear-from:50%", `.mask-linear-from\\:50\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:50%;}`);
  assertRule("mask-linear-from:4", `.mask-linear-from\\:4{${BASE}${LINEAR_STOPS}--T-mask-linear-from-position:calc(var(--spacing) * 4);}`);
});

describe("mask-linear-to (color / position stop)", () => {
  assertRule("mask-linear-to:transparent", `.mask-linear-to\\:transparent{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:transparent;}`);
  assertRule("mask-linear-to:red-09/50", `.mask-linear-to\\:red-09\\/50{${BASE}${LINEAR_STOPS}--T-mask-linear-to-color:color-mix(in oklab, var(--color-red-09) 50%, transparent);}`);
  assertRule("mask-linear-to:80%", `.mask-linear-to\\:80\\%{${BASE}${LINEAR_STOPS}--T-mask-linear-to-position:80%;}`);
});

describe("mask-radial (size / at-position)", () => {
  // bare default + size (length) + `at-<position>`
  assertRule("mask-radial", `.mask-radial{${BASE}${RADIAL_SETUP}--T-mask-radial-size:;}`);
  assertRule("mask-radial:50%", `.mask-radial\\:50\\%{${BASE}${RADIAL_SETUP}--T-mask-radial-size:50%;}`);
  assertRule("mask-radial:[100px]", `.mask-radial\\:\\[100px\\]{${BASE}${RADIAL_SETUP}--T-mask-radial-size:100px;}`);
  assertRule("mask-radial:at-center", `.mask-radial\\:at-center{${BASE}${RADIAL_SETUP}--T-mask-radial-position:center;}`);
  assertRule("mask-radial:at-top-left", `.mask-radial\\:at-top-left{${BASE}${RADIAL_SETUP}--T-mask-radial-position:top left;}`);
});

describe("mask-radial-from / mask-radial-to (stops)", () => {
  assertRule("mask-radial-from:red-09", `.mask-radial-from\\:red-09{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:var(--color-red-09);}`);
  assertRule("mask-radial-from:current/50", `.mask-radial-from\\:current\\/50{${BASE}${RADIAL_STOPS}--T-mask-radial-from-color:color-mix(in oklab, currentColor 50%, transparent);}`);
  assertRule("mask-radial-to:50%", `.mask-radial-to\\:50\\%{${BASE}${RADIAL_STOPS}--T-mask-radial-to-position:50%;}`);
});

describe("mask-conic (angle)", () => {
  assertRule("mask-conic", `.mask-conic{${BASE}${CONIC_SETUP}--T-mask-conic-position:;}`);
  assertRule("mask-conic:90", `.mask-conic\\:90{${BASE}${CONIC_SETUP}--T-mask-conic-position:calc(1deg * 90);}`);
});

describe("mask-conic-from / mask-conic-to (stops)", () => {
  assertRule("mask-conic-from:red-09", `.mask-conic-from\\:red-09{${BASE}${CONIC_STOPS}--T-mask-conic-from-color:var(--color-red-09);}`);
  assertRule("mask-conic-to:transparent", `.mask-conic-to\\:transparent{${BASE}${CONIC_STOPS}--T-mask-conic-to-color:transparent;}`);
  assertRule("mask-conic-to:75%", `.mask-conic-to\\:75\\%{${BASE}${CONIC_STOPS}--T-mask-conic-to-position:75%;}`);
});

describe("mask edge masks (mask-t/r/b/l)", () => {
  assertRule("mask-t-from:50%", `.mask-t-from\\:50\\%{${BASE}${EDGE}${TOP}--T-mask-top-from-position:50%;}`);
  assertRule("mask-r-to:red-09", `.mask-r-to\\:red-09{${BASE}${EDGE}${RIGHT}--T-mask-right-to-color:var(--color-red-09);}`);
  assertRule("mask-b-from:red", `.mask-b-from\\:red{${BASE}${EDGE}${BOTTOM}--T-mask-bottom-from-color:red;}`);
  assertRule("mask-l-from:4", `.mask-l-from\\:4{${BASE}${EDGE}${LEFT}--T-mask-left-from-position:calc(var(--spacing) * 4);}`);
});

describe("mask edge masks (mask-x/y — both axes)", () => {
  assertRule("mask-x-from:20%", `.mask-x-from\\:20\\%{${BASE}${EDGE}${LEFT}--T-mask-left-from-position:20%;${RIGHT}--T-mask-right-from-position:20%;}`);
  assertRule("mask-y-to:30%", `.mask-y-to\\:30\\%{${BASE}${EDGE}${TOP}--T-mask-top-to-position:30%;${BOTTOM}--T-mask-bottom-to-position:30%;}`);
});
