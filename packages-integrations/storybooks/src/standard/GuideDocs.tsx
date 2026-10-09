import type { ReactNode } from "react";
import { CopyButton } from "../learning/CopyButton";
import { type CodeLanguage, HighlightedCode } from "./CodeHighlight";

const sourceGlob = "./src/**/*." + "{ts,tsx,html}";

export const cssEntryExample = ["/* index.css or src/index.css */", '@presets "standard";   /* required */', '@source "' + sourceGlob + '";       /* scanned files */', "@custom {", "  --color-brand-500: #0f766e;", "}", "@teacss;                             /* generated utilities */"].join("\n");

export const packageEntryExample = `{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}`;

export const minimalCssEntryExample = ["/* index.css */", '@presets "standard";', '@source "' + sourceGlob + '";', "@teacss;"].join("\n");

type GuideSummaryItem = {
  copy: ReactNode;
  label: string;
  value: ReactNode;
};

const inlineCodeClassName = "font-family:mono@_code font-size:[0.9em]@_code bg-color:neutral-200@_code p-block:[1px]@_code p-inline:1@_code rd:1x@_code white-space:normal@_code overflow-wrap:anywhere@_code";
const pageClassName = "box-sizing:border-box box-sizing:border-box@_* w:100% min-w:0 font-family:sans font-family:mono@_code text-color:neutral-950";
const headerClassName = "d:grid gap:4 p-u:0 p-inline:0 p-n:4 border-n-width:1 border-n-style:solid border-n-color:neutral-500";
const eyebrowClassName = "m:0 font-family:mono font-size:1x line-height:2x font-weight:6x text-color:primary-900";
const titleClassName = "m:0 font-size:5x font-weight:6x letter-spacing:0 line-height:4x text-color:neutral-950 overflow-wrap:anywhere";
const leadClassName = `m:0 max-w:[70ch] font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900 ${inlineCodeClassName}`;
const strongClassName = "text-color:neutral-950 font-weight:6x";
const linkClassName = "text-color:primary-900 decoration-line:underline decoration-thickness:1 underline-offset:3";
const summaryClassName = "d:grid grid-columns:[minmax(0,1fr)]@max-[860px] gap:4 m-u:2";
const summaryColumnClassNames = { adaptive: "grid-columns:[repeat(auto-fit,minmax(145px,1fr))]", four: "grid-columns:[repeat(4,minmax(0,1fr))]" } as const;
const summaryItemBaseClassName = "min-w:0 border-u-width:1 border-u-style:solid p-u:4";
const summaryAccentClassName = "border-u-color:neutral-500";
const summaryLabelClassName = "d:block m-u:0 m-inline:0 m-n:1 font-family:mono font-size:1x line-height:2x font-weight:6x text-color:neutral-900";
const summaryValueClassName = "d:block m:0 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x text-color:neutral-950";
const summaryCopyClassName = `m-u:2 m-inline:0 m-n:0 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900 ${inlineCodeClassName}`;
const stepBaseClassName = "d:grid grid-columns:[32px_minmax(0,1fr)] grid-columns:[minmax(0,1fr)]@max-[620px] gap:[0_16px] gap:3@max-[620px] p-block:4 border-u-style:solid border-u-color:neutral-500";
const stepNumberClassName = "w:8 h:8 d:grid pli:center rd:1x font-family:mono font-size:2x line-height:2x font-weight:6x text-color:neutral-950 bg-color:neutral-200";
const stepBodyClassName = "min-w:0 d:grid gap:4";
const stepTitleClassName = "m:0 font-size:3x font-weight:6x letter-spacing:0 line-height:[calc(var(--spacing)*5.5)] text-color:neutral-950 overflow-wrap:anywhere";
const paragraphClassName = `m:0 max-w:[72ch] font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-950 ${inlineCodeClassName}`;
const sectionLabelClassName = "m-u:1 m-inline:0 m-n:0 font-family:mono font-size:1x line-height:2x font-weight:6x text-color:neutral-900";
const codeClassName = "m:0 max-w:100% overflow-x:auto rd:4x bg-color:neutral-100 text-color:neutral-950 p:4 font-family:mono font-size:2x line-height:2x white-space:pre";
const gridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(230px,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:4 m:0";
const cardClassName = "min-w:0 rd:4x bg-color:neutral-100 p:4";
const cardTitleClassName = "m-u:0 m-inline:0 m-n:2 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x letter-spacing:0 text-color:neutral-950";
const cardTextClassName = `m:0 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900 ${inlineCodeClassName}`;
const choiceGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[860px] gap:4";
const choiceClassName = "d:grid alc:start gap:3 min-w:0 rd:4x bg-color:neutral-100 p:4";
const choiceTitleClassName = "m:0 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x text-color:neutral-950";
const choiceCopyClassName = `m:0 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900 ${inlineCodeClassName}`;
const splitClassName = "d:grid grid-columns:[minmax(0,0.85fr)_minmax(0,1.15fr)] grid-columns:[minmax(0,1fr)]@max-[860px] gap:4 ali:start";
const stackClassName = "d:grid gap:4 min-w:0";
const flowClassName = "d:flex flex-wrap:wrap gap:2 m:0 p:0 list-style-type:none";
const flowItemClassName = "d:flex ali:center min-h:8 p-block:1 p-inline:3 rd:1x bg-color:neutral-100 font-size:1x line-height:2x font-weight:6x";
const listClassName = `m:0 p-s:5 d:grid gap:2 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-950 ${inlineCodeClassName}`;
const noteClassName = `m:0 p:4 border-s-width:2 border-s-style:solid border-s-color:primary-900 bg-color:neutral-100 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-950 ${inlineCodeClassName}`;
const tableRegionClassName = "max-w:100% overflow-x:auto outline-offset:3";
const tableClassName = `w:100% border-collapse:collapse m:0 font-size:2x line-height:2x text-align:start@_th font-size:1x@_th font-weight:5x@_th text-color:neutral-950@_th border-n-width:1@_th border-n-style:solid@_th border-n-color:neutral-500@_th p-block:1.5@_th p-inline:3@_th border-n-width:1@_td border-n-style:solid@_td border-n-color:neutral-500@_td p-block:1.5@_td p-inline:3@_td vertical-align:top@_td ${inlineCodeClassName}`;

export function GuidePage({ children, className }: { children: ReactNode; className?: string; wide?: boolean }) {
  // The site frame owns page width; keep the wide prop accepted by existing guides.
  return <div className={className ? `${pageClassName} ${className}` : pageClassName}>{children}</div>;
}

export function GuideHeader({ eyebrow, title, children }: { eyebrow: ReactNode; title: ReactNode; children: ReactNode }) {
  return (
    <header className={headerClassName}>
      <p className={eyebrowClassName}>{eyebrow}</p>
      <h1 className={titleClassName}>{title}</h1>
      {children}
    </header>
  );
}

export function GuideLead({ children }: { children: ReactNode }) {
  return (
    <p className={leadClassName} data-learning-lead="">
      {children}
    </p>
  );
}

export function GuideStrong({ children }: { children: ReactNode }) {
  return <strong className={strongClassName}>{children}</strong>;
}

export function GuideW3cLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a className={linkClassName} href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function GuideSummary({ ariaLabel, columns = "four", items }: { ariaLabel: string; columns?: keyof typeof summaryColumnClassNames; items: readonly GuideSummaryItem[] }) {
  return (
    <section className={`${summaryClassName} ${summaryColumnClassNames[columns]}`} aria-label={ariaLabel}>
      {items.map((item) => (
        <div key={item.label} className={`${summaryItemBaseClassName} ${summaryAccentClassName}`}>
          <span className={summaryLabelClassName}>{item.label}</span>
          <strong className={summaryValueClassName}>{item.value}</strong>
          <p className={summaryCopyClassName}>{item.copy}</p>
        </div>
      ))}
    </section>
  );
}

export const GuideCode = ({ children, language = "auto" }: { children: string; language?: CodeLanguage }) => (
  // biome-ignore lint/a11y/noNoninteractiveTabindex: the named scroll region must be keyboard reachable when code overflows.
  <section className={codeClassName} data-learning-code="" aria-label="Code example" tabIndex={0}>
    <div className="d:flex juc:end m-n:2">
      <CopyButton text={children} label="Copy code" />
    </div>
    <pre className="m:0 font-family:inherit white-space:inherit">
      <code>
        <HighlightedCode code={children} language={language} />
      </code>
    </pre>
  </section>
);

export function GuideGrid({ children }: { children: ReactNode }) {
  return <div className={gridClassName}>{children}</div>;
}

export function GuideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={cardClassName}>
      <h3 className={cardTitleClassName}>{title}</h3>
      <p className={cardTextClassName}>{children}</p>
    </div>
  );
}

export function GuideChoiceGrid({ children }: { children: ReactNode }) {
  return <div className={choiceGridClassName}>{children}</div>;
}

export function GuideChoice({ title, ariaLabel = title, copy, children }: { title: string; ariaLabel?: string; copy: ReactNode; children: ReactNode }) {
  return (
    <section className={choiceClassName} aria-label={ariaLabel}>
      <h4 className={choiceTitleClassName}>{title}</h4>
      <p className={choiceCopyClassName}>{copy}</p>
      {children}
    </section>
  );
}

export function GuideSplit({ children }: { children: ReactNode }) {
  return <div className={splitClassName}>{children}</div>;
}

export function GuideStack({ children }: { children: ReactNode }) {
  return <div className={stackClassName}>{children}</div>;
}

export function GuideParagraph({ children }: { children: ReactNode }) {
  return <p className={paragraphClassName}>{children}</p>;
}

export function GuideSectionLabel({ children }: { children: ReactNode }) {
  return <p className={sectionLabelClassName}>{children}</p>;
}

export function GuideFlow({ ariaLabel, items }: { ariaLabel: string; items: readonly ReactNode[] }) {
  return (
    <ul className={flowClassName} aria-label={ariaLabel}>
      {items.map((item, index) => (
        <li key={typeof item === "string" ? item : index} className={flowItemClassName}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function GuideList({ children }: { children: ReactNode }) {
  return <ul className={listClassName}>{children}</ul>;
}

export function GuideNote({ children }: { children: ReactNode }) {
  return <p className={noteClassName}>{children}</p>;
}

export function GuideTable({ ariaLabel = "Reference table", children }: { ariaLabel?: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the named scroll region must be keyboard reachable when the table overflows.
    <section className={tableRegionClassName} aria-label={ariaLabel} tabIndex={0}>
      <table className={tableClassName}>{children}</table>
    </section>
  );
}

export function GuideStep({ n, title, first = false, children }: { n: number; title: string; first?: boolean; children: ReactNode }) {
  return (
    <section className={`${stepBaseClassName} ${first ? "border-u-width:0" : "border-u-width:1"}`} data-learning-step="">
      <div className={stepNumberClassName}>{n}</div>
      <div className={stepBodyClassName}>
        <h3 className={stepTitleClassName} data-doc-heading="">
          {title}
        </h3>
        {children}
      </div>
    </section>
  );
}
