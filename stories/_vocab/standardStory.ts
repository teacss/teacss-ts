import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentType } from "react";
import { propRender } from "./vocabRender";

export type StandardStoryMeta = ReturnType<typeof standardMeta>;
export type StandardStory = StoryObj<StandardStoryMeta>;

export function standardMeta(category: string) {
  return {
    title: `standard/${category}`,
  } satisfies Meta;
}

export function standardStory(category: string, property: string, Demo?: ComponentType): StandardStory {
  return {
    name: property,
    render: propRender(category, property, Demo),
  };
}
