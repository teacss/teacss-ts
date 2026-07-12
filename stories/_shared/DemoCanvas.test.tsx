import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas, DemoSection } from "./DemoCanvas";

describe("DemoCanvas", () => {
  it("uses TeaCSS utilities for shared layout without injected styles", () => {
    const html = renderToStaticMarkup(
      <DemoCanvas title="padding" intro="Learn how padding changes the space inside a box.">
        <DemoSection label="p:4">sample</DemoSection>
      </DemoCanvas>,
    );

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[minmax(220px,0.8fr)_minmax(280px,1.2fr)]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[760px]")).toEqual(true);
    expect(html.includes("border-t-width:0@first")).toEqual(true);
  });
});
