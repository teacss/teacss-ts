// Renders a category's generated class -> emitted-CSS reference table.
// Shared by every rules/<category> MDX docs page.

import type { CSSProperties } from "react";

export type VocabRow = { class: string; css: string; note?: string };

const cell: CSSProperties = { padding: "6px 10px", borderBottom: "1px solid #e4e4e7", verticalAlign: "top", textAlign: "left" };
const code: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13, whiteSpace: "pre-wrap" };

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
      <thead>
        <tr>
          <th style={{ ...cell, color: "#71717a", fontWeight: 600 }}>Class</th>
          <th style={{ ...cell, color: "#71717a", fontWeight: 600 }}>Emitted CSS</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.class}>
            <td style={cell}>
              <code style={{ ...code, color: "#7c3aed" }}>{r.class}</code>
            </td>
            <td style={cell}>
              <code style={code}>{r.css}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
