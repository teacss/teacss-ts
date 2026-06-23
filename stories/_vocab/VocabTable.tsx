// Renders a category's generated class -> emitted-CSS reference table.
// Mounted beside each rules/<category> demo on the property page.

import type { CSSProperties } from "react";
import { formatCss } from "./formatCss";

export type VocabRow = { class: string; css: string };

// Theme-aware via currentColor: the table sits inside the story canvas, which
// sets foreground per light/dark theme. Hairlines and muted text derive from
// currentColor so they adapt instead of being hardcoded. Restrained: a quiet
// uppercase header, hairline row separators, the input class in the one accent,
// the emitted rule in the foreground.
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const hairline = "color-mix(in oklab, currentColor 9%, transparent)";
const headRule = "color-mix(in oklab, currentColor 16%, transparent)";
const muted = "color-mix(in oklab, currentColor 50%, transparent)";
const accent = "#7c3aed";

const th: CSSProperties = { padding: "4px 16px 8px", textAlign: "left", fontFamily: mono, fontSize: 11, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: muted, borderBottom: `1px solid ${headRule}` };
const td: CSSProperties = { padding: "7px 16px", borderBottom: `1px solid ${hairline}`, verticalAlign: "top", textAlign: "left" };
const code: CSSProperties = { fontFamily: mono, fontSize: 12.5, lineHeight: 1.5, whiteSpace: "pre-wrap" };

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <table style={{ borderCollapse: "collapse", width: "100%", color: "var(--color-foreground)" }}>
      <thead>
        <tr>
          <th style={th}>Class</th>
          <th style={th}>Emitted CSS</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.class}>
            <td style={{ ...td, width: "1%", whiteSpace: "nowrap" }}>
              <code style={{ ...code, color: accent }}>{r.class}</code>
            </td>
            <td style={td}>
              <code style={code}>{formatCss(r.class, r.css)}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
