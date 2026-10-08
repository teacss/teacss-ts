import type { Meta, StoryObj } from "@storybook/react";
import { type LearningArgs, LearningSession, learningStoryParameters } from "@teacss/storybooks/learning";
import type { ComponentType } from "react";
import { standardLearningDefinition } from "../_learning/registry";
import { standardStories } from "../_vocab/standardStory";
import { ConditionsReference } from "../conditions/ConditionsReference";
import { ResponsiveDemo } from "../responsive/ResponsiveDemo";
import { ThemeReference } from "./ThemeReference";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "standard/bases",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("bases");

export const Variable: Story = story("variable", VariableDemo);
function contextualStory(property: string, Demo: ComponentType): Story {
  const definition = standardLearningDefinition("bases", property);
  if (!definition) throw new Error(`Missing learning definition: ${property}`);
  return {
    name: property,
    ...learningStoryParameters(definition),
    render: (args: LearningArgs) => (
      <LearningSession definition={definition} args={args}>
        <Demo />
      </LearningSession>
    ),
  };
}
export const Condition: Story = { name: "condition", ...contextualStory("condition", ConditionsReference) };
export const Responsive: Story = { name: "responsive", ...contextualStory("responsive", ResponsiveDemo) };
export const Theme: Story = { name: "theme", render: () => <ThemeReference /> };
