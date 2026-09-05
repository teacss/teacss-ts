import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { categories } from "../stories/standard/_vocab/categories.ts";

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
    const zoomPopover = runtime.slice(zoomStart, zoomStart + 5_000);

    expect(manifest.patchedDependencies).toEqual(undefined);
    expect(zoomStart > -1).toEqual(true);
    expect(zoomPopover).toContain('ariaLabel: "Change zoom level"');
  });

  it("keeps the Storybook toolchain on compatible dependency versions", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.overrides?.["@storybook/react"]).toEqual("10.6.0");
    expect(manifest.overrides?.esbuild).toEqual("0.28.2");
    expect(manifest.overrides?.storybook).toEqual("10.6.0");
  });
});

describe("Storybook preview config", () => {
  it("orders the public groups by learning flow", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");

    expect(/\n\s{10}"concepts",[\s\S]*?\n\s{10}"standard",[\s\S]*?\n\s{10}"shortcuts",[\s\S]*?\n\s{10}"icons",[\s\S]*?\n\s{10}"articles",/u.test(previewSource)).toEqual(true);
  });

  it("uses the plural concepts public group", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");

    expect(previewSource).toContain('"concepts",');
    expect(readFileSync("stories/concepts/introduce.stories.tsx", "utf8")).toContain('title: "concepts/introduce"');
    expect(readFileSync("stories/concepts/syntax/syntax.stories.tsx", "utf8")).toContain('title: "concepts/syntax"');
    expect(readFileSync("stories/concepts/colors/colors.stories.tsx", "utf8")).toContain('title: "concepts/palette"');
    expect(readFileSync("stories/concepts/w3c-properties.stories.tsx", "utf8")).toContain('title: "concepts/coverage"');
    expect(readFileSync("stories/concepts/using/using.stories.tsx", "utf8")).toContain('title: "concepts/installation"');
    expect(readFileSync("stories/concepts/using/editors.stories.tsx", "utf8")).toContain('title: "concepts/editors"');
    expect(readFileSync("stories/concepts/classes.stories.tsx", "utf8")).toContain('title: "concepts/classes"');
  });

  it("keeps manager-only panel layout out of preview parameters", () => {
    const source = readFileSync(".storybook/preview.tsx", "utf8");

    expect(source.includes("rightPanelWidth")).toEqual(false);
    expect(source.includes("panelPosition")).toEqual(false);
  });

  it("loads only canonical TSX story files", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('stories: ["../stories/**/*.stories.tsx"]');
    expect(source).not.toContain("packages-presets/preset-shortcuts/src/**/*.stories.tsx");
    expect(source).toContain("test: /\\.stories\\.tsx$/");
  });

  it("scans structural stories and their shared presentation helpers", () => {
    const source = readFileSync("index.css", "utf8");

    expect(source).not.toContain('@source "./packages-presets/preset-shortcuts/src/**/*.stories.tsx";');
    expect(source).toContain('@source "!./stories/{articles,concepts,icons,standard}/**/*.stories.tsx";');
    expect(source).not.toContain('@source "!./stories/**/*.stories.tsx";');
    expect(source).toContain('@source "./packages-integrations/storybooks/src/**/*.{ts,tsx}";');
    expect(source).toContain('@source "!./packages-integrations/storybooks/src/**/*.test.{ts,tsx}";');
    expect(source).toContain('@preset "shortcuts";');
    expect(source).not.toContain('@import "./packages-integrations/shortcuts/src/index.css";');
  });

  it("keeps shared Storybook focus treatment visible in forced-colour modes", () => {
    const source = readFileSync("index.css", "utf8");

    expect(source).toContain("-webkit-font-smoothing: antialiased");
    expect(source).toContain("-moz-osx-font-smoothing: grayscale");
    expect(source).toContain("outline: 2px solid transparent");
    expect(source).toContain("@media (forced-colors: active)");
    expect(source).toContain("@media (prefers-reduced-motion: reduce)");
    expect(source).toContain("outline-color: CanvasText");
    expect(source).toContain("text-align: start");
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

  it("resolves the typed preview used by the structural catalogue stories", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('"#.storybook/preview$": fileURLToPath(new URL("./preview.tsx"');
  });

  it("indexes standard sidebar stories with property-only names", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain("[story.exportName, story.property]");
    expect(source).not.toContain("storyDisplayName");
  });

  it("ships bundled font licenses with the static Storybook artifact", () => {
    const mainSource = readFileSync(".storybook/main.ts", "utf8");

    expect(mainSource).toContain('../stories/standard/fonts/fixtures/licenses", to: "/font-fixture-licenses"');
  });

  it("runs structural and learning audits before building Storybook", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const command = manifest.scripts["docs:build"];

    expect(command).toContain("bun run audit:story-structure");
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

  it("keeps articles as a top-level root with one leaf per variant", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const storySource = readFileSync("stories/articles/articles.stories.tsx", "utf8");
    const chineseStorySource = readFileSync("stories/articles/hans.stories.tsx", "utf8");
    const traditionalStorySource = readFileSync("stories/articles/hant.stories.tsx", "utf8");
    const chineseDemoSource = readFileSync("stories/articles/ArticlesChineseDemo.tsx", "utf8");
    const learningAuditSource = readFileSync("scripts/audit-story-learning.mjs", "utf8");

    expect(/"articles",\s*\[\s*"base",\s*"hans",\s*"hant"\s*\]/.test(previewSource)).toEqual(true);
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

  it("redirects legacy articles story ids to the article story", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["articles-overview--articles", "articles-article--article"]');
    expect(source).toContain('["articles--articles", "articles-article--article"]');
    expect(source).toContain('["articles--article", "articles-article--article"]');
  });

  it("redirects former concept story ids into the concepts group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('if (id.startsWith("concept-")) return "concepts-" + id.slice("concept-".length);');
  });

  it("redirects former top-level commons story ids into the commons group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["shortcuts-accessibility--accessibility", "shortcuts-commons--accessibility"]');
    expect(source).toContain('["shortcuts-chevron--chevron", "shortcuts-commons--chevron"]');
    expect(source).toContain('["shortcuts-control--control", "shortcuts-commons--control"]');
    expect(source).toContain('["shortcuts-layout--layout", "shortcuts-commons--layout"]');
    expect(source).toContain('["shortcuts-reset--reset", "shortcuts-commons--reset"]');
    expect(source).toContain('["shortcuts-skeleton--skeleton", "shortcuts-commons--skeleton"]');
    expect(source).toContain('["shortcuts-transition--transition", "shortcuts-commons--transition"]');
    expect(source).toContain('["shortcuts-typography--typography", "shortcuts-commons--typography"]');
  });

  it("redirects former top-level component story ids into the components group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain("function nextLegacyStoryId(id)");
    expect(source).toContain("const shortcutComponent = /^shortcuts-(.+)--(.+)$/u.exec(id);");
    expect(source).toContain("shortcutComponent[1] !== shortcutComponent[2]");
    expect(source).toContain('return shortcutComponent == null || shortcutComponent[1] !== shortcutComponent[2] ? null : "shortcuts-components--" + shortcutComponent[1];');
  });

  it("keeps every standard sidebar category in canonical vocabulary order", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const generatedSource = previewSource.match(/\/\/ gen:vocab standard categories:start\n([\s\S]*?)\n\s*\/\/ gen:vocab standard categories:end/)?.[1] ?? "";
    const categoryOrder = [...generatedSource.matchAll(/"([^"]+)"/g)].map((match) => match[1]);

    expect(categoryOrder).toEqual(Object.keys(categories));
    expect(previewSource.includes("standardCategoryOrder")).toEqual(false);
    expect(/"standard",\s*\[\s*\/\/ gen:vocab standard categories:start/u.test(previewSource)).toEqual(true);
  });

  it("redirects the plural breadcrumb story id to the singular story", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["shortcuts-components--breadcrumbs", "shortcuts-components--breadcrumb"]');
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
