import type { Meta, StoryObj } from "@storybook/react";
import { DensityPage } from "./DensityPage";

// Standalone concepts page: the data-dense color profile in one markup.
const meta = {
  title: "concepts/density",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// Appearance and primary come from the toolbar globals on html, like every story.
export const Density: Story = { name: "density", render: () => <DensityPage /> };
