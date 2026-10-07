import type { ReactNode } from "react";
import { demoExampleRowClassName } from "./DemoCanvas";
import { type RuleGuidanceRow, type RuleReferenceGroup, RuleReferenceSection } from "./RuleTokenGallery";
import { referenceRows } from "./tokenReferenceRows";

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

const standardReferenceGroupDefinitions = [
  ["themeTokens", "theme-tokens"],
  ["cssColorKeywords", "css-color-keywords"],
  ["cssKeywords", "css-keywords"],
  ["supportedForms", "supported-forms"],
  ["globalKeywords", "global-keywords"],
] as const;

type StandardReferenceGroupRows = Partial<Record<keyof typeof tokenReferenceTitles, readonly RuleGuidanceRow[]>>;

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

const examplesStackClassName = "d:grid gap:[18px]";
const exampleListClassName = "d:grid gap:0";
const exampleInfoClassName = "d:grid align-content:start gap:1x min-w:0";
const exampleTitleClassName = "m:0 font-size:[16px] font-weight:7x line-height:[1.5] text-color:neutral-950";
const exampleNoteClassName = "m:0 max-w:[42ch] font-size:[14px] line-height:[1.65] text-color:neutral-900";
const tokenReferenceTitleClassName = "m:0 m-n:4 font-size:[16px] font-weight:7x text-color:neutral-950";

function dataAttribute(name: DataAttribute) {
  return { [name]: "" };
}

export function standardReferenceGroups(rowsByGroup: StandardReferenceGroupRows): RuleReferenceGroup[] {
  const groups: RuleReferenceGroup[] = [];

  for (const [name, dataValue] of standardReferenceGroupDefinitions) {
    const rows = rowsByGroup[name];
    if (rows?.length) {
      groups.push({
        title: tokenReferenceTitles[name],
        dataValue,
        rows: referenceRows(rows),
      });
    }
  }

  return groups;
}

export function CoreExampleGroups<TSample, TGroup extends CoreExampleGroup<TSample> = CoreExampleGroup<TSample>>({ groups, listAttribute, renderSamples, rowAttribute, sourceHint }: CoreExampleGroupsProps<TSample, TGroup>) {
  return (
    <section className={examplesStackClassName} aria-label="Examples">
      <div className={exampleListClassName} {...dataAttribute(listAttribute)}>
        {groups.map((group, index) => (
          <article key={typeof group.title === "string" || typeof group.title === "number" ? `${group.title}-${index}` : index} className={demoExampleRowClassName} {...dataAttribute(rowAttribute)}>
            <div className={exampleInfoClassName}>
              <h3 className={exampleTitleClassName}>{group.title}</h3>
              <p className={exampleNoteClassName}>{group.note}</p>
            </div>
            {renderSamples(group, index)}
          </article>
        ))}
      </div>
      {sourceHint ? <span hidden data-source={sourceHint} /> : null}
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
