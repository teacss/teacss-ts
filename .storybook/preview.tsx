/// <reference path="./global.d.ts" />

import { withThemeByDataAttribute } from "@storybook/addon-themes";
import { definePreview } from "@storybook/react-vite";
import { SiteFrame } from "@teacss/storybooks/site";
import { SELECT_STORY } from "storybook/internal/core-events";
import { useChannel, useEffect } from "storybook/preview-api";
import { withLearning } from "./learning";
import { hasStorybookManager } from "./preview-navigation";
import { type RadiusStep, radiusScale, radiusSteps } from "./radius";
import "../stories/standard/_learning/candidates.generated";
import "../index.css";
import "./preview.css";
import "./learning.css";

const preview = definePreview({
  addons: [],
  initialGlobals: { theme: "light", primary: "ink", neutral: "gray", radius: "medium" },
  globalTypes: {
    theme: {
      description: "Appearance",
    },
    primary: {
      description: "Primary palette",
      toolbar: {
        icon: "paintbrush",
        dynamicTitle: false,
        items: ["ink", "lime", "gray", "gold", "red", "blue"].map((value) => ({ value, title: `primary: ${value}` })),
      },
    },
    neutral: {
      description: "Neutral palette",
      toolbar: {
        icon: "contrast",
        dynamicTitle: false,
        items: ["gray", "sage", "slate"].map((value) => ({ value, title: `neutral: ${value}` })),
      },
    },
    radius: {
      description: "Corner radius step (@radius)",
      toolbar: {
        title: "Radius",
        icon: "circlehollow",
        dynamicTitle: true,
        items: Object.keys(radiusSteps).map((value) => ({ value, title: `@radius ${value}` })),
      },
    },
  },
  decorators: [
    withLearning,
    (Story, context) => {
      const emit = useChannel({});
      const navigate = typeof window !== "undefined" && hasStorybookManager(window) ? (storyId: string) => emit(SELECT_STORY, { storyId }) : undefined;
      return (
        <SiteFrame key={context.id} id={context.id} title={context.title} name={context.name} navigate={navigate} globals={context.globals}>
          <Story />
        </SiteFrame>
      );
    },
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
      const radius = typeof globals.radius === "string" && Object.hasOwn(radiusSteps, globals.radius) ? (globals.radius as RadiusStep) : "medium";
      useEffect(() => {
        document.documentElement.setAttribute("data-css-primary", primary);
        document.documentElement.setAttribute("data-css-neutral", neutral);
        for (const [property, value] of radiusScale(radius)) document.documentElement.style.setProperty(property, value);
      }, [primary, neutral, radius]);
      return Story();
    },
  ],
  parameters: {
    layout: "fullscreen",
    actions: { disable: true },
    interactions: { disable: true },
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
          ["introduce", "syntax", "palette", "density", "report", "coverage", "installation", "preflights"],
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
          ["lucide", "carbon", "flagpack", "crypto", "logo"],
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
