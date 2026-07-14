import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { w3cPropertyCoverageGroups } from "../concept/w3cPropertyCoverage";
import { InsetShadowDemo, ShadowColorDemo, ShadowDemo, ShadowOutlineOffsetDemo, ShadowOutlineWidthDemo, TextShadowDemo } from "./ShadowDemo";

function referenceGroup(html: string, group: string, attribute = "data-reference-group") {
  const start = html.indexOf(`${attribute}="${group}"`);
  if (start === -1) return "";
  const end = html.indexOf("</fieldset>", start);
  return html.slice(start, end);
}

describe("shadow story presentation", () => {
  it("uses TeaCSS classes for ordinary shadow layout and paint", () => {
    const html = renderToStaticMarkup(<ShadowDemo />) + renderToStaticMarkup(<ShadowOutlineWidthDemo />) + renderToStaticMarkup(<TextShadowDemo />);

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

  it("describes remaining shadow color forms as single colors", () => {
    const singleColorForms = referenceGroup(renderToStaticMarkup(<ShadowColorDemo />), "supported-forms", "data-family");

    expect(singleColorForms.includes("custom color for the outer box shadow")).toEqual(true);
    expect(singleColorForms.includes("outer box shadow color from a CSS variable")).toEqual(true);
    expect(singleColorForms.includes("outer box shadow color from a CSS variable with white as the fallback")).toEqual(true);
    expect(singleColorForms.includes("color list")).toEqual(false);
  });

  it("classifies only composed shadow scale values as theme tokens", () => {
    const boxHtml = renderToStaticMarkup(<ShadowDemo />);
    const insetHtml = renderToStaticMarkup(<InsetShadowDemo />);
    const textHtml = renderToStaticMarkup(<TextShadowDemo />);

    expect(referenceGroup(boxHtml, "theme-tokens").includes('data-token="shadow:none"')).toEqual(true);
    expect(referenceGroup(boxHtml, "theme-tokens").includes('data-token="shadow:px"')).toEqual(true);
    expect(referenceGroup(insetHtml, "theme-tokens").includes('data-token="inset-shadow:none"')).toEqual(true);
    expect(referenceGroup(insetHtml, "theme-tokens").includes('data-token="inset-shadow:px"')).toEqual(true);
    expect(insetHtml.includes('class="inset-shadow:px ')).toEqual(true);
    expect(insetHtml.includes("sharp 1px inset perimeter shadow")).toEqual(true);
    expect(boxHtml.includes("sharp 1px perimeter shadow")).toEqual(true);
    expect(boxHtml.includes("shadow: sets TeaCSS&#x27;s outer-shadow layer")).toEqual(true);
    expect(referenceGroup(textHtml, "theme-tokens").includes('data-token="text-shadow:none"')).toEqual(true);
    expect(referenceGroup(boxHtml, "global-keywords").includes('data-token="shadow:inherit"')).toEqual(true);
    expect(referenceGroup(insetHtml, "global-keywords").includes('data-token="inset-shadow:inherit"')).toEqual(true);
    expect(referenceGroup(textHtml, "global-keywords").includes('data-token="text-shadow:inherit"')).toEqual(true);
    expect(boxHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
    expect(insetHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
    expect(textHtml.includes('data-reference-group="css-keywords"')).toEqual(false);
  });

  it("documents themed shadow layers with element-local color fallbacks", () => {
    const boxHtml = referenceGroup(renderToStaticMarkup(<ShadowDemo />), "theme-tokens");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "theme-tokens");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "theme-tokens");

    expect(boxHtml.includes("--T-shadow-color")).toEqual(true);
    expect(insetHtml.includes("--T-inset-shadow-color")).toEqual(true);
    expect(textHtml.includes("--T-text-shadow-color")).toEqual(true);
  });

  it("keeps one canonical example for each composed-shadow supported form", () => {
    const boxHtml = referenceGroup(renderToStaticMarkup(<ShadowDemo />), "supported-forms");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "supported-forms");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "supported-forms");

    expect(boxHtml.match(/data-token=/g)?.length).toEqual(3);
    expect(boxHtml.includes('data-token="shadow:[0_6px_18px_#0003]"')).toEqual(true);
    expect(boxHtml.includes('data-token="shadow:$shadow"')).toEqual(true);
    expect(boxHtml.includes('data-token="shadow:1x/20"')).toEqual(true);
    expect(boxHtml.includes("shadow:$value")).toEqual(false);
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
    const boxHtml = referenceGroup(renderToStaticMarkup(<ShadowDemo />), "supported-forms");
    const insetHtml = referenceGroup(renderToStaticMarkup(<InsetShadowDemo />), "supported-forms");
    const textHtml = referenceGroup(renderToStaticMarkup(<TextShadowDemo />), "supported-forms");

    expect(boxHtml.includes("Uses a complete arbitrary outer-shadow layer instead of a theme step.")).toEqual(true);
    expect(boxHtml.includes("Reads a complete outer-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(boxHtml.includes("Applies the TeaCSS 20% opacity mix to the default color of the 1x theme shadow.")).toEqual(true);
    expect(boxHtml.includes("Uses elevation step [0_6px_18px_#0003")).toEqual(false);
    expect(boxHtml.includes("Uses elevation step $shadow")).toEqual(false);
    expect(insetHtml.includes("Uses a complete arbitrary inset-shadow layer instead of a theme step.")).toEqual(true);
    expect(insetHtml.includes("Reads a complete inset-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(insetHtml.includes("Applies the TeaCSS 20% opacity mix to the default color of the 1x inset theme shadow.")).toEqual(true);
    expect(textHtml.includes("Uses a complete arbitrary text-shadow layer instead of a theme step.")).toEqual(true);
    expect(textHtml.includes("Reads a complete text-shadow layer from a CSS variable instead of a theme step.")).toEqual(true);
    expect(textHtml.includes("Applies the TeaCSS 30% opacity mix to the default color of the 2x text-shadow theme token.")).toEqual(true);
  });

  it("describes multi-pixel shadow outline offsets without an incorrect article", () => {
    const html = renderToStaticMarkup(<ShadowOutlineOffsetDemo />);

    expect(html.includes("Sets the gap between the box and the shadow outline to 8px.")).toEqual(true);
    expect(html.includes("Creates a 8px gap")).toEqual(false);
  });

  it("marks the current text-shadow spread and inset form as browser-gated", () => {
    const html = renderToStaticMarkup(<TextShadowDemo />);

    expect(html.includes('data-support-property="text-shadow"')).toEqual(true);
    expect(html.includes('data-support-value="0 1px 2px 3px red inset"')).toEqual(true);
  });

  it("keeps high-blur elevation samples separated", () => {
    const html = renderToStaticMarkup(<ShadowDemo />);

    expect(html.includes("gap-column:[72px] gap-row:[64px] p:[32px]")).toEqual(true);
  });

  it("describes the reserved box-shadow shorthand and draft longhands as Planned", () => {
    const borders = w3cPropertyCoverageGroups.find((group) => group.module === "css-borders-4");
    const shorthand = borders?.rows.find((row) => row.property === "box-shadow");
    const blur = borders?.rows.find((row) => row.property === "box-shadow-blur");
    const color = borders?.rows.find((row) => row.property === "box-shadow-color");
    const offset = borders?.rows.find((row) => row.property === "box-shadow-offset");
    const position = borders?.rows.find((row) => row.property === "box-shadow-position");
    const spread = borders?.rows.find((row) => row.property === "box-shadow-spread");

    expect(shorthand?.teacss).toEqual("planned");
    expect(shorthand?.syntax).toEqual([]);
    expect(blur?.teacss).toEqual("planned");
    expect(color?.teacss).toEqual("planned");
    expect(offset?.teacss).toEqual("planned");
    expect(position?.teacss).toEqual("planned");
    expect(spread?.teacss).toEqual("planned");
    expect(offset?.syntax).toEqual([]);
    expect(color?.syntax).toEqual([]);
    expect(offset?.note.includes("Use `shadow:` with a complete value today")).toEqual(true);
  });
});
