import { describe, expect, it } from "bun:test";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import { createElement } from "react";
import { ColorsPalette, copyToken } from "./ColorsPalette";

describe("ColorsPalette", () => {
  it("shows the palette matrix by default without example or reference chrome", () => {
    const html = renderDemo(ColorsPalette);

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

  it.each([false, true])("keeps every swatch named without repeating labels over the colors (dark=%s)", (dark) => {
    const html = renderStoryNode(createElement(ColorsPalette, { dark }));
    const swatches = [...html.matchAll(/<button\b([^>]+)>(.*?)<\/button>/g)];

    expect(swatches).toHaveLength(372);
    for (const [, attributes, content] of swatches) {
      const token = attributes.match(/data-token="([^"]+)"/)?.[1];
      expect(attributes).toContain('type="button"');
      expect(attributes).toContain(`aria-label="Copy ${token}"`);
      expect(attributes).toContain(`title="${token} -&gt; `);
      expect(content).toEqual("");
    }
    for (const step of ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"]) expect(html).toContain(`>${step}</div>`);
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
