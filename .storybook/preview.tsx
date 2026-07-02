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
          "started",
          ["installation", "editors"],
          "concepts",
          ["philosophy", "syntax", "variable", "palette", "conditions", "responsive", "preflights"],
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
            "fragmentation",
            "publishing",
            "shapes",
            "exclusions",
            "overflows",
            "scrolling",
            "scrollbars",
            "timelines",
            "fonts",
            "paragraphs",
            "textflow",
            "characters",
            "hyphenation",
            "inlineflow",
            "decorations",
            "writing",
            "contents",
            "speech",
            "backgrounds",
            "gradients",
            "borders",
            "outlines",
            "dividers",
            "shadows",
            "framing",
            "rendering",
            "svgs",
            "filters",
            "compositing",
            "masking",
            "transforms",
            "motions",
            "transitions",
            "animations",
            "interactivity",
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
