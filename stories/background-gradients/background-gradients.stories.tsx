import type { Meta, StoryObj } from "@storybook/react";
import { BackgroundGradientsDemo } from "./BackgroundGradientsDemo";

const meta = {
  title: "rules/background-gradients",
  component: BackgroundGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackgroundGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const BackgroundGradients: Story = { name: "background-gradients" };
