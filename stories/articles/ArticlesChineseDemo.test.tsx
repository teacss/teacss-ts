import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const variants = ["hans", "hant"] as const;

function articles(html: string): string[] {
  return html
    .split("<article")
    .slice(1)
    .map((part) => `<article${part.slice(0, part.indexOf("</article>"))}`);
}

describe("Chinese article demos", () => {
  it("shows each script flat and turned, differing by one ordinary utility", () => {
    for (const variant of variants) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} />);

      expect(html.includes(`class="article:${variant}"`)).toEqual(true);
      expect(html.includes(`class="article:${variant} writing-mode:vertical-rl"`)).toEqual(true);
      // Two samples on the page, and no leaf of its own for the turned one.
      expect(articles(html).filter((article) => article.includes(`data-article-chinese="${variant}"`)).length).toEqual(2);
    }
  });

  it("leaves every descendant of both articles unclassed", () => {
    for (const variant of variants) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} />);
      const samples = articles(html).filter((article) => article.includes("data-article-template"));

      expect(samples.length).toEqual(2);
      for (const sample of samples) {
        const body = sample.slice(sample.indexOf(">") + 1);

        expect(body.includes("<h1>")).toEqual(true);
        expect(body.includes("<blockquote>")).toEqual(true);
        // Typography comes from the scope, so nothing inside carries a class.
        expect(body.includes("class=")).toEqual(false);
      }
    }
  });

  it("writes each script in its own characters, in both samples", () => {
    const passages = {
      hans: ["论语·学而篇第一", "「学而时习之，不亦说乎？"],
      hant: ["論語·學而篇第一", "「學而時習之，不亦說乎？"],
    } as const;

    for (const variant of variants) {
      const samples = articles(renderToStaticMarkup(<ArticlesChineseDemo variant={variant} />)).filter((article) => article.includes("data-article-template"));

      expect(samples.length).toEqual(2);
      // Asserted per sample: a page whose turned article fell back to the other
      // script would demonstrate nothing, and a whole-document check would pass.
      for (const sample of samples) for (const text of passages[variant]) expect(sample.includes(text)).toEqual(true);
    }
  });

  it("keeps the mixed digits that text-autospace has to separate from Han", () => {
    for (const variant of variants) {
      const html = renderToStaticMarkup(<ArticlesChineseDemo variant={variant} />);

      expect(html.split("前 551 年 9 月 28 日").length - 1).toEqual(2);
    }
  });
});
