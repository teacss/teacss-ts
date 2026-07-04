import { readFile } from "node:fs/promises";
import { loadCsf } from "storybook/internal/csf-tools";
import type { Indexer } from "storybook/internal/types";
import type { StorybookConfig } from "storybook-react-rsbuild";

const standardStoryCallPattern = /export\s+const\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*standardStory\(\s*"[^"]+"\s*,\s*"([^"]+)"/g;

function standardStoryNames(code: string): Map<string, string> {
  return new Map([...code.matchAll(standardStoryCallPattern)].map((match) => [match[1], match[2]]));
}

const standardStoryIndexer: Indexer = {
  test: /(stories|story)\.(m?js|ts)x?$/,
  async createIndex(fileName, options) {
    const code = await readFile(fileName, "utf8");
    const names = standardStoryNames(code);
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

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  addons: ["@storybook/addon-themes"],

  experimental_indexers: experimentalIndexers,

  docs: {
    defaultName: "@teasim/styles",
  },

  typescript: {
    // These stories are teaching pages, not prop-table docs; TS docgen made
    // preview startup spend ~50s scanning the whole Storybook.
    reactDocgen: false,
    check: false,
  },

  framework: {
    name: "storybook-react-rsbuild",
    options: {},
  },

  previewBody: (body) => `
    <style>
      .sb-show-main {background: var(--color-background, #ffffff);}
    </style>
    ${body}
  `,
};

export default config;
