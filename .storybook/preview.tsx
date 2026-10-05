/// <reference path="./global.d.ts" />

import { withThemeByDataAttribute } from "@storybook/addon-themes";
import { definePreview } from "@storybook/react-vite";
import { useEffect } from "storybook/preview-api";
import "../index.css";
import "./preview.css";

const preview = definePreview({
  addons: [],
  initialGlobals: { theme: "light", primary: "ink", neutral: "gray" },
  globalTypes: {
    theme: {
      description: "Appearance",
      toolbar: { title: "light", dynamicTitle: true, items: ["light", "dark"] },
    },
    primary: {
      description: "Primary palette",
      toolbar: {
        title: "primary",
        dynamicTitle: true,
        items: ["ink", "gray", "gold", "red", "blue"].map((value) => ({ value, title: `primary: ${value}` })),
      },
    },
    neutral: {
      description: "Neutral palette",
      toolbar: {
        title: "neutral",
        dynamicTitle: true,
        items: ["gray", "sage", "slate"].map((value) => ({ value, title: `neutral: ${value}` })),
      },
    },
  },
  decorators: [
    withThemeByDataAttribute({
      attributeName: "data-css-appearance",
      parentSelector: "html",
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
    }),
    (Story, { globals }) => {
      const primary = typeof globals.primary === "string" ? globals.primary : "ink";
      const neutral = typeof globals.neutral === "string" ? globals.neutral : "gray";
      useEffect(() => {
        document.documentElement.setAttribute("data-css-primary", primary);
        document.documentElement.setAttribute("data-css-neutral", neutral);
      }, [primary, neutral]);
      return Story();
    },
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
      exclude: ["rows"],
    },
    options: {
      storySort: {
        // biome-ignore format: keep each top-level group paired with its nested order.
        order: [
          "concepts",
          ["introduce", "syntax", "palette", "coverage", "installation", "editors", "preflights", "classes"],
          "standard",
          [
            // gen:vocab standard categories:start
            "bases",
            "spacing",
            "sizing",
            "layouts",
            "flexbox",
            "grids",
            "alignments",
            "gutters",
            "gradients",
            "backgrounds",
            "masking",
            "borders",
            "outlines",
            "dividers",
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
            "shadows",
            "graphics",
            "svgs",
            "filters",
            "compositing",
            "transforms",
            "motions",
            "transitions",
            "animations",
            "adjustments",
            "navigations",
            // gen:vocab standard categories:end
          ],
          "official",
          ["commons", "components", "*"],
          "icons",
          ["lucide", "carbon", "brands", "flagpack", "crypto"],
        ],
        // No `method` → within each category, stories keep their CSF export order,
        // so related properties stay grouped (the export order is curated per file).
      },
    },
    msw: {
      handlers: [],
    },
  },
});

export default preview;
