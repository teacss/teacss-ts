import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("border-collapse", () => {
  assertRule("border-collapse:collapse", ".border-collapse\\:collapse{border-collapse:collapse;}");
  assertRule("border-collapse:separate", ".border-collapse\\:separate{border-collapse:separate;}");

  assertRule("border-collapse", "");
  assertRule("border-separate", "");

  assertRule("border-collapse:[collapse]", ".border-collapse\\:\\[collapse\\]{border-collapse:collapse;}");
  assertRule("border-collapse:[separate]", ".border-collapse\\:\\[separate\\]{border-collapse:separate;}");
  assertRule("border-collapse:$x", ".border-collapse\\:\\$x{border-collapse:var(--x);}");

  assertRule("border-collapse:inherit", ".border-collapse\\:inherit{border-collapse:inherit;}");

  assertRule("border-collapse:foo", "");

  assertMerge(["border-collapse:collapse", "border-collapse:separate"], "border-collapse:separate");
});

describe("table-layout (full name only — no `table:` abbrev)", () => {
  assertRule("table-layout:auto", ".table-layout\\:auto{table-layout:auto;}");
  assertRule("table-layout:fixed", ".table-layout\\:fixed{table-layout:fixed;}");

  assertRule("table-layout:[fixed]", ".table-layout\\:\\[fixed\\]{table-layout:fixed;}");
  assertRule("table-layout:$x", ".table-layout\\:\\$x{table-layout:var(--x);}");
  assertRule("table-layout:foo", "");

  assertRule("table:auto", "");
});

describe("caption-side (full name only — no `caption:` abbrev)", () => {
  assertRule("caption-side:top", ".caption-side\\:top{caption-side:top;}");
  assertRule("caption-side:bottom", ".caption-side\\:bottom{caption-side:bottom;}");

  assertRule("caption-side:inline-start", ".caption-side\\:inline-start{caption-side:inline-start;}");
  assertRule("caption-side:inline-end", ".caption-side\\:inline-end{caption-side:inline-end;}");

  assertRule("caption-side:[top]", ".caption-side\\:\\[top\\]{caption-side:top;}");
  assertRule("caption-side:$x", ".caption-side\\:\\$x{caption-side:var(--x);}");
  assertRule("caption-side:foo", "");

  assertRule("caption:bottom", "");
});

describe("empty-cells", () => {
  assertRule("empty-cells:show", ".empty-cells\\:show{empty-cells:show;}");
  assertRule("empty-cells:hide", ".empty-cells\\:hide{empty-cells:hide;}");

  assertRule("empty-cells:[show]", ".empty-cells\\:\\[show\\]{empty-cells:show;}");
  assertRule("empty-cells:$x", ".empty-cells\\:\\$x{empty-cells:var(--x);}");
  assertRule("empty-cells:foo", "");

  assertRule("cells-empty:show", "");
});

describe("border-spacing (bsp, x/y axes)", () => {
  assertRule("border-spacing:4", ".border-spacing\\:4{border-spacing:calc(var(--spacing) * 4);}");

  assertRule("border-spacing-x:4", ".border-spacing-x\\:4{--T-bsp-x:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-y:2", ".border-spacing-y\\:2{--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");

  assertRule("border-spacing:[3px]", ".border-spacing\\:\\[3px\\]{border-spacing:3px;}");
  assertRule("border-spacing:[3px_5px]", ".border-spacing\\:\\[3px_5px\\]{border-spacing:3px 5px;}");
  assertRule("border-spacing:$x", ".border-spacing\\:\\$x{border-spacing:var(--x);}");
  assertRule("border-spacing:[var(--x)]", ".border-spacing\\:\\[var\\(--x\\)\\]{border-spacing:var(--x);}");
  assertRule("border-spacing-x:$x", ".border-spacing-x\\:\\$x{--T-bsp-x:var(--x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-y:[var(--y)]", ".border-spacing-y\\:\\[var\\(--y\\)\\]{--T-bsp-y:var(--y);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing:-1", "");
  assertRule("border-spacing:auto", "");
  assertRule("border-spacing:1/2", "");
  assertRule("border-spacing:[-1px]", ".border-spacing\\:\\[-1px\\]{border-spacing:-1px;}");
  assertRule("border-spacing-x:[1px_2px]", "");
  // The axis bracket is raw within its single-component budget.
  assertRule("border-spacing-x:[10%]", ".border-spacing-x\\:\\[10\\%\\]{--T-bsp-x:10%;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-x:[-1px]", ".border-spacing-x\\:\\[-1px\\]{--T-bsp-x:-1px;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-x:inherit", "");

  assertRule("bsp:2", "");
  assertRule("bsp-x:4", "");

  assertMerge(["border-spacing:4", "border-spacing-x:8"], "border-spacing-x:8");
  assertMerge(["border-spacing-x:8", "border-spacing:4"], "border-spacing:4");
  assertMerge(["border-spacing:4", "border-spacing-y:8"], "border-spacing-y:8");
  assertMerge(["border-spacing-y:8", "border-spacing:4"], "border-spacing:4");
  assertMerge(["border-spacing:$spacing", "border-spacing-x:8"], "border-spacing-x:8");
  assertMerge(["border-spacing-x:8", "border-spacing:$spacing"], "border-spacing:$spacing");
  assertMerge(["border-spacing:[3px_5px]", "border-spacing-y:8"], "border-spacing-y:8");
  assertMerge(["border-spacing-y:8", "border-spacing:inherit"], "border-spacing:inherit");
  assertMerge(["border-spacing-x:4", "border-spacing-x:8"], "border-spacing-x:8");
  assertMerge(["border-spacing-y:2", "border-spacing-y:4"], "border-spacing-y:4");
  assertMerge(["border-spacing-x:4", "border-spacing-y:2"], "border-spacing-x:4 border-spacing-y:2");
  assertMerge(["border-spacing:4!", "border-spacing-x:8"], "border-spacing:4!");
  assertMerge(["border-spacing-x:8", "border-spacing:4!"], "border-spacing:4!");
  assertMerge(["border-spacing:4", "border-spacing-x:8!"], "border-spacing-x:8!");
  assertMerge(["border-spacing:4@hover", "border-spacing-x:8"], "border-spacing:4@hover border-spacing-x:8");
  assertMerge(["border-spacing-x:8@hover", "border-spacing:4@hover"], "border-spacing:4@hover");

  assertRule(["border-spacing:4", "border-spacing-x:8"], ".border-spacing\\:4{border-spacing:calc(var(--spacing) * 4);}.border-spacing-x\\:8{--T-bsp-x:calc(var(--spacing) * 8);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule(["border-spacing-x:8", "border-spacing:4"], ".border-spacing\\:4{border-spacing:calc(var(--spacing) * 4);}.border-spacing-x\\:8{--T-bsp-x:calc(var(--spacing) * 8);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
});

describe("W3C: global keywords", () => {
  assertRule("table-layout:inherit", ".table-layout\\:inherit{table-layout:inherit;}");
  assertRule("caption-side:initial", ".caption-side\\:initial{caption-side:initial;}");
  assertRule("empty-cells:revert", ".empty-cells\\:revert{empty-cells:revert;}");
  assertRule("border-spacing:inherit", ".border-spacing\\:inherit{border-spacing:inherit;}");
});
