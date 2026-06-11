import type { ComponentType } from "react";
import { VocabTable, type VocabRow } from "./VocabTable";
import tables from "./tables.generated.json";

// Generated data: { category: { property: rows[] } }.
const data = tables as Record<string, Record<string, VocabRow[]>>;

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const allRows = (category: string) => Object.values(data[category] ?? {}).flat();

// Render functions for the per-property split. Story files set a static `name`
// literal (so the CSF indexer shows the exact property in the sidebar) and use
// these for `render`:
//   export const MinWidth: Story = { name: "min-width", render: propRender("sizing", "min-width") };

/** A category's lead story: just the demo. */
export function demoRender(Demo: ComponentType) {
  return () => <Demo />;
}

/** A property page: the generated class -> emitted-CSS table for that property. */
export function propRender(category: string, property: string) {
  return () => <VocabTable rows={rowsFor(category, property)} />;
}

/**
 * Transitional single-page render (demo + the whole category table), used by
 * story files not yet migrated to the per-property split. Removed once all
 * categories use demoRender/propRender.
 */
export function vocabRender(category: string, Demo: ComponentType) {
  return () => (
    <>
      <Demo />
      <VocabTable rows={allRows(category)} />
    </>
  );
}
