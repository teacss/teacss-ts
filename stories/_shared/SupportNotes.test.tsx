import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BrowserGatedCssNote, CssSupportStatus, FontFixtureStatus } from "./SupportNotes";

describe("support notes", () => {
  it("exposes browser-gated guidance as an accessible note with a visible status", () => {
    const html = renderToStaticMarkup(<BrowserGatedCssNote property="font-synthesis-style" value="oblique-only" />);

    expect(html.includes('role="note"')).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes('data-support-status="browser-gated"')).toEqual(true);
    expect(html.includes('data-support-status="css"')).toEqual(true);
    expect(html.includes('data-support-property="font-synthesis-style"')).toEqual(true);
    expect(html.includes('data-support-value="oblique-only"')).toEqual(true);
    expect(html.includes('data-support-result="unknown"')).toEqual(true);
    expect(html.includes("Browser-dependent")).toEqual(true);
    expect(html.includes("Check browser")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;font-synthesis-style&quot;, &quot;oblique-only&quot;)")).toEqual(true);
  });

  it("renders explicit browser and fixture status chips for individual samples", () => {
    const html = renderToStaticMarkup(
      <>
        <CssSupportStatus property="font-palette" value="dark" />
        <FontFixtureStatus />
      </>,
    );

    expect(html.includes('data-support-status="css"')).toEqual(true);
    expect(html.includes('data-support-property="font-palette"')).toEqual(true);
    expect(html.includes('data-support-value="dark"')).toEqual(true);
    expect(html.includes('data-support-result="unknown"')).toEqual(true);
    expect(html.includes("Check browser")).toEqual(true);
    expect(html.includes('data-support-status="font-fixture"')).toEqual(true);
    expect(html.includes("Bundled test font")).toEqual(true);
    expect(html.includes("font-style:normal")).toEqual(true);
    expect(html.includes("font-variant-caps:normal")).toEqual(true);
  });
});
