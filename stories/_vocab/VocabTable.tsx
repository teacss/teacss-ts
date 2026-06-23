// Renders a category's generated class -> emitted-CSS reference table.
// Mounted on each rules/<category> story page below the demo.

import type { CSSProperties } from "react";
import { formatCss } from "./formatCss";

export type VocabRow = { class: string; css: string };

// Theme-aware via currentColor: the table sits inside the story canvas, which
// sets foreground/background per light/dark theme. Borders/muted text derive
// from currentColor so they adapt instead of being hardcoded light values.
const border = "color-mix(in oklab, currentColor 15%, transparent)";
const muted = "color-mix(in oklab, currentColor 60%, transparent)";
const cell: CSSProperties = { padding: "6px 10px", borderBottom: `1px solid ${border}`, verticalAlign: "top", textAlign: "left" };
const code: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13, whiteSpace: "pre-wrap" };

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14, color: "var(--color-foreground)" }}>
      <thead>
        <tr>
          <th style={{ ...cell, color: muted, fontWeight: 600 }}>Class</th>
          <th style={{ ...cell, color: muted, fontWeight: 600 }}>Emitted CSS</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.class}>
            <td style={cell}>
              <code style={{ ...code, color: "color-mix(in oklab, currentColor 50%, #7c3aed)" }}>{r.class}</code>
            </td>
            <td style={cell}>
              <code style={code}>{formatCss(r.class, r.css)}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
