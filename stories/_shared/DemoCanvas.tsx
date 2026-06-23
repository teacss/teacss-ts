import type { CSSProperties, ReactNode } from "react";

// Inline-style scaffolding shared by every rules gallery demo. Restrained and
// theme-aware: neutral surfaces and hairlines derive from `currentColor` so they
// adapt to light/dark; a single violet accent marks the property title. The
// utilities being demonstrated are real TeaCSS className strings inside each
// demo, surfaced via DemoSection's `label`.

const fg = "var(--color-foreground, #18181b)";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const accent = "#7c3aed";

const canvasStyle: CSSProperties = { display: "grid", gap: 20, color: fg, fontFamily: sans, fontSize: 14, lineHeight: 1.5 };
const headerStyle: CSSProperties = { display: "grid", gap: 6 };
const titleStyle: CSSProperties = { margin: 0, fontFamily: mono, fontSize: 14, fontWeight: 600, color: accent };
const introStyle: CSSProperties = { margin: 0, fontSize: 13, lineHeight: 1.6, color: muted, maxWidth: "62ch" };
const sectionStyle: CSSProperties = { display: "grid", gap: 8 };
const labelStyle: CSSProperties = { margin: 0, fontFamily: mono, fontSize: 13, color: fg };
const noteStyle: CSSProperties = { margin: 0, fontSize: 12.5, lineHeight: 1.5, color: muted };

// Hairline divider between sections so each utility reads as a distinct block
// (the first keeps no rule). `dc-*` names have no colon → ignored by TeaCSS.
const sectionsCss = `.dc-sections { display: grid; }
.dc-sections > * { padding-top: 16px; margin-top: 16px; border-top: 1px solid color-mix(in oklab, currentColor 9%, transparent); }
.dc-sections > *:first-child { padding-top: 0; margin-top: 0; border-top: 0; }`;

export function DemoCanvas({ title, intro, children }: { title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <section style={canvasStyle}>
      <style>{sectionsCss}</style>
      <header style={headerStyle}>
        <h2 style={titleStyle}>{title}</h2>
        {intro ? <p style={introStyle}>{intro}</p> : null}
      </header>
      <div className="dc-sections">{children}</div>
    </section>
  );
}

// `label` is the literal class string being demonstrated (e.g. "p:4"); the same
// string is applied as a className on an element inside `children`.
export function DemoSection({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div style={sectionStyle}>
      <code style={labelStyle}>{label}</code>
      {note ? <p style={noteStyle}>{note}</p> : null}
      {children}
    </div>
  );
}
