import type { ReactNode } from "react";
import { type RuleReferenceGroup, RuleReferenceSection } from "./RuleTokenGallery";

type DataAttribute = `data-${string}`;

export type CoreExampleGroup<TSample> = {
  title: ReactNode;
  note: ReactNode;
  samples: readonly TSample[];
};

export const tokenReferenceTitles = {
  cssColorKeywords: "CSS color keywords",
  cssKeywords: "CSS keywords",
  globalKeywords: "Global keywords",
  supportedForms: "Supported forms",
  themeTokens: "Theme tokens",
} as const;

type CoreExampleGroupsProps<TSample, TGroup extends CoreExampleGroup<TSample>> = {
  groups: readonly TGroup[];
  listAttribute: DataAttribute;
  renderSamples: (group: TGroup, index: number) => ReactNode;
  rowAttribute: DataAttribute;
  sourceHint?: string;
};

type TokenReferenceGroupsProps = {
  anchorPrefix: string;
  css?: string;
  groupDataAttribute?: DataAttribute;
  groups: readonly RuleReferenceGroup[];
  scopeAttribute?: DataAttribute;
  title?: ReactNode;
};

const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const examplesStackClassName = "display:grid gap:[18px]";
const exampleListClassName = "display:grid gap:0";
const exampleInfoClassName = "display:grid align-content:start gap:1x min-w:0";
const exampleTitleClassName = "m:0 font-size:[12.5px] font-weight:7x";
const exampleNoteClassName = "m:0 max-w:[58ch] font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const tokenReferenceTitleClassName = "m-t:0 m-x:0 m-b:2x font-family:mono font-size:[12px] font-weight:7x text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";

function dataAttribute(name: DataAttribute) {
  return { [name]: "" };
}

export function coreExampleGroupsCss(rowAttribute: DataAttribute) {
  return `
[${rowAttribute}] {
  display: grid;
  grid-template-columns: minmax(168px, 0.55fr) minmax(300px, 1.45fr);
  gap: 16px;
  align-items: start;
  padding: 14px 0;
  border-top: 1px dashed ${hairline};
}

[${rowAttribute}]:first-child {
  border-top: 0;
  padding-top: 0;
}

@media (max-width: 760px) {
  [${rowAttribute}] {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;
}

export function tokenReferenceNaturalColumnsCss(scopeAttribute: DataAttribute, columns: number) {
  return `
[${scopeAttribute}] .rr-token-list[data-token-columns] {
  grid-template-columns: repeat(${columns}, max-content);
}

[${scopeAttribute}] .rr-token-list[data-token-columns] .rg-token {
  max-width: none !important;
  overflow-wrap: normal !important;
  white-space: nowrap;
  word-break: normal !important;
}
`;
}

export function CoreExampleGroups<TSample, TGroup extends CoreExampleGroup<TSample> = CoreExampleGroup<TSample>>({ groups, listAttribute, renderSamples, rowAttribute, sourceHint }: CoreExampleGroupsProps<TSample, TGroup>) {
  return (
    <section className={examplesStackClassName} aria-label="Examples">
      <div className={exampleListClassName} {...dataAttribute(listAttribute)}>
        {groups.map((group, index) => (
          <article key={typeof group.title === "string" || typeof group.title === "number" ? `${group.title}-${index}` : index} {...dataAttribute(rowAttribute)}>
            <div className={exampleInfoClassName}>
              <h4 className={exampleTitleClassName}>{group.title}</h4>
              <p className={exampleNoteClassName}>{group.note}</p>
            </div>
            {renderSamples(group, index)}
          </article>
        ))}
      </div>
      {sourceHint ? <span hidden data-source={sourceHint} /> : null}
      <style>{coreExampleGroupsCss(rowAttribute)}</style>
    </section>
  );
}

export function TokenReferenceGroups({ anchorPrefix, css, groupDataAttribute, groups, scopeAttribute, title }: TokenReferenceGroupsProps) {
  const body = (
    <>
      {css ? <style>{css}</style> : null}
      {title ? <h3 className={tokenReferenceTitleClassName}>{title}</h3> : null}
      <RuleReferenceSection groups={groups} anchorPrefix={anchorPrefix} groupDataAttribute={groupDataAttribute} />
    </>
  );

  if (!scopeAttribute) return body;

  return <div {...dataAttribute(scopeAttribute)}>{body}</div>;
}
