import type { Meta, StoryObj } from "@storybook/react";
import { CarbonDemo } from "./CarbonDemo";

const meta = {
  title: "icons/carbon",
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Carbon: Story = {
  name: "carbon",
  parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } },
  render: () => <CarbonDemo />,
};
