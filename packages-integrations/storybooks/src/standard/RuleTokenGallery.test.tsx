import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { type RuleReferenceGroup, RuleReferenceSection } from "./RuleTokenGallery";

function tokenListCount(html: string) {
  return html.match(/class="[^"]*\brr-token-list\b[^"]*"/g)?.length;
}

describe("RuleReferenceSection", () => {
  it("uses TeaCSS utilities for flexible and fixed-column token lists", () => {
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
      {
        title: "Three-column values",
        rows: [{ className: "border-spacing:1x", css: "border-spacing:var(--spacing-1x);", guidance: "Uses one spacing step." }],
        tokenColumns: 3,
      },
    ];

    const html = renderToStaticMarkup(<RuleReferenceSection groups={groups} anchorPrefix="layout-test" />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[repeat(6,max-content)]")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(3,max-content)]")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(2,minmax(0,max-content))]@max-[720px]")).toEqual(true);
    expect(html.includes("text-color:$syntax-property-color")).toEqual(true);
    expect(html.includes("anchor-name:--rule-token anchor-scope:--rule-token")).toEqual(true);
    expect(html.includes("rg-card position-anchor:--rule-token")).toEqual(true);
    expect(html.includes("text-color:[color-mix(in_oklab,currentColor_68%,transparent)]")).toEqual(true);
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

  it("guards scoped anchor positioning and honors keyboard dismissal", () => {
    const css = readFileSync(new URL("../../../../.storybook/preview.css", import.meta.url), "utf8");

    expect(css.includes("@supports (anchor-name: --x) and (anchor-scope: --x) and (position-anchor: --x)")).toEqual(true);
    expect(css.includes('.rg-token:not([data-dismissed="true"]):focus .rg-card')).toEqual(true);
    expect(css.includes('.rg-token:not([data-dismissed="true"]):focus-visible .rg-card')).toEqual(true);
  });
});
