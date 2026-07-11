import { type CSSProperties, isValidElement, type ReactNode, useState } from "react";
import { formatCss } from "../_vocab/formatCss";
import { SYNTAX_COLOR_STYLE, SYNTAX_COLOR_VARS, type SyntaxColorRole } from "../syntax/syntaxColors";
import { HighlightedCode } from "./CodeHighlight";
import { explainCssDeclarations } from "./cssValueLearning";
import { useStandardExamplesContext } from "./DemoCanvas";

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

export type RuleReferenceSubgroup = {
  title: string;
  rows: readonly RuleGuidanceRow[];
  adaptiveColumns?: boolean;
  dataValue?: string;
  hideTitle?: boolean;
  tokenColumns?: number;
};

export type RuleReferenceGroup = {
  title: string;
  rows: readonly RuleGuidanceRow[];
  adaptiveColumns?: boolean;
  sections?: readonly RuleReferenceSubgroup[];
  dataValue?: string;
  hideTitle?: boolean;
  tokenColumns?: number;
};

export const ruleMono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
export const ruleFrameClassName = "outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
export const rulePreviewRowClassName = "d:flex flex-wrap:wrap gap:2x align-items:start";
export const ruleFrame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
export const rulePreviewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };

const referenceSectionClassName = "d:grid gap:3x p-t:[2px]";
const referenceGroupsClassName = "d:grid gap:0";
const referenceGroupBaseClassName = "d:grid gap:1x align-items:start min-a-size:0 m:0 p-x:0 p-b:[7px] border-r-width:0 border-b-width:0 border-l-width:0";
const referenceGroupClassName = `${referenceGroupBaseClassName} p-t:0 border-t-width:0`;
const separatedReferenceGroupClassName = `${referenceGroupBaseClassName} p-t:[9px] border-t-width:1 border-t-style:dashed border-t-color:[color-mix(in_oklab,currentColor_13%,transparent)]`;
const referenceGroupHeaderClassName = "d:flex flex-wrap:wrap align-items:center gap:[6px_10px] min-w:0";
const referenceGroupTitleClassName = "m:0 font-family:mono font-size:[12px] font-weight:7x text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const referenceSubgroupsClassName = "d:grid gap:2x min-w:0";
const referenceSubgroupClassName = "d:grid gap:1x min-w:0";
const referenceSubgroupTitleClassName = "m:0 font-family:mono font-size:[11.5px] font-weight:7x text-color:[color-mix(in_oklab,currentColor_48%,transparent)]";
const referenceTokenListClassName = "d:flex flex-wrap:wrap gap:2x min-w:0 font-family:mono font-size:[12.5px] white-space:normal overflow-wrap:anywhere";
const referenceTokenGridClassName = "d:grid align-items:center";
const referenceTokenItemClassName = "max-w:full min-w:0 overflow-wrap:anywhere word-break:break-word";
const referenceTokenGridStyle = (columns: number) => ({ "--rr-token-columns": columns }) as CSSProperties;
const referenceCss = `
.rr-token-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
}

.rr-token-list[data-token-columns] {
  display: grid;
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

.rr-token-list[data-token-layout="adaptive"] {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
}

.rr-token-list[data-token-layout="adaptive"] .rg-token {
  overflow-wrap: normal;
  white-space: nowrap;
  word-break: normal;
}
`;
const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;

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
      className={`rg-token ${referenceTokenItemClassName}`}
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
    <span className={`rg-token ${referenceTokenItemClassName}`} data-token={className}>
      <code>
        <SyntaxTokenText token={className} />
      </code>
    </span>
  );
}

function RuleReferenceTokenList({ adaptiveColumns, anchorPrefix, groupIndex, rows, sectionIndex, tokenColumns }: { adaptiveColumns?: boolean; anchorPrefix: string; groupIndex: number; rows: readonly RuleGuidanceRow[]; sectionIndex?: number; tokenColumns?: number }) {
  const anchorPart = sectionIndex == null ? `${groupIndex}` : `${groupIndex}-${sectionIndex}`;
  const tokenListClassName = tokenColumns ? `rr-token-list ${referenceTokenListClassName} ${referenceTokenGridClassName}` : `rr-token-list ${referenceTokenListClassName}`;

  return (
    <div className={tokenListClassName} style={tokenColumns ? referenceTokenGridStyle(tokenColumns) : undefined} data-token-columns={tokenColumns} data-token-layout={adaptiveColumns ? "adaptive" : undefined}>
      {rows.map((row, rowIndex) => {
        const anchor = `--rr-${anchorPrefix}-${anchorPart}-${rowIndex}`;
        const tooltipId = `rr-${anchorPrefix}-${anchorPart}-${rowIndex}`;

        if (row.css) return <RuleGuidanceToken key={row.className} row={{ className: row.className, css: row.css }} anchor={anchor} tooltipId={tooltipId} guidance={row.guidance} />;
        return <StaticRuleToken key={row.className} className={row.className} />;
      })}
    </div>
  );
}

export function RuleReferenceSection({ groups, anchorPrefix, groupDataAttribute }: { groups: readonly RuleReferenceGroup[]; anchorPrefix: string; groupDataAttribute?: `data-${string}` }) {
  const examplesContext = useStandardExamplesContext();
  if (examplesContext?.suppressInlineReferences) return null;

  return (
    <section className={referenceSectionClassName} aria-label="Description">
      <RuleReferenceTheme />
      <div className={referenceGroupsClassName}>
        {groups.map((group, groupIndex) => {
          const dataAttributes = groupDataAttribute ? { [groupDataAttribute]: group.dataValue ?? group.title } : { "data-reference-group": group.dataValue ?? group.title };

          return (
            <fieldset key={`${group.title}-${groupIndex}`} className={groupIndex === 0 ? referenceGroupClassName : separatedReferenceGroupClassName} aria-label={group.title} {...dataAttributes}>
              <div className={referenceGroupHeaderClassName}>{group.hideTitle ? null : <p className={referenceGroupTitleClassName}>{group.title}</p>}</div>
              {group.sections ? (
                <div className={referenceSubgroupsClassName}>
                  {group.sections.map((section, sectionIndex) => (
                    <div key={`${section.title}-${sectionIndex}`} className={referenceSubgroupClassName} data-reference-subgroup={section.dataValue ?? section.title}>
                      {section.hideTitle ? null : <p className={referenceSubgroupTitleClassName}>{section.title}</p>}
                      <RuleReferenceTokenList adaptiveColumns={section.adaptiveColumns ?? group.adaptiveColumns} anchorPrefix={anchorPrefix} groupIndex={groupIndex} rows={section.rows} sectionIndex={sectionIndex} tokenColumns={section.tokenColumns ?? group.tokenColumns} />
                    </div>
                  ))}
                </div>
              ) : (
                <RuleReferenceTokenList adaptiveColumns={group.adaptiveColumns} anchorPrefix={anchorPrefix} groupIndex={groupIndex} rows={group.rows} tokenColumns={group.tokenColumns} />
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
