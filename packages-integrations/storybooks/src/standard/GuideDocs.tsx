import type { ReactNode } from "react";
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

const inlineCodeClassName = "font-family:mono@_code font-size:[12px]@_code bg-color:[color-mix(in_oklab,currentColor_8%,transparent)]@_code p-y:[1px]@_code p-x:[5px]@_code white-space:nowrap@_code";
const pageClassName = "box-sizing:border-box box-sizing:border-box@_* font-family:sans font-family:mono@_code text-color:$color-foreground line-height:[1.6]";
const pageWidthClassNames = { default: "max-w:[1040px]", wide: "max-w:[1260px]" } as const;
const headerClassName = "d:grid gap:3x p-t:0 p-x:0 p-b:[22px] border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)]";
const eyebrowClassName = "m:0 font-family:mono font-size:[12px] font-weight:[650] text-color:$teacss-accent";
const titleClassName = "m:0 font-size:[28px] font-size:[24px]@max-[620px] font-weight:7x letter-spacing:0 line-height:[1.18]";
const leadClassName = `m:0 max-w:[75ch] font-size:[14px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)] ${inlineCodeClassName}`;
const strongClassName = "text-color:$color-foreground font-weight:[650]";
const linkClassName = "text-color:$teacss-accent decoration-thickness:1 underline-offset:2";
const summaryClassName = "d:grid grid-columns:[minmax(0,1fr)]@max-[860px] gap:[10px] m-t:[2px]";
const summaryColumnClassNames = { adaptive: "grid-columns:[repeat(auto-fit,minmax(145px,1fr))]", four: "grid-columns:[repeat(4,minmax(0,1fr))]" } as const;
const summaryItemBaseClassName =
  "min-w:0 border-t-width:3 border-e-width:1 border-b-width:1 border-s-width:1 border-style:solid border-e-color:[color-mix(in_oklab,currentColor_12%,transparent)] border-b-color:[color-mix(in_oklab,currentColor_12%,transparent)] border-s-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] p-y:[11px] p-x:3x";
const summaryAccentClassNames = "border-t-color:$teacss-accent border-t-color:#2563eb border-t-color:#b45309 border-t-color:#be123c border-t-color:#6d28d9".split(" ");
const summaryLabelClassName = "d:block m-t:0 m-x:0 m-b:[2px] font-family:mono font-size:[11px] font-weight:[650] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const summaryValueClassName = "d:block m:0 font-size:[13px] font-weight:7x text-color:$color-foreground";
const summaryCopyClassName = `m-t:[3px] m-x:0 m-b:0 font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)] ${inlineCodeClassName}`;
const stepBaseClassName = "d:grid grid-columns:[34px_minmax(0,1fr)] grid-columns:[minmax(0,1fr)]@max-[620px] gap:[0_16px] gap:[9px]@max-[620px] p-y:[22px] border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const stepNumberClassName = "w:[30px] w:[28px]@max-[620px] h:[30px] h:[28px]@max-[620px] d:grid place-items:center font-family:mono font-size:[13px] font-weight:7x text-color:$color-background bg-color:$color-foreground";
const stepBodyClassName = "min-w:0 d:grid gap:[10px]";
const stepTitleClassName = "m-t:[1px] m-x:0 m-b:0 font-size:[17px] font-weight:7x letter-spacing:0 line-height:[1.35]";
const paragraphClassName = `m:0 max-w:[78ch] font-size:[13.5px] text-color:[color-mix(in_oklab,currentColor_74%,transparent)] ${inlineCodeClassName}`;
const sectionLabelClassName = "m-t:1x m-x:0 m-b:0 font-family:mono font-size:[11.5px] font-weight:[650] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const codeClassName =
  "m:0 max-w:100% overflow-x:auto border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_10%,transparent)] bg-color:[#2d2a2e] text-color:[#e7e4e8] p-y:[13px] p-x:[15px] font-family:mono font-size:[12.5px] line-height:[1.65] white-space:pre text-color:[#A1A1AA]@_.syntax-comment text-color:[#D2A3FF]@_.syntax-string text-color:[#67C7C9]@_.syntax-at-rule text-color:[#C5BDF0]@_.syntax-variable text-color:[#BFA3E6]@_.syntax-selector text-color:[#AFCEF6]@_.syntax-property text-color:[#DFAE5E]@_.syntax-number text-color:[#67C7C9]@_.syntax-function text-color:[#BDBDC2]@_.syntax-punctuation text-color:[#67C7C9]@_.syntax-tag text-color:[#AFCEF6]@_.syntax-attribute text-color:[#AFCEF6]@_.syntax-key text-color:[#DFAE5E]@_.syntax-literal text-color:[#67C7C9]@_.syntax-condition text-color:[#D2A3FF]@_.syntax-value text-color:[#F390B3]@_.syntax-keyword text-color:[#DFAE5E]@_.syntax-flag text-color:[#67C7C9]@_.syntax-command text-color:[#AFCEF6]@_.syntax-subcommand text-color:[#67C7C9]@_.syntax-package";
const gridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(210px,1fr))] gap:[10px] m:0";
const cardClassName = "min-w:0 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] p:3x";
const cardTitleClassName = "m-t:0 m-x:0 m-b:[5px] font-size:[13px] font-weight:7x letter-spacing:0";
const cardTextClassName = `m:0 font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_66%,transparent)] ${inlineCodeClassName}`;
const choiceGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[860px] gap:3x";
const choiceClassName = "d:grid align-content:start gap:[9px] min-w:0 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_2.5%,transparent)] p:[13px]";
const choiceTitleClassName = "m:0 font-size:[13px] font-weight:7x";
const choiceCopyClassName = `m:0 font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_62%,transparent)] ${inlineCodeClassName}`;
const splitClassName = "d:grid grid-columns:[minmax(220px,0.82fr)_minmax(300px,1.18fr)] grid-columns:[minmax(0,1fr)]@max-[860px] gap:4x align-items:start";
const stackClassName = "d:grid gap:[10px] min-w:0";
const flowClassName = "d:flex flex-wrap:wrap gap:2x m:0 p:0 list-style-type:none";
const flowItemClassName = "d:flex align-items:center min-h:[28px] p-y:1x p-x:[9px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] font-size:[12.5px] font-weight:[650]";
const listClassName = `m:0 p-s:[18px] d:grid gap:[5px] font-size:[13px] text-color:[color-mix(in_oklab,currentColor_72%,transparent)] ${inlineCodeClassName}`;
const noteClassName = `m:0 p-y:[10px] p-x:3x border-s-width:3 border-s-style:solid border-s-color:$teacss-accent bg-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_8%,transparent)] font-size:[13px] text-color:[color-mix(in_oklab,currentColor_78%,transparent)] ${inlineCodeClassName}`;
const tableRegionClassName = "max-w:100% overflow-x:auto outline-offset:3";
const tableClassName = `w:100% border-collapse:collapse m:0 font-size:[12.5px] text-align:start@_th font-weight:7x@_th text-color:[color-mix(in_oklab,currentColor_82%,transparent)]@_th border-b-width:1@_th border-b-style:solid@_th border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)]@_th p-y:[7px]@_th p-x:2x@_th border-b-width:1@_td border-b-style:solid@_td border-b-color:[color-mix(in_oklab,currentColor_9%,transparent)]@_td p-y:[7px]@_td p-x:2x@_td vertical-align:top@_td ${inlineCodeClassName}`;

export function GuidePage({ children, className, wide = false }: { children: ReactNode; className?: string; wide?: boolean }) {
  const widthClassName = wide ? pageWidthClassNames.wide : pageWidthClassNames.default;
  return <div className={className ? `${pageClassName} ${widthClassName} ${className}` : `${pageClassName} ${widthClassName}`}>{children}</div>;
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
      {items.map((item, index) => (
        <div key={item.label} className={`${summaryItemBaseClassName} ${summaryAccentClassNames[index % summaryAccentClassNames.length]}`}>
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
        <h3 className={stepTitleClassName}>{title}</h3>
        {children}
      </div>
    </section>
  );
}
