import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

describe("layout", () => {
  assertShortcut("hstack", ".hstack{display:flex;flex-direction:row;align-items:center;}");
  assertShortcut("vstack", ".vstack{display:flex;flex-direction:column;}");
  assertShortcut("centered", ".centered{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("inline-centered", ".inline-centered{display:inline-flex;justify-content:center;align-items:center;}");

  assertShortcut("centered@hover", ".centered\\@hover:hover{display:flex;justify-content:center;align-items:center;}");
  assertShortcut("inline-centered@hover", ".inline-centered\\@hover:hover{display:inline-flex;justify-content:center;align-items:center;}");
  assertShortcut("vstack!", ".vstack\\!{display:flex !important;flex-direction:column !important;}");

  it("keeps explicit layout utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("hstack flex-direction:column align-items:end");

    expect(result.getLayer("shortcuts")).toEqual(".hstack{display:flex;flex-direction:row;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".flex-direction\\:column{flex-direction:column;}.align-items\\:end{align-items:flex-end;}");
  });

  it("keeps explicit inline-centered utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("inline-centered d:block justify-content:end");

    expect(result.getLayer("shortcuts")).toEqual(".inline-centered{display:inline-flex;justify-content:center;align-items:center;}");
    expect(result.getLayer("utilities")).toEqual(".d\\:block{display:block;}.justify-content\\:end{justify-content:flex-end;}");
  });

  assertMerge(["hstack", "vstack"], "vstack");
  assertMerge(["vstack", "centered"], "centered");
  assertMerge(["centered", "hstack"], "hstack");
  assertMerge(["centered", "inline-centered"], "inline-centered");
  assertMerge(["inline-centered", "vstack"], "vstack");
  assertMerge(["inline-centered@hover", "centered"], "inline-centered@hover centered");
  assertMerge(["inline-centered!", "centered"], "inline-centered!");

  assertMatched("cstack", []);
  assertMatched("layout:row", []);
  assertMatched("layout:stack", []);
  assertMatched("layout:center", []);
});
