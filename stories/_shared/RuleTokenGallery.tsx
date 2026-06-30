import { useState, type CSSProperties, type ReactNode } from "react";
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
const guidanceList: CSSProperties = { display: "grid", gap: 6, fontSize: 12.5, lineHeight: 1.5 };
const guidanceRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: "4px 12px", alignItems: "baseline", paddingBlock: 4, borderBottom: "1px solid color-mix(in oklab, currentColor 8%, transparent)" };
const guidanceTokenCell: CSSProperties = { flex: "0 1 auto", minWidth: 0, fontFamily: ruleMono, color: "#7c3aed" };
const guidanceTextCell: CSSProperties = { flex: "1 1 240px", minWidth: 0, color: "color-mix(in oklab, currentColor 72%, transparent)" };

const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;

function RuleToken({ row, anchor, tooltipId }: { row: RuleTokenRow; anchor: string; tooltipId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <button
      type="button"
      className="rg-token"
      style={anchorName(anchor)}
      aria-label={row.className}
      aria-describedby={tooltipId}
      data-open={isOpen ? "true" : undefined}
      onBlur={() => setIsOpen(false)}
      onClick={() => setIsOpen(true)}
      onFocus={() => setIsOpen(true)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
      onPointerEnter={() => setIsOpen(true)}
      onPointerLeave={() => setIsOpen(false)}
    >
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

export function RuleGuidanceList({ rows, guidanceHeader = "Design guidance", anchorPrefix = "guidance" }: { rows: readonly RuleGuidanceRow[]; guidanceHeader?: "Design guidance" | "Description"; anchorPrefix?: string }) {
  return (
    <div style={guidanceList} aria-label={guidanceHeader}>
      {rows.map((row, rowIndex) => (
        <div key={row.className} style={guidanceRow}>
          <div style={guidanceTokenCell}>{row.css ? <RuleToken row={{ className: row.className, css: row.css }} anchor={`--rg-${anchorPrefix}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${rowIndex}`} /> : <code>{row.className}</code>}</div>
          <div style={guidanceTextCell}>{row.guidance}</div>
        </div>
      ))}
    </div>
  );
}
