import type { Meta, StoryObj } from "@storybook/react";
import { ColorsPalette } from "./ColorsPalette";

// Standalone top-level group (not a rules page): the named-palette reference.
const meta = {
  title: "bases/palette",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Palette: Story = { name: "palette", render: () => <ColorsPalette /> };
