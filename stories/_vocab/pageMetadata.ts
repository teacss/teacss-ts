import generatedMetadata from "./metadata.generated.json";

export type VocabTier = "stable" | "advanced" | "experimental";
export type VocabKind = "direct" | "shorthand" | "recipe" | "composer";

export type VocabPageMetadata = {
  tier: VocabTier;
  kind: VocabKind;
  aliases: string[];
  forms: {
    arbitrary: boolean;
    variable: boolean;
    global: boolean;
  };
  browserGate?: string;
};

const metadata = generatedMetadata as Record<string, Record<string, VocabPageMetadata>>;

export function metadataFor(category: string, property: string): VocabPageMetadata {
  return (
    metadata[category]?.[property] ?? {
      tier: "stable",
      kind: "direct",
      aliases: [],
      forms: { arbitrary: false, variable: false, global: false },
    }
  );
}

export function storyDisplayName(category: string, property: string): string {
  const { tier } = metadataFor(category, property);
  return tier === "stable" ? property : `${tier} · ${property}`;
}
