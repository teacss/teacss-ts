import { type CSSProperties, isValidElement, type ReactNode, useState } from "react";
import { formatCss } from "../_vocab/formatCss";
import { HighlightedCode } from "./CodeHighlight";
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
const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;
const guidanceGroupKey = (className: string, bareGroupTitle: string) => {
  const colonIndex = className.indexOf(":");
  if (colonIndex === -1) return bareGroupTitle;
  return `${className.slice(0, colonIndex)}:`;
};

function textFromNode(node: ReactNode): string | null {
  if (node == null || typeof node === "boolean") return null;
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return String(node);
  if (Array.isArray(node)) {
    const text = node
      .map((child) => textFromNode(child))
      .filter(Boolean)
      .join("");
    return text || null;
  }
  if (isValidElement(node)) return textFromNode((node.props as { children?: ReactNode }).children);
  return null;
}

function tooltipExplanation(css: string, guidance?: ReactNode) {
  return textFromNode(guidance)?.trim() || explainCssDeclarations(css);
}

function RuleToken({ row, anchor, tooltipId, guidance }: { row: RuleTokenRow; anchor: string; tooltipId: string; guidance?: ReactNode }) {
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
      <span id={tooltipId} className="rg-card" role="tooltip" style={positionAnchor(anchor)} data-explain={tooltipExplanation(row.css, guidance)}>
        <code>
          <HighlightedCode code={formatCss(row.className, row.css)} language="css" />
        </code>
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
  const groups = new Map<string, RuleGuidanceRow[]>();
  for (const row of rows) {
    const key = guidanceGroupKey(row.className, bareGroupTitle);
    const groupRows = groups.get(key);
    if (groupRows) groupRows.push(row);
    else groups.set(key, [row]);
  }

  return (
    <section style={ruleStack} aria-label={guidanceHeader}>
      {Array.from(groups, ([title, groupRows], groupIndex) => (
        <div key={`${title}-${groupIndex}`} style={classGroup}>
          <p style={classGroupTitle}>{title}</p>
          <div style={classList}>
            {groupRows.map((row, rowIndex) =>
              row.css ? <RuleToken key={row.className} row={{ className: row.className, css: row.css }} anchor={`--rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} guidance={row.guidance} /> : <StaticRuleToken key={row.className} className={row.className} />,
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
