import type { Meta, StoryObj } from "@storybook/react";
import { BrandsPalette } from "./BrandsPalette";

// Standalone top-level group: brand palettes whose steps follow brand roles.
const meta = {
  title: "concepts/brands",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// `dark` follows the appearance toolbar global, like the palette page.
export const Brands: Story = { name: "brands", render: (_args, { globals }) => <BrandsPalette dark={globals.theme === "dark"} /> };
