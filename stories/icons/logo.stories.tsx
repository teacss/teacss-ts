import type { Meta, StoryObj } from "@storybook/react";
import { LogoDemo } from "./LogoDemo";

const meta = {
  title: "icons/logo",
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Logo: Story = {
  name: "logo",
  parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } },
  render: () => <LogoDemo />,
};
