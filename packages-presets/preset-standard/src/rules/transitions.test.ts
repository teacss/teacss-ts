import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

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

  for (const narrow of ["transition-property:opacity", "transition-duration:300", "transition-timing:linear"]) {
    assertMerge(["transition", narrow], `transition ${narrow}`);
    assertMerge([narrow, "transition"], "transition");
  }
  assertMerge(["transition:all", "transition:colors"], "transition:colors");
  assertMerge(["transition", "transition-delay:100"], "transition transition-delay:100");
  assertMerge(["transition-delay:100", "transition"], "transition-delay:100 transition");
  assertMerge(["transition!", "transition-duration:300"], "transition!");
  assertMerge(["transition-duration:300", "transition!"], "transition!");
  assertMerge(["transition@hover", "transition-duration:300"], "transition@hover transition-duration:300");
  assertMerge(["transition-duration:300@hover", "transition@hover"], "transition@hover");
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
  // the `property:` abbrev is removed.
  assertRule("property:transform", "");

  assertMerge(["transition-property:opacity", "transition-property:transform"], "transition-property:transform");
  assertMerge(["transition-property:opacity!", "transition-property:transform"], "transition-property:opacity!");
  assertMerge(["transition-property:opacity@hover", "transition-property:transform"], "transition-property:opacity@hover transition-property:transform");
  assertMerge(["transition-property:opacity@hover", "transition-property:transform@hover"], "transition-property:transform@hover");
});

describe("transition-duration", () => {
  // full canonical name only (the `duration:` abbrev is removed — v00.02).
  // bare number → ms; bare `0` → 0s; arbitrary keeps the unit; `$var`; global keyword; junk → nothing.
  assertRule("transition-duration:150", ".transition-duration\\:150{transition-duration:150ms;}");
  assertRule("transition-duration:300ms", ".transition-duration\\:300ms{transition-duration:300ms;}");
  assertRule("transition-duration:0", ".transition-duration\\:0{transition-duration:0s;}");
  assertRule("transition-duration:[2s]", ".transition-duration\\:\\[2s\\]{transition-duration:2s;}");
  assertRule("transition-duration:$x", ".transition-duration\\:\\$x{transition-duration:var(--x);}");
  assertRule("transition-duration:inherit", ".transition-duration\\:inherit{transition-duration:inherit;}");
  assertRule("transition-duration:foo", "");
  // removed `duration:` abbrev → nothing (one representative).
  assertRule("duration:150", "");

  assertMerge(["transition-duration:150", "transition-duration:300"], "transition-duration:300");
  assertMerge(["transition-duration:150!", "transition-duration:300"], "transition-duration:150!");
  assertMerge(["transition-duration:150@hover", "transition-duration:300"], "transition-duration:150@hover transition-duration:300");
  assertMerge(["transition-duration:150@hover", "transition-duration:300@hover"], "transition-duration:300@hover");
});

describe("transition-delay", () => {
  // full canonical name only (the `delay:` abbrev is removed — v00.02).
  assertRule("transition-delay:100", ".transition-delay\\:100{transition-delay:100ms;}");
  assertRule("transition-delay:0", ".transition-delay\\:0{transition-delay:0s;}");
  assertRule("transition-delay:[0.5s]", ".transition-delay\\:\\[0\\.5s\\]{transition-delay:0.5s;}");
  assertRule("transition-delay:[200ms]", ".transition-delay\\:\\[200ms\\]{transition-delay:200ms;}");
  assertRule("transition-delay:$x", ".transition-delay\\:\\$x{transition-delay:var(--x);}");
  assertRule("transition-delay:inherit", ".transition-delay\\:inherit{transition-delay:inherit;}");
  assertRule("transition-delay:foo", "");
  // removed `delay:` abbrev → nothing (one representative).
  assertRule("delay:100", "");

  assertMerge(["transition-delay:100", "transition-delay:200"], "transition-delay:200");
  assertMerge(["transition-delay:100!", "transition-delay:200"], "transition-delay:100!");
  assertMerge(["transition-delay:100@hover", "transition-delay:200"], "transition-delay:100@hover transition-delay:200");
  assertMerge(["transition-delay:100@hover", "transition-delay:200@hover"], "transition-delay:200@hover");
});

describe("transition-timing (transition-timing-function)", () => {
  // theme easing curves reference the shared `--timing-<key>` var (emitted by the preflight).
  assertRule("transition-timing:ease-in", ".transition-timing\\:ease-in{transition-timing-function:var(--timing-ease-in);}");
  assertRule("transition-timing:tooltip", ".transition-timing\\:tooltip{transition-timing-function:var(--timing-tooltip);}");
  // whitelisted plain CSS keywords pass through verbatim.
  assertRule("transition-timing:linear", ".transition-timing\\:linear{transition-timing-function:linear;}");
  assertRule("transition-timing:step-start", ".transition-timing\\:step-start{transition-timing-function:step-start;}");
  // arbitrary `[…]` (cubic-bezier / steps), `$var`, and global keyword.
  assertRule("transition-timing:[cubic-bezier(0.4,0,0.2,1)]", ".transition-timing\\:\\[cubic-bezier\\(0\\.4\\,0\\,0\\.2\\,1\\)\\]{transition-timing-function:cubic-bezier(0.4,0,0.2,1);}");
  assertRule("transition-timing:$x", ".transition-timing\\:\\$x{transition-timing-function:var(--x);}");
  assertRule("transition-timing:inherit", ".transition-timing\\:inherit{transition-timing-function:inherit;}");
  // a bare token that is not a theme curve / whitelisted keyword / global is rejected.
  assertRule("transition-timing:foo", "");
  // removed aliases → nothing: the `timing:` abbrev and the long `transition-timing-function:` name (v00.02).
  assertRule("timing:linear", "");
  assertRule("transition-timing-function:linear", "");

  assertMerge(["transition-timing:ease-in", "transition-timing:linear"], "transition-timing:linear");
  assertMerge(["transition-timing:ease-in!", "transition-timing:linear"], "transition-timing:ease-in!");
  assertMerge(["transition-timing:ease-in@hover", "transition-timing:linear"], "transition-timing:ease-in@hover transition-timing:linear");
  assertMerge(["transition-timing:ease-in@hover", "transition-timing:linear@hover"], "transition-timing:linear@hover");
});
