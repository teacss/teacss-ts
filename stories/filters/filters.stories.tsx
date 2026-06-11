import type { Meta, StoryObj } from "@storybook/react";
import { FiltersDemo } from "./FiltersDemo";

const meta = {
  title: "rules/filters",
  component: FiltersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FiltersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Filters: Story = { name: "filters" };
