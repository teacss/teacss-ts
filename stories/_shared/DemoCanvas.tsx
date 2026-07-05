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
const neutralMuted = "color-mix(in oklab, var(--color-foreground, #18181b) 55%, transparent)";
const hairline = "color-mix(in oklab, currentColor 10%, transparent)";
const accent = "var(--teacss-accent, #0f766e)";

const canvasStyle: CSSProperties = { display: "grid", gap: 20, color: fg, fontFamily: sans, fontSize: 14, lineHeight: 1.5 };
const headerStyle: CSSProperties = { display: "grid", gap: 5, paddingBottom: 16, borderBottom: `1px solid ${hairline}` };
const titleStyle: CSSProperties = { margin: 0, fontFamily: sans, fontSize: 16, fontWeight: 600, letterSpacing: 0, color: fg };
const introStyle: CSSProperties = { margin: 0, fontSize: 13.5, lineHeight: 1.6, color: muted, maxWidth: "67ch" };
const sectionStyle: CSSProperties = { display: "grid", gap: 16, alignItems: "start", minWidth: 0 };
const sectionInfoStyle: CSSProperties = { display: "grid", alignContent: "start", gap: 5, minWidth: 0 };
const sectionTitleStyle: CSSProperties = { margin: 0, fontSize: 12.5, fontWeight: 650 };
const sectionSampleStyle: CSSProperties = { minWidth: 0 };
const labelStyle: CSSProperties = { fontFamily: mono, fontSize: 12.5, color: accent, background: "color-mix(in oklab, currentColor 7%, transparent)", padding: "2px 7px", overflowWrap: "anywhere", wordBreak: "break-word" };
const noteStyle: CSSProperties = { margin: 0, fontSize: 12.5, lineHeight: 1.5, color: muted };
const referenceLinkStyle: CSSProperties = { color: accent };
const RuleReferenceContext = createContext<{ content: ReactNode; note?: ReactNode } | null>(null);
const StandardExamplesContext = createContext<{ suppressInlineReferences: boolean } | null>(null);

const collapsibleDetails: CSSProperties = {};
const collapsibleSummary: CSSProperties = {
  cursor: "pointer",
  color: accent,
  fontSize: 13,
  fontWeight: 650,
  outlineOffset: 3,
};
const collapsibleTitle: CSSProperties = { fontWeight: 650 };
const collapsibleNote: CSSProperties = { marginTop: 4, color: neutralMuted, fontSize: 12.5, fontWeight: 400, lineHeight: 1.45, maxWidth: "72ch" };
const collapsibleBody: CSSProperties = { paddingTop: 8 };
const collapsibleCss = `[data-collapsible-reference]:not([open]) [data-collapsible-body] {
  display: none !important;
}`;

// Hairline divider between examples so each reads as a distinct block (the first
// keeps no rule). `dc-*` names have no colon → ignored by the TeaCSS scanner.
const sectionsCss = `.dc-sections { display: grid; }
.dc-sections > * { padding-top: 18px; margin-top: 18px; border-top: 1px solid ${hairline}; }
.dc-sections > *:first-child { padding-top: 0; margin-top: 0; border-top: 0; }
[data-demo-section-row] { grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr); }
@media (max-width: 760px) {
  [data-demo-section-row] { grid-template-columns: minmax(0, 1fr); }
}`;

function suppressTokenReferenceForDemoCheck() {
  // The server-side demo checker validates generated references from tables.generated.json.
  return (globalThis as typeof globalThis & { __TEACSS_CHECK_DEMO_CLASSES_SUPPRESS_TOKEN_REFERENCE__?: boolean }).__TEACSS_CHECK_DEMO_CLASSES_SUPPRESS_TOKEN_REFERENCE__ === true;
}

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

export function DemoCanvas({ title, intro, examplesNote, children }: { title: ReactNode; intro?: ReactNode; examplesNote?: ReactNode; children: ReactNode }) {
  const ruleReference = useContext(RuleReferenceContext);
  const ruleReferenceContent = ruleReference?.content;
  return (
    <section style={canvasStyle}>
      <style>{sectionsCss}</style>
      <PropertyIntro title={title} intro={intro} />
      <CoreExamplesSection note={examplesNote} suppressInlineReferences={Boolean(ruleReferenceContent)}>
        {children}
      </CoreExamplesSection>
      {ruleReferenceContent ? <TokenReferenceSection note={ruleReference.note}>{ruleReferenceContent}</TokenReferenceSection> : null}
    </section>
  );
}

export function RuleReferenceProvider({ reference, referenceNote, children }: { reference: ReactNode; referenceNote?: ReactNode; children: ReactNode }) {
  return <RuleReferenceContext.Provider value={{ content: reference, note: referenceNote }}>{children}</RuleReferenceContext.Provider>;
}

export function DemoCanvasWithReference({ title, intro, examplesNote, reference, referenceNote, children }: { title: ReactNode; intro?: ReactNode; examplesNote?: ReactNode; reference: ReactNode; referenceNote?: ReactNode; children: ReactNode }) {
  return (
    <RuleReferenceProvider reference={reference} referenceNote={referenceNote}>
      <DemoCanvas title={title} intro={intro} examplesNote={examplesNote}>
        {children}
      </DemoCanvas>
    </RuleReferenceProvider>
  );
}

export function useStandardExamplesContext() {
  return useContext(StandardExamplesContext);
}

export function CoreExamplesSection({ note = "Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught.", suppressInlineReferences = false, children }: { note?: ReactNode; suppressInlineReferences?: boolean; children: ReactNode }) {
  const parentContext = useContext(StandardExamplesContext);

  if (parentContext) return <>{children}</>;

  return (
    <details open style={collapsibleDetails} data-collapsible-reference="" data-examples-reference="open">
      <summary style={collapsibleSummary}>
        <span style={collapsibleTitle}>Core examples</span>
        <p style={collapsibleNote}>{note}</p>
      </summary>
      <div style={collapsibleBody} data-collapsible-body="" data-examples-reference-body="">
        <StandardExamplesContext.Provider value={{ suppressInlineReferences }}>
          <div className="dc-sections">{children}</div>
        </StandardExamplesContext.Provider>
      </div>
    </details>
  );
}

export function TokenReferenceSection({ note = "Complete list of theme tokens, CSS keywords, supported forms, and global keywords when generated. Open when you need the generated surface.", children }: { note?: ReactNode; children: ReactNode }) {
  const examplesContext = useContext(StandardExamplesContext);

  if (suppressTokenReferenceForDemoCheck()) return null;
  if (examplesContext?.suppressInlineReferences) return null;

  return (
    <>
      <style>{collapsibleCss}</style>
      <details style={collapsibleDetails} data-collapsible-reference="" data-token-reference="collapsed">
        <summary style={collapsibleSummary}>
          <span style={collapsibleTitle}>Token reference</span>
          <p style={collapsibleNote}>{note}</p>
        </summary>
        <div style={collapsibleBody} data-collapsible-body="" data-token-reference-body="">
          {children}
        </div>
      </details>
    </>
  );
}

// `label` is the literal class string being demonstrated (e.g. "p:4x"), rendered
// as a code chip; the same string is applied as a className on `children`.
export function DemoSection({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <article style={sectionStyle} data-demo-section-row="">
      <div style={sectionInfoStyle}>
        <h4 style={sectionTitleStyle}>
          <code style={labelStyle}>{label}</code>
        </h4>
        {note ? <p style={noteStyle}>{note}</p> : null}
      </div>
      <div style={sectionSampleStyle} data-demo-section-samples="">
        {children}
      </div>
    </article>
  );
}
