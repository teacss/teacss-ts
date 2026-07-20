import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ColorsPalette, copyToken } from "./ColorsPalette";

describe("ColorsPalette", () => {
  it("shows the palette matrix by default without example or reference chrome", () => {
    const html = renderToStaticMarkup(createElement(ColorsPalette));

    expect(html.includes('data-examples-reference="open"')).toEqual(false);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(html.includes("data-token-reference")).toEqual(false);
    expect(html.includes('aria-label="palette totals"')).toEqual(false);
    expect(html.includes('aria-label="palette usage bands"')).toEqual(false);
    expect(html.includes('aria-label="palette matrix"')).toEqual(true);
    expect(html.includes("Palette matrix")).toEqual(false);
    expect(html.includes("Every named family is shown in source order.")).toEqual(false);
    expect(html.includes('aria-live="polite"')).toEqual(true);
    expect((html.match(/data-token="/g) ?? []).length).toEqual(372);
  });
});

describe("color palette clipboard", () => {
  it("keeps copied feedback when the clipboard promise is rejected", async () => {
    let copied = "";

    await copyToken(
      "bg-color:red-500",
      (token) => {
        copied = token;
      },
      async () => {
        throw new Error("clipboard denied");
      },
    );

    expect(copied).toEqual("bg-color:red-500");
  });
});
