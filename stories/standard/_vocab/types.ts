export type VocabRow = {
  class: string;
  css: string;
  kind?: "direct" | "shorthand" | "composite" | "composer";
  tier?: "stable" | "advanced" | "experimental";
  browserGate?: string;
};

export type VocabTable = Record<string, VocabRow[]>;
export type VocabTables = Record<string, VocabTable>;
