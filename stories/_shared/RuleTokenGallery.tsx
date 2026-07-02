import { type CSSProperties, isValidElement, type ReactNode, useState } from "react";
import { formatCss } from "../_vocab/formatCss";
import { SYNTAX_COLOR_STYLE, SYNTAX_COLOR_VARS, type SyntaxColorRole } from "../syntax/syntaxColors";
import { HighlightedCode } from "./CodeHighlight";
import { explainCssDeclarations } from "./cssValueLearning";
import { DemoSection, useStandardExamplesContext } from "./DemoCanvas";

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

export type RuleReferenceGroup = {
  title: string;
  rows: readonly RuleGuidanceRow[];
  dataValue?: string;
  hideTitle?: boolean;
  preview?: ReactNode;
  tokenColumns?: number;
};

export const ruleMono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
export const ruleFrame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
export const ruleStack: CSSProperties = { display: "grid", gap: 14 };
export const rulePreviewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };

const surface: CSSProperties = { ...ruleFrame, padding: 14, overflow: "auto" };
const classGroup: CSSProperties = { display: "grid", gap: 6 };
const classGroupTitle: CSSProperties = { margin: 0, color: "color-mix(in oklab, currentColor 58%, transparent)", fontFamily: ruleMono, fontSize: 12, fontWeight: 600 };
const classList: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, fontFamily: ruleMono, fontSize: 12.5 };
const referenceSection: CSSProperties = { display: "grid", gap: 12, paddingTop: 2 };
const referenceHeader: CSSProperties = { display: "grid", gap: 3 };
const referenceTitle: CSSProperties = { margin: 0, fontSize: 13, fontWeight: 650 };
const referenceNote: CSSProperties = { margin: 0, color: "color-mix(in oklab, currentColor 55%, transparent)", fontSize: 12.5, lineHeight: 1.45, maxWidth: "64ch" };
const referenceGroups: CSSProperties = { display: "grid", gap: 0 };
const referenceGroup: CSSProperties = { display: "grid", gap: 5, alignItems: "start", minInlineSize: 0, margin: 0, border: 0, padding: "1px 0 7px" };
const separatedReferenceGroup: CSSProperties = { ...referenceGroup, borderTop: "1px dashed color-mix(in oklab, currentColor 13%, transparent)", paddingTop: 9 };
const referenceGroupHeader: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", minWidth: 0 };
const referenceGroupTitle: CSSProperties = { margin: 0, fontFamily: ruleMono, fontSize: 12, fontWeight: 650, color: "color-mix(in oklab, currentColor 55%, transparent)" };
const referenceGroupPreview: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 3, minWidth: 0 };
const referenceTokenList: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0, fontFamily: ruleMono, fontSize: 12.5, whiteSpace: "nowrap" };
const referenceTokenGrid = (columns: number): CSSProperties => ({ ...referenceTokenList, "--rr-token-columns": columns, display: "grid", alignItems: "center" }) as CSSProperties;
const referenceCss = `
.rr-token-list[data-token-columns] {
  grid-template-columns: repeat(var(--rr-token-columns), max-content);
}

@media (max-width: 720px) {
  .rr-token-list[data-token-columns] {
    grid-template-columns: repeat(2, minmax(0, max-content));
  }
}

@media (max-width: 360px) {
  .rr-token-list[data-token-columns] {
    grid-template-columns: minmax(0, max-content);
  }
}
`;
const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;
const guidanceGroupKey = (className: string, bareGroupTitle: string) => {
  const colonIndex = className.indexOf(":");
  if (colonIndex === -1) return bareGroupTitle;
  return `${className.slice(0, colonIndex)}:`;
};

type SyntaxSegment = {
  text: string;
  role: SyntaxColorRole;
};

function syntaxSegment(text: string, role: SyntaxColorRole): SyntaxSegment {
  return { text, role };
}

function mergeSyntaxSegments(segments: SyntaxSegment[]) {
  const merged: SyntaxSegment[] = [];
  for (const segment of segments) {
    const previous = merged.at(-1);
    if (previous?.role === segment.role) previous.text += segment.text;
    else merged.push({ ...segment });
  }
  return merged;
}

function readRun(text: string, start: number, stops: Set<string>) {
  let index = start;
  while (index < text.length && !stops.has(text[index])) index += 1;
  return index;
}

function readName(text: string, start: number) {
  let index = start;
  while (index < text.length && /[\w-]/.test(text[index])) index += 1;
  return index;
}

function valueSyntaxSegments(value: string, mode: "value" | "condition" = "value") {
  const segments: SyntaxSegment[] = [];
  let index = 0;
  let bracketDepth = 0;

  while (index < value.length) {
    const char = value[index];
    if (char === "[") {
      bracketDepth += 1;
      segments.push(syntaxSegment(char, "bracket"));
      index += 1;
      continue;
    }
    if (char === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      segments.push(syntaxSegment(char, "bracket"));
      index += 1;
      continue;
    }
    if (char === "_" && bracketDepth > 0) {
      segments.push(syntaxSegment(char, "bracket"));
      index += 1;
      continue;
    }
    if (char === "$") {
      const next = readName(value, index + 1);
      segments.push(syntaxSegment(char, "variable"));
      if (next > index + 1) segments.push(syntaxSegment(value.slice(index + 1, next), mode === "condition" ? "condition" : "value"));
      index = next;
      continue;
    }
    if (char === "|") {
      segments.push(syntaxSegment(char, "important"));
      index += 1;
      continue;
    }
    if (char === "!") {
      segments.push(syntaxSegment(char, "important"));
      index += 1;
      continue;
    }
    if (char === "@" && bracketDepth === 0) {
      segments.push(syntaxSegment(char, "separator"));
      index += 1;
      if (value[index] === "!") {
        segments.push(syntaxSegment("!", "important"));
        index += 1;
      }
      const next = readRun(value, index, new Set(["@"]));
      if (next > index) segments.push(syntaxSegment(value.slice(index, next), "condition"));
      index = next;
      continue;
    }

    const stops = bracketDepth > 0 ? new Set(["[", "]", "_", "$", "|", "!"]) : new Set(["[", "]", "$", "|", "!", "@"]);
    const next = readRun(value, index, stops);
    segments.push(syntaxSegment(value.slice(index, next), mode === "condition" ? "condition" : "value"));
    index = next;
  }

  return mergeSyntaxSegments(segments);
}

function utilitySyntaxSegments(className: string) {
  const colonIndex = className.indexOf(":");
  if (colonIndex === -1) {
    const atIndex = className.indexOf("@");
    if (atIndex === -1) return [syntaxSegment(className, "bare")];
    return mergeSyntaxSegments([syntaxSegment(className.slice(0, atIndex), "bare"), ...valueSyntaxSegments(className.slice(atIndex))]);
  }

  const head = className.slice(0, colonIndex);
  const tail = className.slice(colonIndex + 1);
  const headSegments = head.startsWith("$") ? [syntaxSegment("$", "variable"), syntaxSegment(head.slice(1), "property")] : [syntaxSegment(head, "property")];
  return mergeSyntaxSegments([...headSegments, syntaxSegment(":", "separator"), ...valueSyntaxSegments(tail)]);
}

function SyntaxTokenText({ token }: { token: string }) {
  return (
    <>
      {utilitySyntaxSegments(token).map((segment, index) => (
        <span key={`${segment.role}-${index}`} data-syntax-role={segment.role} style={{ color: SYNTAX_COLOR_VARS[segment.role] }}>
          {segment.text}
        </span>
      ))}
    </>
  );
}

function SyntaxColorTheme() {
  return <style>{SYNTAX_COLOR_STYLE}</style>;
}

function RuleReferenceTheme() {
  return <style>{`${SYNTAX_COLOR_STYLE}\n${referenceCss}`}</style>;
}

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

export function RuleGuidanceToken({ row, anchor, tooltipId, guidance }: { row: RuleTokenRow; anchor: string; tooltipId: string; guidance?: ReactNode }) {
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
      <code>
        <SyntaxTokenText token={row.className} />
      </code>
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
      <code>
        <SyntaxTokenText token={className} />
      </code>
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
      <SyntaxColorTheme />
      {groups.map((group, groupIndex) => (
        <div key={`${group.title}-${groupIndex}`} style={classGroup}>
          <p style={classGroupTitle}>{group.title}</p>
          <div style={classList}>
            {group.rows.map((row, rowIndex) => (
              <RuleGuidanceToken key={row.className} row={row} anchor={`--rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function RuleReferenceSection({ title = "All tokens", note, groups, anchorPrefix, groupDataAttribute }: { title?: ReactNode; note?: ReactNode; groups: readonly RuleReferenceGroup[]; anchorPrefix: string; groupDataAttribute?: `data-${string}` }) {
  const examplesContext = useStandardExamplesContext();
  if (examplesContext?.suppressInlineReferences) return null;

  return (
    <section style={referenceSection} aria-label="Description">
      <RuleReferenceTheme />
      <div style={referenceHeader}>
        <h3 style={referenceTitle}>{title}</h3>
        {note ? <p style={referenceNote}>{note}</p> : null}
      </div>
      <div style={referenceGroups}>
        {groups.map((group, groupIndex) => {
          const dataAttributes = groupDataAttribute ? { [groupDataAttribute]: group.dataValue ?? group.title } : { "data-reference-group": group.dataValue ?? group.title };

          return (
            <fieldset key={`${group.title}-${groupIndex}`} style={groupIndex === 0 ? referenceGroup : separatedReferenceGroup} aria-label={group.title} {...dataAttributes}>
              <div style={referenceGroupHeader}>
                {group.hideTitle ? null : <p style={referenceGroupTitle}>{group.title}</p>}
                {group.preview ? (
                  <div style={referenceGroupPreview} data-reference-preview="" aria-hidden="true">
                    {group.preview}
                  </div>
                ) : null}
              </div>
              <div className="rr-token-list" style={group.tokenColumns ? referenceTokenGrid(group.tokenColumns) : referenceTokenList} data-token-columns={group.tokenColumns}>
                {group.rows.map((row, rowIndex) =>
                  row.css ? (
                    <RuleGuidanceToken key={row.className} row={{ className: row.className, css: row.css }} anchor={`--rr-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rr-${anchorPrefix}-${groupIndex}-${rowIndex}`} guidance={row.guidance} />
                  ) : (
                    <StaticRuleToken key={row.className} className={row.className} />
                  ),
                )}
              </div>
            </fieldset>
          );
        })}
      </div>
    </section>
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
      <SyntaxColorTheme />
      {Array.from(groups, ([title, groupRows], groupIndex) => (
        <div key={`${title}-${groupIndex}`} style={classGroup}>
          <p style={classGroupTitle}>{title}</p>
          <div style={classList}>
            {groupRows.map((row, rowIndex) =>
              row.css ? (
                <RuleGuidanceToken key={row.className} row={{ className: row.className, css: row.css }} anchor={`--rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} tooltipId={`rg-${anchorPrefix}-${groupIndex}-${rowIndex}`} guidance={row.guidance} />
              ) : (
                <StaticRuleToken key={row.className} className={row.className} />
              ),
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
