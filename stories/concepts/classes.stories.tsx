import type { Meta, StoryObj } from "@storybook/react";
import { learningStoryParameters } from "@teacss/storybooks/learning";
import { Classes, classesLearning } from "./Classes";

const meta = {
  title: "concepts/classes",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClassesStory: Story = { ...learningStoryParameters(classesLearning), name: "classes", render: (args) => <Classes args={args} /> };
