import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("border-collapse", () => {
  // W3C keywords: collapse | separate
  assertRule("border-collapse:collapse", ".border-collapse\\:collapse{border-collapse:collapse;}");
  assertRule("border-collapse:separate", ".border-collapse\\:separate{border-collapse:separate;}");
  // bare keyword shorthands
  assertRule("border-collapse", ".border-collapse{border-collapse:collapse;}");
  assertRule("border-separate", ".border-separate{border-collapse:separate;}");
  // arbitrary / $var fallback
  assertRule("border-collapse:[collapse]", ".border-collapse\\:\\[collapse\\]{border-collapse:collapse;}");
  assertRule("border-collapse:[separate]", ".border-collapse\\:\\[separate\\]{border-collapse:separate;}");
  assertRule("border-collapse:$x", ".border-collapse\\:\\$x{border-collapse:var(--x);}");
  // CSS-wide global keywords
  assertRule("border-collapse:inherit", ".border-collapse\\:inherit{border-collapse:inherit;}");
  assertRule("border-collapse:initial", ".border-collapse\\:initial{border-collapse:initial;}");
  assertRule("border-collapse:revert", ".border-collapse\\:revert{border-collapse:revert;}");
  assertRule("border-collapse:revert-layer", ".border-collapse\\:revert-layer{border-collapse:revert-layer;}");
  assertRule("border-collapse:unset", ".border-collapse\\:unset{border-collapse:unset;}");
  // invalid keyword → nothing
  assertRule("border-collapse:foo", "");
  assertRule("border-collapse:separated", "");
});

describe("table-layout (full name only — no `table:` abbrev)", () => {
  assertRule("table-layout:auto", ".table-layout\\:auto{table-layout:auto;}");
  assertRule("table-layout:fixed", ".table-layout\\:fixed{table-layout:fixed;}");
  // arbitrary / $var fallback
  assertRule("table-layout:[fixed]", ".table-layout\\:\\[fixed\\]{table-layout:fixed;}");
  assertRule("table-layout:$x", ".table-layout\\:\\$x{table-layout:var(--x);}");
  assertRule("table-layout:foo", "");
  // `table:` is intentionally NOT a prefix (would read as a `table` shorthand, not a CSS property)
  assertRule("table:auto", "");
  assertRule("table:fixed", "");
  assertRule("table:$x", "");
});

describe("caption-side (full name only — no `caption:` abbrev)", () => {
  assertRule("caption-side:top", ".caption-side\\:top{caption-side:top;}");
  assertRule("caption-side:bottom", ".caption-side\\:bottom{caption-side:bottom;}");
  // logical values
  assertRule("caption-side:inline-start", ".caption-side\\:inline-start{caption-side:inline-start;}");
  assertRule("caption-side:inline-end", ".caption-side\\:inline-end{caption-side:inline-end;}");
  // arbitrary / $var fallback
  assertRule("caption-side:[top]", ".caption-side\\:\\[top\\]{caption-side:top;}");
  assertRule("caption-side:$x", ".caption-side\\:\\$x{caption-side:var(--x);}");
  assertRule("caption-side:foo", "");
  // `caption:` is intentionally NOT a prefix (would read as a `caption` shorthand, not a CSS property)
  assertRule("caption:bottom", "");
  assertRule("caption:$x", "");
});

describe("empty-cells (cells-empty:)", () => {
  // `cells-empty:` rather than `empty-cells:` — the `empty` token is consumed by the `:empty` pseudo
  // variant, so the full CSS name can't be a prefix.
  assertRule("cells-empty:show", ".cells-empty\\:show{empty-cells:show;}");
  assertRule("cells-empty:hide", ".cells-empty\\:hide{empty-cells:hide;}");
  // arbitrary / $var fallback
  assertRule("cells-empty:[show]", ".cells-empty\\:\\[show\\]{empty-cells:show;}");
  assertRule("cells-empty:$x", ".cells-empty\\:\\$x{empty-cells:var(--x);}");
  assertRule("cells-empty:foo", "");
  // the full name is NOT a prefix (collides with the :empty variant)
  assertRule("empty-cells:show", "");
});

describe("border-spacing (bsp, x/y axes)", () => {
  // uniform — spacing scale
  assertRule("border-spacing:4", ".border-spacing\\:4{--T-bsp-x:calc(var(--spacing) * 4);--T-bsp-y:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp:2", ".bsp\\:2{--T-bsp-x:calc(var(--spacing) * 2);--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  // per-axis — full name and abbrev
  assertRule("border-spacing-x:4", ".border-spacing-x\\:4{--T-bsp-x:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("border-spacing-y:2", ".border-spacing-y\\:2{--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp-x:4", ".bsp-x\\:4{--T-bsp-x:calc(var(--spacing) * 4);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp-y:2", ".bsp-y\\:2{--T-bsp-y:calc(var(--spacing) * 2);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  // arbitrary length / $var
  assertRule("bsp:[3px]", ".bsp\\:\\[3px\\]{--T-bsp-x:3px;--T-bsp-y:3px;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
  assertRule("bsp:$x", ".bsp\\:\\$x{--T-bsp-x:var(--x);--T-bsp-y:var(--x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
});

describe("W3C: global keywords", () => {
  assertRule("table-layout:inherit", ".table-layout\\:inherit{table-layout:inherit;}");
  assertRule("caption-side:initial", ".caption-side\\:initial{caption-side:initial;}");
  assertRule("cells-empty:revert", ".cells-empty\\:revert{empty-cells:revert;}");
  assertRule("border-spacing:inherit", ".border-spacing\\:inherit{--T-bsp-x:inherit;--T-bsp-y:inherit;border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);}");
});
