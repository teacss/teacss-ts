import { describe } from "bun:test";
import { assertRule } from "../testers";

// The gradient first-part is composed from independent component vars so utilities stack instead of overwriting.
const FIRST = "var(--T-gradient-position,) var(--T-gradient-shape,) var(--T-gradient-size,) var(--T-gradient-at,) var(--T-gradient-interp, in oklab)";
const STOPS = `var(--T-gradient-via-stops, ${FIRST}, var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))`;
const VIA_STOPS = `${FIRST}, var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)`;

describe("bg-conic — every scenario", () => {
  // ── bare (interpolation defaults to `in oklab` via the FIRST fallback; no var emitted) ──
  assertRule("bg-conic", ".bg-conic{background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── angle: `from <angle>` (bare number → deg) → --T-gradient-position ──
  assertRule("bg-conic:0", ".bg-conic\\:0{--T-gradient-position:from 0deg;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:90", ".bg-conic\\:90{--T-gradient-position:from 90deg;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:45deg", ".bg-conic\\:45deg{--T-gradient-position:from 45deg;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:0.5turn", ".bg-conic\\:0\\.5turn{--T-gradient-position:from 0.5turn;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:1.5rad", ".bg-conic\\:1\\.5rad{--T-gradient-position:from 1.5rad;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:100grad", ".bg-conic\\:100grad{--T-gradient-position:from 100grad;background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── position: dedicated `bg-conic-at:<position>` → --T-gradient-at (its own var); all 9 placements + arbitrary + $var ──
  assertRule("bg-conic-at:center", ".bg-conic-at\\:center{--T-gradient-at:at center;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:top", ".bg-conic-at\\:top{--T-gradient-at:at top;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:bottom", ".bg-conic-at\\:bottom{--T-gradient-at:at bottom;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:left", ".bg-conic-at\\:left{--T-gradient-at:at left;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:right", ".bg-conic-at\\:right{--T-gradient-at:at right;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:top-left", ".bg-conic-at\\:top-left{--T-gradient-at:at top left;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:top-right", ".bg-conic-at\\:top-right{--T-gradient-at:at top right;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:bottom-left", ".bg-conic-at\\:bottom-left{--T-gradient-at:at bottom left;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:bottom-right", ".bg-conic-at\\:bottom-right{--T-gradient-at:at bottom right;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:[10px_20px]", ".bg-conic-at\\:\\[10px_20px\\]{--T-gradient-at:at 10px 20px;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:$x", ".bg-conic-at\\:\\$x{--T-gradient-at:at var(--x);background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── arbitrary geometry (verbatim — write `from`/`at` yourself) → --T-gradient-position ──
  assertRule("bg-conic:[from_45deg]", ".bg-conic\\:\\[from_45deg\\]{--T-gradient-position:from 45deg;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:[from_45deg_at_center]", ".bg-conic\\:\\[from_45deg_at_center\\]{--T-gradient-position:from 45deg at center;background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── interpolation only (bare; `in` auto-prepended) → --T-gradient-interp ──
  assertRule("bg-conic:oklch", ".bg-conic\\:oklch{--T-gradient-interp:in oklch;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:longer", ".bg-conic\\:longer{--T-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:hsl-shorter", ".bg-conic\\:hsl-shorter{--T-gradient-interp:in hsl shorter hue;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:srgb-linear", ".bg-conic\\:srgb-linear{--T-gradient-interp:in srgb-linear;background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── geometry + interpolation (`/` separator) → both vars ──
  assertRule("bg-conic:90/oklch", ".bg-conic\\:90\\/oklch{--T-gradient-position:from 90deg;--T-gradient-interp:in oklch;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-at:center/hsl", ".bg-conic-at\\:center\\/hsl{--T-gradient-at:at center;--T-gradient-interp:in hsl;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic:[from_45deg_at_center]/longer", ".bg-conic\\:\\[from_45deg_at_center\\]\\/longer{--T-gradient-position:from 45deg at center;--T-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-gradient-stops));}");

  // ── `/` is strictly a separator — no leading-`/` (interpolation-only) form ──
  assertRule("bg-conic:/oklch", "");
  assertRule("bg-conic:/longer", "");
});

describe("bg-linear — every scenario", () => {
  // ── bare (default direction; interpolation defaults to `in oklab` via FIRST) ──
  assertRule("bg-linear", ".bg-linear{background-image:linear-gradient(var(--T-gradient-stops));}");

  // ── angle: bare number → deg → --T-gradient-position ──
  assertRule("bg-linear:0", ".bg-linear\\:0{--T-gradient-position:0deg;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:45", ".bg-linear\\:45{--T-gradient-position:45deg;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:45.5", ".bg-linear\\:45\\.5{--T-gradient-position:45.5deg;background-image:linear-gradient(var(--T-gradient-stops));}");
  // ── angle: explicit unit (deg/grad/rad/turn) → as-is ──
  assertRule("bg-linear:30deg", ".bg-linear\\:30deg{--T-gradient-position:30deg;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:0.5turn", ".bg-linear\\:0\\.5turn{--T-gradient-position:0.5turn;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:1.5rad", ".bg-linear\\:1\\.5rad{--T-gradient-position:1.5rad;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:100grad", ".bg-linear\\:100grad{--T-gradient-position:100grad;background-image:linear-gradient(var(--T-gradient-stops));}");
  // ── angle: arbitrary ──
  assertRule("bg-linear:[0.5turn]", ".bg-linear\\:\\[0\\.5turn\\]{--T-gradient-position:0.5turn;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:[30deg]", ".bg-linear\\:\\[30deg\\]{--T-gradient-position:30deg;background-image:linear-gradient(var(--T-gradient-stops));}");

  // ── direction: dedicated `bg-linear-to:<side-or-corner>` (pure value), all 8 → --T-gradient-position ──
  assertRule("bg-linear-to:top", ".bg-linear-to\\:top{--T-gradient-position:to top;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:bottom", ".bg-linear-to\\:bottom{--T-gradient-position:to bottom;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:left", ".bg-linear-to\\:left{--T-gradient-position:to left;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:right", ".bg-linear-to\\:right{--T-gradient-position:to right;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:top-right", ".bg-linear-to\\:top-right{--T-gradient-position:to top right;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:top-left", ".bg-linear-to\\:top-left{--T-gradient-position:to top left;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:bottom-right", ".bg-linear-to\\:bottom-right{--T-gradient-position:to bottom right;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:bottom-left", ".bg-linear-to\\:bottom-left{--T-gradient-position:to bottom left;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:[10deg]", ".bg-linear-to\\:\\[10deg\\]{--T-gradient-position:to 10deg;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:$x", ".bg-linear-to\\:\\$x{--T-gradient-position:to var(--x);background-image:linear-gradient(var(--T-gradient-stops));}");

  // ── interpolation only (bare; `in` auto-prepended) → --T-gradient-interp ──
  assertRule("bg-linear:oklch", ".bg-linear\\:oklch{--T-gradient-interp:in oklch;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:srgb", ".bg-linear\\:srgb{--T-gradient-interp:in srgb;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:hsl", ".bg-linear\\:hsl{--T-gradient-interp:in hsl;background-image:linear-gradient(var(--T-gradient-stops));}");
  // hue methods (bare → oklch default)
  assertRule("bg-linear:longer", ".bg-linear\\:longer{--T-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:shorter", ".bg-linear\\:shorter{--T-gradient-interp:in oklch shorter hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:increasing", ".bg-linear\\:increasing{--T-gradient-interp:in oklch increasing hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:decreasing", ".bg-linear\\:decreasing{--T-gradient-interp:in oklch decreasing hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  // <space>-<hue-method> dash form
  assertRule("bg-linear:oklch-longer", ".bg-linear\\:oklch-longer{--T-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:hsl-shorter", ".bg-linear\\:hsl-shorter{--T-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  // hyphenated / digit-bearing color spaces kept literal
  assertRule("bg-linear:srgb-linear", ".bg-linear\\:srgb-linear{--T-gradient-interp:in srgb-linear;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:display-p3", ".bg-linear\\:display-p3{--T-gradient-interp:in display-p3;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:rec2020", ".bg-linear\\:rec2020{--T-gradient-interp:in rec2020;background-image:linear-gradient(var(--T-gradient-stops));}");
  // arbitrary interpolation goes after `/` (a bare `[…]` is an arbitrary angle/position)
  assertRule("bg-linear-to:top/[in_oklch_longer_hue]", ".bg-linear-to\\:top\\/\\[in_oklch_longer_hue\\]{--T-gradient-position:to top;--T-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-gradient-stops));}");

  // ── angle/direction + interpolation (`/` separator) → both vars ──
  assertRule("bg-linear:45/oklch", ".bg-linear\\:45\\/oklch{--T-gradient-position:45deg;--T-gradient-interp:in oklch;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:30deg/longer", ".bg-linear\\:30deg\\/longer{--T-gradient-position:30deg;--T-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:top/longer", ".bg-linear-to\\:top\\/longer{--T-gradient-position:to top;--T-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to:right/hsl", ".bg-linear-to\\:right\\/hsl{--T-gradient-position:to right;--T-gradient-interp:in hsl;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear:[0.5turn]/hsl-shorter", ".bg-linear\\:\\[0\\.5turn\\]\\/hsl-shorter{--T-gradient-position:0.5turn;--T-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-gradient-stops));}");

  // ── `/` is strictly a separator — no leading-`/` (interpolation-only) form ──
  assertRule("bg-linear:/oklch", "");
  assertRule("bg-linear:/longer", "");
});

describe("bg-radial — every scenario", () => {
  // ── bare (default ending-shape/size; interpolation defaults to `in oklab` via FIRST) ──
  assertRule("bg-radial", ".bg-radial{background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── shape → --T-gradient-shape ──
  assertRule("bg-radial:circle", ".bg-radial\\:circle{--T-gradient-shape:circle;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:ellipse", ".bg-radial\\:ellipse{--T-gradient-shape:ellipse;background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── size → --T-gradient-size ──
  assertRule("bg-radial:closest-side", ".bg-radial\\:closest-side{--T-gradient-size:closest-side;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:closest-corner", ".bg-radial\\:closest-corner{--T-gradient-size:closest-corner;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:farthest-side", ".bg-radial\\:farthest-side{--T-gradient-size:farthest-side;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:farthest-corner", ".bg-radial\\:farthest-corner{--T-gradient-size:farthest-corner;background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── position: dedicated `bg-radial-at:<position>` → --T-gradient-at (its own var) ──
  assertRule("bg-radial-at:center", ".bg-radial-at\\:center{--T-gradient-at:at center;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:top", ".bg-radial-at\\:top{--T-gradient-at:at top;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:bottom", ".bg-radial-at\\:bottom{--T-gradient-at:at bottom;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:left", ".bg-radial-at\\:left{--T-gradient-at:at left;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:right", ".bg-radial-at\\:right{--T-gradient-at:at right;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:top-left", ".bg-radial-at\\:top-left{--T-gradient-at:at top left;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:top-right", ".bg-radial-at\\:top-right{--T-gradient-at:at top right;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:bottom-left", ".bg-radial-at\\:bottom-left{--T-gradient-at:at bottom left;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:bottom-right", ".bg-radial-at\\:bottom-right{--T-gradient-at:at bottom right;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:[10px_20px]", ".bg-radial-at\\:\\[10px_20px\\]{--T-gradient-at:at 10px 20px;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:$x", ".bg-radial-at\\:\\$x{--T-gradient-at:at var(--x);background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── arbitrary: full geometry (shape/size/position combined) lands verbatim in --T-gradient-size ──
  assertRule("bg-radial:[circle_at_top]", ".bg-radial\\:\\[circle_at_top\\]{--T-gradient-size:circle at top;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:[ellipse_closest-side_at_center]", ".bg-radial\\:\\[ellipse_closest-side_at_center\\]{--T-gradient-size:ellipse closest-side at center;background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── interpolation only (bare; `in` auto-prepended) → --T-gradient-interp ──
  assertRule("bg-radial:oklch", ".bg-radial\\:oklch{--T-gradient-interp:in oklch;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:hsl", ".bg-radial\\:hsl{--T-gradient-interp:in hsl;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:longer", ".bg-radial\\:longer{--T-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:hsl-shorter", ".bg-radial\\:hsl-shorter{--T-gradient-interp:in hsl shorter hue;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:srgb-linear", ".bg-radial\\:srgb-linear{--T-gradient-interp:in srgb-linear;background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── geometry + interpolation (`/` separator) → both vars ──
  assertRule("bg-radial:circle/oklch", ".bg-radial\\:circle\\/oklch{--T-gradient-shape:circle;--T-gradient-interp:in oklch;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:closest-side/longer", ".bg-radial\\:closest-side\\/longer{--T-gradient-size:closest-side;--T-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial-at:center/hsl", ".bg-radial-at\\:center\\/hsl{--T-gradient-at:at center;--T-gradient-interp:in hsl;background-image:radial-gradient(var(--T-gradient-stops));}");
  assertRule("bg-radial:[circle_at_top]/oklch", ".bg-radial\\:\\[circle_at_top\\]\\/oklch{--T-gradient-size:circle at top;--T-gradient-interp:in oklch;background-image:radial-gradient(var(--T-gradient-stops));}");

  // ── `/` is strictly a separator — no leading-`/` (interpolation-only) form ──
  assertRule("bg-radial:/oklch", "");
  assertRule("bg-radial:/longer", "");
});

describe("composability — independent component vars stack (no overwrite)", () => {
  // angle and interpolation are independent utilities, both apply
  assertRule(
    ["bg-linear:45", "bg-linear:oklch"],
    ".bg-linear\\:45{--T-gradient-position:45deg;background-image:linear-gradient(var(--T-gradient-stops));}.bg-linear\\:oklch{--T-gradient-interp:in oklch;background-image:linear-gradient(var(--T-gradient-stops));}",
  );
  // radial shape + size + position compose without arbitrary values
  assertRule(
    ["bg-radial:circle", "bg-radial:closest-side", "bg-radial-at:center"],
    ".bg-radial-at\\:center{--T-gradient-at:at center;background-image:radial-gradient(var(--T-gradient-stops));}.bg-radial\\:circle{--T-gradient-shape:circle;background-image:radial-gradient(var(--T-gradient-stops));}.bg-radial\\:closest-side{--T-gradient-size:closest-side;background-image:radial-gradient(var(--T-gradient-stops));}",
  );
  // conic angle + position compose
  assertRule(
    ["bg-conic:90", "bg-conic-at:center"],
    ".bg-conic-at\\:center{--T-gradient-at:at center;background-image:conic-gradient(var(--T-gradient-stops));}.bg-conic\\:90{--T-gradient-position:from 90deg;background-image:conic-gradient(var(--T-gradient-stops));}",
  );
});

describe("bg-from — every scenario", () => {
  // ── color stop: full color grammar (sets --T-gradient-from + the stops chain) ──
  // palette name-NN → var
  assertRule("bg-from:red-09", `.bg-from\\:red-09{--T-gradient-from:var(--color-red-09);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:slate-12", `.bg-from\\:slate-12{--T-gradient-from:var(--color-slate-12);--T-gradient-stops:${STOPS};}`);
  // named / keyword / hex / current / css-var
  assertRule("bg-from:red", `.bg-from\\:red{--T-gradient-from:red;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:transparent", `.bg-from\\:transparent{--T-gradient-from:transparent;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:current", `.bg-from\\:current{--T-gradient-from:currentColor;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:[#abc]", `.bg-from\\:\\[\\#abc\\]{--T-gradient-from:#abc;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:$x", `.bg-from\\:\\$x{--T-gradient-from:var(--x);--T-gradient-stops:${STOPS};}`);
  // `/NN` opacity → color-mix
  assertRule("bg-from:red-09/50", `.bg-from\\:red-09\\/50{--T-gradient-from:color-mix(in oklab, var(--color-red-09) 50%, transparent);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:current/50", `.bg-from\\:current\\/50{--T-gradient-from:color-mix(in oklab, currentColor 50%, transparent);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:[#abc]/30", `.bg-from\\:\\[\\#abc\\]\\/30{--T-gradient-from:color-mix(in oklab, #abc 30%, transparent);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-from:$x/50", `.bg-from\\:\\$x\\/50{--T-gradient-from:color-mix(in oklab, var(--x) 50%, transparent);--T-gradient-stops:${STOPS};}`);
  // invalid palette reference → no output
  assertRule("bg-from:red-13", "");

  // ── stop position: bare `%` (shortcut) or the explicit `bg-from-position:` prefix ──
  assertRule("bg-from:50%", ".bg-from\\:50\\%{--T-gradient-from-position:50%;}");
  assertRule("bg-from-position:20%", ".bg-from-position\\:20\\%{--T-gradient-from-position:20%;}");
});

describe("bg-via — every scenario", () => {
  // ── color stop: sets --T-gradient-via, switches the stops chain to the 3-stop via chain ──
  // palette name-NN → var
  assertRule("bg-via:blue-09", `.bg-via\\:blue-09{--T-gradient-via:var(--color-blue-09);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:slate-12", `.bg-via\\:slate-12{--T-gradient-via:var(--color-slate-12);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  // named / keyword / hex / current / css-var
  assertRule("bg-via:red", `.bg-via\\:red{--T-gradient-via:red;--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:transparent", `.bg-via\\:transparent{--T-gradient-via:transparent;--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:current", `.bg-via\\:current{--T-gradient-via:currentColor;--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:[#abc]", `.bg-via\\:\\[\\#abc\\]{--T-gradient-via:#abc;--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:$x", `.bg-via\\:\\$x{--T-gradient-via:var(--x);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  // `/NN` opacity → color-mix
  assertRule("bg-via:blue-09/50", `.bg-via\\:blue-09\\/50{--T-gradient-via:color-mix(in oklab, var(--color-blue-09) 50%, transparent);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  assertRule("bg-via:$x/50", `.bg-via\\:\\$x\\/50{--T-gradient-via:color-mix(in oklab, var(--x) 50%, transparent);--T-gradient-via-stops:${VIA_STOPS};--T-gradient-stops:var(--T-gradient-via-stops);}`);
  // invalid palette reference → no output
  assertRule("bg-via:blue-99", "");

  // ── stop position: bare `%` shortcut or the explicit `bg-via-position:` prefix (length/$var fallback) ──
  assertRule("bg-via:50%", ".bg-via\\:50\\%{--T-gradient-via-position:50%;}");
  assertRule("bg-via-position:30%", ".bg-via-position\\:30\\%{--T-gradient-via-position:30%;}");
  assertRule("bg-via-position:[10px]", ".bg-via-position\\:\\[10px\\]{--T-gradient-via-position:10px;}");
});

describe("bg-to — every scenario", () => {
  // ── color stop: full color grammar (sets --T-gradient-to + the stops chain) ──
  // palette name-NN → var
  assertRule("bg-to:blue-09", `.bg-to\\:blue-09{--T-gradient-to:var(--color-blue-09);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:slate-12", `.bg-to\\:slate-12{--T-gradient-to:var(--color-slate-12);--T-gradient-stops:${STOPS};}`);
  // named / keyword / hex / current / css-var
  assertRule("bg-to:red", `.bg-to\\:red{--T-gradient-to:red;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:transparent", `.bg-to\\:transparent{--T-gradient-to:transparent;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:current", `.bg-to\\:current{--T-gradient-to:currentColor;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:[#abc]", `.bg-to\\:\\[\\#abc\\]{--T-gradient-to:#abc;--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:$x", `.bg-to\\:\\$x{--T-gradient-to:var(--x);--T-gradient-stops:${STOPS};}`);
  // `/NN` opacity → color-mix
  assertRule("bg-to:blue-09/50", `.bg-to\\:blue-09\\/50{--T-gradient-to:color-mix(in oklab, var(--color-blue-09) 50%, transparent);--T-gradient-stops:${STOPS};}`);
  assertRule("bg-to:$x/50", `.bg-to\\:\\$x\\/50{--T-gradient-to:color-mix(in oklab, var(--x) 50%, transparent);--T-gradient-stops:${STOPS};}`);
  // invalid palette reference → no output
  assertRule("bg-to:blue-99", "");

  // ── stop position: bare `%` shortcut or the explicit `bg-to-position:` prefix (length/$var fallback) ──
  assertRule("bg-to:50%", ".bg-to\\:50\\%{--T-gradient-to-position:50%;}");
  assertRule("bg-to-position:80%", ".bg-to-position\\:80\\%{--T-gradient-to-position:80%;}");
  assertRule("bg-to-position:[10px]", ".bg-to-position\\:\\[10px\\]{--T-gradient-to-position:10px;}");
});

describe("bg-from-position — every scenario", () => {
  // explicit stop position; W3C `<length-percentage>`
  // percentage (bare number → %)
  assertRule("bg-from-position:20%", ".bg-from-position\\:20\\%{--T-gradient-from-position:20%;}");
  assertRule("bg-from-position:0%", ".bg-from-position\\:0\\%{--T-gradient-from-position:0%;}");
  assertRule("bg-from-position:100%", ".bg-from-position\\:100\\%{--T-gradient-from-position:100%;}");
  assertRule("bg-from-position:20", ".bg-from-position\\:20{--T-gradient-from-position:20%;}");
  assertRule("bg-from-position:-10%", ".bg-from-position\\:-10\\%{--T-gradient-from-position:-10%;}");
  // length / calc (arbitrary)
  assertRule("bg-from-position:[10px]", ".bg-from-position\\:\\[10px\\]{--T-gradient-from-position:10px;}");
  assertRule("bg-from-position:[2rem]", ".bg-from-position\\:\\[2rem\\]{--T-gradient-from-position:2rem;}");
  assertRule("bg-from-position:[calc(50%-1rem)]", ".bg-from-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-gradient-from-position:calc(50% - 1rem);}");
  // css-var
  assertRule("bg-from-position:$x", ".bg-from-position\\:\\$x{--T-gradient-from-position:var(--x);}");
});

describe("bg-via-position — every scenario", () => {
  // explicit stop position; W3C `<length-percentage>`
  assertRule("bg-via-position:50%", ".bg-via-position\\:50\\%{--T-gradient-via-position:50%;}");
  assertRule("bg-via-position:0%", ".bg-via-position\\:0\\%{--T-gradient-via-position:0%;}");
  assertRule("bg-via-position:100%", ".bg-via-position\\:100\\%{--T-gradient-via-position:100%;}");
  assertRule("bg-via-position:30", ".bg-via-position\\:30{--T-gradient-via-position:30%;}");
  assertRule("bg-via-position:-10%", ".bg-via-position\\:-10\\%{--T-gradient-via-position:-10%;}");
  assertRule("bg-via-position:[10px]", ".bg-via-position\\:\\[10px\\]{--T-gradient-via-position:10px;}");
  assertRule("bg-via-position:[calc(50%-1rem)]", ".bg-via-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-gradient-via-position:calc(50% - 1rem);}");
  assertRule("bg-via-position:$x", ".bg-via-position\\:\\$x{--T-gradient-via-position:var(--x);}");
});

describe("bg-to-position — every scenario", () => {
  // explicit stop position; W3C `<length-percentage>`
  assertRule("bg-to-position:80%", ".bg-to-position\\:80\\%{--T-gradient-to-position:80%;}");
  assertRule("bg-to-position:0%", ".bg-to-position\\:0\\%{--T-gradient-to-position:0%;}");
  assertRule("bg-to-position:100%", ".bg-to-position\\:100\\%{--T-gradient-to-position:100%;}");
  assertRule("bg-to-position:90", ".bg-to-position\\:90{--T-gradient-to-position:90%;}");
  assertRule("bg-to-position:-10%", ".bg-to-position\\:-10\\%{--T-gradient-to-position:-10%;}");
  assertRule("bg-to-position:[10px]", ".bg-to-position\\:\\[10px\\]{--T-gradient-to-position:10px;}");
  assertRule("bg-to-position:[calc(50%-1rem)]", ".bg-to-position\\:\\[calc\\(50\\%-1rem\\)\\]{--T-gradient-to-position:calc(50% - 1rem);}");
  assertRule("bg-to-position:$x", ".bg-to-position\\:\\$x{--T-gradient-to-position:var(--x);}");
});
