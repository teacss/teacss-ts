import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { propRender } from "./vocabRender";

describe("propRender", () => {
  it("groups merged gutter references by emitted CSS property", () => {
    const GapStory = propRender("gutters", "gap");
    const html = renderToStaticMarkup(<GapStory />);

    expect(html.includes('data-property="gap"')).toEqual(true);
    expect(html.includes('data-property="column-gap"')).toEqual(true);
    expect(html.includes('data-property="row-gap"')).toEqual(true);
    expect(html.includes("gap:1x")).toEqual(true);
    expect(html.includes("gap-column:1x")).toEqual(true);
    expect(html.includes("gap-row:1x")).toEqual(true);
  });

  it("adds an exhaustive semantic value guide when a property has few cases", () => {
    function FontSynthesisExample() {
      return (
        <DemoCanvas title="font-synthesis" intro="Controls which missing font faces the browser may synthesize.">
          <DemoSection label="font-synthesis:none">Disable synthesized faces.</DemoSection>
        </DemoCanvas>
      );
    }

    const FontSynthesisStory = propRender("fonts", "font-synthesis", FontSynthesisExample);
    const html = renderToStaticMarkup(<FontSynthesisStory />);

    expect(html.includes('data-exhaustive-values="font-synthesis"')).toEqual(true);
    expect(html.includes("Complete value cases")).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:none"')).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:weight"')).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:style"')).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:small-caps"')).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:position"')).toEqual(true);
    expect(html.includes('data-exhaustive-value="font-synthesis:$x"')).toEqual(false);
    expect(html.includes('data-exhaustive-value="font-synthesis:inherit"')).toEqual(false);
  });
});
