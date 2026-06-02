import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("border-collapse", () => {
  assertRule("border-collapse:collapse", ".border-collapse\\:collapse{border-collapse:collapse;}");
  assertRule("border-collapse:separate", ".border-collapse\\:separate{border-collapse:separate;}");
});

describe("table-layout", () => {
  assertRule("table-layout:fixed", ".table-layout\\:fixed{table-layout:fixed;}");
  assertRule("table:auto", ".table\\:auto{table-layout:auto;}");
});

describe("caption-side", () => {
  assertRule("caption-side:top", ".caption-side\\:top{caption-side:top;}");
  assertRule("caption:bottom", ".caption\\:bottom{caption-side:bottom;}");
});

describe("empty-cells (cells-empty:)", () => {
  // `cells-empty:` rather than `empty-cells:` (the `empty-` prefix collides with the :empty pseudo)
  assertRule("cells-empty:show", ".cells-empty\\:show{empty-cells:show;}");
  assertRule("cells-empty:hide", ".cells-empty\\:hide{empty-cells:hide;}");
});

describe("border-spacing (bsp)", () => {
  assertRule("border-spacing:4", ".border-spacing\\:4{--T-bsp-x:calc(var(--spacing) * 4);--T-bsp-y:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp:2", ".bsp\\:2{--T-bsp-x:calc(var(--spacing) * 2);--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp-x:4", ".bsp-x\\:4{--T-bsp-x:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp-y:2", ".bsp-y\\:2{--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp:[3px]", ".bsp\\:\\[3px\\]{--T-bsp-x:3px;--T-bsp-y:3px;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
});

describe("W3C: global keywords + logical caption-side", () => {
  assertRule("border-collapse:inherit", ".border-collapse\\:inherit{border-collapse:inherit;}");
  assertRule("table:inherit", ".table\\:inherit{table-layout:inherit;}");
  assertRule("caption:inline-start", ".caption\\:inline-start{caption-side:inline-start;}");
});
