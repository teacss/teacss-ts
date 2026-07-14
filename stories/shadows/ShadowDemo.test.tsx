import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { w3cPropertyCoverageGroups } from "../concept/w3cPropertyCoverage";
import { BoxShadowBlurDemo, BoxShadowColorDemo, BoxShadowDemo, BoxShadowOffsetDemo, BoxShadowPositionDemo, BoxShadowSpreadDemo, InsetShadowDemo, RingDemo, ShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

function referenceGroup(html: string, group: string, attribute = "data-reference-group") {
  const start = html.indexOf(`${attribute}="${group}"`);
  if (start === -1) return "";
  const end = html.indexOf("</fieldset>", start);
  return html.slice(start, end);
}

describe("shadow story presentation", () => {
  it("uses TeaCSS classes for ordinary shadow layout and paint", () => {
    const html = renderToStaticMarkup(<BoxShadowDemo />) + renderToStaticMarkup(<BoxShadowPositionDemo />) + renderToStaticMarkup(<RingDemo />) + renderToStaticMarkup(<TextShadowDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("w:[140px] h:[56px] d:grid place-items:center")).toEqual(true);
    expect(html.includes("font-size:[28px] font-weight:800")).toEqual(true);
  });

  it("keeps color references grouped by theme, CSS colors, supported forms, and global keywords", () => {
    const html = renderToStaticMarkup(<ShadowColorDemo />);
    const cssColors = referenceGroup(html, "css-color-keywords", "data-family");
    const globals = referenceGroup(html, "global-keywords", "data-family");

    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes(">CSS color keywords</p>")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
    expect(cssColors.includes('data-token="shadow-color:inherit"')).toEqual(false);
    expect(cssColors.includes('data-token="shadow-color:initial"')).toEqual(false);
    expect(cssColors.includes('data-token="shadow-color:revert"')).toEqual(false);
    expect(cssColors.includes('data-token="shadow-color:revert-layer"')).toEqual(false);
    expect(cssColors.includes('data-token="shadow-color:unset"')).toEqual(false);
    expect(globals.includes('data-token="shadow-color:inherit"')).toEqual(true);
    expect(globals.includes('data-token="shadow-color:initial"')).toEqual(true);
    expect(globals.includes('data-token="shadow-color:revert"')).toEqual(true);
    expect(globals.includes('data-token="shadow-color:revert-layer"')).toEqual(true);
    expect(globals.includes('data-token="shadow-color:unset"')).toEqual(true);
  });

  it("shows one canonical example for each supported shadow color form", () => {
    const supportedForms = referenceGroup(renderToStaticMarkup(<ShadowColorDemo />), "supported-forms", "data-family");

    expect(supportedForms.match(/data-token=/g)?.length).toEqual(7);
    expect(supportedForms.includes('data-token="shadow-color:[#abc]"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:$color"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:$color|white"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:red-500/50"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:current/50"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:$color/50"')).toEqual(true);
    expect(supportedForms.includes('data-token="shadow-color:[#abc]/30"')).toEqual(true);
    expect(supportedForms.includes("shadow-color:$value")).toEqual(false);
  });

  it("keeps the box-shadow color-list reference distinct without a second variable alias", () => {
    const supportedForms = referenceGroup(renderToStaticMarkup(<BoxShadowColorDemo />), "supported-forms", "data-family");

    expect(supportedForms.match(/data-token=/g)?.length).toEqual(8);
    expect(supportedForms.includes('data-token="box-shadow-color:[red,_blue]"')).toEqual(true);
    expect(supportedForms.includes('data-token="box-shadow-color:$color"')).toEqual(true);
    expect(supportedForms.includes("box-shadow-color:$shadowColors")).toEqual(false);
  });

  it("describes lists only for the real box-shadow color-list longhand", () => {
    const listForms = referenceGroup(renderToStaticMarkup(<BoxShadowColorDemo />), "supported-forms", "data-family");
    const singleColorForms = referenceGroup(renderToStaticMarkup(<ShadowColorDemo />), "supported-forms", "data-family");

    expect(listForms.includes("custom comma-separated color list")).toEqual(true);
    expect(listForms.includes("color list from a CSS variable")).toEqual(true);
    expect(listForms.includes("color list from a CSS variable with white as the fallback")).toEqual(true);
    expect(singleColorForms.includes("custom color for the outer box shadow")).toEqual(true);
    expect(singleColorForms.includes("outer box shadow color from a CSS variable")).toEqual(true);
    expect(singleColorForms.includes("outer box shadow color from a CSS variable with white as the fallback")).toEqual(true);
    expect(singleColorForms.includes("color list")).toEqual(false);
  });

  it("classifies only composed shadow scale values as theme tokens", () => {
    const boxHtml = renderToStaticMarkup(<BoxShadowDemo />);
    const offsetHtml = renderToStaticMarkup(<BoxShadowOffsetDemo />);
    const insetHtml = renderToStaticMarkup(<InsetShadowDemo />);
    const textHtml = renderToStaticMarkup(<TextShadowDemo />);

    expect(referenceGroup(boxHtml, "theme-tokens").includes('data-token="box-shadow:none"')).toEqual(true);
    expect(referenceGroup(boxHtml, "theme-tokens").includes('data-token="box-shadow:px"')).toEqual(true);
    expect(referenceGroup(insetHtml, "theme-tokens").includes('data-token="inset-shadow:none"')).toEqual(true);
    expect(referenceGroup(insetHtml, "theme-tokens").includes('data-token="inset-shadow:px"')).toEqual(true);
    expect(insetHtml.includes('class="inset-shadow:px ')).toEqual(true);
    expect(insetHtml.includes("sharp 1px inset perimeter shadow")).toEqual(true);
    expect(boxHtml.includes("sharp 1px perimeter shadow")).toEqual(true);
    expect(boxHtml.includes("The generated outer box-shadow scale draws outside the box")).toEqual(true);
    expect(referenceGroup(textHtml, "theme-tokens").includes('data-token="text-shadow:none"')).toEqual(true);
    expect(referenceGroup(boxHtml, "global-keywords").includes('data-token="box-shadow:inherit"')).toEqual(true);
    expect(referenceGroup(insetHtml, "global-keywords").includes('data-token="inset-shadow:inherit"')).toEqual(true);
    expect(referenceGroup(textHtml, "global-keywords").includes('data-token="text-shadow:inherit"')).toEqual(true);
    expect(referenceGroup(offsetHtml, "css-keywords").includes('data-token="box-shadow-offset:none"')).toEqual(true);
    expect(referenceGroup(offsetHtml, "theme-tokens").includes('data-token="box-shadow-offset:none"')).toEqual(false);
    expect(boxHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
    expect(insetHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
    expect(textHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
  });

  it("documents themed shadow layers with element-local color fallbacks", () => {
    const boxHtml = referenceGroup(renderToStaticMarkup(<BoxShadowDemo />), "theme-tokens");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "theme-tokens");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "theme-tokens");

    expect(boxHtml.includes("--T-shadow-color")).toEqual(true);
    expect(insetHtml.includes("--T-inset-shadow-color")).toEqual(true);
    expect(textHtml.includes("--T-text-shadow-color")).toEqual(true);
  });

  it("keeps one canonical example for each composed-shadow supported form", () => {
    const boxHtml = referenceGroup(renderToStaticMarkup(<BoxShadowDemo />), "supported-forms");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "supported-forms");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "supported-forms");

    expect(boxHtml.match(/data-token=/g)?.length).toEqual(3);
    expect(boxHtml.includes('data-token="box-shadow:[0_6px_18px_#0003]"')).toEqual(true);
    expect(boxHtml.includes('data-token="box-shadow:$shadow"')).toEqual(true);
    expect(boxHtml.includes('data-token="box-shadow:1x/20"')).toEqual(true);
    expect(boxHtml.includes("box-shadow:$value")).toEqual(false);
    expect(insetHtml.match(/data-token=/g)?.length).toEqual(3);
    expect(insetHtml.includes('data-token="inset-shadow:[inset_0_2px_4px_#0003]"')).toEqual(true);
    expect(insetHtml.includes('data-token="inset-shadow:$insetShadow"')).toEqual(true);
    expect(insetHtml.includes('data-token="inset-shadow:1x/20"')).toEqual(true);
    expect(insetHtml.includes("inset-shadow:$value")).toEqual(false);
    expect(textHtml.match(/data-token=/g)?.length).toEqual(4);
    expect(textHtml.includes('data-token="text-shadow:[0_1px_2px_#0003]"')).toEqual(true);
    expect(textHtml.includes('data-token="text-shadow:[0_1px_2px_3px_red_inset]"')).toEqual(true);
    expect(textHtml.includes('data-token="text-shadow:$textShadow"')).toEqual(true);
    expect(textHtml.includes('data-token="text-shadow:2x/30"')).toEqual(true);
    expect(textHtml.includes("text-shadow:$value")).toEqual(false);
  });

  it("describes arbitrary values, variables, and opacity modifiers without calling them theme steps", () => {
    const boxHtml = referenceGroup(renderToStaticMarkup(<BoxShadowDemo />), "supported-forms");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "supported-forms");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "supported-forms");

    expect(boxHtml.includes("Uses a complete arbitrary outer-shadow layer instead of a theme step.")).toEqual(true);
    expect(boxHtml.includes("Reads a complete outer-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(boxHtml.includes("Uses the 1x theme shadow with its default black color reduced to 20% opacity.")).toEqual(true);
    expect(boxHtml.includes("Uses elevation step [0_6px_18px_#0003")).toEqual(false);
    expect(boxHtml.includes("Uses elevation step $shadow")).toEqual(false);
    expect(insetHtml.includes("Uses a complete arbitrary inset-shadow layer instead of a theme step.")).toEqual(true);
    expect(insetHtml.includes("Reads a complete inset-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(insetHtml.includes("Uses the 1x inset theme shadow with its default black color reduced to 20% opacity.")).toEqual(true);
    expect(textHtml.includes("Uses a complete arbitrary text-shadow layer instead of a theme step.")).toEqual(true);
    expect(textHtml.includes("Reads a complete text-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(textHtml.includes("Uses the 2x text-shadow theme token with its default black color reduced to 30% opacity.")).toEqual(true);
  });

  it("marks the current text-shadow spread and inset form as browser-gated", () => {
    const html = renderToStaticMarkup(<TextShadowDemo />);

    expect(html.includes('data-support-property="text-shadow"')).toEqual(true);
    expect(html.includes('data-support-value="0 1px 2px 3px red inset"')).toEqual(true);
  });

  it("keeps every CSS Borders 4 shadow longhand browser-gated", () => {
    const html = renderToStaticMarkup(<BoxShadowColorDemo />) + renderToStaticMarkup(<BoxShadowOffsetDemo />) + renderToStaticMarkup(<BoxShadowBlurDemo />) + renderToStaticMarkup(<BoxShadowSpreadDemo />) + renderToStaticMarkup(<BoxShadowPositionDemo />);

    expect(html.match(/data-support="browser-gated"/g)?.length).toEqual(5);
    expect(html.includes("CSS.supports(&quot;box-shadow-color&quot;, &quot;red&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;box-shadow-offset&quot;, &quot;8px 8px&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;box-shadow-blur&quot;, &quot;12px&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;box-shadow-spread&quot;, &quot;2px&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;box-shadow-position&quot;, &quot;inset&quot;)")).toEqual(true);
  });

  it("keeps high-blur elevation samples separated", () => {
    const html = renderToStaticMarkup(<BoxShadowDemo />);

    expect(html.includes("gap-column:[72px] gap-row:[64px] p:[32px]")).toEqual(true);
  });

  it("describes experimental shadow longhands as browser-dependent paint controls", () => {
    const borders = w3cPropertyCoverageGroups.find((group) => group.module === "css-borders-4");
    const blur = borders?.rows.find((row) => row.property === "box-shadow-blur");
    const color = borders?.rows.find((row) => row.property === "box-shadow-color");
    const offset = borders?.rows.find((row) => row.property === "box-shadow-offset");
    const position = borders?.rows.find((row) => row.property === "box-shadow-position");
    const spread = borders?.rows.find((row) => row.property === "box-shadow-spread");

    expect(blur?.note.includes("CSS.supports")).toEqual(true);
    expect(color?.note.includes("CSS.supports")).toEqual(true);
    expect(offset?.note.includes("CSS.supports")).toEqual(true);
    expect(position?.note.includes("CSS.supports")).toEqual(true);
    expect(spread?.note.includes("CSS.supports")).toEqual(true);
    expect(offset?.note.includes("motion and timeline control")).toEqual(false);
    expect(offset?.note.includes("paint geometry, not motion or timeline behavior")).toEqual(true);
  });
});
