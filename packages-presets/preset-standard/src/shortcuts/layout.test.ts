import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

describe("layout", () => {
  assertShortcut("hstack", ".hstack{display:flex;flex-direction:row;align-items:center;}");
  assertShortcut("vstack", ".vstack{display:flex;flex-direction:column;}");
  assertShortcut("center", ".center{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("inline-center", ".inline-center{display:inline-flex;justify-content:center;align-items:center;}");

  assertShortcut("center@hover", ".center\\@hover:hover{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("inline-center@hover", ".inline-center\\@hover:hover{display:inline-flex;justify-content:center;align-items:center;}");
  assertShortcut("vstack!", ".vstack\\!{display:flex !important;flex-direction:column !important;}");

  it("keeps explicit layout utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("hstack flex-direction:column align-items:end");

    expect(result.getLayer("shortcuts")).toEqual(".hstack{display:flex;flex-direction:row;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".flex-direction\\:column{flex-direction:column;}.align-items\\:end{align-items:flex-end;}");
  });

  it("keeps explicit inline-center utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("inline-center d:block justify-content:end");

    expect(result.getLayer("shortcuts")).toEqual(".inline-center{display:inline-flex;justify-content:center;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".d\\:block{display:block;}.justify-content\\:end{justify-content:flex-end;}");
  });

  assertMerge(["hstack", "vstack"], "vstack");
  assertMerge(["vstack", "center"], "center");
  assertMerge(["center", "hstack"], "hstack");
  assertMerge(["center", "inline-center"], "inline-center");
  assertMerge(["inline-center", "vstack"], "vstack");
  assertMerge(["inline-center@hover", "center"], "inline-center@hover center");
  assertMerge(["inline-center!", "center"], "inline-center!");

  assertMatched("cstack", []);
  assertMatched("layout:row", []);
  assertMatched("layout:stack", []);
  assertMatched("layout:center", []);
});
