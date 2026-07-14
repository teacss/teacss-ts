import generatedMetadata from "./metadata.generated.json";

export type VocabTier = "stable" | "advanced" | "experimental";
export type VocabKind = "direct" | "shorthand" | "recipe" | "composer" | "mixed";

export type VocabPageMetadata = {
  tier: VocabTier;
  kind: VocabKind;
  kinds: Exclude<VocabKind, "mixed">[];
  aliases: string[];
  tokenStatuses?: Record<string, { tier: VocabTier; browserGate?: string }>;
  forms: {
    arbitrary: boolean;
    variable: boolean;
    global: boolean;
  };
  prefixForms: Record<string, VocabPageMetadata["forms"]>;
  browserGate?: string;
};

const metadata = generatedMetadata as Record<string, Record<string, VocabPageMetadata>>;

export function metadataFor(category: string, property: string): VocabPageMetadata {
  return (
    metadata[category]?.[property] ?? {
      tier: "stable",
      kind: "direct",
      kinds: ["direct"],
      aliases: [],
      forms: { arbitrary: false, variable: false, global: false },
      prefixForms: {},
    }
  );
}

export function storyDisplayName(category: string, property: string): string {
  const { tier } = metadataFor(category, property);
  return tier === "stable" ? property : `${tier} · ${property}`;
}
