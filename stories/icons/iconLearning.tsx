import { type LearningDefinition, learningStoryParameters } from "@teacss/storybooks/learning";
import { iconRulesManifest } from "./rules.generated/loader.generated";

const storyIds: Record<string, string> = { lucide: "icons-lucide--lucide", carbon: "icons-carbon--carbon", brands: "icons-brands--brands", flagpack: "icons-flagpack--flagpack", crypto: "icons-crypto--cryptocurrency" };
const definitions = new Map<string, LearningDefinition>();

export function iconUsageCode(collection: string, name: string) {
  return `<span className="icon:${collection}-${name} font-size:[32px]" role="img" aria-label="${name.replaceAll("-", " ")}" />`;
}

export function iconLearning(collection: string): LearningDefinition {
  const cached = definitions.get(collection);
  if (cached) return cached;
  const entries = iconRulesManifest.collections[collection as keyof typeof iconRulesManifest.collections];
  if (!entries) throw new Error(`Unknown bundled icon collection: ${collection}`);
  const definition: LearningDefinition = {
    id: storyIds[collection],
    defaultScene: "icon",
    scenes: {
      icon: {
        label: "Selected icon",
        note: "Select an icon in the collection to inspect and copy its usage.",
        defaults: { icon: entries.defaultIcon },
        parameters: { icon: { label: "Icon", options: Object.keys(entries.entries) } },
        render: () => null,
        tokens: (args) => [`icon:${collection}-${args.icon}`],
        code: (args) => iconUsageCode(collection, String(args.icon)),
      },
    },
  };
  definitions.set(collection, definition);
  return definition;
}

export function iconStoryParameters(collection: string) {
  const settings = learningStoryParameters(iconLearning(collection));
  return { ...settings, argTypes: { scene: { control: false as const, table: { disable: true } }, icon: { control: false as const, table: { disable: true } } }, parameters: { ...settings.parameters, controls: { disable: true }, teacssLearning: { controls: false, code: true, interactions: false } } };
}
