import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

const BG_FIRST = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const BG_STOPS = `var(--T-bg-gradient-via-stops, ${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const BG_VIA_STOPS = `${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

const BORDER_FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const BORDER_STOPS = `var(--T-border-gradient-via-stops, ${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const BORDER_VIA_STOPS = `${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

describe("background gradients", () => {
  assertRule("bg-linear", ".bg-linear{background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear:45", ".bg-linear\\:45{--T-bg-gradient-position:45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-linear-to:right", ".bg-linear-to\\:right{--T-bg-gradient-position:to right;background-image:linear-gradient(var(--T-bg-gradient-stops));}");
  assertRule("bg-from:teal-500", `.bg-from\\:teal-500{--T-bg-gradient-from:var(--color-teal-500);--T-bg-gradient-stops:${BG_STOPS};}`);
  assertRule("bg-via:cyan-500", `.bg-via\\:cyan-500{--T-bg-gradient-via:var(--color-cyan-500);--T-bg-gradient-via-stops:${BG_VIA_STOPS};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);}`);
  assertRule("bg-to:pink-500", `.bg-to\\:pink-500{--T-bg-gradient-to:var(--color-pink-500);--T-bg-gradient-stops:${BG_STOPS};}`);
});

describe("border gradients", () => {
  assertRule("border-linear", ".border-linear{border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear:45", ".border-linear\\:45{--T-border-gradient-position:45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-linear-to:right", ".border-linear-to\\:right{--T-border-gradient-position:to right;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;}");
  assertRule("border-from:teal-500", `.border-from\\:teal-500{--T-border-gradient-from:var(--color-teal-500);--T-border-gradient-stops:${BORDER_STOPS};}`);
  assertRule("border-via:cyan-500", `.border-via\\:cyan-500{--T-border-gradient-via:var(--color-cyan-500);--T-border-gradient-via-stops:${BORDER_VIA_STOPS};--T-border-gradient-stops:var(--T-border-gradient-via-stops);}`);
  assertRule("border-to:pink-500", `.border-to\\:pink-500{--T-border-gradient-to:var(--color-pink-500);--T-border-gradient-stops:${BORDER_STOPS};}`);
});

describe("gradient merge behavior", () => {
  assertMerge(["bg-linear:45", "bg-linear:90"], "bg-linear:90");
  assertMerge(["bg-image:none", "bg-linear:45"], "bg-linear:45");
  assertMerge(["bg-linear:45", "bg-image:none"], "bg-image:none");

  assertMerge(["border-linear:45", "border-linear:90"], "border-linear:90");
  assertMerge(["border-image-source:none", "border-linear:45"], "border-linear:45");
  assertMerge(["border-linear:45", "border-image-source:none"], "border-linear:45 border-image-source:none");
});
