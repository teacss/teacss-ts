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
// The demo sits on a fixed-width white panel, scoped to a light context (its own
// --color-* vars) so its currentColor-derived surfaces stay readable regardless
// of the active Storybook theme. A full-height hairline divides it from the
// class list, which takes the rest of the width and flows into columns.
const demoPanel = {
  flex: "0 0 360px",
  maxWidth: "100%",
  boxSizing: "border-box",
  padding: "20px 28px 24px 20px",
  background: "#ffffff",
  color: "#18181b",
  borderRight: "1px solid #d4d4d8",
  "--color-foreground": "#18181b",
  "--color-background": "#ffffff",
} as CSSProperties;
const tablePanel: CSSProperties = { flex: "1 1 360px", minWidth: 0, paddingLeft: 28, paddingTop: 20 };

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  return () => {
    if (!Demo) return <VocabTable rows={rows} />;
    return (
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch" }}>
        <div style={demoPanel}>
          <Demo />
        </div>
        <div style={tablePanel}>
          <VocabTable rows={rows} />
        </div>
      </div>
    );
  };
}
