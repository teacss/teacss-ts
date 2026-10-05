import { describe, expect, it } from "bun:test";
import { auditableStandardCategories, inspectRenderedCompanionStory, inspectRenderedStory, parseStoryExportNames, storyExportNames } from "./audit-story-learning.mjs";

const completeHtml = `
  <section>
    <header><h1>display</h1><p>Chooses the element layout mode and explains when each TeaCSS class should be used. <a href="https://www.w3.org/TR/css-display-3/#propdef-display">W3C CSS: display</a></p></header>
    <details data-examples-reference="open"><summary><span>Core examples</span></summary><article><h3>Layout modes</h3><p>Compare block, flex, and grid layout behavior.</p></article></details>
    <details data-token-reference="collapsed"><summary><span>Token reference</span></summary><fieldset data-family="css-keywords"><span data-token="display:block"></span></fieldset></details>
  </section>
`;

const iconCollection = {
  icons: { house: { body: "<path/>" }, check: { body: "<path/>" }, deprecated: { body: "<path/>", hidden: true } },
  aliases: { home: { parent: "house" }, old: { parent: "deprecated" } },
};

const completeIconHtml = `
  <section>
    <header><h1>lucide</h1><p>Browse the complete icon collection and copy a TeaCSS class to use it in your interface. <a href="https://www.w3.org/TR/css-masking-1/">W3C CSS masks</a></p></header>
    <div data-icon-catalog="icon:lucide">
      <input type="search" aria-label="Search icons in lucide" />
      <p aria-live="polite" aria-atomic="true">3 icons</p>
      <ul aria-label="lucide icons">
        <li><button type="button" data-icon-cell="house" aria-label="icon:lucide-house"></button></li>
        <li><button type="button" data-icon-cell="check" aria-label="icon:lucide-check"></button></li>
        <li><button type="button" data-icon-cell="home" aria-label="icon:lucide-home — alias of house"></button></li>
      </ul>
    </div>
  </section>
`;

describe("auditableStandardCategories", () => {
  it("skips vocabulary categories without property pages", () => {
    expect(auditableStandardCategories({ bases: [{ property: "variable" }], themes: [] })).toEqual(["bases"]);
  });
});

describe("inspectRenderedStory", () => {
  it("accepts a complete standard property learning page", () => {
    expect(
      inspectRenderedStory({
        category: "layouts",
        property: "display",
        displayName: "display",
        html: completeHtml,
        hasDemo: true,
        referenceValues: ["display:block"],
        colorReference: false,
      }),
    ).toEqual([]);
  });

  it("accepts an official CSSWG Editor's Draft link", () => {
    expect(
      inspectRenderedStory({
        category: "layouts",
        property: "display",
        displayName: "display",
        html: completeHtml.replace("https://www.w3.org/TR/css-display-3/#propdef-display", "https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-line"),
        hasDemo: true,
        referenceValues: ["display:block"],
        colorReference: false,
      }),
    ).toEqual([]);
  });

  it("accepts an explicitly non-W3C TeaCSS composite without a property link", () => {
    // `user-drag` is mapped to null in w3cCssPropertyAliases: a TeaCSS-owned
    // name with no W3C property behind it.
    const userDragHtml = completeHtml.replaceAll("display", "user-drag").replace(/\s*<a href="https:\/\/www\.w3\.org[^>]*>[^<]*<\/a>/, "");

    expect(
      inspectRenderedStory({
        category: "interactions",
        property: "user-drag",
        kind: "composite",
        displayName: "user-drag",
        html: userDragHtml,
        hasDemo: true,
        referenceValues: ["user-drag:block"],
        colorReference: false,
      }),
    ).toEqual([]);
  });

  it("still requires a property link for composites without an explicit null mapping", () => {
    const lineClampHtml = completeHtml.replaceAll("display", "line-clamp").replace(/\s*<a href="https:\/\/www\.w3\.org[^>]*>[^<]*<\/a>/, "");

    expect(
      inspectRenderedStory({
        category: "overflows",
        property: "line-clamp",
        kind: "composite",
        displayName: "line-clamp",
        html: lineClampHtml,
        hasDemo: true,
        referenceValues: ["line-clamp:block"],
        colorReference: false,
      }),
    ).toEqual(["W3C property link is missing"]);
  });

  it("does not exempt a direct utility merely because its W3C alias is explicitly null", () => {
    const resetHtml = completeHtml.replaceAll("display", "reset").replace(/\s*<a href="https:\/\/www\.w3\.org[^>]*>[^<]*<\/a>/, "");

    expect(
      inspectRenderedStory({
        category: "bases",
        property: "reset",
        kind: "direct",
        displayName: "reset",
        html: resetHtml,
        hasDemo: true,
        referenceValues: ["reset:block"],
        colorReference: false,
      }),
    ).toEqual(["W3C property link is missing"]);
  });

  it("keeps the CSS property as both the page title and sidebar name", () => {
    expect(
      inspectRenderedStory({
        category: "typography",
        property: "text-align-last",
        displayName: "text-align-last",
        html: completeHtml.replaceAll("display", "text-align-last"),
        hasDemo: true,
        referenceValues: ["text-align-last:block"],
        colorReference: false,
      }),
    ).toEqual([]);
  });

  it("rejects obsolete choice-tier prefixes in sidebar names", () => {
    expect(
      inspectRenderedStory({
        category: "typography",
        property: "text-align-last",
        displayName: "advanced · text-align-last",
        html: completeHtml.replaceAll("display", "text-align-last"),
        hasDemo: true,
        referenceValues: ["text-align-last:block"],
        colorReference: false,
      }),
    ).toEqual(["page title does not match the Storybook sidebar name"]);
  });

  it("reports missing teaching structure", () => {
    expect(
      inspectRenderedStory({
        category: "fonts",
        property: "font-synthesis-weight",
        displayName: "font-synthesis-weight",
        html: "<h1>wrong title</h1>",
        hasDemo: false,
        referenceValues: ["font-synthesis-weight:auto", "font-synthesis-weight:none"],
        colorReference: false,
      }),
    ).toEqual(["page title does not match the Storybook sidebar name", "description is missing or too short", "W3C property link is missing", "Core examples section is missing", "Token reference section is missing", "authored demo is missing"]);
  });

  it("reports directly named values missing from an otherwise present Token reference", () => {
    expect(
      inspectRenderedStory({
        category: "layouts",
        property: "display",
        displayName: "display",
        html: completeHtml,
        hasDemo: true,
        referenceValues: ["display:block", "display:flex"],
        colorReference: false,
      }),
    ).toEqual(["Token reference is missing directly named values"]);
  });

  it("does not count visual-example markers as Token reference coverage", () => {
    expect(
      inspectRenderedStory({
        category: "layouts",
        property: "display",
        displayName: "display",
        html: completeHtml.replace("<article>", '<article data-token="display:flex">'),
        hasDemo: true,
        referenceValues: ["display:block", "display:flex"],
        colorReference: false,
      }),
    ).toEqual(["Token reference is missing directly named values"]);
  });

  it("requires background-color-style groups for palette properties", () => {
    expect(
      inspectRenderedStory({
        category: "typography",
        property: "text-color",
        displayName: "text-color",
        html: completeHtml.replaceAll("display", "text-color"),
        hasDemo: true,
        referenceValues: ["text-color:block"],
        colorReference: true,
      }),
    ).toEqual(["color Token reference is not grouped like background-color"]);
  });
});

describe("inspectRenderedCompanionStory", () => {
  const inspectIcons = (html) => inspectRenderedCompanionStory({ displayName: "lucide", html, profile: "icons", iconCollection });

  it("accepts an accessible complete icon resource browser without Core examples", () => {
    expect(inspectIcons(completeIconHtml)).toEqual([]);
  });

  it("rejects an icon browser without its collection root", () => {
    expect(inspectIcons(completeIconHtml.replace('data-icon-catalog="icon:lucide"', ""))).toContain("Icon catalog root is missing");
  });

  it("rejects missing or unnamed icon search inputs", () => {
    expect(inspectIcons(completeIconHtml.replace(/<input[^>]*\/>/, ""))).toContain("Accessible icon search is missing");
    expect(inspectIcons(completeIconHtml.replace('aria-label="Search icons in lucide"', 'aria-label=""'))).toContain("Accessible icon search is missing");
  });

  it("requires a named icon list and an accurate live count", () => {
    expect(inspectIcons(completeIconHtml.replace('aria-label="lucide icons"', ""))).toContain("Accessible icon list is missing");
    expect(inspectIcons(completeIconHtml.replace('aria-live="polite"', ""))).toContain("Live icon count is missing or inaccurate");
    expect(inspectIcons(completeIconHtml.replace("3 icons", "2 icons"))).toContain("Live icon count is missing or inaccurate");
  });

  it("rejects missing original icons or aliases even when the displayed count agrees", () => {
    for (const name of ["check", "home"]) {
      const missingEntry = completeIconHtml.replace(new RegExp(`<li><button[^>]*data-icon-cell="${name}"[^>]*><\\/button><\\/li>`), "").replace("3 icons", "2 icons");
      expect(inspectIcons(missingEntry)).toContain("Icon collection or alias coverage is incomplete");
    }
  });

  it("does not let duplicated icons substitute for a missing alias", () => {
    const duplicate = completeIconHtml.replace('data-icon-cell="home" aria-label="icon:lucide-home — alias of house"', 'data-icon-cell="house" aria-label="icon:lucide-house"');
    expect(inspectIcons(duplicate)).toContain("Icon collection or alias coverage is incomplete");
  });

  it("requires copy buttons to expose their actual class and alias names", () => {
    expect(inspectIcons(completeIconHtml.replace('aria-label="icon:lucide-house"', 'aria-label="Copy icon"'))).toContain("Icon class labels are incomplete");
    expect(inspectIcons(completeIconHtml.replace("icon:lucide-home — alias of house", "icon:lucide-home"))).toContain("Icon class labels are incomplete");
  });

  it("still checks icon titles, descriptions, learning links, and collection-specific requirements", () => {
    expect(inspectIcons(completeIconHtml.replace("<h1>lucide</h1>", "<h1>Icons</h1>"))).toContain("title does not match the Storybook sidebar name");
    expect(inspectIcons(completeIconHtml.replace(/<p>Browse[\s\S]*?<\/p>/, "<p>Short.</p>"))).toContain("description is missing or too short");
    expect(inspectIcons(completeIconHtml.replace("https://www.w3.org/TR/css-masking-1/", "https://example.com/"))).toContain("W3C learning link is missing");
    expect(inspectRenderedCompanionStory({ displayName: "lucide", html: completeIconHtml, profile: "icons", iconCollection, minimumMarkers: [{ marker: "data-icon-cell=", count: 4 }] })).toContain("learning categories are incomplete");
  });

  it("accepts a complete concept reference page", () => {
    expect(
      inspectRenderedCompanionStory({
        displayName: "responsive",
        html: completeHtml.replaceAll("display", "responsive"),
        profile: "reference",
      }),
    ).toEqual([]);
  });

  it("accepts a preview-only Core examples section when group explanations are optional", () => {
    const previewOnlyHtml = completeHtml.replace("<article><h3>Layout modes</h3><p>Compare block, flex, and grid layout behavior.</p></article>", '<article data-example-preview=""></article>');

    expect(
      inspectRenderedCompanionStory({
        displayName: "display",
        html: previewOnlyHtml,
        profile: "reference",
        requiresExplainedCoreGroups: false,
      }),
    ).toEqual([]);
  });

  it("still requires Core examples when only group explanations are optional", () => {
    const missingCoreHtml = completeHtml.replace(/<details data-examples-reference="open">[\s\S]*?<\/details>/, "");

    expect(
      inspectRenderedCompanionStory({
        displayName: "display",
        html: missingCoreHtml,
        profile: "reference",
        requiresExplainedCoreGroups: false,
      }),
    ).toEqual(["Core examples section is missing"]);
  });

  it("accepts a concept reference with inline examples", () => {
    const inlineHtml = completeHtml.replace('<details data-examples-reference="open">', "<section>").replace("</article></details>", "</article></section>");

    expect(
      inspectRenderedCompanionStory({
        displayName: "responsive",
        html: inlineHtml.replaceAll("display", "responsive"),
        profile: "reference",
        requiresCoreExamples: false,
      }),
    ).toEqual([]);
  });

  it("accepts an always-visible reference without collapsible chrome", () => {
    const visibleHtml = completeHtml.replace('data-examples-reference="open"', 'data-visible-examples=""').replace('data-token-reference="collapsed"', 'data-visible-reference=""');

    expect(
      inspectRenderedCompanionStory({
        displayName: "palette",
        html: visibleHtml.replaceAll("display", "palette"),
        profile: "reference",
        requiresCoreExamples: false,
        requiresTokenReference: false,
      }),
    ).toEqual([]);
  });

  it("reports missing concept learning structure", () => {
    expect(
      inspectRenderedCompanionStory({
        displayName: "installation",
        html: '<h1>Install TeaCSS</h1><p class="guide-lead">Short.</p>',
        profile: "guide",
        minimumSections: 4,
        minimumCodeSamples: 3,
      }),
    ).toEqual(["title does not match the Storybook sidebar name", "description is missing or too short", "W3C learning link is missing", "beginner guide steps are incomplete", "beginner code examples are incomplete"]);
  });

  it("reports an incomplete page-specific category review", () => {
    expect(
      inspectRenderedCompanionStory({
        displayName: "responsive",
        html: completeHtml.replaceAll("display", "responsive"),
        profile: "reference",
        requiredText: ["Container conditions"],
        minimumMarkers: [{ marker: "data-responsive-example-row", count: 8 }],
      }),
    ).toEqual(["learning categories are incomplete"]);
  });
});

describe("parseStoryExportNames", () => {
  it("discovers typed and inferred CSF story exports", () => {
    const source = `
      export default { title: "standard/example" };
      export const Typed: Story = {};
      export const Inferred = {};
    `;

    expect(parseStoryExportNames(source)).toEqual(["Typed", "Inferred"]);
  });

  it("includes renderable stories exposed through an export list", () => {
    const source = `
      const ReExported = {};
      export { ReExported };
    `;
    const module = { ReExported: { render() {} } };

    expect(storyExportNames(source, module)).toEqual(["ReExported"]);
  });
});
