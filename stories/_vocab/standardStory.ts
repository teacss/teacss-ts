import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentType } from "react";
import { storyDisplayName } from "./pageMetadata";
import { propRender } from "./vocabRender";

export type StandardStory = StoryObj<Meta>;

export function standardStory(category: string, property: string, Demo?: ComponentType): StandardStory {
  return {
    name: storyDisplayName(category, property),
    render: propRender(category, property, Demo),
  };
}
