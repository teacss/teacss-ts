import { createContext, type ReactNode, useContext, useState } from "react";
import { LearningWorkbench, useLearning } from "../learning";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

// Shared Storybook chrome is authored with TeaCSS utilities so the docs UI
// follows the same preset-standard style system that it teaches.

type RuleReferenceContent = ReactNode | (() => ReactNode);

const RuleReferenceContext = createContext<{ content: RuleReferenceContent; note?: ReactNode; overview?: ReactNode; inlineReference: boolean } | null>(null);
const StandardExamplesContext = createContext<{ sectionHeadingLevel: 2 | 3; suppressInlineReferences: boolean } | null>(null);
export type DemoAuditMode = "default" | "force-token-reference" | "suppress-token-reference";
const DemoAuditModeContext = createContext<DemoAuditMode>("default");

const canvasClassName = "d:grid gap:[32px] min-w:0 text-color:neutral-950 font-family:sans font-size:[15px] line-height:[1.65]";
const headerClassName = "d:grid gap:4 p-b:6 border-n-width:1 border-n-style:solid border-n-color:neutral-400";
const titleClassName = "m:0 font-family:sans font-size:[34px] font-size:[28px]@max-[620px] font-weight:7x letter-spacing:0 line-height:[1.2] text-color:primary-950 overflow-wrap:anywhere";
const introClassName = "m:0 max-w:[70ch] font-size:[16px] line-height:[1.7] text-color:neutral-950";
export const demoExampleRowClassName = "d:grid grid-columns:[minmax(0,0.32fr)_minmax(0,0.68fr)] grid-columns:[minmax(0,1fr)]@max-[760px] gap:6 align-items:start min-w:0 p-block:6 p-u:0@first border-u-width:1 border-u-width:0@first border-u-style:solid border-u-color:neutral-400";
const sectionInfoClassName = "d:grid align-content:start gap:[12px] min-w:0";
const sectionTitleClassName = "m:0 font-size:[16px] font-weight:7x line-height:[1.5] text-color:neutral-950";
const sectionSampleClassName = "min-w:0 border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-150 p:[20px] p:[16px]@max-[620px]";
const labelClassName = "font-family:mono font-size:[14px] text-color:primary-900 overflow-wrap:anywhere";
const noteClassName = "m:0 max-w:[42ch] font-size:[14px] line-height:[1.65] text-color:neutral-900";
const referenceLinkClassName = "text-color:primary-900 decoration-line:underline decoration-thickness:1 underline-offset:3";
const collapsibleClassName = "min-w:0";
const collapsibleSummaryClassName = "cursor:pointer p:5 rd:3x border-width:1 border-color:neutral-400 bg-color:neutral-150 bg-color:neutral-200@hover text-color:primary-950 font-size:[20px] font-weight:7x line-height:[1.4] outline-offset:4 outline-color:focused-900@focus-visible content:normal@::marker";
const collapsibleTitleClassName = "font-weight:7x";
const collapsibleNoteClassName = "d:block m-u:2 max-w:[72ch] text-color:neutral-900 font-size:[14px] font-weight:normal line-height:[1.65]";
const collapsibleBodyClassName = "p-t:[24px]";

export function DemoAuditModeProvider({ mode, children }: { mode: DemoAuditMode; children: ReactNode }) {
  return <DemoAuditModeContext.Provider value={mode}>{children}</DemoAuditModeContext.Provider>;
}

export function PropertyIntro({ title, intro, overview }: { title: ReactNode; intro?: ReactNode; overview?: ReactNode }) {
  const w3cReference = w3cCssPropertyReferenceForTitle(title);

  return (
    <header className={headerClassName}>
      <h1 className={titleClassName}>{title}</h1>
      {intro ? <p className={introClassName}>{intro}</p> : null}
      {w3cReference ? (
        <p className="m:0 font-size:[14px]">
          <a href={w3cReference.url} target="_blank" rel="noreferrer" className={referenceLinkClassName}>
            W3C CSS: {w3cReference.property}
          </a>
        </p>
      ) : null}
      {overview}
    </header>
  );
}

export function DemoCanvas({ title, intro, examplesNote, inlineExamples = false, children }: { title: ReactNode; intro?: ReactNode; examplesNote?: ReactNode; inlineExamples?: boolean; children?: ReactNode }) {
  const session = useLearning();
  const learning = session?.definition.id.startsWith("standard-") ? session : undefined;
  const ruleReference = useContext(RuleReferenceContext);
  const ruleReferenceContent = ruleReference?.content;
  let renderedRuleReference: ReactNode = null;
  if (ruleReference && ruleReferenceContent) {
    if (ruleReference.inlineReference) renderedRuleReference = typeof ruleReferenceContent === "function" ? ruleReferenceContent() : ruleReferenceContent;
    else renderedRuleReference = <TokenReferenceSection note={ruleReference.note}>{ruleReferenceContent}</TokenReferenceSection>;
  }

  return (
    <section className={canvasClassName}>
      <PropertyIntro title={title} intro={learning ? (typeof intro === "string" ? (intro.split(". ")[0].length >= 40 ? intro.split(". ")[0] + "." : intro) : intro) : intro} overview={learning ? undefined : ruleReference?.overview} />
      {learning ? <LearningWorkbench /> : null}
      {children == null ? null : inlineExamples ? (
        <StandardExamplesContent sectionHeadingLevel={2} suppressInlineReferences={Boolean(ruleReferenceContent)}>
          {children}
        </StandardExamplesContent>
      ) : (
        <CoreExamplesSection note={examplesNote} suppressInlineReferences={Boolean(ruleReferenceContent)}>
          {children}
        </CoreExamplesSection>
      )}
      {learning && ruleReference?.overview ? <aside>{ruleReference.overview}</aside> : null}
      {renderedRuleReference}
    </section>
  );
}

export function RuleReferenceProvider({ reference, referenceNote, overview, inlineReference = false, children }: { reference: RuleReferenceContent; referenceNote?: ReactNode; overview?: ReactNode; inlineReference?: boolean; children: ReactNode }) {
  const parentReference = useContext(RuleReferenceContext);
  return <RuleReferenceContext.Provider value={{ content: reference, note: referenceNote, overview: overview ?? parentReference?.overview, inlineReference }}>{children}</RuleReferenceContext.Provider>;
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
      <div className="dc-sections min-w:0">{children}</div>
    </StandardExamplesContext.Provider>
  );
}

export function CoreExamplesSection({ note = "Compare the main ways to use this property. Each sample applies the TeaCSS class shown beside it.", suppressInlineReferences = false, children }: { note?: ReactNode; suppressInlineReferences?: boolean; children: ReactNode }) {
  const parentContext = useContext(StandardExamplesContext);
  const session = useLearning();
  const learning = session?.definition.id.startsWith("standard-") ? session : undefined;

  if (parentContext) return <>{children}</>;

  if (learning)
    return (
      <section className="d:grid gap:4 min-w:0" data-examples-reference="open">
        <h2 className={sectionTitleClassName} data-doc-heading="" id="more-examples">
          More examples
        </h2>
        <p className={introClassName}>{note}</p>
        <StandardExamplesContent sectionHeadingLevel={3} suppressInlineReferences={suppressInlineReferences}>
          {children}
        </StandardExamplesContent>
      </section>
    );

  return (
    <details open className={collapsibleClassName} data-collapsible-reference="" data-examples-reference="open">
      <summary className={collapsibleSummaryClassName}>
        {/* biome-ignore lint/a11y/useSemanticElements: a native h2 cannot share this summary with the sibling note content. */}
        <span role="heading" aria-level={2} className={collapsibleTitleClassName} data-doc-heading="">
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

export function TokenReferenceSection({ note = "Look up theme tokens, CSS keywords, custom values, and global keywords. Select a token to inspect its generated CSS.", children }: { note?: ReactNode; children: RuleReferenceContent }) {
  const examplesContext = useContext(StandardExamplesContext);
  const auditMode = useContext(DemoAuditModeContext);
  const [expanded, setExpanded] = useState(false);
  const renderReference = expanded || auditMode === "force-token-reference";

  if (auditMode === "suppress-token-reference") return null;
  if (examplesContext?.suppressInlineReferences) return null;

  return (
    <details id="token-reference" className={collapsibleClassName} data-collapsible-reference="" data-token-reference={expanded ? "open" : "collapsed"} onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary className={collapsibleSummaryClassName}>
        {/* biome-ignore lint/a11y/useSemanticElements: a native h2 cannot share this summary with the sibling note content. */}
        <span role="heading" aria-level={2} className={collapsibleTitleClassName} data-doc-heading="">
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
    <article className={demoExampleRowClassName} data-demo-section-row="">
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
