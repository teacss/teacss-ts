import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

// `colors` list (includes outline-color); the bare-transition default extends it.
const COMMON = "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke";
const DEFAULT = `${COMMON}, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter`;
// every `transition:` shorthand emits the same ease/150ms timing+duration.
const T = (prop: string) => `transition-property:${prop};transition-timing-function:ease;transition-duration:150ms;`;

describe("transition", () => {
  // bare `transition` → the common animated-property set.
  assertRule("transition", `.transition{${T(DEFAULT)}}`);
  // keyword shortcuts → their property list.
  assertRule("transition:all", `.transition\\:all{${T("all")}}`);
  assertRule("transition:colors", `.transition\\:colors{${T(COMMON)}}`);
  assertRule("transition:opacity", `.transition\\:opacity{${T("opacity")}}`);
  assertRule("transition:shadow", `.transition\\:shadow{${T("box-shadow")}}`);
  assertRule("transition:transform", `.transition\\:transform{${T("transform, translate, scale, rotate")}}`);
  assertRule("transition:none", `.transition\\:none{${T("none")}}`);
  // arbitrary list / single / `$var` / global keyword.
  assertRule("transition:[width]", `.transition\\:\\[width\\]{${T("width")}}`);
  assertRule("transition:[opacity,transform]", `.transition\\:\\[opacity\\,transform\\]{${T("opacity,transform")}}`);
  assertRule("transition:$x", `.transition\\:\\$x{${T("var(--x)")}}`);
  assertRule("transition:inherit", `.transition\\:inherit{${T("inherit")}}`);
  // an unknown bare keyword is rejected.
  assertRule("transition:foo", "");
});

describe("transition-behavior", () => {
  // two keywords: `normal`, and `discrete` → canonical `allow-discrete` (valueMap).
  assertRule("transition-behavior:normal", ".transition-behavior\\:normal{transition-behavior:normal;}");
  assertRule("transition-behavior:discrete", ".transition-behavior\\:discrete{transition-behavior:allow-discrete;}");
  // every CSS-wide global keyword.
  assertRule("transition-behavior:inherit", ".transition-behavior\\:inherit{transition-behavior:inherit;}");
  assertRule("transition-behavior:initial", ".transition-behavior\\:initial{transition-behavior:initial;}");
  assertRule("transition-behavior:revert", ".transition-behavior\\:revert{transition-behavior:revert;}");
  assertRule("transition-behavior:revert-layer", ".transition-behavior\\:revert-layer{transition-behavior:revert-layer;}");
  assertRule("transition-behavior:unset", ".transition-behavior\\:unset{transition-behavior:unset;}");
  // only the short keywords map: the canonical `allow-discrete`, arbitrary/`$var`, junk, and bare emit nothing.
  assertRule("transition-behavior:allow-discrete", "");
  assertRule("transition-behavior:[allow-discrete]", "");
  assertRule("transition-behavior:$x", "");
  assertRule("transition-behavior:foo", "");
  assertRule("transition-behavior", "");
});

describe("transition-property", () => {
  // keyword shortcuts → their animated property list (full name only — no `property:` abbrev).
  assertRule("transition-property:none", ".transition-property\\:none{transition-property:none;}");
  assertRule("transition-property:all", ".transition-property\\:all{transition-property:all;}");
  assertRule("transition-property:colors", ".transition-property\\:colors{transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;}");
  assertRule("transition-property:opacity", ".transition-property\\:opacity{transition-property:opacity;}");
  assertRule("transition-property:shadow", ".transition-property\\:shadow{transition-property:box-shadow;}");
  assertRule("transition-property:transform", ".transition-property\\:transform{transition-property:transform, translate, scale, rotate;}");
  // arbitrary list / single / `$var`.
  assertRule("transition-property:[width,height]", ".transition-property\\:\\[width\\,height\\]{transition-property:width,height;}");
  assertRule("transition-property:[width]", ".transition-property\\:\\[width\\]{transition-property:width;}");
  assertRule("transition-property:$x", ".transition-property\\:\\$x{transition-property:var(--x);}");
  // every CSS-wide global keyword.
  assertRule("transition-property:inherit", ".transition-property\\:inherit{transition-property:inherit;}");
  assertRule("transition-property:initial", ".transition-property\\:initial{transition-property:initial;}");
  assertRule("transition-property:revert", ".transition-property\\:revert{transition-property:revert;}");
  assertRule("transition-property:revert-layer", ".transition-property\\:revert-layer{transition-property:revert-layer;}");
  assertRule("transition-property:unset", ".transition-property\\:unset{transition-property:unset;}");
  // a bare non-keyword property name must be bracketed; junk + bare emit nothing.
  assertRule("transition-property:width", "");
  assertRule("transition-property:foo", "");
  assertRule("transition-property", "");
  // the `property:` abbrev is removed.
  assertRule("property:transform", "");
  assertRule("property:all", "");
});

describe("transition-duration", () => {
  // theme scale (named ms keys) + the time handler; full name and `duration:` abbrev resolve identically.
  assertRule("duration:75", "");
  assertRule("duration:150", "");
  assertRule("duration:1000", "");
  assertRule("transition-duration:150", ".transition-duration\\:150{transition-duration:150ms;}");
  // bare `0` → 0s; bare number → ms (negatives emitted verbatim). No theme scale,
  // so `none` is not a value (use `duration:0` for a zero duration).
  assertRule("duration:0", "");
  assertRule("duration:none", "");
  assertRule("duration:-100", "");
  // arbitrary value (unit kept) and `$var`.
  assertRule("duration:[2s]", "");
  assertRule("duration:[150ms]", "");
  assertRule("duration:.5s", "");
  assertRule("duration:$x", "");
  assertRule("transition-duration:[2s]", ".transition-duration\\:\\[2s\\]{transition-duration:2s;}");
  // every CSS-wide global keyword.
  assertRule("duration:inherit", "");
  assertRule("duration:initial", "");
  assertRule("duration:revert", "");
  assertRule("duration:revert-layer", "");
  assertRule("duration:unset", "");
  // junk / bare emit nothing.
  assertRule("duration:foo", "");
  assertRule("duration", "");
});

describe("transition-delay", () => {
  // time handler (no theme scale); full name and `delay:` abbrev resolve identically.
  assertRule("delay:100", "");
  assertRule("delay:150", "");
  assertRule("transition-delay:100", ".transition-delay\\:100{transition-delay:100ms;}");
  // bare `0` → 0s; bare number → ms (negatives emitted verbatim).
  assertRule("delay:0", "");
  assertRule("delay:-100", "");
  // arbitrary value (unit kept) and `$var`.
  assertRule("delay:[0.5s]", "");
  assertRule("delay:[2s]", "");
  assertRule("delay:.5s", "");
  assertRule("delay:$x", "");
  assertRule("transition-delay:[0.5s]", ".transition-delay\\:\\[0\\.5s\\]{transition-delay:0.5s;}");
  // every CSS-wide global keyword.
  assertRule("delay:inherit", "");
  assertRule("delay:initial", "");
  assertRule("delay:revert", "");
  assertRule("delay:revert-layer", "");
  assertRule("delay:unset", "");
  // no theme scale (`none` is not a value — use `delay:0`); junk / bare emit nothing.
  assertRule("delay:none", "");
  assertRule("delay:foo", "");
  assertRule("delay", "");
});

describe("transition-timing-function", () => {
  // theme easing curves reference the `--timing-<key>` var (emitted by the preflight);
  // full name + `timing:` abbrev resolve identically.
  assertRule("timing:ease-in", "");
  assertRule("timing:ease-out", "");
  assertRule("timing:ease-in-out", "");
  assertRule("timing:tooltip", "");
  assertRule("transition-timing-function:ease-in", "");
  // plain CSS keywords fall through verbatim (no theme key, not bracket/cssvar).
  assertRule("timing:linear", "");
  assertRule("timing:ease", "");
  assertRule("timing:step-start", "");
  assertRule("timing:step-end", "");
  assertRule("transition-timing-function:linear", "");
  // arbitrary `[…]` (cubic-bezier / steps) and `$var`.
  assertRule("timing:[cubic-bezier(0.4,0,0.2,1)]", "");
  assertRule("timing:[steps(4,end)]", "");
  assertRule("timing:$x", "");
  // global keywords handled explicitly.
  assertRule("timing:inherit", "");
  assertRule("timing:initial", "");
  // a bare token that is not a theme curve / whitelisted keyword / global is rejected.
  assertRule("timing:foo", "");
  assertRule("timing:bogus", "");
  // bare prefix (no value) emits nothing.
  assertRule("timing", "");
});


describe("v00.02 transitions 规范名(duration/delay 全称,transition-timing 中间名)", () => {
  assertRule("transition-duration:300ms", ".transition-duration\\:300ms{transition-duration:300ms;}");
  assertRule("transition-delay:[200ms]", ".transition-delay\\:\\[200ms\\]{transition-delay:200ms;}");
  assertRule("transition-timing:linear", ".transition-timing\\:linear{transition-timing-function:linear;}");
  // 删除的别名 → 不再产出
  assertRule("duration:300ms", "");
  assertRule("delay:200ms", "");
  assertRule("timing:linear", "");
  assertRule("transition-timing-function:linear", "");
});
