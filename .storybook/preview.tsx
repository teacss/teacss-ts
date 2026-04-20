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
          ["base", "layouts", "flexbox", "spacing", "sizing", "typography", "backgrounds", "borders", "effects", "filters", "tables", "transitions", "animations", "transforms", "interactivity", "svg", "accessibility"],
          "shortcuts",
          ["base", "components", "patterns", "utilities"],
          "*",
        ],
        method: "alphabetical",
      },
    },
    msw: {
      handlers: [],
    },
    backgrounds: { padding: 0 },
  },
};

export default preview;
