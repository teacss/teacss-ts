import { type CSSProperties, type ReactNode, useState } from "react";
import { formatCss } from "../_vocab/formatCss";
import { explainCssDeclarations } from "./cssValueLearning";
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
const guidanceRows: CSSProperties = { display: "grid", gap: 7 };
const guidanceItem: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "5px 10px" };
const guidanceText: CSSProperties = { flex: "1 1 24ch", minWidth: 0, color: "color-mix(in oklab, currentColor 62%, transparent)", fontSize: 12.5, lineHeight: 1.45 };

const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;
const guidanceGroupKey = (className: string, bareGroupTitle: string) => {
  const colonIndex = className.indexOf(":");
  if (colonIndex === -1) return bareGroupTitle;
  return `${className.slice(0, colonIndex)}:`;
};

function RuleToken({ row, anchor, tooltipId }: { row: RuleTokenRow; anchor: string; tooltipId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <button
      type="button"
      className="rg-token"
      style={anchorName(anchor)}
      aria-label={row.className}
      aria-describedby={tooltipId}
      data-token={row.className}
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
      <span id={tooltipId} className="rg-card" role="tooltip" style={positionAnchor(anchor)} data-explain={explainCssDeclarations(row.css)}>
        <code>{formatCss(row.className, row.css)}</code>
      </span>
    </button>
  );
}

function StaticRuleToken({ className }: { className: string }) {
  return (
    <span className="rg-token" data-token={className}>
      <code>{className}</code>
    </span>
  );
}

export function RuleExample({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <DemoSection label={label} note={note}>
      <div style={surface}>{children}</div>
    </DemoSection>
  );
}

export function RuleGuidanceSection({
  label,
  note,
  rows,
  guidanceHeader = "Design guidance",
  anchorPrefix = "guidance",
  bareGroupTitle = "bare shorthands",
  children,
}: {
  label: string;
  note?: ReactNode;
  rows: readonly RuleGuidanceRow[];
  guidanceHeader?: "Design guidance" | "Description";
  anchorPrefix?: string;
  bareGroupTitle?: string;
  children?: ReactNode;
}) {
  return (
    <DemoSection label={label} note={note}>
      <div style={ruleStack}>
        <RuleGuidanceList rows={rows} guidanceHeader={guidanceHeader} anchorPrefix={anchorPrefix} bareGroupTitle={bareGroupTitle} />
        {children}
      </div>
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

export function RuleGuidanceList({ rows, guidanceHeader = "Design guidance", anchorPrefix = "guidance", bareGroupTitle = "bare shorthands" }: { rows: readonly RuleGuidanceRow[]; guidanceHeader?: "Design guidance" | "Description"; anchorPrefix?: string; bareGroupTitle?: string }) {
  const groups = new Map<string, readonly RuleGuidanceRow[]>();
  for (const row of rows) {
    const key = guidanceGroupKey(row.className, bareGroupTitle);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  return (
    <section style={ruleStack} aria-label={guidanceHeader}>
      {Array.from(groups, ([title, groupRows], groupIndex) => (
        <div key={`${title}-${groupIndex}`} style={classGroup}>
          <p style={classGroupTitle}>{title}</p>
          <div style={guidanceRows}>
            {groupRows.map((row, rowIndex) => (
              <div key={row.className} style={guidanceItem}>
                {row.css ? <RuleToken row={{ className: row.className, css: row.css }} anchor={`--rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} /> : <StaticRuleToken className={row.className} />}
                <span style={guidanceText}>{row.guidance}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
