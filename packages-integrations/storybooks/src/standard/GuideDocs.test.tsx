import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Introduce } from "../../../../stories/concepts/Introduce";
import { Editors } from "../../../../stories/concepts/using/Editors";
import { Using } from "../../../../stories/concepts/using/Using";
import { W3cProperties } from "../../../../stories/concepts/W3cProperties";
import { cssEntryExample, GuideCode, GuideSummary, GuideTable } from "./GuideDocs";

describe("beginner guide pages", () => {
  it("renders the introduction with shared TeaCSS guide primitives", () => {
    const html = renderToStaticMarkup(<Introduce />);
    const summaryHtml = renderToStaticMarkup(<GuideSummary ariaLabel="Guide overview" items={[{ label: "Entry", value: "CSS", copy: "Start with a CSS entry." }]} />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(summaryHtml.includes("grid-columns:[repeat(4,minmax(0,1fr))]")).toEqual(true);
    expect(summaryHtml.includes("grid-columns:[minmax(0,1fr)]@max-[860px]")).toEqual(true);
    expect(html.includes("max-w:[1040px]")).toEqual(false);
    expect(html.includes("max-w:[1260px]")).toEqual(false);
    expect(html.match(/<h1 class="([^"]*)"/)?.[1]).toContain("font-size:5x font-weight:6x");
    expect(html.match(/<h1 class="([^"]*)"/)?.[1]).toContain("line-height:4x");
    expect(html.match(/<p class="([^"]*)" data-learning-lead=""/)?.[1]).toContain("font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm");
  });

  it("renders installation without guide-specific CSS classes", () => {
    const html = renderToStaticMarkup(<Using />);
    const firstStepClassName = html.match(/<section class="([^"]*)" data-learning-step=""/)?.[1] ?? "";

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes("Started / installation")).toEqual(true);
    expect(cssEntryExample.includes('@presets "standard"')).toEqual(true);
    expect(cssEntryExample.includes('@presets "@teacss/preset-standard"')).toEqual(false);
    expect(cssEntryExample.includes("./src/**/*.{ts,tsx,html}")).toEqual(true);
    expect(firstStepClassName.includes("border-u-width:0")).toEqual(true);
    expect(firstStepClassName.includes("border-u-width:1")).toEqual(false);
    expect(html.match(/<h3 class="[^"]*" data-doc-heading=""/) != null).toEqual(true);
    expect(html.includes('aria-label="TeaCSS build integrations"')).toEqual(true);
    expect(html).toContain(">Copy code</button>");
    expect(html).not.toContain('inert=""');
  });

  it("renders editor guidance without guide-specific CSS classes", () => {
    const html = renderToStaticMarkup(<Editors />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes("Troubleshoot empty completions")).toEqual(true);
    expect(html.includes('aria-label="TeaCSS editor settings"')).toEqual(true);
  });

  it("renders W3C coverage with stable and accessible row semantics", () => {
    const html = renderToStaticMarkup(<W3cProperties />);
    const directRow = html.match(/<tr[^>]*data-w3c-property="align-content"[\s\S]*?<\/tr>/)?.[0] ?? "";
    const compositeRow = html.match(/<tr[^>]*data-w3c-property="clip"[\s\S]*?<\/tr>/)?.[0] ?? "";
    const compatibilityRow = html.match(/<tr[^>]*data-w3c-property="-webkit-line-clamp"[\s\S]*?<\/tr>/)?.[0] ?? "";
    const unsupportedRow = html.match(/<tr[^>]*data-w3c-property="azimuth"[\s\S]*?<\/tr>/)?.[0] ?? "";

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes('data-coverage-index=""')).toEqual(true);
    expect(html.includes('data-coverage-matrix=""')).toEqual(true);
    expect(html.includes('data-coverage-property-link=""')).toEqual(true);
    expect(/class="[^"]*border-b-width:1[^"]*border-b-width:0/.test(html)).toEqual(false);
    expect(directRow.includes('data-relation="direct"')).toEqual(true);
    expect(directRow.includes(">alc:</code>")).toEqual(true);
    expect(directRow.includes(">Direct<")).toEqual(false);
    expect(directRow.includes('aria-describedby="coverage-note-supported-align-content"')).toEqual(true);
    expect(directRow.includes("aria-label=")).toEqual(false);
    expect(directRow.includes('id="coverage-note-supported-align-content" role="tooltip"')).toEqual(true);
    expect(compositeRow.includes('data-relation="composite"')).toEqual(true);
    expect(compositeRow.includes(">sr:</code>")).toEqual(true);
    expect(compositeRow.includes(">Composite utilities<")).toEqual(false);
    expect(compatibilityRow.includes('data-relation="compatibility"')).toEqual(true);
    expect(compatibilityRow.includes(">line-clamp:</code>")).toEqual(true);
    expect(compatibilityRow.includes(">Compatibility<")).toEqual(false);
    expect(unsupportedRow.includes('aria-label="Not provided decision note for azimuth"')).toEqual(true);
  });

  it("keeps horizontally scrollable references keyboard reachable and direction neutral", () => {
    const codeHtml = renderToStaticMarkup(<GuideCode>{"const veryLongExample = true;"}</GuideCode>);
    const tableHtml = renderToStaticMarkup(
      <GuideTable ariaLabel="Editor support">
        <tbody>
          <tr>
            <td>VS Code</td>
          </tr>
        </tbody>
      </GuideTable>,
    );

    expect(codeHtml.includes('aria-label="Code example"')).toEqual(true);
    expect(codeHtml.includes('tabindex="0"')).toEqual(true);
    expect(tableHtml.includes("<section")).toEqual(true);
    expect(tableHtml.includes('aria-label="Editor support"')).toEqual(true);
    expect(tableHtml.includes('tabindex="0"')).toEqual(true);
    expect(tableHtml.includes("overflow-x:auto")).toEqual(true);
    expect(tableHtml.includes("text-align:start@_th")).toEqual(true);
  });
});
