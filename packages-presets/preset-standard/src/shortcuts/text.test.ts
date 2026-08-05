import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

describe("text", () => {
  assertShortcut("truncate", ".truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}");
  assertShortcut("truncate@hover", ".truncate\\@hover:hover{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}");
  assertShortcut("truncate!", ".truncate\\!{overflow:hidden !important;text-overflow:ellipsis !important;white-space:nowrap !important;}");

  it("keeps explicit text-flow utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("truncate overflow:visible text-overflow:clip white-space:normal");

    expect(result.getLayer("shortcuts")).toEqual(".truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}");
    expect(result.getLayer("utilities")).toEqual(".overflow\\:visible{overflow:visible;}.text-overflow\\:clip{text-overflow:clip;}.white-space\\:normal{white-space:normal;}");
  });

  assertMerge(["truncate", "truncate"], "truncate");
  assertMerge(["truncate!", "truncate"], "truncate!");
  assertMerge(["truncate@hover", "truncate"], "truncate@hover truncate");
  assertMerge(["truncate", "overflow:visible"], "truncate overflow:visible");
  assertMerge(["overflow:visible", "truncate"], "overflow:visible truncate");
  assertMerge(["truncate", "text-overflow:clip"], "truncate text-overflow:clip");
  assertMerge(["text-overflow:clip", "truncate"], "text-overflow:clip truncate");
  assertMerge(["truncate", "white-space:normal"], "truncate white-space:normal");
  assertMerge(["white-space:normal", "truncate"], "white-space:normal truncate");
  assertMerge(["truncate", "text-overflow:truncate"], "truncate text-overflow:truncate");
  assertMerge(["text-overflow:truncate", "truncate"], "text-overflow:truncate truncate");

  assertMatched("text-truncate", []);
  assertMatched("truncate:2", []);
});
