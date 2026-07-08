import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { categories } from "../stories/_vocab/categories.ts";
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

  it("keeps spacing space before inset in vocabulary and Storybook navigation", () => {
    const properties = uniqueProperties(categories.spacing);
    const stories = parseStandardStories(readFileSync(new URL("../stories/spacing/spacing.stories.tsx", import.meta.url), "utf8"));

    expect(properties[0]).toEqual("padding");
    expect(properties[1]).toEqual("margin");
    expect(properties[2]).toEqual("space");
    expect(properties[3]).toEqual("inset");

    expect(stories[0]).toEqual({ category: "spacing", property: "padding", demo: "PaddingDemo" });
    expect(stories[1]).toEqual({ category: "spacing", property: "margin", demo: "MarginDemo" });
    expect(stories[2]).toEqual({ category: "spacing", property: "space", demo: "SpaceDemo" });
    expect(stories[3]).toEqual({ category: "spacing", property: "inset", demo: "InsetDemo" });
  });

  it("keeps gradients before backgrounds in vocabulary and Storybook navigation", () => {
    const categoriesOrder = Object.keys(categories);
    const stories = parseStandardStories(readFileSync(new URL("../stories/gradients/gradients.stories.tsx", import.meta.url), "utf8"));

    expect(categoriesOrder[20]).toEqual("gradients");
    expect(categoriesOrder[21]).toEqual("backgrounds");
    expect(categoriesOrder[22]).toEqual("borders");

    expect(stories[0]).toEqual({ category: "gradients", property: "bg-linear", demo: "BgLinearDemo" });
    expect(stories[5]).toEqual({ category: "gradients", property: "bg-to", demo: "BgToDemo" });
    expect(stories[6]).toEqual({ category: "gradients", property: "border-linear", demo: "BorderLinearDemo" });
    expect(stories[11]).toEqual({ category: "gradients", property: "border-to", demo: "BorderToDemo" });
  });

  it("keeps column-gap and row-gap merged into the gap gutters page", () => {
    const properties = uniqueProperties(categories.gutters);
    const storySource = readFileSync(new URL("../stories/gutters/gutters.stories.tsx", import.meta.url), "utf8");
    const stories = parseStandardStories(storySource);

    expect(properties[0]).toEqual("gap");
    expect(properties[1]).toEqual("rule");
    expect(properties.includes("column-gap")).toEqual(false);
    expect(properties.includes("row-gap")).toEqual(false);
    expect(properties.includes("column-rule")).toEqual(false);
    expect(properties.includes("row-rule")).toEqual(false);

    expect(stories[0]).toEqual({ category: "gutters", property: "gap", demo: "GapDemo" });
    expect(stories[1]).toEqual({ category: "gutters", property: "rule", demo: "RuleDemo" });
    expect(stories.some((story) => story.property === "column-gap")).toEqual(false);
    expect(stories.some((story) => story.property === "row-gap")).toEqual(false);
    expect(stories.some((story) => story.property === "column-rule")).toEqual(false);
    expect(stories.some((story) => story.property === "row-rule")).toEqual(false);
    expect(storySource).not.toContain("export const ColumnGap");
    expect(storySource).not.toContain("export const RowGap");
    expect(storySource).not.toContain('standardStory("gutters", "column-gap"');
    expect(storySource).not.toContain('standardStory("gutters", "row-gap"');
  });

  it("keeps contain intrinsic pages named by emitted CSS properties", () => {
    const properties = uniqueProperties(categories.containments);
    const storySource = readFileSync(new URL("../stories/containments/containments.stories.tsx", import.meta.url), "utf8");
    const stories = parseStandardStories(storySource);

    expect(properties[4]).toEqual("contain-intrinsic-width");
    expect(properties[5]).toEqual("contain-intrinsic-height");
    expect(properties[6]).toEqual("contain-intrinsic-block-size");
    expect(properties[7]).toEqual("contain-intrinsic-inline-size");

    expect(stories[4]).toEqual({ category: "containments", property: "contain-intrinsic-width", demo: "ContainIntrinsicWidthDemo" });
    expect(stories[5]).toEqual({ category: "containments", property: "contain-intrinsic-height", demo: "ContainIntrinsicHeightDemo" });
    expect(stories[6]).toEqual({ category: "containments", property: "contain-intrinsic-block-size", demo: "ContainIntrinsicBlockSizeDemo" });
    expect(stories[7]).toEqual({ category: "containments", property: "contain-intrinsic-inline-size", demo: "ContainIntrinsicInlineSizeDemo" });
  });

  it("audits the current standard story surface", () => {
    const audit = createStandardStoryAudit();

    expect(audit.summary).toEqual({
      categories: 37,
      pages: 507,
      tokens: 22903,
      withDemo: 507,
      withoutDemo: 0,
      missingStories: 0,
      extraStories: 0,
      missingGeneratedRows: 0,
    });
    expect(audit.categorySummaries.some((summary) => summary.category === "anchors")).toEqual(false);
    expect(audit.pages.some((page) => page.category === "layouts" && page.property === "anchor-name")).toEqual(true);
    expect(audit.pages.some((page) => page.category === "layouts" && page.property === "position-try")).toEqual(true);
  });
});
