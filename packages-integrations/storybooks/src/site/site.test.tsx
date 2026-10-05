import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "../testing";
import { VariantGrid } from "../VariantGrid";
import { sectionForTitle } from "./navigation";
import { SiteFrame } from "./SiteFrame";
import { StoryLink } from "./StoryLink";

describe("documentation site navigation", () => {
  it("recognizes only the four complete Storybook root names", () => {
    expect(sectionForTitle("standard/sizing")?.title).toBe("Standard");
    expect(sectionForTitle("official/components")?.title).toBe("Official");
    expect(sectionForTitle("standard-extra/sizing")).toBeUndefined();
  });

  it("keeps a real manager link for standalone previews and new tabs", () => {
    const html = renderStoryNode(<StoryLink storyId="standard-sizing--width">Width</StoryLink>);
    expect(html).toContain('href="./?path=/story/standard-sizing--width"');
    expect(html).toContain('target="_top"');
    expect(html).toContain(">Width</a>");
  });

  it("preserves the current appearance and palettes in links opened without the manager channel", () => {
    const html = renderStoryNode(
      <SiteFrame id="concepts-syntax--syntax" title="concepts/syntax" name="syntax" globals={{ theme: "dark", primary: "blue", neutral: "sage" }}>
        <StoryLink storyId="standard-sizing--width">Width</StoryLink>
      </SiteFrame>,
    );
    const href = html.match(/href="([^"]+)" target="_top">Width<\/a>/)?.[1]?.replaceAll("&amp;", "&");
    const url = new URL(href ?? "", "https://example.com/library/iframe.html");
    expect(url.pathname).toBe("/library/");
    expect(url.searchParams.get("path")).toBe("/story/standard-sizing--width");
    expect(url.searchParams.get("globals")).toBe("theme:dark;primary:blue;neutral:sage");
  });

  it("does not forward unsupported or malformed global values into fallback links", () => {
    const html = renderStoryNode(
      <SiteFrame id="concepts-syntax--syntax" title="concepts/syntax" name="syntax" globals={{ theme: "dark;primary:red", primary: { value: "blue" }, neutral: "slate" }}>
        <StoryLink storyId="standard-sizing--width">Width</StoryLink>
      </SiteFrame>,
    );
    const href = html.match(/href="([^"]+)" target="_top">Width<\/a>/)?.[1]?.replaceAll("&amp;", "&");
    const url = new URL(href ?? "", "https://example.com/library/iframe.html");
    expect(url.searchParams.get("globals")).toBe("neutral:slate");
  });

  it("gives an Official story its visible name without adding another heading", () => {
    const html = renderStoryNode(
      <SiteFrame id="official-components--card" title="official/components" name="card">
        <VariantGrid rows={[{ label: "Structure", specimens: [] }]} />
      </SiteFrame>,
    );
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(">card</h1>");
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).not.toContain("Shortcut specimens");
  });

  it("links an interior Concepts page to the adjacent pages", () => {
    const html = renderStoryNode(
      <SiteFrame id="concepts-syntax--syntax" title="concepts/syntax" name="syntax">
        <h1>syntax</h1>
      </SiteFrame>,
    );
    expect(html).toContain('aria-label="Continue learning"');
    expect(html).toContain("← introduce");
    expect(html).toContain("palette →");
    expect(html).toContain('href="./?path=/story/concepts-palette--palette"');
  });

  it("does not invent a next page after the last Concepts page", () => {
    const html = renderStoryNode(
      <SiteFrame id="concepts-classes--classes-story" title="concepts/classes" name="classes">
        <h1>classes</h1>
      </SiteFrame>,
    );
    expect(html).toContain("← editors");
    expect(html).not.toContain(">Next</span>");
  });
});
