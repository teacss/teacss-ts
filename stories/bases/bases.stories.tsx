import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ConditionsReference } from "../conditions/ConditionsReference";
import { ResetDemo } from "../reset/ResetDemo";
import { ResponsiveDemo } from "../responsive/ResponsiveDemo";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "standard/bases",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variable: Story = standardStory("bases", "variable", VariableDemo);
export const Condition: Story = { name: "condition", render: () => <ConditionsReference /> };
export const Responsive: Story = { name: "responsive", render: () => <ResponsiveDemo /> };
export const Reset: Story = standardStory("bases", "reset", ResetDemo);
