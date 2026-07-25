import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticlesDemo } from "./ArticlesDemo";

describe("ArticlesDemo", () => {
  it("keeps Core examples focused on one editorial article template", () => {
    const html = renderToStaticMarkup(<ArticlesDemo />);

    expect(html.includes(">article</h2>")).toEqual(true);
    expect(html.includes('data-article-template=""')).toEqual(true);
    expect(html.includes('<article data-article-template="" class="article:base">')).toEqual(true);
    expect(html.includes('data-demo-section-row=""')).toEqual(false);
    expect(html.includes("A compact, ready-to-adapt long-form layout built from semantic HTML.")).toEqual(false);
    expect(html.includes("data-article-target")).toEqual(false);
    expect(html.includes("data-teacss-article-exclude")).toEqual(false);
    expect(html.includes("<video")).toEqual(false);
    expect(html.includes("<table")).toEqual(false);
  });

  it("keeps representative semantic content in the article template", () => {
    const html = renderToStaticMarkup(<ArticlesDemo />);

    expect(html.includes("<h1")).toEqual(true);
    expect(html.includes("<h2")).toEqual(true);
    expect(html.includes("<blockquote")).toEqual(true);
    expect(html.includes("<figure")).toEqual(true);
    expect(html.includes("<ul")).toEqual(true);
    expect(html.includes("<pre")).toEqual(true);
  });
});
