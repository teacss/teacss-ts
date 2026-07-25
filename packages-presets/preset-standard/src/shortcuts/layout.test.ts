import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, tester } from "../../tests/testers";

describe("layout", () => {
  assertShortcut("hstack", ".hstack{display:flex;flex-direction:row;align-items:center;}");
  assertShortcut("vstack", ".vstack{display:flex;flex-direction:column;}");
  assertShortcut("center", ".center{display:flex;justify-content:center;align-items:center;}");

  assertShortcut("center@hover", ".center\\@hover:hover{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("vstack!", ".vstack\\!{display:flex !important;flex-direction:column !important;}");

  it("keeps explicit layout utilities in the later utilities layer", async () => {
    const result = await tester.generate("hstack flex-direction:column align-items:end");

    expect(result.getLayer("shortcuts")).toEqual(".hstack{display:flex;flex-direction:row;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".flex-direction\\:column{flex-direction:column;}.align-items\\:end{align-items:flex-end;}");
  });

  assertMerge(["hstack", "vstack"], "vstack");
  assertMerge(["vstack", "center"], "center");
  assertMerge(["center", "hstack"], "hstack");

  assertMatched("cstack", []);
  assertMatched("layout:row", []);
  assertMatched("layout:stack", []);
  assertMatched("layout:center", []);
});
