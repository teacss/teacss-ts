import type { ComponentType } from "react";
import tables from "./tables.generated.json";
import { type VocabRow, VocabTable } from "./VocabTable";

// Generated data: { category: { property: rows[] } }.
const data = tables as Record<string, Record<string, VocabRow[]>>;

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];

// Render functions for the per-property split. Each property story renders its
// own visual demo (when one exists) above the generated class → emitted-CSS
// table — there is no separate category-wide "demo" story. Story files set a
// static `name` literal (so the CSF indexer shows the exact property) and use:
//   export const Padding: Story = { name: "padding", render: propRender("spacings", "padding", PaddingDemo) };

/**
 * A property page: its visual `Demo` (optional — only properties with a
 * hand-authored demo) stacked above the generated class → emitted-CSS table.
 */
export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  return () => (
    <>
      {Demo ? <Demo /> : null}
      <VocabTable rows={rows} />
    </>
  );
}
