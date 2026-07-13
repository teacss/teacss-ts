import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("border-collapse", () => {
  assertRule("border-collapse:collapse", ".border-collapse\\:collapse{border-collapse:collapse;}");
  assertRule("border-collapse:separate", ".border-collapse\\:separate{border-collapse:separate;}");

  assertRule("border-collapse", ".border-collapse{border-collapse:collapse;}");
  assertRule("border-separate", ".border-separate{border-collapse:separate;}");

  assertRule("border-collapse:[collapse]", ".border-collapse\\:\\[collapse\\]{border-collapse:collapse;}");
  assertRule("border-collapse:[separate]", ".border-collapse\\:\\[separate\\]{border-collapse:separate;}");
  assertRule("border-collapse:$x", ".border-collapse\\:\\$x{border-collapse:var(--x);}");

  assertRule("border-collapse:inherit", ".border-collapse\\:inherit{border-collapse:inherit;}");
  assertRule("border-collapse:initial", ".border-collapse\\:initial{border-collapse:initial;}");
  assertRule("border-collapse:revert", ".border-collapse\\:revert{border-collapse:revert;}");
  assertRule("border-collapse:revert-layer", ".border-collapse\\:revert-layer{border-collapse:revert-layer;}");
  assertRule("border-collapse:unset", ".border-collapse\\:unset{border-collapse:unset;}");

  assertRule("border-collapse:foo", "");

  assertMerge(["border-collapse:collapse", "border-collapse:separate"], "border-collapse:separate");
  assertMerge(["border-collapse", "border-separate"], "border-separate");
  assertMerge(["border-collapse", "border-collapse:separate"], "border-collapse:separate");
  assertMerge(["border-separate", "border-collapse:collapse"], "border-collapse:collapse");
  assertMerge(["border-collapse!", "border-separate"], "border-collapse!");
  assertMerge(["border-collapse@hover", "border-separate"], "border-collapse@hover border-separate");
  assertMerge(["border-collapse@hover", "border-separate@hover"], "border-separate@hover");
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

describe("empty-cells (cells-empty:)", () => {
  assertRule("cells-empty:show", ".cells-empty\\:show{empty-cells:show;}");
  assertRule("cells-empty:hide", ".cells-empty\\:hide{empty-cells:hide;}");

  assertRule("cells-empty:[show]", ".cells-empty\\:\\[show\\]{empty-cells:show;}");
  assertRule("cells-empty:$x", ".cells-empty\\:\\$x{empty-cells:var(--x);}");
  assertRule("cells-empty:foo", "");

  assertRule("empty-cells:show", "");
});

describe("border-spacing (bsp, x/y axes)", () => {
  assertRule("border-spacing:4", ".border-spacing\\:4{--T-bsp-x:calc(var(--spacing) * 4);--T-bsp-y:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");

  assertRule("border-spacing-x:4", ".border-spacing-x\\:4{--T-bsp-x:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-y:2", ".border-spacing-y\\:2{--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");

  assertRule("border-spacing:[3px]", ".border-spacing\\:\\[3px\\]{--T-bsp-x:3px;--T-bsp-y:3px;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing:[3px_5px]", ".border-spacing\\:\\[3px_5px\\]{--T-bsp-x:3px;--T-bsp-y:5px;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing:$x", ".border-spacing\\:\\$x{--T-bsp-x:var(--x);--T-bsp-y:var(--x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing:-1", "");
  assertRule("border-spacing:auto", "");
  assertRule("border-spacing:1/2", ".border-spacing\\:1\\/2{--T-bsp-x:calc(var(--spacing) * 0.5);--T-bsp-y:calc(var(--spacing) * 0.5);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing:[-1px]", "");
  assertRule("border-spacing-x:[1px_2px]", "");
  assertRule("border-spacing-x:inherit", "");

  assertRule("bsp:2", "");
  assertRule("bsp-x:4", "");

  assertMerge(["border-spacing:4", "border-spacing-x:8"], "border-spacing:4 border-spacing-x:8");
  assertMerge(["border-spacing-x:8", "border-spacing:4"], "border-spacing:4");
  assertMerge(["border-spacing:4", "border-spacing-y:8"], "border-spacing:4 border-spacing-y:8");
  assertMerge(["border-spacing-y:8", "border-spacing:4"], "border-spacing:4");
  assertMerge(["border-spacing-x:4", "border-spacing-x:8"], "border-spacing-x:8");
  assertMerge(["border-spacing-y:2", "border-spacing-y:4"], "border-spacing-y:4");
  assertMerge(["border-spacing-x:4", "border-spacing-y:2"], "border-spacing-x:4 border-spacing-y:2");
  assertMerge(["border-spacing:4", "border-spacing:-1"], "border-spacing:4 border-spacing:-1");
  assertMerge(["border-spacing:4!", "border-spacing-x:8"], "border-spacing:4!");
  assertMerge(["border-spacing-x:8", "border-spacing:4!"], "border-spacing:4!");
  assertMerge(["border-spacing:4@hover", "border-spacing-x:8"], "border-spacing:4@hover border-spacing-x:8");
  assertMerge(["border-spacing-x:8@hover", "border-spacing:4@hover"], "border-spacing:4@hover");
});

describe("W3C: global keywords", () => {
  assertRule("table-layout:inherit", ".table-layout\\:inherit{table-layout:inherit;}");
  assertRule("caption-side:initial", ".caption-side\\:initial{caption-side:initial;}");
  assertRule("cells-empty:revert", ".cells-empty\\:revert{empty-cells:revert;}");
  assertRule("border-spacing:inherit", ".border-spacing\\:inherit{border-spacing:inherit;}");
});
