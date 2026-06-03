import { describe } from "bun:test";
import { assertRule } from "../testers";

const STOPS = "var(--T-gradient-via-stops, var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))";
const VIA_STOPS = "var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)";

describe("gradient direction / angle", () => {
  assertRule("bg-conic-90", ".bg-conic-90{--T-gradient-position:90deg in oklab;background-image:conic-gradient(var(--T-gradient-stops));}");
});

describe("bg-linear (angle / direction / interpolation)", () => {
  const img = "background-image:linear-gradient(var(--T-gradient-stops));";
  // bare (CSS default direction) + integer angle + arbitrary <angle>
  assertRule("bg-linear", `.bg-linear{--T-gradient-position:in oklab;${img}}`);
  assertRule("bg-linear-45", `.bg-linear-45{--T-gradient-position:45deg in oklab;${img}}`);
  assertRule("bg-linear-[30deg]", `.bg-linear-\\[30deg\\]{--T-gradient-position:30deg in oklab;${img}}`);
  assertRule("bg-linear-[0.5turn]", `.bg-linear-\\[0\\.5turn\\]{--T-gradient-position:0.5turn in oklab;${img}}`);
  // all 8 to-<side-or-corner> directions
  assertRule("bg-linear-to-top", `.bg-linear-to-top{--T-gradient-position:to top in oklab;${img}}`);
  assertRule("bg-linear-to-bottom", `.bg-linear-to-bottom{--T-gradient-position:to bottom in oklab;${img}}`);
  assertRule("bg-linear-to-left", `.bg-linear-to-left{--T-gradient-position:to left in oklab;${img}}`);
  assertRule("bg-linear-to-right", `.bg-linear-to-right{--T-gradient-position:to right in oklab;${img}}`);
  assertRule("bg-linear-to-top-right", `.bg-linear-to-top-right{--T-gradient-position:to top right in oklab;${img}}`);
  assertRule("bg-linear-to-top-left", `.bg-linear-to-top-left{--T-gradient-position:to top left in oklab;${img}}`);
  assertRule("bg-linear-to-bottom-right", `.bg-linear-to-bottom-right{--T-gradient-position:to bottom right in oklab;${img}}`);
  assertRule("bg-linear-to-bottom-left", `.bg-linear-to-bottom-left{--T-gradient-position:to bottom left in oklab;${img}}`);
  // interpolation modifier: color space / hue method / arbitrary (underscore → space)
  assertRule("bg-linear-45/oklch", `.bg-linear-45\\/oklch{--T-gradient-position:45deg in oklch;${img}}`);
  assertRule("bg-linear/longer", `.bg-linear\\/longer{--T-gradient-position:in oklch longer hue;${img}}`);
  assertRule("bg-linear-to-right/[in_hsl]", `.bg-linear-to-right\\/\\[in_hsl\\]{--T-gradient-position:to right in hsl;${img}}`);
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
