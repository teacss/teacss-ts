import { createContext, isValidElement, type ReactNode, useContext, useLayoutEffect, useRef, useState } from "react";
import { SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME, type SyntaxColorRole } from "../../../../stories/concepts/syntax/syntaxColors";
import { formatCss } from "../../../../stories/standard/_vocab/formatCss";
import { CopyButton, normalizeLearningArgs, useLearning } from "../learning";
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
  tokenColumns?: 3 | 6;
};

export type RuleReferenceGroup = {
  title: string;
  rows: readonly RuleGuidanceRow[];
  adaptiveColumns?: boolean;
  sections?: readonly RuleReferenceSubgroup[];
  dataValue?: string;
  hideTitle?: boolean;
  tokenColumns?: 3 | 6;
};

export const ruleMono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
export const ruleFrameClassName = "outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
export const rulePreviewRowClassName = "d:flex flex-wrap:wrap gap:2x ali:start";

const referenceSectionClassName = `${SYNTAX_THEME_CLASS_NAME} d:grid gap:6 p-t:[2px] min-w:0`;
const referenceGroupsClassName = "d:grid gap:6";
const referenceGroupBaseClassName = "d:grid gap:3 ali:start min-inline-size:0 m:0 p-x:0 p-b:0 border-r-width:0 border-b-width:0 border-l-width:0";
const referenceGroupClassName = `${referenceGroupBaseClassName} p-t:0 border-t-width:0`;
const separatedReferenceGroupClassName = `${referenceGroupBaseClassName} p-t:6 border-t-width:1 border-t-style:solid border-t-color:neutral-500`;
const referenceGroupHeaderClassName = "d:flex flex-wrap:wrap ali:center gap:[6px_10px] min-w:0";
const referenceGroupTitleClassName = "m:0 font-family:sans font-size:3x font-weight:6x line-height:[calc(var(--spacing)*5.5)] text-color:neutral-950";
const referenceNoteClassName = "m:0 max-w:[72ch] font-family:sans font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900";
const referenceCountClassName = "font-family:sans font-size:1x line-height:2x text-color:neutral-900";
const referenceSubgroupsClassName = "d:grid gap:5 min-w:0";
const referenceSubgroupClassName = "d:grid gap:2 min-w:0";
const referenceSubgroupTitleClassName = "m:0 font-family:mono font-size:1x font-weight:6x line-height:2x text-color:neutral-950 overflow-wrap:anywhere";
const referenceTokenListBaseClassName = "rr-token-list gap:[12px_18px] min-w:0 font-family:mono font-size:1x line-height:2x white-space:normal overflow-wrap:anywhere";
const referenceFlexibleTokenListClassName = `${referenceTokenListBaseClassName} d:flex flex-wrap:wrap`;
const referenceAdaptiveTokenListClassName = `${referenceTokenListBaseClassName} d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,13rem),1fr))] white-space:nowrap@_* overflow-wrap:normal@_* word-break:normal@_*`;
const referenceFixedTokenListClassNames = {
  3: `${referenceTokenListBaseClassName} d:grid ali:center grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[repeat(2,minmax(0,1fr))]@max-[720px] grid-columns:[minmax(0,1fr)]@max-[360px]`,
  6: `${referenceTokenListBaseClassName} d:grid ali:center grid-columns:[repeat(6,minmax(0,1fr))] grid-columns:[repeat(3,minmax(0,1fr))]@max-[1100px] grid-columns:[repeat(2,minmax(0,1fr))]@max-[720px] grid-columns:[minmax(0,1fr)]@max-[360px]`,
} as const;
const referenceTokenItemClassName = "max-w:100% min-w:0 overflow-wrap:anywhere";
const guidanceTokenClassName = `rg-token ${referenceTokenItemClassName} anchor-name:--rule-token anchor-scope:--rule-token`;
const guidanceCardClassName = "rg-card position-anchor:--rule-token";
const referenceToolbarClassName = "d:grid gap:3 min-w:0";
const referenceSearchRowClassName = "d:flex flex-wrap:wrap ali:end gap:3 min-w:0";
const referenceSearchLabelClassName = "d:grid gap:1 flex-grow:1 flex-basis:[240px] min-w:0 font-family:sans font-size:1x line-height:2x font-weight:6x text-color:neutral-950";
const referenceSearchClassName =
  "w:100% min-w:0 min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const referenceClearClassName =
  "min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const referenceEmptyClassName = "d:grid gap:2 p:5 border-width:1 border-style:solid border-color:neutral-400 bg-color:neutral-150 text-color:neutral-950 font-family:sans";
const searchableReferenceSize = 48;
const TokenSelectionContext = createContext<((row: RuleTokenRow, guidance: ReactNode, target: HTMLButtonElement) => void) | null>(null);

const referenceGroupGuidance: Record<string, string> = {
  "theme-tokens": "Named values follow TeaCSS theme variables and keep shared scales consistent.",
  "css-color-keywords": "Built-in CSS color names and special values can be used directly.",
  "css-keywords": "Use these named CSS values to select the property's behavior.",
  "supported-forms": "These examples show the additional value forms accepted by this property, including variables and bracket syntax where supported.",
  "global-keywords": "These CSS-wide values inherit or reset the property through the cascade.",
  "compatibility-aliases": "Alternative public spellings are listed separately from the canonical tokens.",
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
        <span className={SYNTAX_TEXT_CLASS_NAMES[segment.role]} key={`${segment.role}-${index}`} data-syntax-role={segment.role}>
          {segment.text}
        </span>
      ))}
    </>
  );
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

export function RuleGuidanceToken({ row, tooltipId, guidance }: { row: RuleTokenRow; tooltipId: string; guidance?: ReactNode }) {
  const selectToken = useContext(TokenSelectionContext);
  const [tooltipState, setTooltipState] = useState<"dismissed" | "idle" | "open">("idle");
  return (
    <button
      type="button"
      className={guidanceTokenClassName}
      aria-label={row.className}
      aria-describedby={tooltipId}
      data-token={row.className}
      data-dismissed={tooltipState === "dismissed" ? "true" : undefined}
      data-open={tooltipState === "open" ? "true" : undefined}
      onBlur={() => setTooltipState("idle")}
      onClick={(event) => {
        setTooltipState("open");
        selectToken?.(row, guidance, event.currentTarget);
      }}
      onFocus={() => setTooltipState("open")}
      onKeyDown={(event) => {
        if (event.key === "Escape") setTooltipState("dismissed");
      }}
      onPointerEnter={() => setTooltipState("open")}
      onPointerLeave={() => setTooltipState((state) => (state === "dismissed" ? state : "idle"))}
    >
      <code>
        <SyntaxTokenText token={row.className} />
      </code>
      <span id={tooltipId} className={guidanceCardClassName} role="tooltip" data-explain={tooltipExplanation(row.css, guidance)}>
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

function tokenListClassName(adaptiveColumns: boolean | undefined, tokenColumns: 3 | 6 | undefined) {
  if (adaptiveColumns) return referenceAdaptiveTokenListClassName;
  if (tokenColumns === 3 || tokenColumns === 6) return referenceFixedTokenListClassNames[tokenColumns];
  return referenceFlexibleTokenListClassName;
}

function rowMatchesSearch(row: RuleGuidanceRow, searchTerms: readonly string[], groupTitle: string, sectionTitle = "") {
  if (searchTerms.length === 0) return true;
  const text = `${row.className} ${row.css ?? ""} ${textFromNode(row.guidance) ?? ""} ${groupTitle} ${sectionTitle}`.toLowerCase();
  return searchTerms.every((term) => text.includes(term));
}

function referenceRowCounts(group: RuleReferenceGroup, searchTerms: readonly string[]) {
  const sections = group.sections ?? [{ title: "", rows: group.rows }];
  return sections.reduce(
    (counts, section) => ({
      total: counts.total + section.rows.length,
      matched: counts.matched + section.rows.filter((row) => rowMatchesSearch(row, searchTerms, group.title, section.title)).length,
    }),
    { total: 0, matched: 0 },
  );
}

function tokenCountLabel(count: number) {
  return `${count} ${count === 1 ? "token" : "tokens"}`;
}

function visibleReferenceTitle(group: RuleReferenceGroup) {
  if (!group.hideTitle) return true;
  const family = group.dataValue ?? group.title;
  return group.rows.some((row) => row.css?.includes(`var(--color-${family}-`));
}

function guidanceForReferenceGroup(group: RuleReferenceGroup) {
  const key = group.dataValue ?? group.title.toLowerCase().replaceAll(" ", "-");
  return referenceGroupGuidance[key];
}

function RuleReferenceTokenList({
  adaptiveColumns,
  anchorPrefix,
  groupIndex,
  groupTitle,
  rows,
  searchTerms,
  sectionIndex,
  sectionTitle,
  tokenColumns,
}: {
  adaptiveColumns?: boolean;
  anchorPrefix: string;
  groupIndex: number;
  groupTitle: string;
  rows: readonly RuleGuidanceRow[];
  searchTerms: readonly string[];
  sectionIndex?: number;
  sectionTitle?: string;
  tokenColumns?: 3 | 6;
}) {
  const anchorPart = sectionIndex == null ? `${groupIndex}` : `${groupIndex}-${sectionIndex}`;

  return (
    <div className={tokenListClassName(adaptiveColumns, tokenColumns)} data-token-columns={tokenColumns} data-token-layout={adaptiveColumns ? "adaptive" : undefined}>
      {rows.map((row, rowIndex) => {
        if (!rowMatchesSearch(row, searchTerms, groupTitle, sectionTitle)) return null;
        const tooltipId = `rr-${anchorPrefix}-${anchorPart}-${rowIndex}`;

        if (row.css) return <RuleGuidanceToken key={row.className} row={{ className: row.className, css: row.css }} tooltipId={tooltipId} guidance={row.guidance} />;
        return <StaticRuleToken key={row.className} className={row.className} />;
      })}
    </div>
  );
}

export function RuleReferenceSection({ groups, anchorPrefix, groupDataAttribute }: { groups: readonly RuleReferenceGroup[]; anchorPrefix: string; groupDataAttribute?: `data-${string}` }) {
  const examplesContext = useStandardExamplesContext();
  const learning = useLearning();
  const [selected, setSelected] = useState<{ row: RuleTokenRow; guidance: ReactNode } | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const detailsHeading = useRef<HTMLHeadingElement>(null);
  const details = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!selected) return;
    detailsHeading.current?.focus({ preventScroll: true });
    details.current?.scrollIntoView({ block: "start" });
  }, [selected]);
  const [search, setSearch] = useState({ anchorPrefix, query: "" });
  const searchInput = useRef<HTMLInputElement>(null);
  if (examplesContext?.suppressInlineReferences) return null;

  const query = search.anchorPrefix === anchorPrefix ? search.query : "";
  const searchTerms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const groupCounts = groups.map((group) => referenceRowCounts(group, searchTerms));
  const totalCount = groupCounts.reduce((total, group) => total + group.total, 0);
  const matchedCount = groupCounts.reduce((total, group) => total + group.matched, 0);
  const searchable = totalCount >= searchableReferenceSize;
  const selectedGroup = selected ? groups.find((group) => [...group.rows, ...(group.sections?.flatMap((section) => section.rows) ?? [])].some((row) => row.className === selected.row.className)) : undefined;
  const outsideFilter = selected && !rowMatchesSearch({ ...selected.row, guidance: selected.guidance }, searchTerms, selectedGroup?.title ?? "");
  const apply = selected ? learning?.definition.applyToken?.(selected.row.className) : null;

  return (
    <TokenSelectionContext.Provider
      value={(row, guidance, target) => {
        trigger.current = target;
        setSelected({ row, guidance });
      }}
    >
      <section className={referenceSectionClassName} aria-label="Token reference groups">
        <div className={referenceToolbarClassName}>
          {searchable ? (
            <div className={referenceSearchRowClassName}>
              <label className={referenceSearchLabelClassName}>
                Search tokens
                <input ref={searchInput} type="search" value={query} onChange={(event) => setSearch({ anchorPrefix, query: event.currentTarget.value })} placeholder="Token, CSS property, or value" className={referenceSearchClassName} />
              </label>
              {query ? (
                <button
                  type="button"
                  className={referenceClearClassName}
                  onClick={() => {
                    searchInput.current?.focus();
                    setSearch({ anchorPrefix, query: "" });
                  }}
                >
                  Clear search
                </button>
              ) : null}
            </div>
          ) : null}
          <p className={referenceNoteClassName} role="status" aria-live="polite" data-reference-results="">
            {searchTerms.length ? `${matchedCount} of ${tokenCountLabel(totalCount)} match.` : `${tokenCountLabel(totalCount)}. Select a token for details; focus or hover for a quick preview.`}
          </p>
        </div>
        {searchTerms.length && matchedCount === 0 ? (
          <div className={referenceEmptyClassName}>
            <strong>No matching tokens</strong>
            <p className={referenceNoteClassName}>Try a shorter token, CSS property, or value, or clear the search to show every token.</p>
          </div>
        ) : null}
        {selected ? (
          <section ref={details} className="d:grid gap:3 p:4 rd:4x bg-color:neutral-100 min-w:0" aria-label="Selected token details" data-selected-token={selected.row.className}>
            <div className="d:flex flex-wrap:wrap juc:space-between gap:2">
              <h3 ref={detailsHeading} tabIndex={-1} className={referenceSubgroupTitleClassName}>
                {selected.row.className}
              </h3>
              <button
                type="button"
                className={referenceClearClassName}
                onClick={() => {
                  setSelected(null);
                  if (trigger.current?.isConnected) trigger.current.focus();
                  else searchInput.current?.focus();
                }}
              >
                Close details
              </button>
            </div>
            {outsideFilter ? <p className={referenceNoteClassName}>Selected token is outside the current filter.</p> : null}
            <p className={referenceNoteClassName}>{tooltipExplanation(selected.row.css, selected.guidance)}</p>
            <code className="overflow-wrap:anywhere">{selected.row.className}</code>
            <div className="d:flex flex-wrap:wrap gap:2">
              <CopyButton label="Copy class" text={selected.row.className} />
              <CopyButton label="Copy declarations" text={selected.row.css} />
            </div>
            <strong className={referenceSubgroupTitleClassName}>Declarations</strong>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll and select the generated CSS. */}
            <pre className="m:0 overflow:auto font-size:2x line-height:2x outline-color:focused-900@focus-visible outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2" tabIndex={0}>
              <code>
                <HighlightedCode code={selected.row.css} language="css" />
              </code>
            </pre>
            {apply && learning ? (
              <button
                type="button"
                className={referenceClearClassName}
                onClick={() => {
                  learning.update(normalizeLearningArgs(learning.definition, apply));
                  const heading = document.querySelector<HTMLElement>("[data-learning-workbench] h2");
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({ block: "start" });
                }}
              >
                Apply to example
              </button>
            ) : (
              <p className={referenceNoteClassName}>This form is not covered by the current interactive example. You can still inspect and copy it.</p>
            )}
          </section>
        ) : null}
        <div className={referenceGroupsClassName}>
          {groups.map((group, groupIndex) => {
            const counts = groupCounts[groupIndex];
            if (searchTerms.length && counts.matched === 0) return null;
            const dataAttributes = groupDataAttribute ? { [groupDataAttribute]: group.dataValue ?? group.title } : { "data-reference-group": group.dataValue ?? group.title };
            const guidance = guidanceForReferenceGroup(group);

            return (
              <fieldset key={`${group.title}-${groupIndex}`} className={groupIndex === 0 ? referenceGroupClassName : separatedReferenceGroupClassName} aria-label={group.title} {...dataAttributes}>
                {visibleReferenceTitle(group) ? (
                  <div className={referenceGroupHeaderClassName}>
                    <h3 className={referenceGroupTitleClassName}>{group.title}</h3>
                    <span className={referenceCountClassName}>{tokenCountLabel(counts.matched)}</span>
                  </div>
                ) : null}
                {guidance ? <p className={referenceNoteClassName}>{guidance}</p> : null}
                {group.sections ? (
                  <div className={referenceSubgroupsClassName}>
                    {group.sections.map((section, sectionIndex) => {
                      if (searchTerms.length && !section.rows.some((row) => rowMatchesSearch(row, searchTerms, group.title, section.title))) return null;

                      return (
                        <div key={`${section.title}-${sectionIndex}`} className={referenceSubgroupClassName} data-reference-subgroup={section.dataValue ?? section.title}>
                          {section.hideTitle ? null : <h4 className={referenceSubgroupTitleClassName}>{section.title}</h4>}
                          <RuleReferenceTokenList
                            adaptiveColumns={section.adaptiveColumns ?? group.adaptiveColumns}
                            anchorPrefix={anchorPrefix}
                            groupIndex={groupIndex}
                            groupTitle={group.title}
                            rows={section.rows}
                            searchTerms={searchTerms}
                            sectionIndex={sectionIndex}
                            sectionTitle={section.title}
                            tokenColumns={section.tokenColumns ?? group.tokenColumns}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <RuleReferenceTokenList adaptiveColumns={group.adaptiveColumns} anchorPrefix={anchorPrefix} groupIndex={groupIndex} groupTitle={group.title} rows={group.rows} searchTerms={searchTerms} tokenColumns={group.tokenColumns} />
                )}
              </fieldset>
            );
          })}
        </div>
      </section>
    </TokenSelectionContext.Provider>
  );
}
