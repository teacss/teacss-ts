import type { Meta, StoryObj } from "@storybook/react";
import { Using } from "./Using";

// Standalone getting-started page (first under bases/): install, configure, use,
// and the caveats that catch people first.
const meta = {
  title: "bases/using",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const UsingTeaCSS: Story = { name: "using", render: () => <Using /> };
