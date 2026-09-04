import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { ruleGroups } from "../packages-presets/preset-standard/src/rules/index.ts";
import { categories } from "../stories/standard/_vocab/categories.ts";
import { parseDirectStandardStoryExports, parseStandardStories, parseStandardStoryExports } from "../stories/standard/_vocab/standardStorySource.ts";
import { createStandardStoryAudit, hasStandardStoryAuditFailures, uniqueProperties } from "./audit-standard-stories.mjs";

describe("audit-standard-stories", () => {
  it("keeps Storybook categories aligned with standard rule groups", () => {
    expect(Object.keys(categories).sort()).toEqual(ruleGroups.map(([name]) => name).sort());
  });

  it("parses standardStory calls with and without authored demos", () => {
    const stories = parseStandardStories(`
      export const Width = standardStory("sizing", "width", WidthDemo);
      export const Height = standardStory("sizing", "height");
      export const TextColor = standardStory('colors', 'text-color', TextColorDemo);
    `);

    expect(stories).toEqual([
      { category: "sizing", property: "width", demo: "WidthDemo" },
      { category: "sizing", property: "height", demo: null },
      { category: "colors", property: "text-color", demo: "TextColorDemo" },
    ]);
  });

  it("parses category-bound standard story factories", () => {
    const source = `
      const story = standardStories("sizing");
      export const Width: Story = story("width", WidthDemo);
      export const Height: Story = story("height");
      export const GridColumns: Story = {
        ...story("grid-columns", GridColumnsDemo),
        name: "grid-template-columns",
      };
    `;

    expect(parseStandardStoryExports(source)).toEqual([
      { exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" },
      { exportName: "Height", category: "sizing", property: "height", demo: null },
      { exportName: "GridColumns", category: "sizing", property: "grid-columns", demo: "GridColumnsDemo" },
    ]);
    expect(parseDirectStandardStoryExports(source)).toEqual([
      { exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" },
      { exportName: "Height", category: "sizing", property: "height", demo: null },
    ]);
  });

  it("maps direct and renamed story exports back to their vocabulary property", () => {
    const stories = parseStandardStoryExports(`
      export const Width: Story = standardStory("sizing", "width", WidthDemo);
      export const GridColumns: Story = {
        ...standardStory("grids", "grid-columns", GridColumnsDemo),
        name: "grid-template-columns",
      };
    `);

    expect(stories).toEqual([
      { exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" },
      { exportName: "GridColumns", category: "grids", property: "grid-columns", demo: "GridColumnsDemo" },
    ]);

    expect(
      parseDirectStandardStoryExports(`
        export const Width: Story = standardStory("sizing", "width", WidthDemo);
        export const GridColumns: Story = {
          ...standardStory("grids", "grid-columns", GridColumnsDemo),
          name: "grid-template-columns",
        };
      `),
    ).toEqual([{ exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" }]);
  });

  it("ignores standardStory examples inside comments and strings", () => {
    const source = `
      // export const CommentedLine = standardStory("sizing", "line-comment");
      /* export const CommentedBlock = standardStory("sizing", "block-comment"); */
      const example = 'standardStory("sizing", "string-example")';
      const Hidden = standardStory("sizing", "not-exported");
      export const Width: Story = standardStory("sizing", "width", WidthDemo);
    `;

    expect(parseStandardStories(source)).toEqual([{ category: "sizing", property: "width", demo: "WidthDemo" }]);
    expect(parseStandardStoryExports(source)).toEqual([{ exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" }]);
    expect(parseDirectStandardStoryExports(source)).toEqual([{ exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" }]);
  });

  it("parses standard story initializers wrapped by TypeScript operators", () => {
    const source = `
      export const Width = standardStory("sizing", "width", WidthDemo) satisfies Story;
      export const GridColumns = {
        ...standardStory("grids", "grid-columns", GridColumnsDemo),
        name: "grid-template-columns",
      } as Story;
    `;

    expect(parseStandardStoryExports(source)).toEqual([
      { exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" },
      { exportName: "GridColumns", category: "grids", property: "grid-columns", demo: "GridColumnsDemo" },
    ]);
    expect(parseDirectStandardStoryExports(source)).toEqual([{ exportName: "Width", category: "sizing", property: "width", demo: "WidthDemo" }]);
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
    const stories = parseStandardStories(readFileSync(new URL("../stories/standard/spacing/spacing.stories.tsx", import.meta.url), "utf8"));

    expect(properties[0]).toEqual("padding");
    expect(properties[1]).toEqual("margin");
    expect(properties[2]).toEqual("space");
    expect(properties[3]).toEqual("inset");

    expect(stories[0]).toEqual({ category: "spacing", property: "padding", demo: "PaddingDemo" });
    expect(stories[1]).toEqual({ category: "spacing", property: "margin", demo: "MarginDemo" });
    expect(stories[2]).toEqual({ category: "spacing", property: "space", demo: "SpaceDemo" });
    expect(stories[3]).toEqual({ category: "spacing", property: "inset", demo: "InsetDemo" });
  });

  it("keeps grid-template-areas before grid-template-columns in vocabulary and Storybook navigation", () => {
    const properties = uniqueProperties(categories.grids);
    const stories = parseStandardStories(readFileSync(new URL("../stories/standard/grids/grids.stories.tsx", import.meta.url), "utf8"));

    expect(properties[0]).toEqual("grid-areas");
    expect(properties[1]).toEqual("grid-columns");

    expect(stories[0]).toEqual({ category: "grids", property: "grid-areas", demo: "GridAreasDemo" });
    expect(stories[1]).toEqual({ category: "grids", property: "grid-columns", demo: "GridColumnsDemo" });
  });

  it("places visual surface groups immediately before containments in vocabulary and Storybook navigation", () => {
    const categoriesOrder = Object.keys(categories);
    const containmentsIndex = categoriesOrder.indexOf("containments");
    const storySource = readFileSync(new URL("../stories/standard/gradients/gradients.stories.tsx", import.meta.url), "utf8");
    const stories = parseStandardStories(storySource);

    expect(categoriesOrder.slice(containmentsIndex - 6, containmentsIndex + 1)).toEqual(["gradients", "backgrounds", "masking", "borders", "outlines", "dividers", "containments"]);

    expect(storySource).toContain("export const CommonGradient: Story");
    expect(storySource.indexOf("export const CommonGradient: Story")).toBeLessThan(storySource.indexOf("export const BackgroundGradient: Story"));
    expect(stories[0]).toEqual({ category: "gradients", property: "background-gradient", demo: "BackgroundGradientDemo" });
    expect(stories[1]).toEqual({ category: "gradients", property: "border-gradient", demo: "BorderGradientDemo" });
    expect(stories[2]).toEqual({ category: "gradients", property: "mask-gradient", demo: "MaskGradientDemo" });
    expect(stories[3]).toEqual({ category: "gradients", property: "mask-edges", demo: "MaskEdgesDemo" });
    expect(storySource.indexOf("export const BorderGradient: Story")).toBeLessThan(storySource.indexOf("export const MaskGradient: Story"));
    expect(stories.length).toEqual(4);
  });

  it("merges gap and rule axis variants into their parent Storybook pages", () => {
    const properties = uniqueProperties(categories.gutters);
    const storySource = readFileSync(new URL("../stories/standard/gutters/gutters.stories.tsx", import.meta.url), "utf8");
    const stories = parseStandardStories(storySource);

    expect(properties[0]).toEqual("gap");
    expect(properties[1]).toEqual("rule");
    expect(properties[2]).toEqual("rule-break");
    expect(properties[3]).toEqual("rule-color");
    expect(properties[4]).toEqual("rule-inset");
    expect(properties[5]).toEqual("rule-inset-cap");
    expect(properties[6]).toEqual("rule-inset-junction");
    expect(properties[7]).toEqual("rule-inset-start");
    expect(properties[8]).toEqual("rule-inset-end");
    expect(properties[9]).toEqual("rule-overlap");

    expect(stories[0]).toEqual({ category: "gutters", property: "gap", demo: "GapDemo" });
    expect(stories[1]).toEqual({ category: "gutters", property: "rule", demo: "RuleDemo" });
    expect(stories[2]).toEqual({ category: "gutters", property: "rule-break", demo: "RuleBreakDemo" });
    expect(stories[3]).toEqual({ category: "gutters", property: "rule-color", demo: "RuleColorDemo" });
    expect(stories[4]).toEqual({ category: "gutters", property: "rule-inset", demo: "RuleInsetDemo" });
    expect(stories[5]).toEqual({ category: "gutters", property: "rule-inset-cap", demo: "RuleInsetCapDemo" });
    expect(stories[6]).toEqual({ category: "gutters", property: "rule-inset-junction", demo: "RuleInsetJunctionDemo" });
    expect(stories[7]).toEqual({ category: "gutters", property: "rule-inset-start", demo: "RuleInsetStartDemo" });
    expect(stories[8]).toEqual({ category: "gutters", property: "rule-inset-end", demo: "RuleInsetEndDemo" });
    expect(stories[9]).toEqual({ category: "gutters", property: "rule-overlap", demo: "RuleOverlapDemo" });
    expect(storySource).not.toContain("RuleInsetCapStart");
    expect(storySource).not.toContain("RuleInsetCapEnd");
    expect(storySource).not.toContain("RuleInsetJunctionStart");
    expect(storySource).not.toContain("RuleInsetJunctionEnd");
    expect(storySource).not.toContain("export const ColumnGap");
    expect(storySource).not.toContain("export const RowGap");
    expect(storySource).not.toContain('standardStory("gutters", "column-gap"');
    expect(storySource).not.toContain('standardStory("gutters", "row-gap"');
    expect(storySource).not.toContain('standardStory("gutters", "column-rule"');
    expect(storySource).not.toContain('standardStory("gutters", "row-rule"');
  });

  it("keeps contain intrinsic pages named by emitted CSS properties", () => {
    const properties = uniqueProperties(categories.containments);
    const storySource = readFileSync(new URL("../stories/standard/containments/containments.stories.tsx", import.meta.url), "utf8");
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

  it("keeps timeline longhands while dropping timeline shorthand pages", () => {
    const properties = uniqueProperties(categories.scrolling);
    const stories = parseStandardStories(readFileSync(new URL("../stories/standard/scrolling/scrolling.stories.tsx", import.meta.url), "utf8"));

    expect(properties.includes("scroll-timeline")).toEqual(false);
    expect(properties.includes("view-timeline")).toEqual(false);
    expect(stories.some((story) => story.property === "scroll-timeline")).toEqual(false);
    expect(stories.some((story) => story.property === "view-timeline")).toEqual(false);
    expect(properties.includes("scroll-timeline-name")).toEqual(true);
    expect(properties.includes("scroll-timeline-axis")).toEqual(true);
    expect(properties.includes("view-timeline-name")).toEqual(true);
    expect(properties.includes("view-timeline-axis")).toEqual(true);
    expect(properties.includes("view-timeline-inset")).toEqual(true);
  });

  it("exposes the box-shadow whole-surface escape while keeping its longhands Planned", () => {
    const properties = uniqueProperties(categories.shadows);
    const stories = parseStandardStories(readFileSync(new URL("../stories/standard/shadows/shadows.stories.tsx", import.meta.url), "utf8"));

    expect(properties[0]).toEqual("shadow");
    expect(properties[1]).toEqual("shadow-color");
    expect(properties[2]).toEqual("shadow-outline-width");
    expect(properties[3]).toEqual("shadow-outline-color");
    expect(properties[4]).toEqual("shadow-outline-offset");
    expect(properties[5]).toEqual("shadow-outline-offset-color");
    expect(properties[6]).toEqual("inset-shadow");
    expect(properties[7]).toEqual("inset-shadow-color");
    expect(properties[8]).toEqual("inset-shadow-outline-width");
    expect(properties[9]).toEqual("inset-shadow-outline-color");
    expect(properties.includes("shadow-outline")).toEqual(false);
    expect(properties.includes("inset-shadow-outline")).toEqual(false);
    expect(properties.includes("boxrim")).toEqual(false);
    expect(properties.includes("boxrim-width")).toEqual(false);
    expect(properties.includes("boxrim-color")).toEqual(false);
    expect(properties.includes("boxrim-offset")).toEqual(false);
    expect(properties.includes("boxrim-offset-color")).toEqual(false);
    expect(properties.includes("i-boxrim")).toEqual(false);
    expect(properties.includes("i-boxrim-width")).toEqual(false);
    expect(properties.includes("i-boxrim-color")).toEqual(false);
    expect(properties.includes("i-shadow")).toEqual(false);
    expect(properties.includes("inset-boxrim")).toEqual(false);
    expect(properties.includes("i-shadow-outline")).toEqual(false);
    expect(properties.includes("ring")).toEqual(false);
    expect(properties.includes("ring-width")).toEqual(false);
    expect(properties.includes("ring-color")).toEqual(false);
    expect(properties.includes("i-ring")).toEqual(false);
    expect(properties.includes("i-ring-width")).toEqual(false);
    expect(properties.includes("i-ring-color")).toEqual(false);
    expect(properties.includes("inset-ring")).toEqual(false);
    expect(properties.includes("box-shadow")).toEqual(true);
    expect(properties.includes("box-shadow-offset")).toEqual(false);
    expect(properties.includes("box-shadow-blur")).toEqual(false);
    expect(properties.includes("box-shadow-spread")).toEqual(false);
    expect(properties.includes("box-shadow-position")).toEqual(false);
    expect(properties.includes("box-shadow-color")).toEqual(false);
    expect(stories[0]?.property).toEqual("shadow");
    expect(stories[1]?.property).toEqual("shadow-color");
    expect(stories[2]?.property).toEqual("shadow-outline-width");
    expect(stories[3]?.property).toEqual("shadow-outline-color");
    expect(stories[4]?.property).toEqual("shadow-outline-offset");
    expect(stories[5]?.property).toEqual("shadow-outline-offset-color");
    expect(stories[6]?.property).toEqual("inset-shadow");
    expect(stories[7]?.property).toEqual("inset-shadow-color");
    expect(stories[8]?.property).toEqual("inset-shadow-outline-width");
    expect(stories[9]?.property).toEqual("inset-shadow-outline-color");
    expect(stories.some((story) => story.property === "shadow-outline")).toEqual(false);
    expect(stories.some((story) => story.property === "inset-shadow-outline")).toEqual(false);
    expect(stories.some((story) => story.property === "boxrim")).toEqual(false);
    expect(stories.some((story) => story.property === "boxrim-width")).toEqual(false);
    expect(stories.some((story) => story.property === "boxrim-color")).toEqual(false);
    expect(stories.some((story) => story.property === "boxrim-offset")).toEqual(false);
    expect(stories.some((story) => story.property === "boxrim-offset-color")).toEqual(false);
    expect(stories.some((story) => story.property === "i-boxrim")).toEqual(false);
    expect(stories.some((story) => story.property === "i-boxrim-width")).toEqual(false);
    expect(stories.some((story) => story.property === "i-boxrim-color")).toEqual(false);
    expect(stories.some((story) => story.property === "i-shadow")).toEqual(false);
    expect(stories.some((story) => story.property === "inset-boxrim")).toEqual(false);
    expect(stories.some((story) => story.property === "i-shadow-outline")).toEqual(false);
    expect(stories.some((story) => story.property === "ring")).toEqual(false);
    expect(stories.some((story) => story.property === "ring-width")).toEqual(false);
    expect(stories.some((story) => story.property === "ring-color")).toEqual(false);
    expect(stories.some((story) => story.property === "i-ring")).toEqual(false);
    expect(stories.some((story) => story.property === "i-ring-width")).toEqual(false);
    expect(stories.some((story) => story.property === "i-ring-color")).toEqual(false);
    expect(stories.some((story) => story.property === "inset-ring")).toEqual(false);
    expect(stories.some((story) => story.property === "box-shadow")).toEqual(true);
    expect(stories.some((story) => story.property === "box-shadow-offset")).toEqual(false);
    expect(stories.some((story) => story.property === "box-shadow-blur")).toEqual(false);
    expect(stories.some((story) => story.property === "box-shadow-spread")).toEqual(false);
    expect(stories.some((story) => story.property === "box-shadow-position")).toEqual(false);
    expect(stories.some((story) => story.property === "box-shadow-color")).toEqual(false);
  });

  it("audits the current standard story surface", () => {
    const audit = createStandardStoryAudit();

    // The failure counters and full-coverage relations are the signal here; exact
    // category/page/token totals churn with every vocabulary change and are already
    // pinned by the gen-vocab golden hash test.
    expect(audit.summary.pages > 0).toEqual(true);
    expect(audit.summary.withDemo).toEqual(audit.summary.pages);
    expect(audit.summary.withoutDemo).toEqual(0);
    expect(audit.summary.missingStories).toEqual(0);
    expect(audit.summary.extraStories).toEqual(0);
    expect(audit.summary.missingGeneratedRows).toEqual(0);
    expect(audit.categorySummaries.some((summary) => summary.category === "anchors")).toEqual(false);
    expect(audit.pages.some((page) => page.category === "layouts" && page.property === "anchor-name")).toEqual(true);
    expect(audit.pages.some((page) => page.category === "layouts" && page.property === "position-try")).toEqual(true);
    expect(audit.pages.some((page) => page.category === "animations" && page.property === "keyframes")).toEqual(false);
    expect(audit.pages.some((page) => page.category === "animations" && page.property === "animation-name")).toEqual(true);
  });

  it("treats structural story gaps as audit failures", () => {
    const audit = createStandardStoryAudit();

    expect(hasStandardStoryAuditFailures(audit)).toEqual(false);
    expect(hasStandardStoryAuditFailures({ ...audit, summary: { ...audit.summary, missingStories: 1 } })).toEqual(true);
    expect(hasStandardStoryAuditFailures({ ...audit, summary: { ...audit.summary, withoutDemo: 1 } })).toEqual(true);
  });
});
