import type { ComponentType } from "react";
import { VocabTable, type VocabRow } from "./VocabTable";
import tables from "./tables.generated.json";

// Generated data: { category: { property: rows[] } }.
const data = tables as Record<string, Record<string, VocabRow[]>>;

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const allRows = (category: string) => Object.values(data[category] ?? {}).flat();

/** Lead story for a category: just the demo. */
export function demoStory(Demo: ComponentType) {
  return { name: "demo", render: () => <Demo /> };
}

/** One property page: the generated class -> emitted-CSS table for that property. */
export function propStory(category: string, property: string) {
  return { name: property, render: () => <VocabTable rows={rowsFor(category, property)} /> };
}

/**
 * Transitional single-page render (demo + the whole category table), used by
 * story files not yet migrated to the per-property split. Removed once all
 * categories use demoStory/propStory.
 */
export function vocabRender(category: string, Demo: ComponentType) {
  return () => (
    <>
      <Demo />
      <VocabTable rows={allRows(category)} />
    </>
  );
}
