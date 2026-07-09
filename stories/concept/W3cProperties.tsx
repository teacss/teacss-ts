// concept/coverage - W3C CSS property coverage matrix for TeaCSS.

import type { ReactNode } from "react";
import { GuidePage, GuideW3cLink } from "../_shared/GuideDocs";
import { type W3cTeaCssCoverage, w3cPropertyCoverageGroups, w3cPropertyCoverageSnapshotAt, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

const statusLabels: Record<W3cTeaCssCoverage, string> = {
  supported: "Supported",
  planned: "Planned",
  unsupported: "Not provided",
  pending: "Pending",
};

const statusOrder: W3cTeaCssCoverage[] = ["supported", "planned", "unsupported", "pending"];

const w3cStyles = `
.w3c-root {
  max-width: 1260px;
}
.w3c-root .guide-summary {
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
}
.w3c-root .guide-summary-item:nth-child(5) {
  border-top-color: #6d28d9;
}
.w3c-toolbar {
  display: grid;
  gap: 12px;
  padding: 16px 0 0;
}
.w3c-source {
  margin: 0;
  font-size: 12px;
  color: var(--guide-muted);
}
.w3c-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
}
.w3c-index {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px 0 0;
  border-top: 1px solid var(--guide-line);
}
.w3c-index a {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  min-height: 26px;
  padding: 3px 7px;
  border: 1px solid var(--guide-line);
  background: var(--guide-soft);
  color: color-mix(in oklab, currentColor 76%, transparent);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  line-height: 1.3;
  text-decoration: none;
}
.w3c-index a:hover {
  border-color: var(--guide-accent);
  color: var(--guide-accent);
}
.w3c-index-count {
  color: var(--guide-muted);
}
.w3c-matrix {
  display: grid;
  gap: 22px;
  margin-top: 20px;
}
.w3c-group {
  display: grid;
  gap: 9px;
  scroll-margin-top: 20px;
}
.w3c-group-head {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  justify-content: space-between;
  padding-top: 17px;
  border-top: 1px solid var(--guide-line-strong);
}
.w3c-group-title {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0;
}
.w3c-group-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  color: var(--guide-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
}
.w3c-table-wrap {
  overflow: visible;
  border: 1px solid var(--guide-line);
  background: color-mix(in oklab, currentColor 1.5%, transparent);
}
.w3c-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 12px;
  line-height: 1.45;
}
.w3c-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  text-align: left;
  padding: 8px 9px;
  border-bottom: 1px solid var(--guide-line-strong);
  background: color-mix(in oklab, var(--color-background) 94%, currentColor 6%);
  color: color-mix(in oklab, currentColor 82%, transparent);
  font-weight: 700;
}
.w3c-table td {
  position: relative;
  padding: 8px 9px;
  border-bottom: 1px solid color-mix(in oklab, currentColor 8%, transparent);
  overflow-wrap: anywhere;
  vertical-align: top;
}
.w3c-table tbody tr:last-child td {
  border-bottom: 0;
}
.w3c-col-property {
  width: 34%;
}
.w3c-col-teacss {
  width: 48%;
}
.w3c-col-status {
  width: 18%;
}
.w3c-property-link {
  color: var(--guide-accent);
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
}
.w3c-property-link code,
.w3c-syntax,
.w3c-spec-status {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.w3c-property-link code {
  font-size: 12px;
}
.w3c-status,
.w3c-spec-status,
.w3c-syntax {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 2px 7px;
  white-space: nowrap;
  font-size: 11px;
  line-height: 1.3;
}
.w3c-status {
  border: 1px solid transparent;
  font-weight: 700;
}
.w3c-status-wrap {
  position: relative;
  display: inline-flex;
  max-width: 100%;
  outline: 0;
}
.w3c-status-trigger {
  all: unset;
  display: inline-flex;
  max-width: 100%;
}
.w3c-status-trigger .w3c-status {
  cursor: help;
}
.w3c-status-trigger:focus-visible .w3c-status {
  box-shadow: 0 0 0 2px color-mix(in oklab, var(--guide-accent) 28%, transparent);
}
.w3c-status-supported {
  color: #0f766e;
  background: color-mix(in oklab, #0f766e 12%, transparent);
  border-color: color-mix(in oklab, #0f766e 32%, transparent);
}
.w3c-status-planned,
.w3c-status-pending {
  color: #7c2d12;
  background: color-mix(in oklab, #c2410c 10%, transparent);
  border-color: color-mix(in oklab, #c2410c 30%, transparent);
}
.w3c-status-unsupported {
  color: #9f1239;
  background: color-mix(in oklab, #be123c 9%, transparent);
  border-color: color-mix(in oklab, #be123c 28%, transparent);
}
.w3c-status.w3c-status-writing {
  padding: 0;
  border: 0;
  background: transparent;
}
.w3c-hovercard {
  position: absolute;
  z-index: 20;
  top: calc(100% + 8px);
  left: 0;
  display: grid;
  gap: 5px;
  width: min(340px, 56vw);
  min-width: 240px;
  padding: 10px 11px;
  border: 1px solid var(--guide-line-strong);
  background: var(--color-background);
  color: var(--color-foreground);
  box-shadow: 0 14px 34px color-mix(in oklab, black 14%, transparent);
  font-size: 12px;
  line-height: 1.45;
  white-space: normal;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-3px);
  transition: opacity 120ms ease, transform 120ms ease, visibility 120ms ease;
  pointer-events: none;
}
.w3c-status-wrap:hover .w3c-hovercard,
.w3c-status-wrap:focus .w3c-hovercard,
.w3c-status-wrap:focus-within .w3c-hovercard {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.w3c-hovercard-title {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--guide-accent);
}
.w3c-hovercard-copy {
  margin: 0;
  color: color-mix(in oklab, currentColor 72%, transparent);
  overflow-wrap: anywhere;
}
.w3c-spec-status {
  border: 1px solid var(--guide-line);
  background: var(--guide-soft);
  color: color-mix(in oklab, currentColor 68%, transparent);
  font-weight: 650;
}
.w3c-syntax-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.w3c-syntax {
  max-width: 100%;
  background: color-mix(in oklab, var(--guide-accent) 11%, transparent);
  color: var(--guide-accent);
  font-weight: 650;
  overflow-wrap: anywhere;
  white-space: normal;
}
.w3c-syntax-empty {
  color: var(--guide-muted);
}
@media (max-width: 720px) {
  .w3c-group-head {
    align-items: flex-start;
    flex-direction: column;
  }
  .w3c-group-meta {
    justify-content: flex-start;
  }
}
`;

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
  const badge = <span className={`w3c-status w3c-status-${status}${children ? " w3c-status-writing" : ""}`}>{children ?? statusLabels[status]}</span>;
  if (!note || !property) return badge;

  const noteId = noteIdFor(property, status);

  return (
    <span className="w3c-status-wrap">
      <button aria-describedby={noteId} aria-label={`${statusLabels[status]} decision note for ${property}`} className="w3c-status-trigger" type="button">
        {badge}
      </button>
      <span className="w3c-hovercard" id={noteId} role="tooltip">
        <span className="w3c-hovercard-title">{statusLabels[status]}</span>
        <span className="w3c-hovercard-copy">{note}</span>
      </span>
    </span>
  );
}

function SyntaxList({ syntax }: { syntax: readonly string[] }) {
  if (!syntax.length) return <span className="w3c-syntax-empty">-</span>;

  return (
    <span className="w3c-syntax-list">
      {syntax.map((token) => (
        <code className="w3c-syntax" key={token}>
          {token}
        </code>
      ))}
    </span>
  );
}

function TeaCssCoverageCell({ note, property, status, syntax }: { status: W3cTeaCssCoverage; note?: string; property: string; syntax: readonly string[] }) {
  if (status === "supported" && syntax.length > 0) {
    return (
      <CoverageBadge note={note} property={property} status={status}>
        <SyntaxList syntax={syntax} />
      </CoverageBadge>
    );
  }

  return <CoverageBadge note={note} property={property} status={status} />;
}

export function W3cProperties() {
  return (
    <GuidePage className="w3c-root">
      <style>{w3cStyles}</style>

      <header className="guide-header">
        <p className="guide-eyebrow">concept / coverage</p>
        <h1 className="guide-title">coverage</h1>
        <p className="guide-lead">
          A grouped index of W3C CSS properties, TeaCSS coverage decisions, and the primary TeaCSS writing form for supported entries. The matrix follows the module grouping represented by the <GuideW3cLink href="https://www.w3.org/TR/css-2023/">W3C CSS Snapshot</GuideW3cLink> and links every property to its defining
          specification.
        </p>
        <div className="guide-summary">
          <div className="guide-summary-item">
            <span className="guide-summary-label">W3C properties</span>
            <span className="guide-summary-value">{w3cPropertyCoverageSummary.total}</span>
            <p className="guide-summary-copy">All properties in the local W3C index snapshot.</p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">TeaCSS supported</span>
            <span className="guide-summary-value">{w3cPropertyCoverageSummary.supported}</span>
            <p className="guide-summary-copy">{percent(w3cPropertyCoverageSummary.supported, w3cPropertyCoverageSummary.total)} of the W3C property list.</p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">Planned</span>
            <span className="guide-summary-value">{w3cPropertyCoverageSummary.planned}</span>
            <p className="guide-summary-copy">Approved but not implemented in the current snapshot.</p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">Not provided</span>
            <span className="guide-summary-value">{w3cPropertyCoverageSummary.unsupported}</span>
            <p className="guide-summary-copy">Shorthands, legacy items, placeholders, or low-evidence draft entries.</p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">W3C modules</span>
            <span className="guide-summary-value">{w3cPropertyCoverageSummary.groups}</span>
            <p className="guide-summary-copy">Grouped by the originating W3C spec/module.</p>
          </div>
        </div>
      </header>

      <div className="w3c-toolbar">
        <p className="w3c-source">Coverage snapshot: {w3cPropertyCoverageSnapshotAt}. Storybook is the maintained source for W3C property coverage status.</p>
        <div className="w3c-legend">
          {statusOrder.map((status) => (
            <CoverageBadge key={status} status={status} />
          ))}
        </div>
        <nav className="w3c-index" aria-label="W3C modules">
          {w3cPropertyCoverageGroups.map((group) => (
            <a href={`#${moduleId(group.module)}`} key={group.module}>
              <span>{group.module}</span>
              <span className="w3c-index-count">
                {group.supported}/{group.total}
              </span>
            </a>
          ))}
        </nav>
      </div>

      <div className="w3c-matrix">
        {w3cPropertyCoverageGroups.map((group) => (
          <section className="w3c-group" id={moduleId(group.module)} key={group.module}>
            <div className="w3c-group-head">
              <h2 className="w3c-group-title">{group.module}</h2>
              <div className="w3c-group-meta">
                <span>
                  {group.supported}/{group.total} supported
                </span>
                {group.planned > 0 ? <span>{group.planned} planned</span> : null}
                {group.unsupported > 0 ? <span>{group.unsupported} not provided</span> : null}
                {group.pending > 0 ? <span>{group.pending} pending</span> : null}
              </div>
            </div>

            <div className="w3c-table-wrap">
              <table className="w3c-table">
                <thead>
                  <tr>
                    <th className="w3c-col-property">W3C property</th>
                    <th className="w3c-col-teacss">TeaCSS</th>
                    <th className="w3c-col-status">W3C status</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr className={`w3c-row-${row.teacss}`} data-teacss={row.teacss} data-w3c-property={row.property} key={`${group.module}-${row.property}`}>
                      <td>
                        <a className="w3c-property-link" href={row.url} target="_blank" rel="noreferrer">
                          <code>{row.property}</code>
                        </a>
                      </td>
                      <td>
                        <TeaCssCoverageCell note={row.note} property={row.property} status={row.teacss} syntax={row.syntax} />
                      </td>
                      <td>
                        <span className="w3c-spec-status">{row.w3cStatus || "-"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </GuidePage>
  );
}
