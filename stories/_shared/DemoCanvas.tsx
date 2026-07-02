import { type CSSProperties, createContext, type ReactNode, useContext } from "react";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

// Inline-style scaffolding shared by every rules gallery demo. Restrained and
// theme-aware (neutral surfaces and hairlines derive from `currentColor` so they
// adapt to light/dark). A docs-style header (neutral title + muted description
// under a hairline) tops a stack of "example" blocks: each pairs a code-chip
// class label with the real element it's applied to. Section dividers keep the
// examples distinct.

const fg = "var(--color-foreground, #18181b)";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const hairline = "color-mix(in oklab, currentColor 10%, transparent)";
const accent = "var(--teacss-accent, #0f766e)";

const canvasStyle: CSSProperties = { display: "grid", gap: 20, color: fg, fontFamily: sans, fontSize: 14, lineHeight: 1.5 };
const headerStyle: CSSProperties = { display: "grid", gap: 5, paddingBottom: 16, borderBottom: `1px solid ${hairline}` };
const titleStyle: CSSProperties = { margin: 0, fontFamily: sans, fontSize: 16, fontWeight: 600, letterSpacing: 0, color: fg };
const introStyle: CSSProperties = { margin: 0, fontSize: 13.5, lineHeight: 1.6, color: muted, maxWidth: "67ch" };
const sectionStyle: CSSProperties = { display: "grid", gap: 8 };
const labelStyle: CSSProperties = { margin: 0, justifySelf: "start", fontFamily: mono, fontSize: 12.5, color: accent, background: "color-mix(in oklab, currentColor 7%, transparent)", padding: "2px 7px" };
const noteStyle: CSSProperties = { margin: 0, fontSize: 12.5, lineHeight: 1.5, color: muted };
const referenceLinkStyle: CSSProperties = { color: accent };
const RuleReferenceContext = createContext<ReactNode>(null);

// Hairline divider between examples so each reads as a distinct block (the first
// keeps no rule). `dc-*` names have no colon → ignored by the TeaCSS scanner.
const sectionsCss = `.dc-sections { display: grid; }
.dc-sections > * { padding-top: 18px; margin-top: 18px; border-top: 1px solid ${hairline}; }
.dc-sections > *:first-child { padding-top: 0; margin-top: 0; border-top: 0; }`;

export function PropertyIntro({ title, intro }: { title: ReactNode; intro?: ReactNode }) {
  const w3cReference = w3cCssPropertyReferenceForTitle(title);
  if (!intro && !w3cReference) return null;

  return (
    <header style={headerStyle}>
      <h2 style={titleStyle}>{title}</h2>
      <p style={introStyle}>
        {intro}
        {w3cReference ? (
          <>
            {intro ? " " : null}
            <a href={w3cReference.url} target="_blank" rel="noreferrer" style={referenceLinkStyle}>
              W3C CSS: {w3cReference.property}
            </a>
          </>
        ) : null}
      </p>
    </header>
  );
}

export function DemoCanvas({ title, intro, children }: { title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  const ruleReference = useContext(RuleReferenceContext);
  return (
    <section style={canvasStyle}>
      <style>{sectionsCss}</style>
      <PropertyIntro title={title} intro={intro} />
      <div className="dc-sections">
        {ruleReference}
        {children}
      </div>
    </section>
  );
}

export function RuleReferenceProvider({ reference, children }: { reference: ReactNode; children: ReactNode }) {
  return <RuleReferenceContext.Provider value={reference}>{children}</RuleReferenceContext.Provider>;
}

// `label` is the literal class string being demonstrated (e.g. "p:4x"), rendered
// as a code chip; the same string is applied as a className on `children`.
export function DemoSection({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div style={sectionStyle}>
      <code style={labelStyle}>{label}</code>
      {note ? <p style={noteStyle}>{note}</p> : null}
      {children}
    </div>
  );
}
