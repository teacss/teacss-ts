import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoAuditModeProvider, DemoCanvas, DemoCanvasWithReference, DemoSection } from "./DemoCanvas";

describe("DemoCanvas", () => {
  it("gives the page heading and introduction a readable document hierarchy", () => {
    const html = renderToStaticMarkup(<DemoCanvas title="Article" intro="An explanatory paragraph." />);
    const heading = html.match(/<h1 class="([^"]*)"/)?.[1] ?? "";
    expect(heading.includes("font-size:[34px]")).toEqual(true);
    expect(heading.includes("font-size:[28px]@max-[620px]")).toEqual(true);
    expect(html.includes('max-w:[70ch] font-size:[16px] line-height:[1.7] text-color:neutral-950">An explanatory paragraph.')).toEqual(true);
  });

  it("uses TeaCSS utilities for shared layout without injected styles", () => {
    const html = renderToStaticMarkup(
      <DemoCanvas title="padding" intro="Learn how padding changes the space inside a box.">
        <DemoSection label="p:4">sample</DemoSection>
      </DemoCanvas>,
    );

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[minmax(0,0.32fr)_minmax(0,0.68fr)]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[760px]")).toEqual(true);
    expect(html.includes("border-u-width:0@first")).toEqual(true);
    expect(html.includes("<h1")).toEqual(true);
    expect(html.includes("<h3")).toEqual(true);
    expect(html.includes("text-color:neutral-900")).toEqual(true);
    expect(html.includes("currentColor_55%")).toEqual(false);
  });

  it("keeps collapsible summaries valid phrasing content", () => {
    const html = renderToStaticMarkup(
      <DemoCanvasWithReference title="padding" intro="Learn padding." examplesNote="Compare the core examples." reference={<div>reference</div>} referenceNote="Look up every token.">
        <DemoSection label="p:4">sample</DemoSection>
      </DemoCanvasWithReference>,
    );
    const summaries = html.match(/<summary[\s\S]*?<\/summary>/g);

    expect(summaries?.length).toEqual(2);
    expect(summaries?.[0]?.includes("<p")).toEqual(false);
    expect(summaries?.[1]?.includes("<p")).toEqual(false);
    expect(summaries?.[0]?.includes('role="heading" aria-level="2"')).toEqual(true);
    expect(summaries?.[1]?.includes('role="heading" aria-level="2"')).toEqual(true);
    expect(summaries?.[0]?.includes('data-doc-heading=""')).toEqual(true);
    expect(summaries?.[1]?.includes('data-doc-heading=""')).toEqual(true);
    expect(summaries?.[0]?.includes("content:normal@::marker")).toEqual(true);
    expect(summaries?.[1]?.includes("content:normal@::marker")).toEqual(true);
    expect(summaries?.[0]?.includes("Compare the core examples.")).toEqual(true);
    expect(summaries?.[1]?.includes("Look up every token.")).toEqual(true);
  });

  it("controls Token reference rendering through an explicit audit provider", () => {
    const reference = <span data-token="p:4">reference</span>;
    const forced = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <DemoCanvasWithReference title="padding" reference={reference}>
          <DemoSection label="p:4">sample</DemoSection>
        </DemoCanvasWithReference>
      </DemoAuditModeProvider>,
    );
    const suppressed = renderToStaticMarkup(
      <DemoAuditModeProvider mode="suppress-token-reference">
        <DemoCanvasWithReference title="padding" reference={reference}>
          <DemoSection label="p:4">sample</DemoSection>
        </DemoCanvasWithReference>
      </DemoAuditModeProvider>,
    );

    expect(forced.includes('data-token="p:4"')).toEqual(true);
    expect(suppressed.includes("data-token-reference")).toEqual(false);
  });

  it("renders a reference without an empty examples region", () => {
    const html = renderToStaticMarkup(<DemoCanvasWithReference title="syntax" reference={<div>reference</div>} />);

    expect(html.includes("dc-sections")).toEqual(false);
    expect(html.includes("data-examples-reference")).toEqual(false);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(html.includes("<h1")).toEqual(true);
  });

  it("renders an inline reference without collapsible chrome", () => {
    const html = renderToStaticMarkup(<DemoCanvasWithReference title="syntax" reference={<div data-inline-reference="">reference</div>} inlineReference />);

    expect(html.includes('data-inline-reference=""')).toEqual(true);
    expect(html.includes("data-token-reference")).toEqual(false);
    expect(html.includes("dc-sections")).toEqual(false);
  });
});
