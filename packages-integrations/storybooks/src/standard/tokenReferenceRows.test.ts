import { describe, expect, it } from "bun:test";
import { tokenGroupsByTokenValue, withAdditionalRows } from "./tokenReferenceRows";

describe("token reference rows", () => {
  it("keeps the authored row when additional references repeat its token", () => {
    const rows = [{ className: "d:block", css: "display:block;" }];
    const additional = [
      { className: "d:block", css: "display:grid;" },
      { className: "d:flow-root", css: "display:flow-root;" },
      { className: "d:flow-root", css: "display:flex;" },
    ];

    expect(withAdditionalRows(rows, additional)).toEqual([
      { className: "d:block", css: "display:block;" },
      { className: "d:flow-root", css: "display:flow-root;" },
    ]);
    expect(rows).toEqual([{ className: "d:block", css: "display:block;" }]);
    expect(additional).toHaveLength(3);
  });

  it("filters values across logical and physical prefixes while preserving group order", () => {
    const groups = [
      {
        title: "Physical",
        rows: [
          { className: "p-x:4", css: "padding-left:1rem;padding-right:1rem;" },
          { className: "p-x:8", css: "padding-left:2rem;padding-right:2rem;" },
        ],
      },
      { title: "Logical", rows: [{ className: "p-inline:8", css: "padding-inline:2rem;" }] },
    ];

    expect(tokenGroupsByTokenValue(groups, ["8"])).toEqual([
      { title: "Physical", rows: [{ className: "p-x:8", css: "padding-left:2rem;padding-right:2rem;" }] },
      { title: "Logical", rows: [{ className: "p-inline:8", css: "padding-inline:2rem;" }] },
    ]);
    expect(groups[0].rows).toHaveLength(2);
  });
});
