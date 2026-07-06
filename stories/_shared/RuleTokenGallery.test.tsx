import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { type RuleReferenceGroup, RuleReferenceSection } from "./RuleTokenGallery";

function tokenListCount(html: string) {
  return html.match(/class="[^"]*\brr-token-list\b[^"]*"/g)?.length;
}

describe("RuleReferenceSection", () => {
  it("renders subgrouped reference rows as separate token lists", () => {
    const groups: RuleReferenceGroup[] = [
      {
        title: "Theme tokens",
        rows: [],
        sections: [
          {
            title: "padding",
            rows: [{ className: "p:1x", css: "padding:var(--spacing-1x);", guidance: "Uses the spacing token." }],
          },
          {
            title: "padding-top",
            rows: [{ className: "p-t:1x", css: "padding-top:var(--spacing-1x);", guidance: "Uses the top spacing token." }],
          },
        ],
      },
    ];

    const html = renderToStaticMarkup(<RuleReferenceSection groups={groups} anchorPrefix="spacing-test" groupDataAttribute="data-family" />);

    expect(html).toContain('data-reference-subgroup="padding"');
    expect(html).toContain('data-reference-subgroup="padding-top"');
    expect(tokenListCount(html)).toEqual(2);
  });

  it("omits reference preview labels from the rendered output", () => {
    const groups: RuleReferenceGroup[] = [
      {
        title: "Theme tokens",
        preview: <code>theme-preview</code>,
        rows: [],
        sections: [
          {
            title: "padding",
            rows: [{ className: "p:1x", css: "padding:var(--spacing-1x);", guidance: "Uses the spacing token." }],
          },
        ],
      },
    ];

    const html = renderToStaticMarkup(<RuleReferenceSection groups={groups} anchorPrefix="spacing-test" groupDataAttribute="data-family" />);

    expect(html.includes('data-reference-preview=""')).toEqual(false);
    expect(html.includes("theme-preview")).toEqual(false);
  });
});
