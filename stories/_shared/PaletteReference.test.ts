import { describe, expect, it } from "bun:test";
import { groupCssBackedPaletteRows, groupPaletteRows } from "./PaletteReference";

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

describe("groupCssBackedPaletteRows", () => {
  it("keeps only values backed by the matching CSS color variable in palette families", () => {
    const rows = [
      { className: "color:red-100", value: "red-100", css: "color:var(--color-red-100);" },
      { className: "color:red-500/50", value: "red-500/50", css: "color:color-mix(in oklab,var(--color-red-500) 50%,transparent);" },
      { className: "color:brand-100", value: "brand-100", css: "color:var(--color-red-100);" },
      { className: "color:black", value: "black", css: "color:black;" },
    ];

    expect(
      groupCssBackedPaletteRows(
        rows,
        (row) => row.value.replace(/\/\d+$/, ""),
        (row) => row.css,
      ),
    ).toEqual({
      palettes: [
        {
          family: "red",
          rows: [
            { className: "color:red-100", value: "red-100", css: "color:var(--color-red-100);", family: "red", step: "100" },
            { className: "color:red-500/50", value: "red-500/50", css: "color:color-mix(in oklab,var(--color-red-500) 50%,transparent);", family: "red", step: "500" },
          ],
        },
      ],
      special: [
        { className: "color:brand-100", value: "brand-100", css: "color:var(--color-red-100);" },
        { className: "color:black", value: "black", css: "color:black;" },
      ],
    });

    expect(
      groupCssBackedPaletteRows(
        [rows[1]],
        (row) => row.value,
        (row) => row.css,
      ),
    ).toEqual({ palettes: [], special: [rows[1]] });
  });
});
