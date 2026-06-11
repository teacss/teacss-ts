import type { CSSProperties, ReactNode } from "react";

// Inline-style scaffolding shared by every rules gallery demo. Only the layout
// frame uses inline styles; the utilities being demonstrated are applied as real
// TeaCSS className strings inside each demo and surfaced via DemoSection's label.

const canvasStyle: CSSProperties = {
  display: "grid",
  gap: 24,
  maxWidth: 860,
  padding: 24,
  color: "var(--color-foreground, #18181b)",
  background: "var(--color-background, #fff)",
  fontFamily: "ui-sans-serif, system-ui, sans-serif",
};

const headingStyle: CSSProperties = { margin: 0, fontSize: 24, lineHeight: 1.2 };
const introStyle: CSSProperties = { margin: 0, lineHeight: 1.6, color: "#52525b" };

const sectionStyle: CSSProperties = {
  display: "grid",
  gap: 12,
  padding: 16,
  border: "1px solid #d4d4d8",
  borderRadius: 8,
};

const labelStyle: CSSProperties = {
  margin: 0,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontSize: 14,
  color: "#7c3aed",
};

const noteStyle: CSSProperties = { margin: 0, fontSize: 13, lineHeight: 1.5, color: "#71717a" };

export function DemoCanvas({ title, intro, children }: { title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <main style={canvasStyle}>
      <h1 style={headingStyle}>{title}</h1>
      {intro ? <p style={introStyle}>{intro}</p> : null}
      {children}
    </main>
  );
}

// `label` is the literal class string being demonstrated (e.g. "p:4"); the same
// string is applied as a className on an element inside `children`.
export function DemoSection({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section style={sectionStyle}>
      <code style={labelStyle}>{label}</code>
      {note ? <p style={noteStyle}>{note}</p> : null}
      {children}
    </section>
  );
}
