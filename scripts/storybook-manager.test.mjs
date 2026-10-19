import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { categories } from "../stories/standard/_vocab/categories.ts";

describe("Storybook manager config", () => {
  it("delivers both bundled Geist subsets from base-relative manager URLs", async () => {
    const { default: config } = await import("../.storybook/main.ts");
    const head = await config.managerHead("");
    const faces = [...head.matchAll(/@font-face\{font-family:"Geist (Sans|Mono)";src:url\("([^"]+)"\)[^}]+\}/g)];
    expect(faces).toHaveLength(4);
    for (const [, family, path] of faces) {
      expect(["Sans", "Mono"]).toContain(family);
      const url = new URL(path, "https://example.com/library/index.html");
      expect(url.pathname.startsWith("/library/teacss-fonts/")).toBe(true);
      const directory = config.staticDirs.find((entry) => typeof entry === "object" && entry.to === "/teacss-fonts");
      const bytes = readFileSync(resolve(".storybook", directory.from, url.pathname.split("/").at(-1)));
      expect(bytes.subarray(0, 4).toString()).toBe("wOF2");
    }
  });

  it("starts with every native root expanded", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(/sidebar:\s*\{\s*showRoots:\s*true,\s*collapsedRoots:\s*\[\]/u.test(source)).toEqual(true);
    expect(source).not.toContain("STORIES_EXPAND_ALL");
  });

  it("uses a compact global sidebar width", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(/layout:\s*\{\s*navSize:\s*220\b/.test(source)).toEqual(true);
  });

  it("keeps native theme logos compact and labels the workspace version", () => {
    const manager = readFileSync(".storybook/manager.ts", "utf8");
    const main = readFileSync(".storybook/main.ts", "utf8");

    expect(manager).toContain('import { version } from "../package.json";');
    expect(main).toContain('JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"))');
    expect(manager.match(/brandTitle: `TeaCSS v\$\{version\}`/gu)).toHaveLength(2);
    for (const appearance of ["light", "dark"]) expect(manager).toContain(`https://css-buckets.teasim.com/logos/teacss-logo-color-${appearance}.webp`);
    expect(main).toContain('a[title^="TeaCSS v"] img');
    expect(main).toContain("width: 112px");
    expect(main).toContain("max-width: 100% !important");
    expect(main).toMatch(/content: "v\$\{version\}"/u);
    expect(main).toContain("flex-direction: row");
    expect(main).toContain("align-items: center");
  });

  it("keeps the addon panel opt-in and gates it by page capabilities", () => {
    const source = readFileSync(".storybook/manager.ts", "utf8");

    expect(/layout:\s*\{\s*navSize:\s*220,\s*showPanel:\s*false/.test(source)).toEqual(true);
    expect(source).toContain("managerApi?.getParameters");
    expect(source).toContain("capability?.controls || capability?.code || capability?.interactions");
    expect(/toolbar:\s*\{\s*addons:\s*\{\s*hidden:\s*false/.test(source)).toEqual(true);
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

    expect(manifest.overrides?.["@storybook/react"]).toEqual("10.6.1");
    expect(manifest.overrides?.esbuild).toEqual("0.28.2");
    expect(manifest.overrides?.storybook).toEqual("10.6.1");
    // npm requires direct dependency and override specifications to match.
    for (const name of ["@storybook/react", "storybook"]) expect(manifest.devDependencies[name]).toEqual(manifest.overrides[name]);
  });
});

describe("Storybook preview config", () => {
  it("orders the public groups by learning flow", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");

    expect(/\n\s{10}"concepts",[\s\S]*?\n\s{10}"standard",[\s\S]*?\n\s{10}"official",[\s\S]*?\n\s{10}"icons",/u.test(previewSource)).toEqual(true);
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
    expect(source).not.toContain("packages-presets/preset-official/src/**/*.stories.tsx");
    expect(source).toContain("test: /\\.stories\\.tsx$/");
  });

  it("scans structural stories and their shared presentation helpers", () => {
    const source = readFileSync("index.css", "utf8");

    expect(source).not.toContain('@source "./packages-presets/preset-official/src/**/*.stories.tsx";');
    expect(source).toContain('@source "!./stories/{concepts,icons,standard}/**/*.stories.tsx";');
    expect(source).not.toContain('@source "!./stories/**/*.stories.tsx";');
    expect(source).toContain('@source "./packages-integrations/storybooks/src/**/*.{ts,tsx}";');
    expect(source).toContain('@source "!./packages-integrations/storybooks/src/**/*.test.{ts,tsx}";');
    // Storybook dogfoods the default on-demand preflight; no local full-table preset.
    expect(source).toContain('@presets "standard,icons,official";');
    expect(source).not.toContain('@import "./packages-integrations/shortcuts/src/index.css";');
  });

  it("keeps shared Storybook focus treatment visible in forced-colour modes", () => {
    const source = readFileSync(".storybook/preview.css", "utf8");

    expect(source).toContain("-webkit-font-smoothing: antialiased");
    expect(source).toContain("-moz-osx-font-smoothing: grayscale");
    expect(source).toContain("outline: 2px solid transparent");
    expect(source).toContain("@media (forced-colors: active)");
    expect(source).toContain("@media (prefers-reduced-motion: reduce)");
    expect(source).toContain("outline-color: CanvasText");
    expect(source).toContain("text-align: start");
  });

  it("uses Standard role steps without preview palette overrides", () => {
    const source = readFileSync(".storybook/preview.css", "utf8");
    expect(source).not.toMatch(/--color-(primary|background|foreground|input):/);
    expect(source).toContain("--teacss-accent: var(--color-primary-900)");
    expect(source).toContain("background: var(--color-neutral-100");
  });

  it("aliases no teacss root entry and resolves built runtime dependencies", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).not.toContain("find: /^teacss$/");
    expect(source).not.toContain("@teacss/preset-icons/merge");
    expect(source).not.toContain("@teacss/preset-standard/merge");
    expect(source).toContain('find: /^@teacss\\/classes$/, replacement: fileURLToPath(new URL("../packages-engine/classes/dist/index.js"');
  });

  it("resolves story constants from source across workspace package rebuilds", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('find: /^@teacss\\/rule-helpers\\/constants$/, replacement: fileURLToPath(new URL("../packages-engine/rule-helpers/src/constants.ts"');
  });

  it("resolves the typed preview used by the structural catalogue stories", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('find: /^#\\.storybook\\/preview$/, replacement: fileURLToPath(new URL("./preview.tsx"');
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
    expect(command).toContain("bunx --bun storybook build --disable-telemetry && bun run audit:storybook-navigation");
  });

  it("routes docs package builds through the refresh-aware root build", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const buildSource = readFileSync("scripts/build.mjs", "utf8");
    const buildStart = buildSource.indexOf('spawnSync("bunx"');
    const buildFailure = buildSource.indexOf("if (result.status !== 0)");
    const entryRefresh = buildSource.indexOf("utimesSync(");

    expect(manifest.scripts["build:docs"]).toEqual("node scripts/build.mjs --projects=@teacss/vite,@teacss/classes,@teacss/preset-official,@teacss/preset-icons");
    expect(buildSource).toContain("...process.argv.slice(2)");
    expect(buildSource).toContain("index.css");
    expect(buildFailure > buildStart).toEqual(true);
    expect(entryRefresh > buildFailure).toEqual(true);
  });

  it("places visual surface groups immediately before containments in the standard sidebar", () => {
    const source = readFileSync(".storybook/preview.tsx", "utf8");

    expect(/"gradients",\s*"backgrounds",\s*"masking",\s*"borders",\s*"outlines",\s*"dividers",\s*"containments"/.test(source)).toEqual(true);
  });

  it("consolidates long-form and both Chinese flows under the prose family", () => {
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const storySource = readFileSync("stories/official/components/prose.stories.tsx", "utf8");
    const chineseDemoSource = readFileSync("stories/official/_prose/ProseChineseDemo.tsx", "utf8");
    const learningAuditSource = readFileSync("scripts/audit-story-learning.mjs", "utf8");
    expect(previewSource.includes('"articles",')).toEqual(false);
    expect(storySource.includes('title: "official/components"')).toEqual(true);
    expect(storySource.includes('specimenRow("article-hans"')).toEqual(true);
    expect(storySource.includes('specimenRow("article-hant"')).toEqual(true);
    expect(chineseDemoSource.includes('"article-hans writing-mode:vertical-rl"')).toEqual(true);
    expect(chineseDemoSource.includes('"article-hant writing-mode:vertical-rl"')).toEqual(true);
    expect(learningAuditSource.includes('storyPath: "stories/official/components/prose.stories.tsx"')).toEqual(true);
    expect(existsSync("stories/articles/articles.stories.tsx")).toEqual(false);
  });

  it("redirects legacy articles story ids to the article story", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["articles-overview--articles", "official-components--prose"]');
    expect(source).toContain('["articles--articles", "official-components--prose"]');
    expect(source).toContain('["articles--article", "official-components--prose"]');
  });

  it("redirects former concept story ids into the concepts group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('if (id.startsWith("concept-")) return "concepts-" + id.slice("concept-".length);');
  });

  it("redirects former top-level commons story ids into the commons group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain('["shortcuts-accessibility--accessibility", "official-commons--accessibility"]');
    expect(source).toContain('["shortcuts-chevron--chevron", "official-commons--chevron"]');
    expect(source).toContain('["shortcuts-control--control", "official-commons--control"]');
    expect(source).toContain('["shortcuts-layout--layout", "official-commons--layout"]');
    expect(source).toContain('["shortcuts-reset--reset", "official-commons--reset"]');
    expect(source).toContain('["shortcuts-skeleton--skeleton", "official-commons--skeleton"]');
    expect(source).toContain('["shortcuts-transition--transition", "official-commons--transition"]');
    expect(source).toContain('["shortcuts-typography--typography", "official-commons--typography"]');
  });

  it("redirects former top-level component story ids into the components group", () => {
    const source = readFileSync(".storybook/main.ts", "utf8");

    expect(source).toContain("function nextLegacyStoryId(id)");
    expect(source).toContain("const shortcutComponent = /^shortcuts-(.+)--(.+)$/u.exec(id);");
    expect(source).toContain("shortcutComponent[1] !== shortcutComponent[2]");
    expect(source).toContain('return shortcutComponent == null || shortcutComponent[1] !== shortcutComponent[2] ? null : "official-components--" + shortcutComponent[1];');
    expect(source).toContain('if (id.startsWith("shortcuts-components--")) return "official-components--" + id.slice("shortcuts-components--".length);');
    expect(source).toContain('if (id.startsWith("shortcuts-commons--")) return "official-commons--" + id.slice("shortcuts-commons--".length);');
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

    expect(source).toContain('["shortcuts-components--breadcrumbs", "official-components--breadcrumb"]');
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
