import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { ProseDemo } from "./ProseDemo";

describe("ProseDemo", () => {
  it("bounds decorative inline padding by the available reading width", () => {
    const html = renderStoryNode(<ProseDemo />);
    expect(html.includes("p-y:4x p-x:[min(1rem,4%)]")).toEqual(true);
  });

  it("names the independently scrollable code example", () => {
    const html = renderStoryNode(<ProseDemo />);
    expect(html.includes('<pre aria-label="Article markup example"')).toEqual(true);
    expect(html.includes('role="region" tabindex="0"')).toEqual(true);
  });

  it("uses semantic secondary text for figure and table captions", () => {
    const html = renderStoryNode(<ProseDemo />);
    expect(html.includes('<figcaption class="text-color:neutral-900">')).toEqual(true);
    expect(html.includes('<caption class="text-color:neutral-900">')).toEqual(true);
  });

  it("keeps Core examples focused on one editorial article template", () => {
    const html = renderStoryNode(<ProseDemo />);

    expect(html.includes(">Complete semantic content</h1>")).toEqual(true);
    expect(html.includes('data-article-template=""')).toEqual(true);
    expect(html.includes('<article data-article-template="" class="article border-color:neutral-500@_:is(hr,th,td,blockquote)">')).toEqual(true);
    expect(html.includes('data-demo-section-row=""')).toEqual(false);
    expect(html.includes("A compact, ready-to-adapt long-form layout built from semantic HTML.")).toEqual(false);
    expect(html.includes("data-article-target")).toEqual(false);
    expect(html.includes("data-teacss-article-exclude")).toEqual(true);
    expect(html.includes("<video")).toEqual(true);
    expect(html.includes("<table")).toEqual(true);
  });

  it("keeps representative semantic content in the article template", () => {
    const html = renderStoryNode(<ProseDemo />);

    expect(html.includes("<h1")).toEqual(true);
    expect(html.includes("<h2")).toEqual(true);
    expect(html.includes("<h3")).toEqual(true);
    expect(html.includes("<h4")).toEqual(true);
    expect(html.includes("<h5")).toEqual(true);
    expect(html.includes("<h6")).toEqual(true);
    expect(html.includes("<dl")).toEqual(true);
    expect(html.includes("<caption")).toEqual(true);
    expect(html.includes("<blockquote")).toEqual(true);
    expect(html.includes("<figure")).toEqual(true);
    expect(html.includes("<ul")).toEqual(true);
    expect(html.includes("<pre")).toEqual(true);
  });
});
