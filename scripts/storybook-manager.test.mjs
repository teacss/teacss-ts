import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { categories } from "../stories/_vocab/categories.ts";

describe("Storybook manager config", () => {
  it("uses a compact global sidebar width", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(/layout:\s*\{\s*navSize:\s*220\b/.test(source)).toEqual(true);
  });

  it("disables the addon panel and its toolbar entry", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(/layout:\s*\{\s*navSize:\s*220,\s*showPanel:\s*false/.test(source)).toEqual(true);
    expect(/layoutCustomisations:\s*\{\s*showPanel:\s*\(\)\s*=>\s*false/.test(source)).toEqual(true);
    expect(/toolbar:\s*\{\s*addons:\s*\{\s*hidden:\s*true/.test(source)).toEqual(true);
  });

  it("labels the built-in zoom popover for assistive technology", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const runtime = readFileSync("node_modules/storybook/dist/manager/runtime.js", "utf8");
    const zoomStart = runtime.indexOf("Zoom2 = memo");
    const zoomPopover = runtime.slice(zoomStart, zoomStart + 1_000);

    expect(manifest.patchedDependencies?.["storybook@10.5.4"]).toEqual("patches/storybook@10.5.4.patch");
    expect(zoomStart > -1).toEqual(true);
    expect(zoomPopover).toContain('ariaLabel: "Change zoom level"');
  });

  it("keeps the Storybook toolchain on compatible patched dependency versions", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.overrides?.["@storybook/react"]).toEqual("10.5.4");
    expect(manifest.overrides?.esbuild).toEqual("0.28.1");
    expect(manifest.overrides?.storybook).toEqual("10.5.4");
  });
});

describe("Storybook preview config", () => {
  it("keeps manager-only panel layout out of preview parameters", () => {
    const source = readFileSync(".storybook/preview.tsx", "utf8");

    expect(source.includes("rightPanelWidth")).toEqual(false);
    expect(source.includes("panelPosition")).toEqual(false);
  });

  it("loads only canonical TSX story files", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('stories: ["../stories/**/*.stories.tsx"]');
    expect(source).toContain("test: /\\.stories\\.tsx$/");
  });

  it("loads the teacss entry from source while resolving its built runtime dependencies", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('teacss$: fileURLToPath(new URL("../packages-integrations/teacss/src/index.ts"');
    expect(source).toContain('"@teacss/classes$": fileURLToPath(new URL("../packages-engine/classes/dist/index.js"');
    expect(source).toContain('"@teacss/preset-icons/merge$": fileURLToPath(new URL("../packages-presets/preset-icons/dist/merge.js"');
    expect(source).toContain('"@teacss/preset-standard/merge$": fileURLToPath(new URL("../packages-presets/preset-standard/dist/merge.js"');
  });

  it("resolves story constants from source across workspace package rebuilds", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('"@teacss/rule-helpers/constants$": fileURLToPath(new URL("../packages-engine/rule-helpers/src/constants.ts"');
  });

  it("indexes standard sidebar stories with property-only names", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain("[story.exportName, story.property]");
    expect(source).not.toContain("storyDisplayName");
  });

  it("ships bundled font licenses with the static Storybook artifact", () => {
    const mainSource = readFileSync(".storybook/main.ts", "utf8");

    expect(mainSource).toContain('../stories/fonts/fixtures/licenses", to: "/font-fixture-licenses"');
  });

  it("runs structural and learning audits before building Storybook", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const command = manifest.scripts["docs:build"];

    expect(command).toContain("bun run audit:stories");
    expect(command).toContain("bun run audit:learning");
    expect(command.endsWith("bunx --bun storybook build --disable-telemetry")).toEqual(true);
  });

  it("routes docs package builds through the refresh-aware root build", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const buildSource = readFileSync("scripts/build.mjs", "utf8");
    const buildStart = buildSource.indexOf('spawnSync("bunx"');
    const buildFailure = buildSource.indexOf("if (result.status !== 0)");
    const entryRefresh = buildSource.indexOf("utimesSync(");

    expect(manifest.scripts["build:docs"]).toEqual("node scripts/build.mjs --projects=@teacss/rsbuild");
    expect(buildSource).toContain("...process.argv.slice(2)");
    expect(buildSource).toContain("index.css");
    expect(buildFailure > buildStart).toEqual(true);
    expect(entryRefresh > buildFailure).toEqual(true);
  });

  it("places visual surface groups immediately before containments in the standard sidebar", () => {
    const source = readFileSync(".storybook/preview.tsx", "utf8");

    expect(/"gradients",\s*"backgrounds",\s*"masking",\s*"borders",\s*"outlines",\s*"dividers",\s*"containments"/.test(source)).toEqual(true);
  });

  it("keeps articles after standard as a top-level root, one leaf per variant", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const storySource = readFileSync("stories/articles/articles.stories.tsx", "utf8");
    const chineseStorySource = readFileSync("stories/articles/hans.stories.tsx", "utf8");
    const traditionalStorySource = readFileSync("stories/articles/hant.stories.tsx", "utf8");
    const chineseDemoSource = readFileSync("stories/articles/ArticlesChineseDemo.tsx", "utf8");
    const learningAuditSource = readFileSync("scripts/audit-story-learning.mjs", "utf8");

    expect(/"standard",\s*\[[\s\S]*?\],\s*"articles",\s*\[\s*"base",\s*"hans",\s*"hant"\s*\],\s*"\*"/.test(previewSource)).toEqual(true);
    expect(storySource.includes('title: "articles/base"')).toEqual(true);
    expect(storySource.includes('title: "presets/')).toEqual(false);
    expect(storySource.includes("export const Base: Story")).toEqual(true);
    expect(storySource.includes('name: "base"')).toEqual(true);
    expect(chineseStorySource.includes('title: "articles/hans"')).toEqual(true);
    expect(traditionalStorySource.includes('title: "articles/hant"')).toEqual(true);
    // Direction is not a variant, so it has no leaf: each script page shows the
    // passage flat and turned instead.
    expect(existsSync("stories/articles/vertical.stories.tsx")).toEqual(false);
    expect(chineseDemoSource.includes('"article:hans writing-mode:vertical-rl"')).toEqual(true);
    expect(chineseDemoSource.includes('"article:hant writing-mode:vertical-rl"')).toEqual(true);
    expect(learningAuditSource).toContain('storyPath: "stories/articles/articles.stories.tsx",\n    exportName: "Base",\n    displayName: "base"');
    expect(learningAuditSource).toContain('storyPath: "stories/articles/hans.stories.tsx",\n    exportName: "Hans",\n    displayName: "hans"');
    expect(learningAuditSource).toContain('storyPath: "stories/articles/hant.stories.tsx",\n    exportName: "Hant",\n    displayName: "hant"');
  });

  it("keeps shortcuts as a top-level root ordered before standard", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const layoutStorySource = readFileSync("stories/shortcuts/layout.stories.tsx", "utf8");
    const truncateStorySource = readFileSync("stories/shortcuts/truncate.stories.tsx", "utf8");
    const skeletonStorySource = readFileSync("stories/shortcuts/skeleton.stories.tsx", "utf8");
    const learningAuditSource = readFileSync("scripts/audit-story-learning.mjs", "utf8");

    // Shortcuts is its own root beside concept/standard/articles, not a standard child.
    expect(/"shortcuts",\s*\[\s*"layout",\s*"truncate",\s*"skeleton",\s*"reset"\s*\],\s*"standard",/.test(previewSource)).toEqual(true);
    expect(/"navigations",\s*\]/.test(previewSource)).toEqual(true);
    expect(layoutStorySource.includes('title: "shortcuts/layout"')).toEqual(true);
    expect(layoutStorySource.includes("export const Layout: Story")).toEqual(true);
    expect(layoutStorySource.includes('name: "layout"')).toEqual(true);
    expect(truncateStorySource.includes('title: "shortcuts/truncate"')).toEqual(true);
    expect(truncateStorySource.includes("export const Truncate: Story")).toEqual(true);
    expect(truncateStorySource.includes('name: "truncate"')).toEqual(true);
    expect(skeletonStorySource.includes('title: "shortcuts/skeleton"')).toEqual(true);
    expect(skeletonStorySource.includes("export const Skeleton: Story")).toEqual(true);
    expect(skeletonStorySource.includes('name: "skeleton"')).toEqual(true);
    expect(learningAuditSource).toContain('storyPath: "stories/shortcuts/layout.stories.tsx",\n    exportName: "Layout",\n    displayName: "layout"');
    expect(learningAuditSource).toContain('storyPath: "stories/shortcuts/truncate.stories.tsx",\n    exportName: "Truncate",\n    displayName: "truncate"');
    expect(learningAuditSource).toContain('storyPath: "stories/shortcuts/skeleton.stories.tsx",\n    exportName: "Skeleton",\n    displayName: "skeleton"');
    const resetStorySource = readFileSync("stories/shortcuts/reset.stories.tsx", "utf8");
    expect(resetStorySource.includes('title: "shortcuts/reset"')).toEqual(true);
    expect(resetStorySource.includes("export const Reset: Story")).toEqual(true);
    expect(resetStorySource.includes('name: "reset"')).toEqual(true);
    expect(learningAuditSource).toContain('storyPath: "stories/shortcuts/reset.stories.tsx",\n    exportName: "Reset",\n    displayName: "reset"');
  });

  it("redirects the old shortcuts story id to the nested standard story", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["shortcuts-layout--layout", "standard-shortcuts-layout--layout"]');
  });

  it("redirects legacy articles story ids to the article story", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["articles-overview--articles", "articles-article--article"]');
    expect(source).toContain('["articles--articles", "articles-article--article"]');
    expect(source).toContain('["articles--article", "articles-article--article"]');
  });

  it("keeps every standard sidebar category in canonical vocabulary order", () => {
    const source = readFileSync(".storybook/preview.tsx", "utf8");
    const standardOrder = source.match(/"standard",\s*\[([\s\S]*?)\],\s*"articles"/)?.[1] ?? "";
    const canonicalCategories = new Set(Object.keys(categories));
    const categoryOrder = [...standardOrder.matchAll(/"([^"]+)"/g)].map((match) => match[1]).filter((category) => canonicalCategories.has(category));

    expect(categoryOrder).toEqual(Object.keys(categories));
  });

  it("redirects old gutter story ids without indexing legacy stories", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain("standard-gutters--column-gap");
    expect(source).toContain("standard-gutters--row-gap");
    expect(source).toContain("standard-gutters--gap");
    expect(source).toContain("standard-gutters--column-rule");
    expect(source).toContain("standard-gutters--row-rule");
    expect(source).toContain("standard-gutters--rule");
    expect(source).toContain("standard-gutters--column-rule-break");
    expect(source).toContain("standard-gutters--row-rule-break");
    expect(source).toContain("standard-gutters--rule-break");
    expect(source).toContain("standard-gutters--column-rule-color");
    expect(source).toContain("standard-gutters--row-rule-color");
    expect(source).toContain("standard-gutters--rule-color");
    expect(source).toContain("standard-gutters--column-rule-inset");
    expect(source).toContain("standard-gutters--row-rule-inset");
    expect(source).toContain("standard-gutters--rule-inset");
    expect(source).toContain("standard-gutters--column-rule-style");
    expect(source).toContain("standard-gutters--row-rule-style");
    expect(source).toContain("standard-gutters--rule-style");
    expect(source).toContain("standard-gutters--column-rule-visibility-items");
    expect(source).toContain("standard-gutters--row-rule-visibility-items");
    expect(source).toContain("standard-gutters--rule-visibility-items");
    expect(source).toContain("standard-gutters--rule-vis");
    expect(source).toContain("standard-gutters--column-rule-width");
    expect(source).toContain("standard-gutters--row-rule-width");
    expect(source).toContain("standard-gutters--rule-width");
    expect(source).toContain('searchParams.get("id")');
    expect(source).toContain("window.location.replace");
  });
});
