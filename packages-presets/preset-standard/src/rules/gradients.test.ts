import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

const BG_FIRST = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const BG_STOPS = `var(--T-bg-gradient-via-stops, ${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const BG_VIA_STOPS = `${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

const BORDER_FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const BORDER_STOPS = `var(--T-border-gradient-via-stops, ${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const BORDER_VIA_STOPS = `${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

describe("background gradients", () => {
  assertRule("bg-linear", ".bg-linear{background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:45", ".bg-linear\\:45{--T-bg-gradient-position:45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:right", ".bg-linear-to\\:right{--T-bg-gradient-position:to right;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-from:teal-500", `.bg-from\\:teal-500{--T-bg-gradient-from:var(--color-teal-500);--T-bg-gradient-stops:${BG_STOPS};}`);
  assertRule("bg-via:cyan-500", `.bg-via\\:cyan-500{--T-bg-gradient-via:var(--color-cyan-500);--T-bg-gradient-via-stops:${BG_VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-to:pink-500", `.bg-to\\:pink-500{--T-bg-gradient-to:var(--color-pink-500);--T-bg-gradient-stops:${BG_STOPS};}`);
});

describe("background gradient merge behavior", () => {
  assertMerge(["bg-linear:45", "bg-linear:90"], "bg-linear:90");
  assertMerge(["bg-image:none", "bg-linear:45"], "bg-linear:45");
  assertMerge(["bg-linear:45", "bg-image:none"], "bg-image:none");
});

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
  assertRule("border-from:red-800", `.border-from\\:red-800{--T-border-gradient-from:var(--color-red-800);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:slate-950", `.border-from\\:slate-950{--T-border-gradient-from:var(--color-slate-950);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:red", `.border-from\\:red{--T-border-gradient-from:red;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:transparent", `.border-from\\:transparent{--T-border-gradient-from:transparent;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:current", `.border-from\\:current{--T-border-gradient-from:currentColor;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:[#abc]", `.border-from\\:\\[\\#abc\\]{--T-border-gradient-from:#abc;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:$x", `.border-from\\:\\$x{--T-border-gradient-from:var(--x);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:red-800/50", `.border-from\\:red-800\\/50{--T-border-gradient-from:color-mix(in oklab, var(--color-red-800) 50%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:current/50", `.border-from\\:current\\/50{--T-border-gradient-from:color-mix(in oklab, currentColor 50%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:[#abc]/30", `.border-from\\:\\[\\#abc\\]\\/30{--T-border-gradient-from:color-mix(in oklab, #abc 30%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:$x/50", `.border-from\\:\\$x\\/50{--T-border-gradient-from:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-from:red-13", "");

  assertRule("border-from:50%", ".border-from\\:50\\%{--T-border-gradient-from-position:50%;}");
  assertRule("border-from-position:20%", ".border-from-position\\:20\\%{--T-border-gradient-from-position:20%;}");
});

describe("border-via — every scenario", () => {
  assertRule("border-via:blue-800", `.border-via\\:blue-800{--T-border-gradient-via:var(--color-blue-800);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:slate-950", `.border-via\\:slate-950{--T-border-gradient-via:var(--color-slate-950);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:red", `.border-via\\:red{--T-border-gradient-via:red;--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:transparent", `.border-via\\:transparent{--T-border-gradient-via:transparent;--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:current", `.border-via\\:current{--T-border-gradient-via:currentColor;--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:[#abc]", `.border-via\\:\\[\\#abc\\]{--T-border-gradient-via:#abc;--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:$x", `.border-via\\:\\$x{--T-border-gradient-via:var(--x);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:blue-800/50", `.border-via\\:blue-800\\/50{--T-border-gradient-via:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:$x/50", `.border-via\\:\\$x\\/50{--T-border-gradient-via:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-via:blue-99", "");

  assertRule("border-via:50%", ".border-via\\:50\\%{--T-border-gradient-via-position:50%;}");
  assertRule("border-via-position:30%", ".border-via-position\\:30\\%{--T-border-gradient-via-position:30%;}");
  assertRule("border-via-position:[10px]", ".border-via-position\\:\\[10px\\]{--T-border-gradient-via-position:10px;}");
});

describe("border-to — every scenario", () => {
  assertRule("border-to:blue-800", `.border-to\\:blue-800{--T-border-gradient-to:var(--color-blue-800);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:slate-950", `.border-to\\:slate-950{--T-border-gradient-to:var(--color-slate-950);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:red", `.border-to\\:red{--T-border-gradient-to:red;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:transparent", `.border-to\\:transparent{--T-border-gradient-to:transparent;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:current", `.border-to\\:current{--T-border-gradient-to:currentColor;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:[#abc]", `.border-to\\:\\[\\#abc\\]{--T-border-gradient-to:#abc;--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:$x", `.border-to\\:\\$x{--T-border-gradient-to:var(--x);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:blue-800/50", `.border-to\\:blue-800\\/50{--T-border-gradient-to:color-mix(in oklab, var(--color-blue-800) 50%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-to:$x/50", `.border-to\\:\\$x\\/50{--T-border-gradient-to:color-mix(in oklab, var(--x) 50%, transparent);--T-border-gradient-stops:${BORDER_STOPS};}`);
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
