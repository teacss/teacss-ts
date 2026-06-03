import { describe } from "bun:test";
import { assertRule } from "../testers";

const STOPS = "var(--T-gradient-via-stops, var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))";
const VIA_STOPS = "var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)";

describe("gradient direction / angle", () => {
  assertRule("bg-conic:90", ".bg-conic\\:90{--T-gradient-position:90deg in oklab;background-image:conic-gradient(var(--T-gradient-stops));}");
});

describe("bg-linear (angle / direction / interpolation)", () => {
  const img = "background-image:linear-gradient(var(--T-gradient-stops));";
  // bare (CSS default direction) + integer angle + arbitrary <angle> — value after `:`
  assertRule("bg-linear", `.bg-linear{--T-gradient-position:in oklab;${img}}`);
  assertRule("bg-linear:45", `.bg-linear\\:45{--T-gradient-position:45deg in oklab;${img}}`);
  // angle with an explicit unit (deg/grad/rad/turn) is used as-is
  assertRule("bg-linear:30deg", `.bg-linear\\:30deg{--T-gradient-position:30deg in oklab;${img}}`);
  assertRule("bg-linear:0.5turn", `.bg-linear\\:0\\.5turn{--T-gradient-position:0.5turn in oklab;${img}}`);
  assertRule("bg-linear:1.5rad", `.bg-linear\\:1\\.5rad{--T-gradient-position:1.5rad in oklab;${img}}`);
  assertRule("bg-linear:100grad", `.bg-linear\\:100grad{--T-gradient-position:100grad in oklab;${img}}`);
  assertRule("bg-linear:[0.5turn]", `.bg-linear\\:\\[0\\.5turn\\]{--T-gradient-position:0.5turn in oklab;${img}}`);
  // all 8 directions: `to-<side-or-corner>` → `to <side-or-corner>`
  assertRule("bg-linear:to-top", `.bg-linear\\:to-top{--T-gradient-position:to top in oklab;${img}}`);
  assertRule("bg-linear:to-bottom", `.bg-linear\\:to-bottom{--T-gradient-position:to bottom in oklab;${img}}`);
  assertRule("bg-linear:to-left", `.bg-linear\\:to-left{--T-gradient-position:to left in oklab;${img}}`);
  assertRule("bg-linear:to-right", `.bg-linear\\:to-right{--T-gradient-position:to right in oklab;${img}}`);
  assertRule("bg-linear:to-top-right", `.bg-linear\\:to-top-right{--T-gradient-position:to top right in oklab;${img}}`);
  assertRule("bg-linear:to-top-left", `.bg-linear\\:to-top-left{--T-gradient-position:to top left in oklab;${img}}`);
  assertRule("bg-linear:to-bottom-right", `.bg-linear\\:to-bottom-right{--T-gradient-position:to bottom right in oklab;${img}}`);
  assertRule("bg-linear:to-bottom-left", `.bg-linear\\:to-bottom-left{--T-gradient-position:to bottom left in oklab;${img}}`);
  // interpolation: a bare interpolation keyword needs no `/`; `/<interp>` still works after a position
  assertRule("bg-linear:oklch", `.bg-linear\\:oklch{--T-gradient-position:in oklch;${img}}`);
  assertRule("bg-linear:longer", `.bg-linear\\:longer{--T-gradient-position:in oklch longer hue;${img}}`);
  assertRule("bg-linear:45/oklch", `.bg-linear\\:45\\/oklch{--T-gradient-position:45deg in oklch;${img}}`);
  // interpolation method written with dashes (no brackets); `in` is implied/optional
  assertRule("bg-linear:to-right/in-hsl", `.bg-linear\\:to-right\\/in-hsl{--T-gradient-position:to right in hsl;${img}}`);
  assertRule("bg-linear:/hsl-shorter", `.bg-linear\\:\\/hsl-shorter{--T-gradient-position:in hsl shorter hue;${img}}`);
  assertRule("bg-linear:/srgb-linear", `.bg-linear\\:\\/srgb-linear{--T-gradient-position:in srgb-linear;${img}}`); // hyphenated space kept
});

describe("bg-radial (shape / size / position / interpolation)", () => {
  const img = "background-image:radial-gradient(var(--T-gradient-stops));";
  // bare default + shape + size (passthrough) + `at-<position>` (→ at …) + arbitrary + interpolation
  assertRule("bg-radial", `.bg-radial{--T-gradient-position:in oklab;${img}}`);
  assertRule("bg-radial:circle", `.bg-radial\\:circle{--T-gradient-position:circle in oklab;${img}}`);
  assertRule("bg-radial:ellipse", `.bg-radial\\:ellipse{--T-gradient-position:ellipse in oklab;${img}}`);
  assertRule("bg-radial:closest-side", `.bg-radial\\:closest-side{--T-gradient-position:closest-side in oklab;${img}}`);
  assertRule("bg-radial:farthest-corner", `.bg-radial\\:farthest-corner{--T-gradient-position:farthest-corner in oklab;${img}}`);
  assertRule("bg-radial:at-center", `.bg-radial\\:at-center{--T-gradient-position:at center in oklab;${img}}`);
  assertRule("bg-radial:at-top-left", `.bg-radial\\:at-top-left{--T-gradient-position:at top left in oklab;${img}}`);
  assertRule("bg-radial:[circle_at_top]", `.bg-radial\\:\\[circle_at_top\\]{--T-gradient-position:circle at top in oklab;${img}}`);
  assertRule("bg-radial:circle/oklch", `.bg-radial\\:circle\\/oklch{--T-gradient-position:circle in oklch;${img}}`);
  assertRule("bg-radial:longer", `.bg-radial\\:longer{--T-gradient-position:in oklch longer hue;${img}}`);
});

describe("gradient color stops", () => {
  assertRule("bg-from:red-09", `.bg-from\\:red-09{--T-gradient-from:var(--color-red-09);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:[#abc]", `.bg-to\\:\\[\\#abc\\]{--T-gradient-to:#abc;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:current", `.bg-from\\:current{--T-gradient-from:currentColor;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-via:blue-09", `.bg-via\\:blue-09{--T-gradient-via:var(--color-blue-09);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
});

describe("gradient stop position", () => {
  assertRule("bg-from-position:20%", ".bg-from-position\\:20\\%{--T-gradient-from-position:20%;}");
});
