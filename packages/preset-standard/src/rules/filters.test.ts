import { describe } from "bun:test";
import { assertRule } from "../testers";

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
  // brightness / contrast / saturate: percent (may exceed 100%)
  assertRule("brightness:50", `.brightness\\:50{--T-brightness:brightness(50%);filter:${F};}`);
  assertRule("contrast:125", `.contrast\\:125{--T-contrast:contrast(125%);filter:${F};}`);
  assertRule("saturate:150", `.saturate\\:150{--T-saturate:saturate(150%);filter:${F};}`);
  // grayscale / invert / sepia: bare → 100%, valued percent (clamped ≤100)
  assertRule("grayscale", `.grayscale{--T-grayscale:grayscale(100%);filter:${F};}`);
  assertRule("grayscale:50", `.grayscale\\:50{--T-grayscale:grayscale(50%);filter:${F};}`);
  assertRule("grayscale:150", ""); // >100% invalid for grayscale → nothing
  assertRule("invert", `.invert{--T-invert:invert(100%);filter:${F};}`);
  assertRule("invert:25", `.invert\\:25{--T-invert:invert(25%);filter:${F};}`);
  assertRule("sepia", `.sepia{--T-sepia:sepia(100%);filter:${F};}`);
  // hue-rotate: degree
  assertRule("hue-rotate:90", `.hue-rotate\\:90{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  // explicit `filter-` namespace
  assertRule("filter-blur:[2px]", `.filter-blur\\:\\[2px\\]{--T-blur:blur(2px);filter:${F};}`);
});

describe("backdrop sub-filters (colon syntax)", () => {
  // backdrop-blur shares the `--blur-*` scale (theme.blur), so it references the same var.
  assertRule("backdrop-blur:3x", `.backdrop-blur\\:3x{--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // bare length on the backdrop side falls through to the px helper too.
  assertRule("backdrop-blur:2px", `.backdrop-blur\\:2px{--T-backdrop-blur:blur(2px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-blur:4", `.backdrop-blur\\:4{--T-backdrop-blur:blur(4px);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-grayscale", `.backdrop-grayscale{--T-backdrop-grayscale:grayscale(100%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-brightness:75", `.backdrop-brightness\\:75{--T-backdrop-brightness:brightness(75%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-hue-rotate:45", `.backdrop-hue-rotate\\:45{--T-backdrop-hue-rotate:hue-rotate(45deg);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  // backdrop-opacity (backdrop only — no plain `opacity:` filter)
  assertRule("backdrop-opacity:50", `.backdrop-opacity\\:50{--T-backdrop-opacity:opacity(50%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
});

describe("drop-shadow (colon syntax)", () => {
  assertRule("drop-shadow", `.drop-shadow{--T-drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));filter:${F};}`);
  assertRule("drop-shadow:2x", `.drop-shadow\\:2x{--T-drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.15));filter:${F};}`);
  assertRule("drop-shadow:[0_2px_red]", `.drop-shadow\\:\\[0_2px_red\\]{--T-drop-shadow:drop-shadow(0 2px red);filter:${F};}`);
});

describe("arbitrary composite", () => {
  assertRule("filter:[blur(2px)]", ".filter\\:\\[blur\\(2px\\)\\]{filter:blur(2px);}");
  assertRule("filter:$x", ".filter\\:\\$x{filter:var(--x);}");
  assertRule("backdrop-filter:[blur(4px)]", ".backdrop-filter\\:\\[blur\\(4px\\)\\]{-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}");
});

describe("old dash syntax removed", () => {
  // TeaCSS uses colon, not dash — the former dash forms emit nothing now.
  assertRule("blur-2x", "");
  assertRule("brightness-50", "");
  assertRule("hue-rotate-90", "");
  assertRule("backdrop-opacity-50", "");
});
