import { createContext, type ReactNode, useContext, useState } from "react";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

// Shared Storybook chrome is authored with TeaCSS utilities so the docs UI
// follows the same preset-standard style system that it teaches.

type RuleReferenceContent = ReactNode | (() => ReactNode);

const RuleReferenceContext = createContext<{ content: RuleReferenceContent; note?: ReactNode; inlineReference: boolean } | null>(null);
const StandardExamplesContext = createContext<{ sectionHeadingLevel: 2 | 3; suppressInlineReferences: boolean } | null>(null);
export type DemoAuditMode = "default" | "force-token-reference" | "suppress-token-reference";
const DemoAuditModeContext = createContext<DemoAuditMode>("default");

const canvasClassName = "d:grid gap:5x text-color:$color-foreground font-family:sans font-size:[14px] line-height:[1.5]";
const headerClassName = "d:grid gap:1x p-b:4x border-b border-b-color:[color-mix(in_oklab,currentColor_10%,transparent)]";
const titleClassName = "m:0 font-family:sans font-size:[16px] font-weight:6x letter-spacing:0 text-color:$color-foreground";
const introClassName = "m:0 max-w:[67ch] font-size:[13.5px] line-height:[1.6] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const sectionClassName =
  "d:grid grid-columns:[minmax(220px,0.8fr)_minmax(280px,1.2fr)] grid-columns:[minmax(0,1fr)]@max-[760px] gap:4x align-items:start min-w:0 p-t:[18px] p-t:0@first m-t:[18px] m-t:0@first border-t-width:1 border-t-width:0@first border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_10%,transparent)]";
const sectionInfoClassName = "d:grid align-content:start gap:1x min-w:0";
const sectionTitleClassName = "m:0 font-size:[12.5px] font-weight:7x";
const sectionSampleClassName = "min-w:0";
const labelClassName = "font-family:mono font-size:[12.5px] text-color:$teacss-accent bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] p-x:2x overflow-wrap:anywhere";
const noteClassName = "m:0 font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const referenceLinkClassName = "text-color:$teacss-accent";
const collapsibleSummaryClassName = "cursor:pointer text-color:$teacss-accent font-size:[13px] font-weight:7x outline-offset:3 content:normal@::marker";
const collapsibleTitleClassName = "font-weight:7x";
const collapsibleNoteClassName = "d:block m-t:1x m-x:0 m-b:0 max-w:[72ch] text-color:[color-mix(in_oklab,var(--color-foreground,#18181b)_55%,transparent)] font-size:[12.5px] font-weight:normal line-height:[1.45]";
const collapsibleBodyClassName = "p-t:2x";

export function DemoAuditModeProvider({ mode, children }: { mode: DemoAuditMode; children: ReactNode }) {
  return <DemoAuditModeContext.Provider value={mode}>{children}</DemoAuditModeContext.Provider>;
}

export function PropertyIntro({ title, intro }: { title: ReactNode; intro?: ReactNode }) {
  const w3cReference = w3cCssPropertyReferenceForTitle(title);

  return (
    <header className={headerClassName}>
      <h1 className={titleClassName}>{title}</h1>
      {intro || w3cReference ? (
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
      ) : null}
    </header>
  );
}

export function DemoCanvas({ title, intro, examplesNote, inlineExamples = false, children }: { title: ReactNode; intro?: ReactNode; examplesNote?: ReactNode; inlineExamples?: boolean; children?: ReactNode }) {
  const ruleReference = useContext(RuleReferenceContext);
  const ruleReferenceContent = ruleReference?.content;
  let renderedRuleReference: ReactNode = null;
  if (ruleReference && ruleReferenceContent) {
    if (ruleReference.inlineReference) renderedRuleReference = typeof ruleReferenceContent === "function" ? ruleReferenceContent() : ruleReferenceContent;
    else renderedRuleReference = <TokenReferenceSection note={ruleReference.note}>{ruleReferenceContent}</TokenReferenceSection>;
  }

  return (
    <section className={canvasClassName}>
      <PropertyIntro title={title} intro={intro} />
      {children == null ? null : inlineExamples ? (
        <StandardExamplesContent sectionHeadingLevel={2} suppressInlineReferences={Boolean(ruleReferenceContent)}>
          {children}
        </StandardExamplesContent>
      ) : (
        <CoreExamplesSection note={examplesNote} suppressInlineReferences={Boolean(ruleReferenceContent)}>
          {children}
        </CoreExamplesSection>
      )}
      {renderedRuleReference}
    </section>
  );
}

export function RuleReferenceProvider({ reference, referenceNote, inlineReference = false, children }: { reference: RuleReferenceContent; referenceNote?: ReactNode; inlineReference?: boolean; children: ReactNode }) {
  return <RuleReferenceContext.Provider value={{ content: reference, note: referenceNote, inlineReference }}>{children}</RuleReferenceContext.Provider>;
}

export function DemoCanvasWithReference({
  title,
  intro,
  examplesNote,
  inlineExamples,
  reference,
  referenceNote,
  inlineReference,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  examplesNote?: ReactNode;
  inlineExamples?: boolean;
  reference: RuleReferenceContent;
  referenceNote?: ReactNode;
  inlineReference?: boolean;
  children?: ReactNode;
}) {
  return (
    <RuleReferenceProvider reference={reference} referenceNote={referenceNote} inlineReference={inlineReference}>
      <DemoCanvas title={title} intro={intro} examplesNote={examplesNote} inlineExamples={inlineExamples}>
        {children}
      </DemoCanvas>
    </RuleReferenceProvider>
  );
}

export function useStandardExamplesContext() {
  return useContext(StandardExamplesContext);
}

function StandardExamplesContent({ sectionHeadingLevel, suppressInlineReferences, children }: { sectionHeadingLevel: 2 | 3; suppressInlineReferences: boolean; children: ReactNode }) {
  return (
    <StandardExamplesContext.Provider value={{ sectionHeadingLevel, suppressInlineReferences }}>
      <div className="dc-sections">{children}</div>
    </StandardExamplesContext.Provider>
  );
}

export function CoreExamplesSection({ note = "Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught.", suppressInlineReferences = false, children }: { note?: ReactNode; suppressInlineReferences?: boolean; children: ReactNode }) {
  const parentContext = useContext(StandardExamplesContext);

  if (parentContext) return <>{children}</>;

  return (
    <details open data-collapsible-reference="" data-examples-reference="open">
      <summary className={collapsibleSummaryClassName}>
        {/* biome-ignore lint/a11y/useSemanticElements: a native h2 cannot share this summary with the sibling note content. */}
        <span role="heading" aria-level={2} className={collapsibleTitleClassName}>
          Core examples
        </span>
        <span className={collapsibleNoteClassName}>{note}</span>
      </summary>
      <div className={collapsibleBodyClassName} data-collapsible-body="" data-examples-reference-body="">
        <StandardExamplesContent sectionHeadingLevel={3} suppressInlineReferences={suppressInlineReferences}>
          {children}
        </StandardExamplesContent>
      </div>
    </details>
  );
}

export function TokenReferenceSection({ note = "Complete list of theme tokens, CSS keywords, supported forms, and global keywords when generated. Open when you need the generated surface.", children }: { note?: ReactNode; children: RuleReferenceContent }) {
  const examplesContext = useContext(StandardExamplesContext);
  const auditMode = useContext(DemoAuditModeContext);
  const [expanded, setExpanded] = useState(false);
  const renderReference = expanded || auditMode === "force-token-reference";

  if (auditMode === "suppress-token-reference") return null;
  if (examplesContext?.suppressInlineReferences) return null;

  return (
    <details data-collapsible-reference="" data-token-reference={expanded ? "open" : "collapsed"} onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary className={collapsibleSummaryClassName}>
        {/* biome-ignore lint/a11y/useSemanticElements: a native h2 cannot share this summary with the sibling note content. */}
        <span role="heading" aria-level={2} className={collapsibleTitleClassName}>
          Token reference
        </span>
        <span className={collapsibleNoteClassName}>{note}</span>
      </summary>
      <div className={collapsibleBodyClassName} data-collapsible-body="" data-token-reference-body="">
        {renderReference ? (typeof children === "function" ? children() : children) : null}
      </div>
    </details>
  );
}

// `label` is the literal class string being demonstrated (e.g. "p:4x"), rendered
// as a code chip; the same string is applied as a className on `children`.
export function DemoSection({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  const examplesContext = useContext(StandardExamplesContext);
  const Heading = examplesContext?.sectionHeadingLevel === 2 ? "h2" : "h3";

  return (
    <article className={sectionClassName} data-demo-section-row="">
      <div className={sectionInfoClassName}>
        <Heading className={sectionTitleClassName}>
          <code className={labelClassName}>{label}</code>
        </Heading>
        {note ? <p className={noteClassName}>{note}</p> : null}
      </div>
      <div className={sectionSampleClassName} data-demo-section-samples="">
        {children}
      </div>
    </article>
  );
}
