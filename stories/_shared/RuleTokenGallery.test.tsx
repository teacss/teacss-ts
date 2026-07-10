import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { type RuleReferenceGroup, RuleReferenceSection } from "./RuleTokenGallery";

function tokenListCount(html: string) {
  return html.match(/class="[^"]*\brr-token-list\b[^"]*"/g)?.length;
}

describe("RuleReferenceSection", () => {
  it("keeps flexible and fixed-column token lists separated by explicit layout gaps", () => {
    const groups: RuleReferenceGroup[] = [
      {
        title: "CSS keywords",
        rows: [
          { className: "bg-repeat:repeat", css: "background-repeat:repeat;", guidance: "Repeats the image." },
          { className: "bg-repeat:no-repeat", css: "background-repeat:no-repeat;", guidance: "Draws the image once." },
        ],
      },
      {
        title: "Theme tokens",
        rows: [{ className: "text-color:red-500", css: "color:var(--color-red-500);", guidance: "Uses red 500." }],
        tokenColumns: 6,
      },
    ];

    const html = renderToStaticMarkup(<RuleReferenceSection groups={groups} anchorPrefix="layout-test" />);

    expect(html).toContain(".rr-token-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px 18px;");
    expect(html).toContain(".rr-token-list[data-token-columns] {\n  display: grid;");
  });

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
});
