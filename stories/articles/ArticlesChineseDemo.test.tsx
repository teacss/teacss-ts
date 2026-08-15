import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const pages = [
  { variant: "hans", vertical: false, className: "article:hans" },
  { variant: "hant", vertical: false, className: "article:hant" },
  { variant: "hant", vertical: true, className: "article:hant writing-mode:vertical-rl" },
] as const;

describe("Chinese article demos", () => {
  it("sets script from the variant and direction from an ordinary utility", () => {
    for (const { variant, vertical, className } of pages) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} vertical={vertical} />);

      expect(html.includes(`class="${className}"`)).toEqual(true);
    }
  });

  it("leaves every descendant of the article unclassed", () => {
    for (const { variant, vertical } of pages) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} vertical={vertical} />);
      const article = html.slice(html.indexOf("<article"));
      const body = article.slice(article.indexOf(">") + 1, article.indexOf("</article>"));

      expect(body.includes("<h1>")).toEqual(true);
      expect(body.includes("<blockquote>")).toEqual(true);
      // Typography comes from the scope, so nothing inside carries a class.
      expect(body.includes("class=")).toEqual(false);
    }
  });

  it("writes each script in its own characters", () => {
    const simplified = renderToStaticMarkup(<ArticlesChineseDemo variant="hans" />);
    const traditional = renderToStaticMarkup(<ArticlesChineseDemo variant="hant" />);

    // A traditional page showing simplified glyphs would demonstrate nothing.
    expect(simplified.includes("论语·学而篇第一")).toEqual(true);
    expect(traditional.includes("論語·學而篇第一")).toEqual(true);
    expect(simplified.includes("「学而时习之，不亦说乎？")).toEqual(true);
    expect(traditional.includes("「學而時習之，不亦說乎？")).toEqual(true);
  });

  it("keeps the mixed digits that text-autospace has to separate from Han", () => {
    for (const { variant, vertical } of pages) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} vertical={vertical} />);

      expect(html.includes("前 551 年 9 月 28 日")).toEqual(true);
    }
  });
});
