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
  assertRule("duration:75", ".duration\\:75{transition-duration:75ms;}");
  assertRule("duration:150", ".duration\\:150{transition-duration:150ms;}");
  assertRule("duration:1000", ".duration\\:1000{transition-duration:1000ms;}");
  assertRule("transition-duration:150", ".transition-duration\\:150{transition-duration:150ms;}");
  // bare `0` → 0s; bare number → ms (negatives emitted verbatim). No theme scale,
  // so `none` is not a value (use `duration:0` for a zero duration).
  assertRule("duration:0", ".duration\\:0{transition-duration:0s;}");
  assertRule("duration:none", "");
  assertRule("duration:-100", ".duration\\:-100{transition-duration:-100ms;}");
  // arbitrary value (unit kept) and `$var`.
  assertRule("duration:[2s]", ".duration\\:\\[2s\\]{transition-duration:2s;}");
  assertRule("duration:[150ms]", ".duration\\:\\[150ms\\]{transition-duration:150ms;}");
  assertRule("duration:.5s", ".duration\\:\\.5s{transition-duration:0.5s;}");
  assertRule("duration:$x", ".duration\\:\\$x{transition-duration:var(--x);}");
  assertRule("transition-duration:[2s]", ".transition-duration\\:\\[2s\\]{transition-duration:2s;}");
  // every CSS-wide global keyword.
  assertRule("duration:inherit", ".duration\\:inherit{transition-duration:inherit;}");
  assertRule("duration:initial", ".duration\\:initial{transition-duration:initial;}");
  assertRule("duration:revert", ".duration\\:revert{transition-duration:revert;}");
  assertRule("duration:revert-layer", ".duration\\:revert-layer{transition-duration:revert-layer;}");
  assertRule("duration:unset", ".duration\\:unset{transition-duration:unset;}");
  // junk / bare emit nothing.
  assertRule("duration:foo", "");
  assertRule("duration", "");
});

describe("transition-delay", () => {
  // time handler (no theme scale); full name and `delay:` abbrev resolve identically.
  assertRule("delay:100", ".delay\\:100{transition-delay:100ms;}");
  assertRule("delay:150", ".delay\\:150{transition-delay:150ms;}");
  assertRule("transition-delay:100", ".transition-delay\\:100{transition-delay:100ms;}");
  // bare `0` → 0s; bare number → ms (negatives emitted verbatim).
  assertRule("delay:0", ".delay\\:0{transition-delay:0s;}");
  assertRule("delay:-100", ".delay\\:-100{transition-delay:-100ms;}");
  // arbitrary value (unit kept) and `$var`.
  assertRule("delay:[0.5s]", ".delay\\:\\[0\\.5s\\]{transition-delay:0.5s;}");
  assertRule("delay:[2s]", ".delay\\:\\[2s\\]{transition-delay:2s;}");
  assertRule("delay:.5s", ".delay\\:\\.5s{transition-delay:0.5s;}");
  assertRule("delay:$x", ".delay\\:\\$x{transition-delay:var(--x);}");
  assertRule("transition-delay:[0.5s]", ".transition-delay\\:\\[0\\.5s\\]{transition-delay:0.5s;}");
  // every CSS-wide global keyword.
  assertRule("delay:inherit", ".delay\\:inherit{transition-delay:inherit;}");
  assertRule("delay:initial", ".delay\\:initial{transition-delay:initial;}");
  assertRule("delay:revert", ".delay\\:revert{transition-delay:revert;}");
  assertRule("delay:revert-layer", ".delay\\:revert-layer{transition-delay:revert-layer;}");
  assertRule("delay:unset", ".delay\\:unset{transition-delay:unset;}");
  // no theme scale (`none` is not a value — use `delay:0`); junk / bare emit nothing.
  assertRule("delay:none", "");
  assertRule("delay:foo", "");
  assertRule("delay", "");
});

describe("transition-timing-function", () => {
  // theme easing curves reference the `--timing-<key>` var (emitted by the preflight);
  // full name + `timing:` abbrev resolve identically.
  assertRule("timing:ease-in", ".timing\\:ease-in{transition-timing-function:var(--timing-ease-in);}");
  assertRule("timing:ease-out", ".timing\\:ease-out{transition-timing-function:var(--timing-ease-out);}");
  assertRule("timing:ease-in-out", ".timing\\:ease-in-out{transition-timing-function:var(--timing-ease-in-out);}");
  assertRule("timing:tooltip", ".timing\\:tooltip{transition-timing-function:var(--timing-tooltip);}");
  assertRule("transition-timing-function:ease-in", ".transition-timing-function\\:ease-in{transition-timing-function:var(--timing-ease-in);}");
  // plain CSS keywords fall through verbatim (no theme key, not bracket/cssvar).
  assertRule("timing:linear", ".timing\\:linear{transition-timing-function:linear;}");
  assertRule("timing:ease", ".timing\\:ease{transition-timing-function:ease;}");
  assertRule("timing:step-start", ".timing\\:step-start{transition-timing-function:step-start;}");
  assertRule("timing:step-end", ".timing\\:step-end{transition-timing-function:step-end;}");
  assertRule("transition-timing-function:linear", ".transition-timing-function\\:linear{transition-timing-function:linear;}");
  // arbitrary `[…]` (cubic-bezier / steps) and `$var`.
  assertRule("timing:[cubic-bezier(0.4,0,0.2,1)]", ".timing\\:\\[cubic-bezier\\(0\\.4\\,0\\,0\\.2\\,1\\)\\]{transition-timing-function:cubic-bezier(0.4,0,0.2,1);}");
  assertRule("timing:[steps(4,end)]", ".timing\\:\\[steps\\(4\\,end\\)\\]{transition-timing-function:steps(4,end);}");
  assertRule("timing:$x", ".timing\\:\\$x{transition-timing-function:var(--x);}");
  // global keywords handled explicitly.
  assertRule("timing:inherit", ".timing\\:inherit{transition-timing-function:inherit;}");
  assertRule("timing:initial", ".timing\\:initial{transition-timing-function:initial;}");
  // a bare token that is not a theme curve / whitelisted keyword / global is rejected.
  assertRule("timing:foo", "");
  assertRule("timing:bogus", "");
  // bare prefix (no value) emits nothing.
  assertRule("timing", "");
});

