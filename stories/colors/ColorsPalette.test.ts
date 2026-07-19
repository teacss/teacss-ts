import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ColorsPalette, copyToken } from "./ColorsPalette";

describe("ColorsPalette", () => {
  it("shows its teaching content without Core examples chrome", () => {
    const html = renderToStaticMarkup(createElement(ColorsPalette));

    expect(html.includes('data-examples-reference="open"')).toEqual(false);
    expect((html.match(/data-demo-section-row=""/g) ?? []).length).toEqual(3);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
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
