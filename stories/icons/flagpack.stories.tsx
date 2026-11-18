import type { Meta, StoryObj } from "@storybook/react";
import { FlagpackDemo } from "./FlagpackDemo";

const meta = {
  title: "icons/flagpack",
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Flagpack: Story = {
  name: "flagpack",
  parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } },
  render: () => <FlagpackDemo />,
};
