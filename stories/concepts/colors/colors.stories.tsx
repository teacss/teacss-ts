import type { Meta, StoryObj } from "@storybook/react";
import { ColorsPalette } from "./ColorsPalette";

// Standalone top-level group (not a rules page): the named-palette reference.
const meta = {
  title: "concepts/palette",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// `dark` comes from the addon-themes toolbar global (set by withThemeByClassName);
// Storybook re-renders the story when it changes, so the palette tracks the toggle.
export const Palette: Story = { name: "palette", render: (_args, { globals }) => <ColorsPalette dark={globals.theme === "dark"} /> };
