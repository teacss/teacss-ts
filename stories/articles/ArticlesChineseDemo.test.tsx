import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";
import { ArticlesVerticalDemo } from "./ArticlesVerticalDemo";

describe("Chinese article demos", () => {
  it("sets both directions from the article scope alone", () => {
    const horizontal = renderToStaticMarkup(<ArticlesChineseDemo />);
    const vertical = renderToStaticMarkup(<ArticlesVerticalDemo />);

    expect(horizontal.includes('class="article:zh max-inline-size:60ch m-a:auto"')).toEqual(true);
    // The vertical variant carries flow direction and column height itself.
    expect(vertical.includes('class="article:zh-vertical"')).toEqual(true);
  });

  it("leaves every descendant of the article unclassed", () => {
    for (const html of [renderToStaticMarkup(<ArticlesChineseDemo />), renderToStaticMarkup(<ArticlesVerticalDemo />)]) {
      const article = html.slice(html.indexOf("<article"));
      const body = article.slice(article.indexOf(">") + 1, article.indexOf("</article>"));

      expect(body.includes("<h1>")).toEqual(true);
      expect(body.includes("<blockquote>")).toEqual(true);
      // Typography comes from the scope, so nothing inside carries a class.
      expect(body.includes("class=")).toEqual(false);
    }
  });

  it("shows the same passage in both directions", () => {
    const horizontal = renderToStaticMarkup(<ArticlesChineseDemo />);
    const vertical = renderToStaticMarkup(<ArticlesVerticalDemo />);

    for (const html of [horizontal, vertical]) {
      expect(html.includes("论语·学而篇第一")).toEqual(true);
      // Corner brackets are what text-spacing-trim has to squeeze.
      expect(html.includes("「学而时习之，不亦说乎？")).toEqual(true);
      // Mixed digits are what text-autospace has to separate from Han.
      expect(html.includes("前 551 年 9 月 28 日")).toEqual(true);
    }
  });
});
