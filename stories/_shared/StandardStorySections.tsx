import type { CSSProperties, ReactNode } from "react";
import { type RuleReferenceGroup, RuleReferenceSection, ruleMono } from "./RuleTokenGallery";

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

const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const examplesStack: CSSProperties = { display: "grid", gap: 18 };
const exampleList: CSSProperties = { display: "grid", gap: 0 };
const exampleInfo: CSSProperties = { display: "grid", alignContent: "start", gap: 5, minWidth: 0 };
const exampleTitle: CSSProperties = { margin: 0, fontSize: 12.5, fontWeight: 650 };
const exampleNote: CSSProperties = { margin: 0, color: muted, fontSize: 12.5, lineHeight: 1.5, maxWidth: "58ch" };
const tokenReferenceTitle: CSSProperties = { margin: "0 0 8px", fontFamily: ruleMono, fontSize: 12, fontWeight: 650, color: muted };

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
    <section style={examplesStack} aria-label="Examples">
      <div style={exampleList} {...dataAttribute(listAttribute)}>
        {groups.map((group, index) => (
          <article key={typeof group.title === "string" || typeof group.title === "number" ? `${group.title}-${index}` : index} {...dataAttribute(rowAttribute)}>
            <div style={exampleInfo}>
              <h4 style={exampleTitle}>{group.title}</h4>
              <p style={exampleNote}>{group.note}</p>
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
      {title ? <h3 style={tokenReferenceTitle}>{title}</h3> : null}
      <RuleReferenceSection groups={groups} anchorPrefix={anchorPrefix} groupDataAttribute={groupDataAttribute} />
    </>
  );

  if (!scopeAttribute) return body;

  return <div {...dataAttribute(scopeAttribute)}>{body}</div>;
}
