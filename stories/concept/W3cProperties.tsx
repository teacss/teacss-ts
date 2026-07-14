// concept/coverage - W3C CSS property coverage matrix for TeaCSS.

import type { ReactNode } from "react";
import { GuideHeader, GuideLead, GuidePage, GuideSummary, GuideW3cLink } from "../_shared/GuideDocs";
import { type W3cTeaCssCoverage, type W3cTeaCssMaturity, type W3cTeaCssRelation, w3cPropertyCoverageGroups, w3cPropertyCoverageSnapshotAt, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

const statusLabels: Record<W3cTeaCssCoverage, string> = {
  supported: "Provided",
  planned: "Planned",
  unsupported: "Not provided",
  pending: "Pending",
};

const relationLabels: Record<W3cTeaCssRelation, string> = {
  direct: "Direct",
  alias: "Alias",
  recipe: "Recipe",
  compatibility: "Compatibility",
  "not-provided": "Not provided",
};

const maturityLabels: Record<W3cTeaCssMaturity, string> = {
  stable: "Stable",
  advanced: "Advanced",
  experimental: "Experimental",
  "browser-gated": "Browser gated",
};

const statusOrder: W3cTeaCssCoverage[] = ["supported", "planned", "unsupported", "pending"];
const toolbarClassName = "d:grid gap:3x p-t:4x";
const sourceClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const legendClassName = "d:flex flex-wrap:wrap gap:[7px] align-items:center";
const indexClassName = "d:flex flex-wrap:wrap gap:[6px] p-t:[14px] border-t-width:1 border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const indexLinkClassName =
  "d:inline-flex gap:[5px] align-items:center min-h:[26px] p-y:[3px] p-x:[7px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] border-color:$teacss-accent@hover bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] text-color:[color-mix(in_oklab,currentColor_76%,transparent)] text-color:$teacss-accent@hover font-family:mono font-size:[11px] line-height:[1.3] decoration-line:none";
const indexCountClassName = "text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const matrixClassName = "d:grid gap:[22px] m-t:5x";
const groupClassName = "d:grid gap:[9px] scroll-m-t:5x";
const groupHeadClassName = "d:flex flex-direction:column@max-[720px] gap:3x align-items:end align-items:start@max-[720px] justify-content:space-between p-t:[17px] border-t-width:1 border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_18%,transparent)]";
const groupTitleClassName = "m:0 font-family:mono font-size:[15px] font-weight:7x letter-spacing:0";
const groupMetaClassName = "d:flex flex-wrap:wrap justify-content:end justify-content:start@max-[720px] gap:[6px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)] font-family:mono font-size:[11px]";
const tableWrapClassName = "overflow:visible border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_1.5%,transparent)]";
const tableClassName = "w:full table-layout:fixed border-collapse:collapse font-size:[12px] line-height:[1.45]";
const tableHeaderClassName =
  "position:sticky i-t:0 z-index:1 text-align:left p-y:2x p-x:[9px] border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:[color-mix(in_oklab,var(--color-background)_94%,currentColor_6%)] text-color:[color-mix(in_oklab,currentColor_82%,transparent)] font-weight:7x";
const tableCellClassName = "position:relative p-y:2x p-x:[9px] border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_8%,transparent)] overflow-wrap:anywhere vertical-align:top";
const propertyColumnClassName = "w:[34%]";
const teacssColumnClassName = "w:[48%]";
const statusColumnClassName = "w:[18%]";
const propertyLinkClassName = "text-color:$teacss-accent decoration-thickness:1 underline-offset:2 font-family:mono font-size:[12px]";
const badgeStructureClassName = "d:inline-flex align-items:center min-h:[22px] white-space:nowrap font-size:[11px] line-height:[1.3]";
const plainBadgeClassName = "p-y:[2px] p-x:[7px] border-width:1 border-style:solid font-weight:7x";
const writingBadgeClassName = "max-w:full";
const badgeStatusClassNames: Record<W3cTeaCssCoverage, string> = {
  supported: "text-color:[#0f766e] bg-color:[color-mix(in_oklab,#0f766e_12%,transparent)] border-color:[color-mix(in_oklab,#0f766e_32%,transparent)]",
  planned: "text-color:[#7c2d12] bg-color:[color-mix(in_oklab,#c2410c_10%,transparent)] border-color:[color-mix(in_oklab,#c2410c_30%,transparent)]",
  pending: "text-color:[#7c2d12] bg-color:[color-mix(in_oklab,#c2410c_10%,transparent)] border-color:[color-mix(in_oklab,#c2410c_30%,transparent)]",
  unsupported: "text-color:[#9f1239] bg-color:[color-mix(in_oklab,#be123c_9%,transparent)] border-color:[color-mix(in_oklab,#be123c_28%,transparent)]",
};
const badgeWrapClassName = "group position:relative d:inline-flex max-w:full outline-width:0";
const badgeTriggerClassName = "all:unset d:inline-flex max-w:full cursor:help shadow:[0_0_0_2px_color-mix(in_oklab,var(--teacss-accent,#0f766e)_28%,transparent)]@focus-visible";
const hovercardClassName =
  "position:absolute z-index:20 i-t:[calc(100%_+_8px)] i-l:0 d:grid gap:[5px] w:[min(340px,56vw)] min-w:[240px] p-y:[10px] p-x:[11px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:$color-background text-color:$color-foreground shadow:[0_14px_34px_color-mix(in_oklab,black_14%,transparent)] font-size:[12px] line-height:[1.45] white-space:normal opacity:0 vis:hidden pointer-events:none opacity:100@group-hover vis:visible@group-hover opacity:100@group-focus-within vis:visible@group-focus-within";
const hovercardTitleClassName = "m:0 font-family:mono font-size:[11px] font-weight:7x text-color:$teacss-accent";
const hovercardCopyClassName = "m:0 text-color:[color-mix(in_oklab,currentColor_72%,transparent)] overflow-wrap:anywhere";
const specStatusClassName =
  "d:inline-flex align-items:center min-h:[22px] p-y:[2px] p-x:[7px] white-space:nowrap font-family:mono font-size:[11px] line-height:[1.3] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] text-color:[color-mix(in_oklab,currentColor_68%,transparent)] font-weight:[650]";
const syntaxListClassName = "d:flex flex-wrap:wrap gap:1x";
const syntaxClassName = "d:inline-flex align-items:center min-h:[22px] max-w:full p-y:[2px] p-x:[7px] bg-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_11%,transparent)] text-color:$teacss-accent font-family:mono font-size:[11px] line-height:[1.3] font-weight:[650] overflow-wrap:anywhere white-space:normal";
const syntaxEmptyClassName = "text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const coverageCellClassName = "d:grid justify-items:start gap:1x";
const relationBadgeClassName = "d:inline-flex align-items:center min-h:[22px] p-y:[2px] p-x:[7px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_14%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] font-family:mono font-size:[11px] font-weight:7x";
const statusStackClassName = "d:flex flex-wrap:wrap gap:1x";

function moduleId(moduleName: string) {
  return `w3c-${moduleName.replace(/[^a-z0-9]+/gi, "-")}`;
}

function percent(value: number, total: number) {
  if (!total) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

function noteIdFor(property: string, status: W3cTeaCssCoverage) {
  return `coverage-note-${status}-${property.replace(/[^a-z0-9]+/gi, "-")}`;
}

function CoverageBadge({ children, note, property, status }: { status: W3cTeaCssCoverage; children?: ReactNode; note?: string; property?: string }) {
  const badgeClassName = children ? `${badgeStructureClassName} ${writingBadgeClassName}` : `${badgeStructureClassName} ${plainBadgeClassName} ${badgeStatusClassNames[status]}`;
  const badge = <span className={badgeClassName}>{children ?? statusLabels[status]}</span>;
  if (!note || !property) return badge;

  const noteId = noteIdFor(property, status);

  return (
    <span className={badgeWrapClassName}>
      <button aria-describedby={noteId} aria-label={`${statusLabels[status]} decision note for ${property}`} className={badgeTriggerClassName} type="button">
        {badge}
      </button>
      <span className={hovercardClassName} id={noteId} role="tooltip">
        <span className={hovercardTitleClassName}>{statusLabels[status]}</span>
        <span className={hovercardCopyClassName}>{note}</span>
      </span>
    </span>
  );
}

function SyntaxList({ syntax }: { syntax: readonly string[] }) {
  if (!syntax.length) return <span className={syntaxEmptyClassName}>-</span>;

  return (
    <span className={syntaxListClassName}>
      {syntax.map((token) => (
        <code className={syntaxClassName} key={token}>
          {token}
        </code>
      ))}
    </span>
  );
}

function TeaCssCoverageCell({ note, property, relation, status, syntax }: { status: W3cTeaCssCoverage; relation: W3cTeaCssRelation; note?: string; property: string; syntax: readonly string[] }) {
  if (status === "supported" && syntax.length > 0) {
    return (
      <span className={coverageCellClassName}>
        <CoverageBadge note={note} property={property} status={status}>
          <span className={relationBadgeClassName}>{relationLabels[relation]}</span>
        </CoverageBadge>
        <SyntaxList syntax={syntax} />
      </span>
    );
  }

  return <CoverageBadge note={note} property={property} status={status} />;
}

export function W3cProperties() {
  const summaryItems = [
    { label: "W3C properties", value: w3cPropertyCoverageSummary.total, copy: "All properties in the local W3C index snapshot." },
    { label: "TeaCSS provided", value: w3cPropertyCoverageSummary.supported, copy: `${percent(w3cPropertyCoverageSummary.supported, w3cPropertyCoverageSummary.total)} through direct rules, aliases, recipes, or compatibility output.` },
    { label: "Direct properties", value: w3cPropertyCoverageSummary.direct, copy: "Rules that directly emit the indexed property." },
    { label: "Recipes", value: w3cPropertyCoverageSummary.recipe, copy: "Behavioral compositions that do not directly emit the indexed standard property." },
    { label: "Compatibility", value: w3cPropertyCoverageSummary.compatibility, copy: "Vendor-prefixed or legacy compatibility output." },
    { label: "Planned", value: w3cPropertyCoverageSummary.planned, copy: "Approved but not implemented in the current snapshot." },
    { label: "Not provided", value: w3cPropertyCoverageSummary.unsupported, copy: "Shorthands, legacy items, placeholders, or low-evidence draft entries." },
    { label: "W3C modules", value: w3cPropertyCoverageSummary.groups, copy: "Grouped by the originating W3C spec/module." },
  ] as const;

  return (
    <GuidePage wide>
      <GuideHeader eyebrow="concept / coverage" title="coverage">
        <GuideLead>
          A grouped index of W3C CSS properties, TeaCSS coverage decisions, and the primary TeaCSS writing form for supported entries. The matrix follows the module grouping represented by the <GuideW3cLink href="https://www.w3.org/TR/css-2023/">W3C CSS Snapshot</GuideW3cLink> and links every property to its defining
          specification.
        </GuideLead>
        <GuideSummary ariaLabel="W3C property coverage summary" columns="adaptive" items={summaryItems} />
      </GuideHeader>

      <div className={toolbarClassName}>
        <p className={sourceClassName}>Coverage snapshot: {w3cPropertyCoverageSnapshotAt}. Storybook is the maintained source for W3C property coverage status.</p>
        <div className={legendClassName}>
          {statusOrder.map((status) => (
            <CoverageBadge key={status} status={status} />
          ))}
        </div>
        <nav className={indexClassName} aria-label="W3C modules" data-coverage-index="">
          {w3cPropertyCoverageGroups.map((group) => (
            <a className={indexLinkClassName} href={`#${moduleId(group.module)}`} key={group.module}>
              <span>{group.module}</span>
              <span className={indexCountClassName}>
                {group.direct}/{group.total}
              </span>
            </a>
          ))}
        </nav>
      </div>

      <div className={matrixClassName} data-coverage-matrix="">
        {w3cPropertyCoverageGroups.map((group) => (
          <section className={groupClassName} id={moduleId(group.module)} key={group.module}>
            <div className={groupHeadClassName}>
              <h2 className={groupTitleClassName}>{group.module}</h2>
              <div className={groupMetaClassName}>
                <span>
                  {group.direct}/{group.total} direct
                </span>
                {group.recipe > 0 ? <span>{group.recipe} recipe</span> : null}
                {group.compatibility > 0 ? <span>{group.compatibility} compatibility</span> : null}
                {group.planned > 0 ? <span>{group.planned} planned</span> : null}
                {group.unsupported > 0 ? <span>{group.unsupported} not provided</span> : null}
                {group.pending > 0 ? <span>{group.pending} pending</span> : null}
              </div>
            </div>

            <div className={tableWrapClassName}>
              <table className={tableClassName}>
                <thead>
                  <tr>
                    <th className={`${tableHeaderClassName} ${propertyColumnClassName}`}>W3C property</th>
                    <th className={`${tableHeaderClassName} ${teacssColumnClassName}`}>TeaCSS</th>
                    <th className={`${tableHeaderClassName} ${statusColumnClassName}`}>W3C status</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row, rowIndex) => {
                    const cellClassName = `${tableCellClassName} ${rowIndex === group.rows.length - 1 ? "border-b-width:0" : "border-b-width:1"}`;
                    return (
                      <tr data-maturity={row.maturity} data-relation={row.relation} data-teacss={row.teacss} data-w3c-property={row.property} key={`${group.module}-${row.property}`}>
                        <td className={cellClassName}>
                          <a className={propertyLinkClassName} data-coverage-property-link="" href={row.url} target="_blank" rel="noreferrer">
                            <code>{row.property}</code>
                          </a>
                        </td>
                        <td className={cellClassName}>
                          <TeaCssCoverageCell note={row.note} property={row.property} relation={row.relation} status={row.teacss} syntax={row.syntax} />
                        </td>
                        <td className={cellClassName}>
                          <span className={statusStackClassName}>
                            <span className={specStatusClassName}>{row.w3cStatus || "-"}</span>
                            <span className={specStatusClassName}>{maturityLabels[row.maturity]}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </GuidePage>
  );
}
