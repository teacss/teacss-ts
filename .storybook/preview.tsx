/// <reference path="./global.d.ts" />

import { withThemeByClassName } from "@storybook/addon-themes";
import type { Preview } from "storybook-react-rsbuild";
import "../index.css";

const preview: Preview = {
  decorators: [
    withThemeByClassName({
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
    }),
  ],
  parameters: {
    layout: "padded",
    actions: {
      argTypesRegex: "^on[A-Z].*",
    },
    toolbars: {
      position: "right",
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      rightPanelWidth: 0,
      panelPosition: "right",
      storySort: {
        order: [
          "bases",
          ["colors", "preflights", "variables"],
          "rules",
          [
            "spacings",
            "sizing",
            "layouts",
            "flexbox",
            "typography",
            "texts",
            "fonts",
            "backgrounds",
            "borders",
            "effects",
            "shadow",
            "filters",
            "transforms",
            "transitions",
            "animations",
            "background-gradients",
            "mask-gradients",
            "masks",
            "interactivity",
            "scroll",
            "svg",
            "tables",
            "optimization",
            "variable",
            "accessibility",
          ],
          "shortcuts",
          ["base", "components", "patterns", "utilities"],
          "*",
        ],
        // No `method` → within each category, stories keep their CSF export order,
        // so related properties stay grouped (the export order is curated per file).
      },
    },
    msw: {
      handlers: [],
    },
    backgrounds: { padding: 0 },
  },
};

export default preview;
