import { describe, expect, it } from "bun:test";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { metadataFor } from "./pageMetadata";
import tables from "./tables.generated";
import type { VocabRow, VocabTable } from "./types";
import { directReferenceRows, GeneratedTokenReference, propRender, referenceRowsWithoutDuplicateEscapes } from "./vocabRender";

function renderProperty(category: string, property: string, table: VocabTable) {
  const render = propRender(category, property);
  return renderStoryNode(render({}, { loaded: { standardVocabTable: table } }));
}

describe("propRender", () => {
  it("keeps the activity and authored examples before the deeper property overview", () => {
    const render = propRender("layouts", "box-sizing", () => (
      <DemoCanvasWithReference title="box-sizing" intro="Compare box sizing." reference={<span>Authored reference</span>}>
        <p>Example</p>
      </DemoCanvasWithReference>
    ));
    const html = renderStoryNode(render({}, { loaded: { standardVocabTable: tables.layouts } }));

    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf('aria-label="Property overview"'));
    expect(html.indexOf("data-learning-workbench=")).toBeLessThan(html.indexOf('data-examples-reference="open"'));
    expect(html.indexOf('data-examples-reference="open"')).toBeLessThan(html.indexOf('aria-label="Property overview"'));
    expect(html.includes('data-vocab-page="box-sizing"')).toEqual(true);
  });

  it("samples different value forms and prefixes before filling a long generated scale", () => {
    const rows: VocabRow[] = [
      ...Array.from({ length: 30 }, (_, index) => ({ class: `w:${index + 1}x`, css: `width:var(--container-${index + 1}x);` })),
      { class: "min-w:1x", css: "min-width:var(--container-1x);" },
      { class: "w:auto", css: "width:auto;" },
      { class: "w:$size", css: "width:var(--size);" },
      { class: "w:inherit", css: "width:inherit;" },
    ];
    const html = renderProperty("sizing", "width", { width: rows });
    const examples = [...html.matchAll(/data-example-token="([^"]+)"/g)].map((match) => match[1]);

    expect(examples).toHaveLength(18);
    expect(new Set(examples).size).toEqual(18);
    expect(examples).toContain("min-w:1x");
    expect(examples).toContain("w:auto");
    expect(examples).toContain("w:$size");
    expect(examples).toContain("w:inherit");
    expect(examples).toContain("w:30x");
  });
  it("keeps direct values in primary examples and excludes variable, arbitrary, global and theme forms", () => {
    expect(
      directReferenceRows([
        { class: "d:block", css: "display:block;" },
        { class: "d:[flow-root]", css: "display:flow-root;" },
        { class: "d:$value", css: "display:var(--value);" },
        { class: "d:inherit", css: "display:inherit;" },
        { class: "gap:1x", css: "gap:var(--spacing-1x);" },
      ]).map((row) => row.class),
    ).toEqual(["d:block"]);
  });

  it("groups merged gutter references by emitted CSS property", () => {
    const rows = tables.gutters.gap;
    const html = renderStoryNode(<GeneratedTokenReference category="gutters" property="gap" rows={rows} />);

    expect(html.includes('data-property="gap"')).toEqual(true);
    expect(html.includes('data-property="column-gap"')).toEqual(true);
    expect(html.includes('data-property="row-gap"')).toEqual(true);
    expect(html.includes("gap:1x")).toEqual(true);
    expect(html.includes("gap-column:1x")).toEqual(true);
    expect(html.includes("gap-row:1x")).toEqual(true);
  });

  it("omits escape forms that merely repeat a first-class token", () => {
    expect(
      referenceRowsWithoutDuplicateEscapes([
        { class: "text-align:center", css: "text-align:center;" },
        { class: "text-align:[center]", css: "text-align:center;" },
        { class: "text-align:[start_end]", css: "text-align:start end;" },
        { class: "text-align:$align", css: "text-align:var(--align);" },
      ]).map((row) => row.class),
    ).toEqual(["text-align:center", "text-align:[start_end]", "text-align:$align"]);
  });

  it("does not render the generated token tree before the collapsed reference opens", () => {
    const html = renderProperty("gutters", "gap", tables.gutters);

    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(html.includes('data-property="column-gap"')).toEqual(false);
    expect(html.includes('data-token="gap-column:1x"')).toEqual(false);
  });

  it("keeps box-sizing on its single canonical spelling", () => {
    const html = renderProperty("layouts", "box-sizing", tables.layouts);

    expect(html.includes("Compatibility aliases")).toEqual(false);
    expect(html.includes('data-example-token="box-sizing:border-box"')).toEqual(true);
    expect(html.includes('data-example-token="box-sizing:border"')).toEqual(false);
  });

  it("shows the manifest choice tier and browser gate on each page", () => {
    const stableHtml = renderProperty("typography", "text-align", tables.typography);
    const experimentalHtml = renderProperty("typography", "text-group-align", tables.typography);

    expect(stableHtml.includes('data-vocab-tier="stable"')).toEqual(true);
    expect(stableHtml.includes("shorthand")).toEqual(true);
    expect(experimentalHtml.includes('data-vocab-tier="experimental"')).toEqual(true);
    expect(experimentalHtml.includes("Experimental authoring syntax may change. Check the generated CSS and browser support before using it.")).toEqual(true);
    expect(experimentalHtml.includes("Confirm browser support before production use.")).toEqual(false);
    expect(experimentalHtml.includes("CSS Text Level 4 draft feature with limited browser support.")).toEqual(true);
  });

  it("describes metadata prefixes even when the sampled rows omit them", () => {
    const html = renderProperty("spacing", "padding", { padding: [{ class: "p:1", css: "padding:calc(var(--spacing)*1);" }] });
    const overview = html.match(/<aside[^>]* aria-label="Property overview"[\s\S]*?<\/aside>/)?.[0] ?? "";
    const prefixes = Object.keys(metadataFor("spacing", "padding").prefixForms);
    expect(prefixes.length).toBeGreaterThan(1);
    for (const prefix of prefixes) expect(overview).toContain(`>${prefix}</code>`);
    expect(overview).not.toContain("Recommended default");
    expect(overview).not.toContain("CSS mapping: direct");
  });

  it("does not infer Variable prefix or keyword summaries from example literals", () => {
    const html = renderProperty("bases", "variable", { variable: [{ class: "$gap:1rem", css: "--gap:1rem;" }] });
    const overview = html.match(/<aside[^>]* aria-label="Property overview"[\s\S]*?<\/aside>/)?.[0] ?? "";
    expect(overview).toContain('data-vocab-page="variable"');
    expect(overview).not.toContain("CSS keywords");
    expect(overview).not.toContain("$gap");
    expect(overview).not.toContain("<dl");
  });

  it("surfaces token-level experimental support without demoting the whole page", () => {
    const html = renderProperty("shadows", "text-shadow", tables.shadows);
    const rowsWithoutInlineStatus = (tables.shadows["text-shadow"] as VocabRow[]).map(({ tier: _tier, browserGate: _browserGate, ...row }) => row);
    const referenceHtml = renderStoryNode(<GeneratedTokenReference category="shadows" property="text-shadow" rows={rowsWithoutInlineStatus} />);

    expect(html.includes('data-vocab-tier="stable"')).toEqual(true);
    expect(html.includes("1 experimental token is labeled in Token reference.")).toEqual(true);
    expect(referenceHtml.includes("Experimental token. CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.")).toEqual(true);
  });
});
