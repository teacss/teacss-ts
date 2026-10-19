import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { loadCsf } from "storybook/internal/csf-tools";
import type { Indexer } from "storybook/internal/types";
import { mergeConfig } from "vite";
import { radius } from "../packages-presets/preset-standard/src/themes/radius";
import { boxShadow } from "../packages-presets/preset-standard/src/themes/shadow";
import { parseDirectStandardStoryExports } from "../stories/standard/_vocab/standardStorySource.ts";

// Node loads this file directly; a named JSON import needs attributes it rejects.
const { version } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8")) as { version: string };

const fontManifest = JSON.parse(await readFile(new URL("../packages-presets/preset-standard/fonts/manifest.json", import.meta.url), "utf8")) as {
  assets: Record<string, { family?: "sans" | "mono"; style?: string; weight?: string; unicodeRange?: string }>;
};
const managerFontFaces = Object.entries(fontManifest.assets)
  .filter(([, asset]) => asset.family)
  .map(([file, face]) => `@font-face{font-family:"Geist ${face.family === "sans" ? "Sans" : "Mono"}";src:url("./teacss-fonts/${file}") format("woff2");font-style:${face.style};font-weight:${face.weight};font-display:swap;unicode-range:${face.unicodeRange};}`)
  .join("\n");

const storybookAliases = [
  // Bun renders these stories for audits and tests, so keep the CSS import
  // physical there and resolve it to generated utilities only in Vite.
  { find: /^\.\.\/index\.css$/, replacement: "virtual:teacss.css" },
  { find: /^#\.storybook\/preview$/, replacement: fileURLToPath(new URL("./preview.tsx", import.meta.url)) },
  { find: /^@teacss\/classes$/, replacement: fileURLToPath(new URL("../packages-engine/classes/dist/index.js", import.meta.url)) },
  { find: /^@teacss\/rule-helpers\/constants$/, replacement: fileURLToPath(new URL("../packages-engine/rule-helpers/src/constants.ts", import.meta.url)) },
];

const standardStoryIndexer: Indexer = {
  test: /\.stories\.tsx$/,
  async createIndex(fileName, options) {
    const code = await readFile(fileName, "utf8");
    const names = new Map(parseDirectStandardStoryExports(code).map((story) => [story.exportName, story.property]));
    if (code.trim().length === 0) return [];

    return loadCsf(code, { ...options, fileName })
      .parse()
      .indexInputs.map((input) => {
        const name = names.get(input.exportName);
        return name ? { ...input, name } : input;
      });
  },
};

// Storybook's static indexer cannot see the name returned by standardStory().
const experimentalIndexers: StorybookConfig["experimental_indexers"] = async (indexers = []) => [standardStoryIndexer, ...indexers.filter((indexer) => indexer !== standardStoryIndexer)];

const legacyStoryRedirectScript = `
  <script>
    (() => {
      const legacyStoryIds = new Map([
        ["articles-overview--articles", "official-components--prose"],
        ["articles--articles", "official-components--prose"],
        ["articles--article", "official-components--prose"],
        ["articles-article--article", "official-components--prose"],
        ["articles-base--base", "official-components--prose"],
        ["articles-hans--hans", "official-components--prose"],
        ["articles-hant--hant", "official-components--prose"],
        ["shortcuts-accessibility--accessibility", "official-commons--accessibility"],
        ["shortcuts-chevron--chevron", "official-commons--chevron"],
        ["shortcuts-control--control", "official-commons--control"],
        ["shortcuts-layout--layout", "official-commons--layout"],
        ["shortcuts-reset--reset", "official-commons--reset"],
        ["shortcuts-skeleton--skeleton", "official-commons--skeleton"],
        ["shortcuts-transition--transition", "official-commons--transition"],
        ["shortcuts-typography--typography", "official-commons--typography"],
        ["shortcuts-components--breadcrumbs", "official-components--breadcrumb"],
        ["standard-gutters--column-gap", "standard-gutters--gap"],
        ["standard-gutters--row-gap", "standard-gutters--gap"],
        ["standard-gutters--column-rule", "standard-gutters--rule"],
        ["standard-gutters--row-rule", "standard-gutters--rule"],
        ["standard-gutters--column-rule-break", "standard-gutters--rule-break"],
        ["standard-gutters--row-rule-break", "standard-gutters--rule-break"],
        ["standard-gutters--column-rule-color", "standard-gutters--rule-color"],
        ["standard-gutters--row-rule-color", "standard-gutters--rule-color"],
        ["standard-gutters--column-rule-inset", "standard-gutters--rule-inset"],
        ["standard-gutters--row-rule-inset", "standard-gutters--rule-inset"],
        ["standard-gutters--column-rule-style", "standard-gutters--rule-style"],
        ["standard-gutters--row-rule-style", "standard-gutters--rule-style"],
        ["standard-gutters--column-rule-visibility-items", "standard-gutters--rule-visibility-items"],
        ["standard-gutters--row-rule-visibility-items", "standard-gutters--rule-visibility-items"],
        ["standard-gutters--rule-vis", "standard-gutters--rule-visibility-items"],
        ["standard-gutters--column-rule-width", "standard-gutters--rule-width"],
        ["standard-gutters--row-rule-width", "standard-gutters--rule-width"]
      ]);
      const storyPathPrefix = "/story/";
      function nextLegacyStoryId(id) {
        const redirected = legacyStoryIds.get(id);
        if (redirected != null) return redirected;
        if (id.startsWith("concept-")) return "concepts-" + id.slice("concept-".length);
        if (id.startsWith("shortcuts-components--")) return "official-components--" + id.slice("shortcuts-components--".length);
        if (id.startsWith("shortcuts-commons--")) return "official-commons--" + id.slice("shortcuts-commons--".length);
        const shortcutComponent = /^shortcuts-(.+)--(.+)$/u.exec(id);
        return shortcutComponent == null || shortcutComponent[1] !== shortcutComponent[2] ? null : "official-components--" + shortcutComponent[1];
      }
      const url = new URL(window.location.href);
      const id = url.searchParams.get("id");
      const path = url.searchParams.get("path");
      const nextId = id == null ? null : nextLegacyStoryId(id);
      const nextPathId = path == null || !path.startsWith(storyPathPrefix) ? null : nextLegacyStoryId(path.slice(storyPathPrefix.length));
      let changed = false;

      if (nextId != null) {
        url.searchParams.set("id", nextId);
        changed = true;
      }

      if (nextPathId != null) {
        url.searchParams.set("path", "/story/" + nextPathId);
        changed = true;
      }

      if (changed) window.location.replace(url.toString());
    })();
  </script>
`;

const config: StorybookConfig = {
  title: "css.teasim.com",

  stories: ["../stories/**/*.stories.tsx"],

  staticDirs: [
    { from: "../stories/standard/fonts/fixtures/licenses", to: "/font-fixture-licenses" },
    { from: "../packages-presets/preset-standard/fonts", to: "/teacss-fonts" },
  ],

  addons: ["@storybook/addon-themes", "@storybook/addon-docs"],

  experimental_indexers: experimentalIndexers,

  docs: {
    defaultName: "css.teasim.com",
  },

  typescript: {
    // These stories are teaching pages, not prop-table docs; TS docgen made
    // preview startup spend ~50s scanning the whole Storybook.
    reactDocgen: false,
    check: false,
  },

  framework: "@storybook/react-vite",

  managerHead: (head) => `
    ${head}${legacyStoryRedirectScript}
    <style>
      ${managerFontFaces}
      /* Keep Storybook's native brand link and center its workspace version. */
      #storybook-sidebar-region a[title="TeaCSS"] {
        display: inline-flex;
        flex-direction: row;
        align-items: center;
        gap: 8px;
        line-height: 1;
      }

      #storybook-sidebar-region a[title="TeaCSS"] img {
        width: 112px;
        max-width: 100% !important;
        max-height: 24px;
        object-fit: contain;
      }

      #storybook-sidebar-region a[title="TeaCSS"]::after {
        content: "v${version}";
        font-family: "Geist Mono", monospace;
        font-size: 12px;
        font-variant-ligatures: none;
        font-weight: 400;
        color: var(--teacss-manager-focus, #646464);
        white-space: nowrap;
      }

      #storybook-sidebar-region,
      #storybook-preview-wrapper,
      #storybook-panel-root {
        box-shadow: none;
        border-radius: 0;
      }
      #storybook-sidebar-region,
      [data-testid="sb-preview-toolbar"] {
        background: var(--teacss-manager-sunken, #f9f9f9);
        box-shadow: none;
      }
      #storybook-sidebar-region :is(button, input, a, .sidebar-item),
      [data-testid="sb-preview-toolbar"] :is(button, a),
      #storybook-panel-root :is(button, input, select, [role="tab"]),
      [role="menu"], [role="menuitem"], [role="listbox"], [role="option"],
      [data-radix-popper-content-wrapper] {
        font-family: "Geist Sans", sans-serif;
        font-size: 14px;
        line-height: 20px;
      }
      #storybook-sidebar-region :is(kbd, code),
      [data-testid="sb-preview-toolbar"] :is(kbd, code),
      [role="menu"] :is(kbd, code) {
        font-family: "Geist Mono", monospace;
        font-size: 12px;
        font-variant-ligatures: none;
      }
      #storybook-sidebar-region :is(button, a, .sidebar-item),
      [data-testid="sb-preview-toolbar"] :is(button, a),
      [role="menuitem"], [role="option"] {
        transition: none;
      }
      #storybook-sidebar-region button:not(:disabled):not([data-selected="true"]):not(.sidebar-item[data-selected="true"] *):hover,
      #storybook-sidebar-region .sidebar-item:not([data-selected="true"]):hover,
      [data-testid="sb-preview-toolbar"] :is(button, a):hover,
      [role="menuitem"]:hover, [role="option"]:hover {
        background-color: var(--teacss-manager-hover-bg, #f0f0f0);
      }
      #storybook-sidebar-region button:not(:disabled):not([data-selected="true"]):not(.sidebar-item[data-selected="true"] *):active,
      [data-testid="sb-preview-toolbar"] button:not(:disabled):active,
      [role="menuitem"]:active, [role="option"]:active {
        background-color: var(--teacss-manager-pressed-bg, #e8e8e8);
        transform: none;
      }
      #storybook-sidebar-region :is(button, input, a):focus-visible,
      [data-testid="sb-preview-toolbar"] :is(button, a):focus-visible,
      [role="menuitem"]:focus-visible, [role="option"]:focus-visible {
        outline: 2px solid var(--teacss-manager-focus, #646464);
        outline-offset: 2px;
      }

      .react-aria-Popover[aria-label="Storybook menu"] > div,
      div:has(> [role="listbox"]) {
        background: var(--teacss-manager-menu-fill, #fcfcfc);
        border: 1px solid var(--teacss-manager-menu-border, #d9d9d9);
        border-radius: ${radius["4x"]};
        box-shadow: ${boxShadow["4x"].join(", ")};
        filter: none;
        color: var(--teacss-manager-menu-text, #202020);
        font-family: "Geist Sans", sans-serif;
        font-size: 14px;
        line-height: 20px;
        overflow: hidden;
      }
      div:has(> [role="listbox"]) > [role="listbox"] {
        border-radius: inherit;
      }

      #storybook-sidebar-region .sidebar-item:not([data-selected="true"]) svg {
        color: var(--teacss-manager-focus, #646464);
      }

      /* Storybook fixes selected rows to white text; ink needs dark text here. */
      html[data-css-appearance="dark"] .sidebar-item[data-selected="true"],
      html[data-css-appearance="dark"] .sidebar-item[data-selected="true"] a,
      html[data-css-appearance="dark"] .sidebar-item[data-selected="true"] svg {
        color: #111111;
      }
    </style>
  `,

  previewHead: (head) => `${head}${legacyStoryRedirectScript}`,

  previewBody: (body) => `
    <style>
      .sb-show-main {background: var(--color-neutral-100, #ffffff);}
    </style>
    ${body}
  `,

  viteFinal: (viteConfig) => mergeConfig(viteConfig, { resolve: { alias: storybookAliases } }),
};

export default config;
