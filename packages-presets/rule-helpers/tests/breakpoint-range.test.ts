import { describe, expect, it } from "bun:test";
import { calcMaxWidthBySize } from "@teacss/rule-helpers";

describe("calcMaxWidthBySize", () => {
  it("subtracts 0.1px from pixel sizes", () => {
    expect(calcMaxWidthBySize("768px")).toBe("767.9px");
  });

  it("wraps non-pixel sizes in calc()", () => {
    expect(calcMaxWidthBySize("48rem")).toBe("calc(48rem - 0.1px)");
    expect(calcMaxWidthBySize("100")).toBe("calc(100 - 0.1px)");
  });

  it("returns the input when a px size has no parseable number", () => {
    expect(calcMaxWidthBySize("px")).toBe("px");
  });
});
