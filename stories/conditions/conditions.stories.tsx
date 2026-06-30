import type { Meta, StoryObj } from "@storybook/react";
import { ConditionsReference } from "./ConditionsReference";

// Standalone reference (under concepts/): the full `@` condition-axis vocabulary.
const meta = {
  title: "concepts/conditions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Conditions: Story = { name: "conditions", render: () => <ConditionsReference /> };
