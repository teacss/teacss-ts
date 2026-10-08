import type { Meta, StoryObj } from "@storybook/react";
import { learningStoryParameters } from "@teacss/storybooks/learning";
import type { ComponentType } from "react";
import { standardLearningDefinition } from "../_learning/registry";
import { learningRuleLoaders } from "../_learning/ruleLoaders.generated";
import { storyDisplayName } from "./pageMetadata";
import { loadVocabTable } from "./tableLoaders.generated";
import { propRender } from "./vocabRender";

export type StandardStory = StoryObj<Meta>;

export function standardStory(category: string, property: string, Demo?: ComponentType): StandardStory {
  const learning = standardLearningDefinition(category, property);
  return {
    ...(learning ? learningStoryParameters(learning) : {}),
    name: storyDisplayName(category, property),
    loaders: [async () => ({ standardVocabTable: await loadVocabTable(category), standardLearningRules: await learningRuleLoaders[category as keyof typeof learningRuleLoaders]?.() })],
    render: propRender(category, property, Demo),
  };
}

export function standardStories(category: string) {
  return (property: string, Demo?: ComponentType): StandardStory => standardStory(category, property, Demo);
}
