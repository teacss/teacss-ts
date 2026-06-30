import type { CSSProperties, ReactNode } from "react";
import { formatCss } from "../_vocab/formatCss";
import { DemoSection } from "./DemoCanvas";

export type RuleTokenRow = {
  className: string;
  css: string;
};

export type RuleTokenGroup = {
  title: string;
  rows: readonly RuleTokenRow[];
};

export type RuleGuidanceRow = {
  className: string;
  guidance: ReactNode;
  css?: string;
};

export const ruleMono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
export const ruleFrame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
export const ruleStack: CSSProperties = { display: "grid", gap: 14 };
export const rulePreviewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };

const surface: CSSProperties = { ...ruleFrame, padding: 14, overflow: "auto" };
const classGroup: CSSProperties = { display: "grid", gap: 6 };
const classGroupTitle: CSSProperties = { margin: 0, color: "color-mix(in oklab, currentColor 58%, transparent)", fontFamily: ruleMono, fontSize: 12, fontWeight: 600 };
const classList: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, fontFamily: ruleMono, fontSize: 12.5 };
const guidanceTableWrap: CSSProperties = { overflowX: "auto" };
const guidanceTable: CSSProperties = { width: "100%", borderCollapse: "collapse", tableLayout: "fixed", minWidth: 620, fontSize: 12.5, lineHeight: 1.5 };
const guidanceClassColumn: CSSProperties = { width: 220 };
const guidanceHeadCell: CSSProperties = { padding: "8px 10px", textAlign: "left", color: "color-mix(in oklab, currentColor 58%, transparent)", borderBottom: "1px solid color-mix(in oklab, currentColor 12%, transparent)", fontWeight: 600 };
const guidanceCell: CSSProperties = { padding: "8px 10px", borderBottom: "1px solid color-mix(in oklab, currentColor 8%, transparent)", verticalAlign: "top" };
const guidanceClassCell: CSSProperties = { ...guidanceCell, width: 220, fontFamily: ruleMono, color: "#7c3aed", whiteSpace: "nowrap" };

const tokenCss = `
.rg-token { position: relative; display: inline-flex; max-width: 100%; padding: 2px 5px; margin: -2px -5px; border: 0; appearance: none; font: inherit; color: #7c3aed; background: transparent; cursor: default; outline: none; text-align: left; transition: color .1s ease, background .1s ease, box-shadow .1s ease; }
.rg-token:hover, .rg-token:focus, .rg-token:focus-visible { color: #6d28d9; background: color-mix(in oklab, #7c3aed 9%, transparent); }
.rg-token:focus-visible { box-shadow: 0 0 0 2px color-mix(in oklab, #7c3aed 35%, transparent); }
.rg-card { position: absolute; left: 0; top: calc(100% + 6px); z-index: 30; display: none; width: max-content; max-width: min(560px, calc(100vw - 32px)); white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.55; font-size: 12.5px; color: var(--color-foreground, #18181b); background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 14%, transparent); padding: 10px 12px; box-shadow: 0 12px 32px color-mix(in oklab, currentColor 18%, transparent); }
.rg-card code { font-family: ${ruleMono}; white-space: pre-wrap; }
@position-try --rg-shift { left: auto; right: 12px; top: calc(anchor(bottom) + 6px); bottom: auto; }
@position-try --rg-shift-up { left: auto; right: 12px; bottom: calc(anchor(top) + 6px); top: auto; }
@supports (anchor-name: --x) {
  .rg-card { position: fixed; left: anchor(left); right: auto; top: calc(anchor(bottom) + 6px); bottom: auto; position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block, --rg-shift, --rg-shift-up; }
}
.rg-token:hover .rg-card, .rg-token:focus .rg-card, .rg-token:focus-visible .rg-card { display: block; }
`;

const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;

function RuleToken({ row, anchor, tooltipId }: { row: RuleTokenRow; anchor: string; tooltipId: string }) {
  return (
    <button type="button" className="rg-token" style={anchorName(anchor)} aria-label={row.className} aria-describedby={tooltipId}>
      <code>{row.className}</code>
      <span id={tooltipId} className="rg-card" role="tooltip" style={positionAnchor(anchor)}>
        <code>{formatCss(row.className, row.css)}</code>
      </span>
    </button>
  );
}

export function RuleExample({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <DemoSection label={label} note={note}>
      <div style={surface}>{children}</div>
    </DemoSection>
  );
}

export function RuleTokenGroups({ groups, anchorPrefix }: { groups: readonly RuleTokenGroup[]; anchorPrefix: string }) {
  return (
    <>
      <style>{tokenCss}</style>
      {groups.map((group, groupIndex) => (
        <div key={`${group.title}-${groupIndex}`} style={classGroup}>
          <p style={classGroupTitle}>{group.title}</p>
          <div style={classList}>
            {group.rows.map((row, rowIndex) => (
              <RuleToken key={row.className} row={row} anchor={`--rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function RuleGuidanceTable({ rows, guidanceHeader = "Design guidance", anchorPrefix = "guidance" }: { rows: readonly RuleGuidanceRow[]; guidanceHeader?: "Design guidance" | "Description"; anchorPrefix?: string }) {
  return (
    <div style={guidanceTableWrap}>
      <style>{tokenCss}</style>
      <table style={guidanceTable}>
        <colgroup>
          <col style={guidanceClassColumn} />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th style={guidanceHeadCell}>Class</th>
            <th style={guidanceHeadCell}>{guidanceHeader}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.className}>
              <td style={guidanceClassCell}>{row.css ? <RuleToken row={{ className: row.className, css: row.css }} anchor={`--rg-${anchorPrefix}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${rowIndex}`} /> : <code>{row.className}</code>}</td>
              <td style={guidanceCell}>{row.guidance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
