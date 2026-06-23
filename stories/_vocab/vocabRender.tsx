import type { ComponentType, CSSProperties } from "react";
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
// Demo on the left at a fixed width; the class reference takes the rest and
// flows into columns. Separation reads through surface + spacing (the reference
// sits on a faint theme-aware inset, set in VocabTable) — no hard divider.
const demoCol: CSSProperties = { flex: "0 0 380px", maxWidth: "100%" };
const refCol: CSSProperties = { flex: "1 1 320px", minWidth: 0 };

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  return () => {
    if (!Demo) return <VocabTable rows={rows} />;
    return (
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 40 }}>
        <div style={demoCol}>
          <Demo />
        </div>
        <div style={refCol}>
          <VocabTable rows={rows} />
        </div>
      </div>
    );
  };
}
