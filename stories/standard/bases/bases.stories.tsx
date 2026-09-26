import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ConditionsReference } from "../conditions/ConditionsReference";
import { ResponsiveDemo } from "../responsive/ResponsiveDemo";
import { RoleColorsReference } from "./RoleColorsReference";
import { ThemeReference } from "./ThemeReference";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "standard/bases",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("bases");

export const Variable: Story = story("variable", VariableDemo);
export const Condition: Story = { name: "condition", render: () => <ConditionsReference /> };
export const Responsive: Story = { name: "responsive", render: () => <ResponsiveDemo /> };
export const Theme: Story = { name: "theme", render: () => <ThemeReference /> };

export const RoleColors: Story = { name: "role-colors", render: () => <RoleColorsReference /> };
