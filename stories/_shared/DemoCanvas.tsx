import { createContext, type ReactNode, useContext } from "react";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

// Shared Storybook chrome is authored with TeaCSS utilities so the docs UI
// follows the same preset-standard style system that it teaches.

const hairline = "color-mix(in oklab, currentColor 10%, transparent)";
const RuleReferenceContext = createContext<{ content: ReactNode; note?: ReactNode } | null>(null);
const StoryLearningSupplementContext = createContext<ReactNode>(null);
const StandardExamplesContext = createContext<{ suppressInlineReferences: boolean } | null>(null);

const canvasClassName = "display:grid gap:5x text-color:$color-foreground font-family:sans font-size:[14px] line-height:[1.5]";
const headerClassName = "display:grid gap:1x p-b:4x border-b border-b-color:[color-mix(in_oklab,currentColor_10%,transparent)]";
const titleClassName = "m:0 font-family:sans font-size:[16px] font-weight:6x letter-spacing:0 text-color:$color-foreground";
const introClassName = "m:0 max-w:[67ch] font-size:[13.5px] line-height:[1.6] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const sectionClassName = "display:grid gap:4x align-items:start min-w:0";
const sectionInfoClassName = "display:grid align-content:start gap:1x min-w:0";
const sectionTitleClassName = "m:0 font-size:[12.5px] font-weight:7x";
const sectionSampleClassName = "min-w:0";
const labelClassName = "font-family:mono font-size:[12.5px] text-color:$teacss-accent bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] p-x:2x overflow-wrap:anywhere word-break:break-word";
const noteClassName = "m:0 font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const referenceLinkClassName = "text-color:$teacss-accent";
const collapsibleSummaryClassName = "cursor:pointer text-color:$teacss-accent font-size:[13px] font-weight:7x outline-offset:3";
const collapsibleTitleClassName = "font-weight:7x";
const collapsibleNoteClassName = "m-t:1x m-x:0 m-b:0 max-w:[72ch] text-color:[color-mix(in_oklab,var(--color-foreground,#18181b)_55%,transparent)] font-size:[12.5px] font-weight:normal line-height:[1.45]";
const collapsibleBodyClassName = "p-t:2x";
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
    <header className={headerClassName}>
      <h2 className={titleClassName}>{title}</h2>
      <p className={introClassName}>
        {intro}
        {w3cReference ? (
          <>
            {intro ? " " : null}
            <a href={w3cReference.url} target="_blank" rel="noreferrer" className={referenceLinkClassName}>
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
  const learningSupplement = useContext(StoryLearningSupplementContext);
  return (
    <section className={canvasClassName}>
      <style>{sectionsCss}</style>
      <PropertyIntro title={title} intro={intro} />
      <CoreExamplesSection note={examplesNote} suppressInlineReferences={Boolean(ruleReferenceContent)}>
        {children}
        {learningSupplement}
      </CoreExamplesSection>
      {ruleReferenceContent ? <TokenReferenceSection note={ruleReference.note}>{ruleReferenceContent}</TokenReferenceSection> : null}
    </section>
  );
}

export function StoryLearningSupplementProvider({ supplement, children }: { supplement?: ReactNode; children: ReactNode }) {
  return <StoryLearningSupplementContext.Provider value={supplement ?? null}>{children}</StoryLearningSupplementContext.Provider>;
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
    <details open data-collapsible-reference="" data-examples-reference="open">
      <summary className={collapsibleSummaryClassName}>
        <span className={collapsibleTitleClassName}>Core examples</span>
        <p className={collapsibleNoteClassName}>{note}</p>
      </summary>
      <div className={collapsibleBodyClassName} data-collapsible-body="" data-examples-reference-body="">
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
      <details data-collapsible-reference="" data-token-reference="collapsed">
        <summary className={collapsibleSummaryClassName}>
          <span className={collapsibleTitleClassName}>Token reference</span>
          <p className={collapsibleNoteClassName}>{note}</p>
        </summary>
        <div className={collapsibleBodyClassName} data-collapsible-body="" data-token-reference-body="">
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
    <article className={sectionClassName} data-demo-section-row="">
      <div className={sectionInfoClassName}>
        <h4 className={sectionTitleClassName}>
          <code className={labelClassName}>{label}</code>
        </h4>
        {note ? <p className={noteClassName}>{note}</p> : null}
      </div>
      <div className={sectionSampleClassName} data-demo-section-samples="">
        {children}
      </div>
    </article>
  );
}
