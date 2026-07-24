import type { ReactNode } from "react";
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
const exampleRowClassName = "d:grid grid-columns:[minmax(168px,0.55fr)_minmax(300px,1.45fr)] grid-columns:[minmax(0,1fr)]@max-[760px] gap:4x align-items:start p-y:[14px] p-t:0@first border-t-width:1 border-t-width:0@first border-t-style:dashed border-t-color:[color-mix(in_oklab,currentColor_13%,transparent)]";
const exampleInfoClassName = "d:grid align-content:start gap:1x min-w:0";
const exampleTitleClassName = "m:0 font-size:[12.5px] font-weight:7x";
const exampleNoteClassName = "m:0 max-w:[58ch] font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const tokenReferenceTitleClassName = "m-t:0 m-x:0 m-b:2x font-family:mono font-size:[12px] font-weight:7x text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";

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
          <article key={typeof group.title === "string" || typeof group.title === "number" ? `${group.title}-${index}` : index} className={exampleRowClassName} {...dataAttribute(rowAttribute)}>
            <div className={exampleInfoClassName}>
              <h4 className={exampleTitleClassName}>{group.title}</h4>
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
