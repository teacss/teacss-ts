import { describe } from "bun:test";
import { assertRule } from "../testers";

const STOPS = "var(--T-gradient-via-stops, var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))";
const VIA_STOPS = "var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)";

describe("gradient direction / angle", () => {
  assertRule("bg-linear-45", ".bg-linear-45{--T-gradient-position:45deg in oklab;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-conic-90", ".bg-conic-90{--T-gradient-position:90deg in oklab;background-image:conic-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-to-top-right", ".bg-linear-to-top-right{--T-gradient-position:to top right in oklab;background-image:linear-gradient(var(--T-gradient-stops));}");
  assertRule("bg-linear-45/oklch", ".bg-linear-45\\/oklch{--T-gradient-position:45deg in oklch;background-image:linear-gradient(var(--T-gradient-stops));}");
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
