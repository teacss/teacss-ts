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
    expect(html.includes("grid-columns:[repeat(6,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(3,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(2,minmax(0,1fr))]@max-[720px]")).toEqual(true);
    expect(html.includes("text-color:$syntax-property-color")).toEqual(true);
    expect(html.includes("anchor-name:--rule-token anchor-scope:--rule-token")).toEqual(true);
    expect(html.includes("rg-card material-tooltip text-color:neutral-950 position-anchor:--rule-token")).toEqual(true);
    expect(html.includes("text-color:neutral-950")).toEqual(true);
    expect(html.includes('aria-label="Token reference groups"')).toEqual(true);
    expect(html.includes('type="search"')).toEqual(false);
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
    expect(html).toContain(">padding</h4>");
    expect(html).toContain(">padding-top</h4>");
    expect(html).toContain('id="rr-spacing-test-0-0-0"');
    expect(html).toContain('id="rr-spacing-test-0-1-0"');
    expect(html).toContain("2 tokens.");
    expect(tokenListCount(html)).toEqual(2);
  });

  it("shows palette family names while keeping every palette token and tooltip", () => {
    const rows = [
      { className: "text-color:primary-100", css: "color:var(--color-primary-100);", guidance: "Uses the primary surface." },
      { className: "text-color:primary-950", css: "color:var(--color-primary-950);", guidance: "Uses primary text." },
    ];
    const html = renderToStaticMarkup(<RuleReferenceSection groups={[{ title: "primary", dataValue: "primary", hideTitle: true, rows, tokenColumns: 6 }]} anchorPrefix="palette-test" />);

    expect(html).toContain(">primary</h3>");
    expect(html.match(/data-token=/g)?.length).toEqual(rows.length);
    expect(html).toContain('aria-describedby="rr-palette-test-0-0"');
    expect(html).toContain('aria-describedby="rr-palette-test-0-1"');
  });

  it("offers labelled search for long references without reducing the default vocabulary", () => {
    const rows = Array.from({ length: 48 }, (_, index) => ({ className: `z-index:${index}`, css: `z-index:${index};`, guidance: `Uses stacking level ${index}.` }));
    const html = renderToStaticMarkup(<RuleReferenceSection groups={[{ title: "Supported forms", dataValue: "supported-forms", rows }]} anchorPrefix="search-test" />);

    expect(html).toContain("Search tokens<input");
    expect(html).toContain('type="search"');
    expect(html).toContain('role="status" aria-live="polite"');
    expect(html).toContain("48 tokens.");
    expect(html.match(/data-token=/g)?.length).toEqual(rows.length);
    expect(html).toContain('id="rr-search-test-0-47"');
  });

  it("guards scoped anchor positioning and honors keyboard dismissal", () => {
    const css = readFileSync(new URL("../../../../.storybook/preview.css", import.meta.url), "utf8");

    expect(css.includes("@supports (anchor-name: --x) and (anchor-scope: --x) and (position-anchor: --x)")).toEqual(true);
    expect(css.includes('.rg-token:not([data-dismissed="true"]):focus .rg-card')).toEqual(true);
    expect(css.includes('.rg-token:not([data-dismissed="true"]):focus-visible .rg-card')).toEqual(true);
  });
});
