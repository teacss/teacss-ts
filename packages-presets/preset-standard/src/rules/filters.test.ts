import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

// The composite filter / backdrop-filter strings re-read every sub-filter var.
const F = "var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,)";
const B = "var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,)";

describe("filter base + none / globals", () => {
  // Base composite: re-reads every sub-filter var so multiple filters stack.
  // `backdrop-filter` also emits the `-webkit-` prefix; plain `filter` does not.
  assertRule("filter", `.filter{filter:${F};}`);
  assertRule("backdrop-filter", `.backdrop-filter{-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);

  // filter — reset keyword + every CSS-wide global keyword.
  assertRule("filter:none", ".filter\\:none{filter:none;}");
  assertRule("filter:inherit", ".filter\\:inherit{filter:inherit;}");
  assertRule("filter:initial", ".filter\\:initial{filter:initial;}");
  assertRule("filter:revert", ".filter\\:revert{filter:revert;}");
  assertRule("filter:revert-layer", ".filter\\:revert-layer{filter:revert-layer;}");
  assertRule("filter:unset", ".filter\\:unset{filter:unset;}");

  // backdrop-filter — same set. Unlike the base composite, the keyword forms
  // emit no `-webkit-` prefix (they are plain static `backdrop-filter:<kw>`).
  assertRule("backdrop-filter:none", ".backdrop-filter\\:none{backdrop-filter:none;}");
  assertRule("backdrop-filter:inherit", ".backdrop-filter\\:inherit{backdrop-filter:inherit;}");
  assertRule("backdrop-filter:initial", ".backdrop-filter\\:initial{backdrop-filter:initial;}");
  assertRule("backdrop-filter:revert", ".backdrop-filter\\:revert{backdrop-filter:revert;}");
  assertRule("backdrop-filter:revert-layer", ".backdrop-filter\\:revert-layer{backdrop-filter:revert-layer;}");
  assertRule("backdrop-filter:unset", ".backdrop-filter\\:unset{backdrop-filter:unset;}");

  assertMerge(["filter", "filter:none"], "filter:none");
  assertMerge(["filter:none", "filter:[blur(2px)]"], "filter:[blur(2px)]");
  assertMerge(["backdrop-filter", "backdrop-filter:none"], "backdrop-filter:none");
  assertMerge(["backdrop-filter:none", "backdrop-filter:[blur(4px)]"], "backdrop-filter:[blur(4px)]");
  assertMerge(["filter", "backdrop-filter"], "filter backdrop-filter");
  assertMerge(["filter", "blur:2x"], "filter blur:2x");
  assertMerge(["blur:2x", "filter"], "blur:2x filter");
  assertMerge(["backdrop-filter", "backdrop-blur:3x"], "backdrop-filter backdrop-blur:3x");
  assertMerge(["filter!", "filter:none"], "filter!");
  assertMerge(["filter@hover", "filter:none"], "filter@hover filter:none");
  assertMerge(["filter@hover", "filter:none@hover"], "filter:none@hover");
});

describe("filter sub-filters (colon syntax)", () => {
  // blur: theme scale references the `--blur-<key>` var (emitted by the preflight); arbitrary px inlines.
  assertRule("blur:2x", `.blur\\:2x{--T-blur:blur(var(--blur-2x));filter:${F};}`);
  assertRule("blur:[2px]", `.blur\\:\\[2px\\]{--T-blur:blur(2px);filter:${F};}`);
  assertRule("blur:$x", `.blur\\:\\$x{--T-blur:blur(var(--x));filter:${F};}`);
  // bare length (no brackets): non-theme value falls through to the px helper.
  assertRule("blur:2px", `.blur\\:2px{--T-blur:blur(2px);filter:${F};}`); // unit kept as-is
  assertRule("blur:2", `.blur\\:2{--T-blur:blur(2px);filter:${F};}`); // unitless → px
  assertRule("blur:0", `.blur\\:0{--T-blur:blur(0px);filter:${F};}`);
  assertRule("blur:1.5rem", `.blur\\:1\\.5rem{--T-blur:blur(1.5rem);filter:${F};}`); // other units pass through
  assertRule("blur", ""); // bare `blur` has no theme DEFAULT → emits nothing
  // brightness / contrast / saturate — percent helper. Bare number → `<n>%`
  // (may exceed 100%); brackets keep the literal (a unitless ratio or explicit
  // unit); `$var` → var(). These three share identical value handling.
  assertRule("brightness:0", `.brightness\\:0{--T-brightness:brightness(0%);filter:${F};}`);
  assertRule("brightness:50", `.brightness\\:50{--T-brightness:brightness(50%);filter:${F};}`);
  assertRule("brightness:100", `.brightness\\:100{--T-brightness:brightness(100%);filter:${F};}`);
  assertRule("brightness:200", `.brightness\\:200{--T-brightness:brightness(200%);filter:${F};}`); // >100% allowed here
  assertRule("brightness:[1.5]", `.brightness\\:\\[1\\.5\\]{--T-brightness:brightness(1.5);filter:${F};}`); // bracket ratio, no `%`
  assertRule("brightness:[120%]", `.brightness\\:\\[120\\%\\]{--T-brightness:brightness(120%);filter:${F};}`);
  assertRule("brightness:$x", `.brightness\\:\\$x{--T-brightness:brightness(var(--x));filter:${F};}`);
  assertRule("contrast:125", `.contrast\\:125{--T-contrast:contrast(125%);filter:${F};}`);
  assertRule("contrast:[2]", `.contrast\\:\\[2\\]{--T-contrast:contrast(2);filter:${F};}`);
  assertRule("contrast:$x", `.contrast\\:\\$x{--T-contrast:contrast(var(--x));filter:${F};}`);
  assertRule("saturate:150", `.saturate\\:150{--T-saturate:saturate(150%);filter:${F};}`);
  assertRule("saturate:[0.5]", `.saturate\\:\\[0\\.5\\]{--T-saturate:saturate(0.5);filter:${F};}`);
  assertRule("saturate:$x", `.saturate\\:\\$x{--T-saturate:saturate(var(--x));filter:${F};}`);

  // grayscale / invert / sepia — percentWithDefault. Bare (no value) → 100%;
  // bare number is a percent clamped ≤100 (over-100 → rejected); brackets and
  // `$var` bypass the clamp (raw ratio / var). Same handling for all three.
  assertRule("grayscale", `.grayscale{--T-grayscale:grayscale(100%);filter:${F};}`);
  assertRule("grayscale:0", `.grayscale\\:0{--T-grayscale:grayscale(0%);filter:${F};}`);
  assertRule("grayscale:50", `.grayscale\\:50{--T-grayscale:grayscale(50%);filter:${F};}`);
  assertRule("grayscale:100", `.grayscale\\:100{--T-grayscale:grayscale(100%);filter:${F};}`); // boundary inclusive
  assertRule("grayscale:101", ""); // >100% → nothing
  assertRule("grayscale:[0.5]", `.grayscale\\:\\[0\\.5\\]{--T-grayscale:grayscale(0.5);filter:${F};}`); // bracket bypasses clamp
  assertRule("grayscale:$x", `.grayscale\\:\\$x{--T-grayscale:grayscale(var(--x));filter:${F};}`);
  assertRule("invert", `.invert{--T-invert:invert(100%);filter:${F};}`);
  assertRule("invert:0", `.invert\\:0{--T-invert:invert(0%);filter:${F};}`);
  assertRule("invert:25", `.invert\\:25{--T-invert:invert(25%);filter:${F};}`);
  assertRule("invert:100", `.invert\\:100{--T-invert:invert(100%);filter:${F};}`);
  assertRule("invert:150", ""); // >100% → nothing
  assertRule("invert:[0.3]", `.invert\\:\\[0\\.3\\]{--T-invert:invert(0.3);filter:${F};}`);
  assertRule("invert:$x", `.invert\\:\\$x{--T-invert:invert(var(--x));filter:${F};}`);
  assertRule("sepia", `.sepia{--T-sepia:sepia(100%);filter:${F};}`);
  assertRule("sepia:50", `.sepia\\:50{--T-sepia:sepia(50%);filter:${F};}`);
  assertRule("sepia:150", ""); // >100% → nothing
  assertRule("sepia:[0.8]", `.sepia\\:\\[0\\.8\\]{--T-sepia:sepia(0.8);filter:${F};}`);
  assertRule("sepia:$x", `.sepia\\:\\$x{--T-sepia:sepia(var(--x));filter:${F};}`);

  // hue-rotate — degree helper. Bare unitless number → `<n>deg` (negatives and
  // fractions allowed); `0` stays unitless; a bare value already carrying any
  // angle unit (deg/turn/rad/grad) passes through verbatim; bracket/`$var` too.
  assertRule("hue-rotate:90", `.hue-rotate\\:90{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("hue-rotate:0", `.hue-rotate\\:0{--T-hue-rotate:hue-rotate(0);filter:${F};}`); // zero is unitless
  assertRule("hue-rotate:-45", `.hue-rotate\\:-45{--T-hue-rotate:hue-rotate(-45deg);filter:${F};}`);
  assertRule("hue-rotate:0.5", `.hue-rotate\\:0\\.5{--T-hue-rotate:hue-rotate(0.5deg);filter:${F};}`); // fraction → deg
  assertRule("hue-rotate:90deg", `.hue-rotate\\:90deg{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`); // bare with unit
  assertRule("hue-rotate:0.5turn", `.hue-rotate\\:0\\.5turn{--T-hue-rotate:hue-rotate(0.5turn);filter:${F};}`);
  assertRule("hue-rotate:1.5rad", `.hue-rotate\\:1\\.5rad{--T-hue-rotate:hue-rotate(1.5rad);filter:${F};}`);
  assertRule("hue-rotate:100grad", `.hue-rotate\\:100grad{--T-hue-rotate:hue-rotate(100grad);filter:${F};}`);
  assertRule("hue-rotate:[0.5turn]", `.hue-rotate\\:\\[0\\.5turn\\]{--T-hue-rotate:hue-rotate(0.5turn);filter:${F};}`);
  assertRule("hue-rotate:[90deg]", `.hue-rotate\\:\\[90deg\\]{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("hue-rotate:$x", `.hue-rotate\\:\\$x{--T-hue-rotate:hue-rotate(var(--x));filter:${F};}`);

  // `<sub-filter>:none` → `<name>(0)` for every toFilter sub-filter (the helper's
  // `none → 0` fallback). drop-shadow handles `none` differently (clears the var).
  assertRule("blur:none", `.blur\\:none{--T-blur:blur(0);filter:${F};}`);
  assertRule("brightness:none", `.brightness\\:none{--T-brightness:brightness(0);filter:${F};}`);
  assertRule("contrast:none", `.contrast\\:none{--T-contrast:contrast(0);filter:${F};}`);
  assertRule("grayscale:none", `.grayscale\\:none{--T-grayscale:grayscale(0);filter:${F};}`);
  assertRule("hue-rotate:none", `.hue-rotate\\:none{--T-hue-rotate:hue-rotate(0);filter:${F};}`);
  assertRule("invert:none", `.invert\\:none{--T-invert:invert(0);filter:${F};}`);
  assertRule("saturate:none", `.saturate\\:none{--T-saturate:saturate(0);filter:${F};}`);
  assertRule("sepia:none", `.sepia\\:none{--T-sepia:sepia(0);filter:${F};}`);

  // colon-required sub-filters emit nothing in their bare form (no default value).
  assertRule("brightness", "");
  assertRule("contrast", "");
  assertRule("saturate", "");
  assertRule("hue-rotate", "");

  // explicit `filter-` namespace works across every sub-filter.
  assertRule("filter-blur:[2px]", `.filter-blur\\:\\[2px\\]{--T-blur:blur(2px);filter:${F};}`);
  assertRule("filter-brightness:50", `.filter-brightness\\:50{--T-brightness:brightness(50%);filter:${F};}`);
  assertRule("filter-contrast:125", `.filter-contrast\\:125{--T-contrast:contrast(125%);filter:${F};}`);
  assertRule("filter-grayscale", `.filter-grayscale{--T-grayscale:grayscale(100%);filter:${F};}`);
  assertRule("filter-invert:25", `.filter-invert\\:25{--T-invert:invert(25%);filter:${F};}`);
  assertRule("filter-saturate:150", `.filter-saturate\\:150{--T-saturate:saturate(150%);filter:${F};}`);
  assertRule("filter-sepia", `.filter-sepia{--T-sepia:sepia(100%);filter:${F};}`);
  assertRule("filter-hue-rotate:90", `.filter-hue-rotate\\:90{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);

  const filterAliases = [
    ["blur:2", "filter-blur:[4px]"],
    ["brightness:50", "filter-brightness:75"],
    ["contrast:125", "filter-contrast:150"],
    ["grayscale", "filter-grayscale:50"],
    ["hue-rotate:90", "filter-hue-rotate:180"],
    ["invert", "filter-invert:25"],
    ["saturate:150", "filter-saturate:200"],
    ["sepia", "filter-sepia:50"],
  ];
  for (const [first, second] of filterAliases) {
    assertMerge([first, second], second);
    assertMerge([second, first], first);
  }
  assertMerge(["blur:2", "blur:4"], "blur:4");
  assertMerge(["grayscale", "grayscale:50"], "grayscale:50");
  assertMerge(["blur:2", "brightness:50"], "blur:2 brightness:50");
  assertMerge(["grayscale", "invert", "sepia"], "grayscale invert sepia");
  assertMerge(["blur:2!", "filter-blur:[4px]"], "blur:2!");
  assertMerge(["filter-blur:[4px]", "blur:2!"], "blur:2!");
  assertMerge(["blur:2@hover", "filter-blur:[4px]"], "blur:2@hover filter-blur:[4px]");
  assertMerge(["filter-blur:[4px]@hover", "blur:2@hover"], "blur:2@hover");
});

describe("backdrop sub-filters (colon syntax)", () => {
  // backdrop-blur shares the `--blur-*` scale (theme.blur), so it references the same var.
  assertRule("backdrop-blur:3x", `.backdrop-blur\\:3x{--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // bare length on the backdrop side falls through to the px helper too.
  assertRule("backdrop-blur:2px", `.backdrop-blur\\:2px{--T-backdrop-blur:blur(2px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:4", `.backdrop-blur\\:4{--T-backdrop-blur:blur(4px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-brightness:75", `.backdrop-brightness\\:75{--T-backdrop-brightness:brightness(75%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-contrast:80", `.backdrop-contrast\\:80{--T-backdrop-contrast:contrast(80%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-saturate:120", `.backdrop-saturate\\:120{--T-backdrop-saturate:saturate(120%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-hue-rotate:45", `.backdrop-hue-rotate\\:45{--T-backdrop-hue-rotate:hue-rotate(45deg);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // grayscale / invert / sepia keep the bare → 100% default on the backdrop side.
  assertRule("backdrop-grayscale", `.backdrop-grayscale{--T-backdrop-grayscale:grayscale(100%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert", `.backdrop-invert{--T-backdrop-invert:invert(100%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-invert:30", `.backdrop-invert\\:30{--T-backdrop-invert:invert(30%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia", `.backdrop-sepia{--T-backdrop-sepia:sepia(100%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-sepia:40", `.backdrop-sepia\\:40{--T-backdrop-sepia:sepia(40%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // `:none` → `<name>(0)` on the backdrop side too.
  assertRule("backdrop-blur:none", `.backdrop-blur\\:none{--T-backdrop-blur:blur(0);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // backdrop-opacity (backdrop only — no plain `opacity:` filter)
  assertRule("backdrop-opacity:50", `.backdrop-opacity\\:50{--T-backdrop-opacity:opacity(50%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);

  const backdropPairs = [
    ["backdrop-blur:3x", "backdrop-blur:4"],
    ["backdrop-brightness:75", "backdrop-brightness:100"],
    ["backdrop-contrast:80", "backdrop-contrast:100"],
    ["backdrop-saturate:120", "backdrop-saturate:150"],
    ["backdrop-hue-rotate:45", "backdrop-hue-rotate:90"],
    ["backdrop-grayscale", "backdrop-grayscale:50"],
    ["backdrop-invert", "backdrop-invert:30"],
    ["backdrop-sepia", "backdrop-sepia:40"],
    ["backdrop-opacity:50", "backdrop-opacity:75"],
  ];
  for (const [first, second] of backdropPairs) {
    assertMerge([first, second], second);
  }
  assertMerge(["backdrop-blur:3x", "backdrop-brightness:75"], "backdrop-blur:3x backdrop-brightness:75");
  assertMerge(["backdrop-blur:3x", "blur:2x"], "backdrop-blur:3x blur:2x");
  assertMerge(["backdrop-blur:3x!", "backdrop-blur:4"], "backdrop-blur:3x!");
  assertMerge(["backdrop-blur:3x@hover", "backdrop-blur:4"], "backdrop-blur:3x@hover backdrop-blur:4");
  assertMerge(["backdrop-blur:3x@hover", "backdrop-blur:4@hover"], "backdrop-blur:4@hover");
});

describe("drop-shadow (colon syntax)", () => {
  // bare `drop-shadow` emits nothing — like box-shadow, there is no DEFAULT.
  assertRule("drop-shadow", "");
  assertRule("filter-drop-shadow", "");
  // themed keys reference the `--drop-shadow-<key>` var (emitted by the preflight,
  // each layer wrapped in drop-shadow() and space-joined).
  assertRule("drop-shadow:1x", `.drop-shadow\\:1x{--T-drop-shadow:var(--drop-shadow-1x);filter:${F};}`);
  assertRule("drop-shadow:2x", `.drop-shadow\\:2x{--T-drop-shadow:var(--drop-shadow-2x);filter:${F};}`);
  assertRule("drop-shadow:5x", `.drop-shadow\\:5x{--T-drop-shadow:var(--drop-shadow-5x);filter:${F};}`);
  // arbitrary / cssvar inline (wrapped in drop-shadow()); `none` clears the var.
  assertRule("drop-shadow:[0_2px_red]", `.drop-shadow\\:\\[0_2px_red\\]{--T-drop-shadow:drop-shadow(0 2px red);filter:${F};}`);
  assertRule("drop-shadow:$x", `.drop-shadow\\:\\$x{--T-drop-shadow:drop-shadow(var(--x));filter:${F};}`);
  assertRule("drop-shadow:none", `.drop-shadow\\:none{--T-drop-shadow:;filter:${F};}`);
  // explicit `filter-` namespace resolves the same themed var.
  assertRule("filter-drop-shadow:2x", `.filter-drop-shadow\\:2x{--T-drop-shadow:var(--drop-shadow-2x);filter:${F};}`);

  assertMerge(["drop-shadow:1x", "drop-shadow:2x"], "drop-shadow:2x");
  assertMerge(["drop-shadow:1x", "filter-drop-shadow:2x"], "filter-drop-shadow:2x");
  assertMerge(["filter-drop-shadow:2x", "drop-shadow:1x"], "drop-shadow:1x");
  assertMerge(["drop-shadow:1x", "blur:2x"], "drop-shadow:1x blur:2x");
  assertMerge(["drop-shadow:1x!", "filter-drop-shadow:2x"], "drop-shadow:1x!");
  assertMerge(["filter-drop-shadow:2x@hover", "drop-shadow:1x@hover"], "drop-shadow:1x@hover");
});

describe("arbitrary composite", () => {
  assertRule("filter:[blur(2px)]", ".filter\\:\\[blur\\(2px\\)\\]{filter:blur(2px);}");
  assertRule("filter:$x", ".filter\\:\\$x{filter:var(--x);}");
  assertRule("backdrop-filter:[blur(4px)]", ".backdrop-filter\\:\\[blur\\(4px\\)\\]{-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}");
  assertRule("backdrop-filter:$x", ".backdrop-filter\\:\\$x{-webkit-backdrop-filter:var(--x);backdrop-filter:var(--x);}");

  assertMerge(["filter:[blur(2px)]", "filter:$x"], "filter:$x");
  assertMerge(["backdrop-filter:[blur(4px)]", "backdrop-filter:$x"], "backdrop-filter:$x");
  assertMerge(["filter:[blur(2px)]!", "filter:$x"], "filter:[blur(2px)]!");
  assertMerge(["backdrop-filter:[blur(4px)]@hover", "backdrop-filter:$x@hover"], "backdrop-filter:$x@hover");
});

describe("namespace boundaries", () => {
  // drop-shadow is filter-only — there is no backdrop-drop-shadow.
  assertRule("backdrop-drop-shadow:2x", "");
  // opacity is backdrop-only — `filter-opacity` is not a filter (plain `opacity:` is the opacity utility).
  assertRule("filter-opacity:50", "");
});

describe("old dash syntax removed", () => {
  // TeaCSS uses colon, not dash — the former dash forms emit nothing now.
  assertRule("blur-2x", "");
  assertRule("brightness-50", "");
  assertRule("hue-rotate-90", "");
  assertRule("backdrop-opacity-50", "");
});
