import { describe } from "bun:test";
import { assertRule } from "../testers";

const STOPS = "var(--T-gradient-via-stops, var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))";
const VIA_STOPS = "var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)";

describe("gradient direction / angle", () => {
  assertRule("bg-conic:90", ".bg-conic\\:90{--T-gradient-position:90deg in oklab;background-image:conic-gradient(var(--T-gradient-stops));}");
});

describe("bg-linear — every scenario", () => {
  const img = "background-image:linear-gradient(var(--T-gradient-stops));";
  const pos = (v: string) => `--T-gradient-position:${v};${img}`;

  // ── bare (default direction; default interpolation in oklab) ──
  assertRule("bg-linear", `.bg-linear{${pos("in oklab")}}`);

  // ── angle: bare number → deg ──
  assertRule("bg-linear:0", `.bg-linear\\:0{${pos("0deg in oklab")}}`);
  assertRule("bg-linear:45", `.bg-linear\\:45{${pos("45deg in oklab")}}`);
  assertRule("bg-linear:45.5", `.bg-linear\\:45\\.5{${pos("45.5deg in oklab")}}`);
  // ── angle: explicit unit (deg/grad/rad/turn) → as-is ──
  assertRule("bg-linear:30deg", `.bg-linear\\:30deg{${pos("30deg in oklab")}}`);
  assertRule("bg-linear:0.5turn", `.bg-linear\\:0\\.5turn{${pos("0.5turn in oklab")}}`);
  assertRule("bg-linear:1.5rad", `.bg-linear\\:1\\.5rad{${pos("1.5rad in oklab")}}`);
  assertRule("bg-linear:100grad", `.bg-linear\\:100grad{${pos("100grad in oklab")}}`);
  // ── angle: arbitrary ──
  assertRule("bg-linear:[0.5turn]", `.bg-linear\\:\\[0\\.5turn\\]{${pos("0.5turn in oklab")}}`);
  assertRule("bg-linear:[30deg]", `.bg-linear\\:\\[30deg\\]{${pos("30deg in oklab")}}`);

  // ── direction: all 8 `to-<side-or-corner>` ──
  assertRule("bg-linear:to-top", `.bg-linear\\:to-top{${pos("to top in oklab")}}`);
  assertRule("bg-linear:to-bottom", `.bg-linear\\:to-bottom{${pos("to bottom in oklab")}}`);
  assertRule("bg-linear:to-left", `.bg-linear\\:to-left{${pos("to left in oklab")}}`);
  assertRule("bg-linear:to-right", `.bg-linear\\:to-right{${pos("to right in oklab")}}`);
  assertRule("bg-linear:to-top-right", `.bg-linear\\:to-top-right{${pos("to top right in oklab")}}`);
  assertRule("bg-linear:to-top-left", `.bg-linear\\:to-top-left{${pos("to top left in oklab")}}`);
  assertRule("bg-linear:to-bottom-right", `.bg-linear\\:to-bottom-right{${pos("to bottom right in oklab")}}`);
  assertRule("bg-linear:to-bottom-left", `.bg-linear\\:to-bottom-left{${pos("to bottom left in oklab")}}`);

  // ── interpolation only (bare; `in` auto-prepended) ──
  assertRule("bg-linear:oklch", `.bg-linear\\:oklch{${pos("in oklch")}}`);
  assertRule("bg-linear:srgb", `.bg-linear\\:srgb{${pos("in srgb")}}`);
  assertRule("bg-linear:hsl", `.bg-linear\\:hsl{${pos("in hsl")}}`);
  assertRule("bg-linear:in-hsl", `.bg-linear\\:in-hsl{${pos("in hsl")}}`); // redundant `in-` stripped
  // hue methods (bare → oklch default)
  assertRule("bg-linear:longer", `.bg-linear\\:longer{${pos("in oklch longer hue")}}`);
  assertRule("bg-linear:shorter", `.bg-linear\\:shorter{${pos("in oklch shorter hue")}}`);
  assertRule("bg-linear:increasing", `.bg-linear\\:increasing{${pos("in oklch increasing hue")}}`);
  assertRule("bg-linear:decreasing", `.bg-linear\\:decreasing{${pos("in oklch decreasing hue")}}`);
  // <space>-<hue-method> dash form
  assertRule("bg-linear:oklch-longer", `.bg-linear\\:oklch-longer{${pos("in oklch longer hue")}}`);
  assertRule("bg-linear:hsl-shorter", `.bg-linear\\:hsl-shorter{${pos("in hsl shorter hue")}}`);
  // hyphenated / digit-bearing color spaces kept literal
  assertRule("bg-linear:srgb-linear", `.bg-linear\\:srgb-linear{${pos("in srgb-linear")}}`);
  assertRule("bg-linear:display-p3", `.bg-linear\\:display-p3{${pos("in display-p3")}}`);
  assertRule("bg-linear:rec2020", `.bg-linear\\:rec2020{${pos("in rec2020")}}`);
  // arbitrary interpolation goes after `/` (a bare `[…]` is an arbitrary angle/position)
  assertRule("bg-linear:to-top/[in_oklch_longer_hue]", `.bg-linear\\:to-top\\/\\[in_oklch_longer_hue\\]{${pos("to top in oklch longer hue")}}`);

  // ── position + interpolation (`/` separator) ──
  assertRule("bg-linear:45/oklch", `.bg-linear\\:45\\/oklch{${pos("45deg in oklch")}}`);
  assertRule("bg-linear:30deg/longer", `.bg-linear\\:30deg\\/longer{${pos("30deg in oklch longer hue")}}`);
  assertRule("bg-linear:to-top/longer", `.bg-linear\\:to-top\\/longer{${pos("to top in oklch longer hue")}}`);
  assertRule("bg-linear:to-right/in-hsl", `.bg-linear\\:to-right\\/in-hsl{${pos("to right in hsl")}}`);
  assertRule("bg-linear:[0.5turn]/hsl-shorter", `.bg-linear\\:\\[0\\.5turn\\]\\/hsl-shorter{${pos("0.5turn in hsl shorter hue")}}`);

  // ── `/` is strictly a separator — no leading-`/` (interpolation-only) form ──
  assertRule("bg-linear:/oklch", "");
  assertRule("bg-linear:/longer", "");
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
