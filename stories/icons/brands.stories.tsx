import type { Meta, StoryObj } from "@storybook/react";
import { BrandsDemo } from "./BrandsDemo";

const meta = {
  title: "icons/brands",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Brands: Story = {
  name: "brands",
  render: () => <BrandsDemo />,
};
