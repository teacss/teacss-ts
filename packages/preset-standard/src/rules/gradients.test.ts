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
  assertRule("bg-linear:[30deg]", `.bg-linear\\:\\[30deg\\]{--T-gradient-position:30deg in oklab;${img}}`);
  assertRule("bg-linear:[0.5turn]", `.bg-linear\\:\\[0\\.5turn\\]{--T-gradient-position:0.5turn in oklab;${img}}`);
  // all 8 directions (placement keyword → `to <side-or-corner>`)
  assertRule("bg-linear:top", `.bg-linear\\:top{--T-gradient-position:to top in oklab;${img}}`);
  assertRule("bg-linear:bottom", `.bg-linear\\:bottom{--T-gradient-position:to bottom in oklab;${img}}`);
  assertRule("bg-linear:left", `.bg-linear\\:left{--T-gradient-position:to left in oklab;${img}}`);
  assertRule("bg-linear:right", `.bg-linear\\:right{--T-gradient-position:to right in oklab;${img}}`);
  assertRule("bg-linear:top-right", `.bg-linear\\:top-right{--T-gradient-position:to top right in oklab;${img}}`);
  assertRule("bg-linear:top-left", `.bg-linear\\:top-left{--T-gradient-position:to top left in oklab;${img}}`);
  assertRule("bg-linear:bottom-right", `.bg-linear\\:bottom-right{--T-gradient-position:to bottom right in oklab;${img}}`);
  assertRule("bg-linear:bottom-left", `.bg-linear\\:bottom-left{--T-gradient-position:to bottom left in oklab;${img}}`);
  // interpolation modifier: color space / hue method / arbitrary (underscore → space) — `/<interp>`
  assertRule("bg-linear:45/oklch", `.bg-linear\\:45\\/oklch{--T-gradient-position:45deg in oklch;${img}}`);
  assertRule("bg-linear:/longer", `.bg-linear\\:\\/longer{--T-gradient-position:in oklch longer hue;${img}}`);
  assertRule("bg-linear:right/[in_hsl]", `.bg-linear\\:right\\/\\[in_hsl\\]{--T-gradient-position:to right in hsl;${img}}`);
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
  assertRule("bg-radial:/longer", `.bg-radial\\:\\/longer{--T-gradient-position:in oklch longer hue;${img}}`);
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
