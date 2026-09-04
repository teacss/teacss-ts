import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentType } from "react";
import { storyDisplayName } from "./pageMetadata";
import { loadVocabTable } from "./tableLoaders.generated";
import { propRender } from "./vocabRender";

export type StandardStory = StoryObj<Meta>;

export function standardStory(category: string, property: string, Demo?: ComponentType): StandardStory {
  return {
    name: storyDisplayName(category, property),
    loaders: [async () => ({ standardVocabTable: await loadVocabTable(category) })],
    render: propRender(category, property, Demo),
  };
}

export function standardStories(category: string) {
  return (property: string, Demo?: ComponentType): StandardStory => standardStory(category, property, Demo);
}
