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

const inlineCodeClassName = "font-family:mono@_code font-size:[0.9em]@_code bg-color:neutral-200@_code p-y:[1px]@_code p-x:[5px]@_code white-space:normal@_code overflow-wrap:anywhere@_code";
const pageClassName = "box-sizing:border-box box-sizing:border-box@_* w:100% min-w:0 font-family:sans font-family:mono@_code text-color:neutral-950 line-height:[1.7]";
const headerClassName = "d:grid gap:[16px] p-t:0 p-x:0 p-b:[32px] border-b-width:1 border-b-style:solid border-b-color:neutral-500";
const eyebrowClassName = "m:0 font-family:mono font-size:[12px] font-weight:[650] text-color:primary-900";
const titleClassName = "m:0 font-size:[34px] font-size:[28px]@max-[620px] font-weight:7x letter-spacing:0 line-height:[1.2] text-color:primary-950";
const leadClassName = `m:0 max-w:[70ch] font-size:[16px] line-height:[1.7] text-color:neutral-900 ${inlineCodeClassName}`;
const strongClassName = "text-color:neutral-950 font-weight:[650]";
const linkClassName = "text-color:primary-900 decoration-line:underline decoration-thickness:1 underline-offset:3";
const summaryClassName = "d:grid grid-columns:[minmax(0,1fr)]@max-[860px] gap:[24px] m-t:[8px]";
const summaryColumnClassNames = { adaptive: "grid-columns:[repeat(auto-fit,minmax(145px,1fr))]", four: "grid-columns:[repeat(4,minmax(0,1fr))]" } as const;
const summaryItemBaseClassName = "min-w:0 border-t-width:1 border-t-style:solid p-t:[16px]";
const summaryAccentClassName = "border-t-color:neutral-500";
const summaryLabelClassName = "d:block m-t:0 m-x:0 m-b:[6px] font-family:mono font-size:[12px] font-weight:[650] text-color:neutral-900";
const summaryValueClassName = "d:block m:0 font-size:[16px] font-weight:7x text-color:primary-950";
const summaryCopyClassName = `m-t:[8px] m-x:0 m-b:0 font-size:[14px] line-height:[1.65] text-color:neutral-900 ${inlineCodeClassName}`;
const stepBaseClassName = "d:grid grid-columns:[36px_minmax(0,1fr)] grid-columns:[minmax(0,1fr)]@max-[620px] gap:[0_20px] gap:[12px]@max-[620px] p-y:[28px] border-t-style:solid border-t-color:neutral-500";
const stepNumberClassName = "w:[34px] h:[34px] d:grid place-items:center font-family:mono font-size:[14px] font-weight:7x text-color:primary-100 bg-color:primary-900";
const stepBodyClassName = "min-w:0 d:grid gap:[16px]";
const stepTitleClassName = "m:0 font-size:[20px] font-weight:7x letter-spacing:0 line-height:[1.35] text-color:primary-950";
const paragraphClassName = `m:0 max-w:[72ch] font-size:[15px] line-height:[1.7] text-color:neutral-950 ${inlineCodeClassName}`;
const sectionLabelClassName = "m-t:1x m-x:0 m-b:0 font-family:mono font-size:[12px] font-weight:[650] text-color:neutral-900";
const codeClassName = "m:0 max-w:100% overflow-x:auto border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-150 text-color:neutral-950 p:[18px] font-family:mono font-size:[13px] line-height:[1.7] white-space:pre";
const gridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(230px,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:[20px] m:0";
const cardClassName = "min-w:0 border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-150 p:[20px]";
const cardTitleClassName = "m-t:0 m-x:0 m-b:[8px] font-size:[16px] font-weight:7x letter-spacing:0 text-color:primary-950";
const cardTextClassName = `m:0 font-size:[14px] line-height:[1.65] text-color:neutral-900 ${inlineCodeClassName}`;
const choiceGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[860px] gap:[20px]";
const choiceClassName = "d:grid align-content:start gap:[12px] min-w:0 border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-150 p:[20px]";
const choiceTitleClassName = "m:0 font-size:[16px] font-weight:7x text-color:primary-950";
const choiceCopyClassName = `m:0 font-size:[14px] line-height:[1.65] text-color:neutral-900 ${inlineCodeClassName}`;
const splitClassName = "d:grid grid-columns:[minmax(0,0.85fr)_minmax(0,1.15fr)] grid-columns:[minmax(0,1fr)]@max-[860px] gap:[24px] align-items:start";
const stackClassName = "d:grid gap:[16px] min-w:0";
const flowClassName = "d:flex flex-wrap:wrap gap:2x m:0 p:0 list-style-type:none";
const flowItemClassName = "d:flex align-items:center min-h:[32px] p-y:1x p-x:[12px] border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-150 font-size:[13px] font-weight:[650]";
const listClassName = `m:0 p-s:[20px] d:grid gap:[8px] font-size:[15px] line-height:[1.7] text-color:neutral-950 ${inlineCodeClassName}`;
const noteClassName = `m:0 p:[16px] border-s-width:2 border-s-style:solid border-s-color:primary-900 bg-color:primary-150 font-size:[15px] line-height:[1.7] text-color:neutral-950 ${inlineCodeClassName}`;
const tableRegionClassName = "max-w:100% overflow-x:auto outline-offset:3";
const tableClassName = `w:100% border-collapse:collapse m:0 font-size:[14px] line-height:[1.65] text-align:start@_th font-weight:7x@_th text-color:primary-950@_th border-b-width:1@_th border-b-style:solid@_th border-b-color:neutral-600@_th p-y:[12px]@_th p-x:2x@_th border-b-width:1@_td border-b-style:solid@_td border-b-color:neutral-500@_td p-y:[12px]@_td p-x:2x@_td vertical-align:top@_td ${inlineCodeClassName}`;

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
    <div className="d:flex justify-content:end m-n:2">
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
    <section className={`${stepBaseClassName} ${first ? "border-t-width:0" : "border-t-width:1"}`} data-learning-step="">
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
