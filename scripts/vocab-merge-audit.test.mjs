import { describe, expect, it } from "bun:test";
import tables from "../stories/_vocab/tables.generated.json" with { type: "json" };
import { vocabularyMergeErrors } from "./vocab-merge-audit.mjs";

describe("vocabulary merge audit", () => {
  it("keeps generated standard tokens aligned with the standard merger", () => {
    expect(vocabularyMergeErrors(tables)).toEqual([]);
  });

  it("reports generated tokens that set the same properties but fail to merge", () => {
    const errors = vocabularyMergeErrors(
      {
        sample: {
          color: [
            { class: "sample:red", css: "color:red;" },
            { class: "sample:blue", css: "color:blue;" },
          ],
        },
      },
      (left, right) => `${left} ${right}`,
    );

    expect(errors).toEqual(["sample/color: sample:red does not yield to sample:blue (received sample:red sample:blue)", "sample/color: sample:blue does not yield to sample:red (received sample:blue sample:red)"]);
  });
});
