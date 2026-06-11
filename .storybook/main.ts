import type { StorybookConfig } from "storybook-react-rsbuild";

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  addons: ["@storybook/addon-themes", "@storybook/addon-docs"],

  docs: {
    defaultName: "@teasim/styles",
  },

  typescript: {
    reactDocgen: "react-docgen-typescript",
    check: false,
  },

  framework: {
    name: "storybook-react-rsbuild",
    options: {},
  },

  previewBody: (body) => `
    <style>
      .sb-show-main {background: var(--color-background);}
    </style>
    ${body}
  `,
};

export default config;
