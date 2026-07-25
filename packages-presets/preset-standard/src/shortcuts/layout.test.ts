import { describe, expect, it } from "bun:test";
import { assertMerge, assertShortcut, tester } from "../../tests/testers";

describe("layout", () => {
  assertShortcut("layout:row", ".layout\\:row{display:flex;flex-direction:row;align-items:center;}");
  assertShortcut("layout:stack", ".layout\\:stack{display:flex;flex-direction:column;}");
  assertShortcut("layout:center", ".layout\\:center{display:flex;justify-content:center;align-items:center;}");

  assertShortcut("layout:center@hover", ".layout\\:center\\@hover:hover{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("layout:stack!", ".layout\\:stack\\!{display:flex !important;flex-direction:column !important;}");

  it("keeps explicit layout utilities in the later utilities layer", async () => {
    const result = await tester.generate("layout:row flex-direction:column align-items:end");

    expect(result.getLayer("shortcuts")).toEqual(".layout\\:row{display:flex;flex-direction:row;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".flex-direction\\:column{flex-direction:column;}.align-items\\:end{align-items:flex-end;}");
  });

  assertMerge(["layout:row", "layout:stack"], "layout:stack");
  assertMerge(["layout:stack", "layout:center"], "layout:center");
  assertMerge(["layout:center", "layout:row"], "layout:row");
});
