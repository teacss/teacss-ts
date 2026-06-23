import type { ComponentType } from "react";
import tables from "./tables.generated.json";
import { type VocabRow, VocabTable } from "./VocabTable";

// Generated data: { category: { property: rows[] } }.
const data = tables as Record<string, Record<string, VocabRow[]>>;

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];

// Render functions for the per-property split. Each property story renders its
// own visual demo (when one exists) beside the generated class → emitted-CSS
// table — demo on the left, table on the right (stacking on narrow viewports).
// There is no separate category-wide "demo" story. Story files set a static
// `name` literal (so the CSF indexer shows the exact property) and use:
//   export const Padding: Story = { name: "padding", render: propRender("spacings", "padding", PaddingDemo) };

/**
 * A property page: its visual `Demo` (optional — only properties with a
 * hand-authored demo) on the left, the generated class → emitted-CSS table on
 * the right. Without a demo the table fills the width.
 */
export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  return () => {
    if (!Demo) return <VocabTable rows={rows} />;
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
        {/* Demo is a fixed width; the class list takes the rest and flows into columns. */}
        <div style={{ flex: "0 0 360px", maxWidth: "100%" }}>
          <Demo />
        </div>
        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          <VocabTable rows={rows} />
        </div>
      </div>
    );
  };
}
