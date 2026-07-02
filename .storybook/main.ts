import type { StorybookConfig } from "storybook-react-rsbuild";

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  addons: ["@storybook/addon-themes"],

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
