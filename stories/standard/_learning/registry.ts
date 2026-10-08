import { type LearningDefinition } from "@teacss/storybooks/learning";
import choices from "./choices.generated.json";
import { contextualDefinition } from "./contextual";
import { generatedLearningDefinition, type LearningChoice } from "./generated";
import rules from "./rules.generated.json";
import { spacingDefinition } from "./spacing";

export function standardLearningDefinition(category: string, property: string): LearningDefinition | undefined {
  if (category === "spacing" && (property === "padding" || property === "margin")) return spacingDefinition(property, rules);
  const contextual = contextualDefinition(category, property, rules);
  if (contextual) return contextual;
  const generated = generatedLearningDefinition(category, property, (choices as Record<string, Record<string, LearningChoice[]>>)[category]?.[property] ?? []);
  return generated ? { ...generated, rules } : undefined;
}
