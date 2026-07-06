import { describe, expect, it } from "bun:test";
import { createStandardStoryAudit, parseStandardStories, uniqueProperties } from "./audit-standard-stories.mjs";

describe("audit-standard-stories", () => {
  it("parses standardStory calls with and without authored demos", () => {
    const stories = parseStandardStories(`
      export const Width = standardStory("sizing", "width", WidthDemo);
      export const Height = standardStory("sizing", "height");
    `);

    expect(stories).toEqual([
      { category: "sizing", property: "width", demo: "WidthDemo" },
      { category: "sizing", property: "height", demo: null },
    ]);
  });

  it("keeps the first occurrence order for merged property pages", () => {
    const properties = uniqueProperties([
      { property: "width", prefixes: ["w"], values: ["1"] },
      { property: "width", prefixes: ["min-w"], values: ["1"] },
      { property: "height", prefixes: ["h"], values: ["1"] },
    ]);

    expect(properties).toEqual(["width", "height"]);
  });

  it("audits the current standard story surface", () => {
    const audit = createStandardStoryAudit();

    expect(audit.summary).toEqual({
      categories: 36,
      pages: 518,
      tokens: 22434,
      withDemo: 518,
      withoutDemo: 0,
      missingStories: 0,
      extraStories: 0,
      missingGeneratedRows: 0,
    });
    expect(audit.categorySummaries.some((summary) => summary.category === "anchors")).toEqual(false);
    expect(audit.pages.some((page) => page.category === "layouts" && page.property === "anchor-name")).toEqual(true);
  });
});
