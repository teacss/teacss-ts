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
          "concept",
          ["introduce", "syntax", "palette", "coverage", "installation", "editors", "preflights"],
          "standard",
          [
            "bases",
            "spacing",
            "sizing",
            "layouts",
            "anchors",
            "flexbox",
            "grids",
            "alignments",
            "gutters",
            "containments",
            "tables",
            "publishing",
            "wrapping",
            "overflows",
            "scrolling",
            "scrollbars",
            "fonts",
            "typography",
            "decorations",
            "contents",
            "speech",
            "gradients",
            "backgrounds",
            "borders",
            "outlines",
            "dividers",
            "shadows",
            "graphics",
            "svgs",
            "filters",
            "compositing",
            "masking",
            "transforms",
            "motions",
            "transitions",
            "animations",
            "adjustments",
            "navigations",
          ],
          "shortcuts",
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
