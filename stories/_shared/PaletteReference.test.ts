import { describe, expect, it } from "bun:test";
import { groupPaletteRows } from "./PaletteReference";

describe("groupPaletteRows", () => {
  it("keeps palette families and steps in source order while separating non-palette values", () => {
    const rows = [
      { className: "color:red-100", value: "red-100", css: "red" },
      { className: "color:current", value: "current", css: "currentColor" },
      { className: "color:red-500", value: "red-500", css: "darkred" },
      { className: "color:brand-tone", value: "brand-tone", css: "brand" },
      { className: "color:blue-100", value: "blue-100", css: "blue" },
    ];

    const grouped = groupPaletteRows(rows);

    expect(grouped.palettes).toEqual([
      {
        family: "red",
        rows: [
          { className: "color:red-100", value: "red-100", css: "red", family: "red", step: "100" },
          { className: "color:red-500", value: "red-500", css: "darkred", family: "red", step: "500" },
        ],
      },
      {
        family: "blue",
        rows: [{ className: "color:blue-100", value: "blue-100", css: "blue", family: "blue", step: "100" }],
      },
    ]);
    expect(grouped.special).toEqual([
      { className: "color:current", value: "current", css: "currentColor" },
      { className: "color:brand-tone", value: "brand-tone", css: "brand" },
    ]);
  });
});
