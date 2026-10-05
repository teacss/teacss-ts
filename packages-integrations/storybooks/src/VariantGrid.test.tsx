import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { VariantGrid } from "./VariantGrid";

describe("VariantGrid", () => {
  it("gives every isolated shortcut story a complete heading hierarchy", () => {
    const html = renderToStaticMarkup(<VariantGrid title="Skeleton shortcuts" rows={[{ label: "placeholder", specimens: [<div key="demo">demo</div>] }]} />);

    expect(html.includes(">Skeleton shortcuts</h1>")).toEqual(true);
    expect(html.includes(">placeholder")).toEqual(true);
    expect(html.includes("<h2")).toEqual(true);
    expect(html.includes("story-visually-hidden")).toEqual(false);
  });
});
