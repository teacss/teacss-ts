import type { ComponentType, CSSProperties, ReactNode } from "react";
import { cssLearningDeclarations, explainCssDeclarations } from "../_shared/cssValueLearning";
import { DemoSection, PropertyIntro, RuleReferenceProvider } from "../_shared/DemoCanvas";
import { learningIntroForProperty } from "../_shared/propertyLearning";
import { type RuleGuidanceRow, RuleGuidanceSection, type RuleTokenGroup } from "../_shared/RuleTokenGallery";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

const data = tables as Record<string, Record<string, VocabRow[]>>;

const pageStack: CSSProperties = { display: "grid", gap: 24 };
const groupPreview: CSSProperties = { display: "grid", gap: 12 };
const exampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 };
const exampleCard: CSSProperties = { display: "grid", gap: 8, minWidth: 0 };
const exampleLabel: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12, color: "#7c3aed", overflowWrap: "anywhere" };
const exampleFrame: CSSProperties = { minHeight: 72, display: "grid", placeItems: "center", padding: 12, overflow: "hidden", outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const compactClassLimit = 30;
const exampleLimit = 3;
const authoredGuidanceCategories = new Set([
  "a11y",
  "alignments",
  "animations",
  "backgrounds",
  "borders",
  "compositing",
  "containment",
  "counters",
  "filters",
  "flexbox",
  "fonts",
  "grid",
  "interactivity",
  "layout",
  "masking",
  "positioning",
  "rendering",
  "scrolling",
  "shadows",
  "sizing",
  "speech",
  "svg",
  "tables",
  "text",
  "transforms",
  "transitions",
  "typography",
  "variable",
]);
const authoredGuidanceProperties = new Set<string>();

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const isBare = (className: string) => !className.includes(":");

function firstDeclaration(css: string) {
  const declarations = cssLearningDeclarations(css);
  return declarations.find((decl) => !decl.property.startsWith("--")) ?? declarations[0] ?? null;
}

function firstDeclarationProperty(css: string) {
  return firstDeclaration(css)?.property;
}

function readableTokenHint(rows: VocabRow[], compact: boolean): ReactNode {
  const sample = rows.find((row) => !isBare(row.class)) ?? rows[0];
  const declaration = sample ? firstDeclaration(sample.css) : null;
  const prefix = compact ? "" : "Full token set. ";
  const hover = "Hover a token for usage and emitted CSS.";

  if (!sample || !declaration) return `${prefix}${hover}`;

  if (isBare(sample.class)) {
    return (
      <>
        {prefix}
        {hover} Named shorthands work the same way: <code>{sample.class}</code> emits <code>{`${declaration.property}: ${declaration.value}`}</code>.
      </>
    );
  }

  return (
    <>
      {prefix}
      {hover} Read TeaCSS tokens left to right: property before the colon, value after it. For example, <code>{sample.class}</code> emits <code>{`${declaration.property}: ${declaration.value}`}</code>.
    </>
  );
}

function groupTitle(key: string, rows: VocabRow[]) {
  const properties = Array.from(new Set(rows.map((row) => firstDeclarationProperty(row.css)).filter(Boolean)));
  if (properties.length === 1) return properties[0] ?? key;
  if (properties.length > 1 && properties.length <= 3) return properties.join(" + ");
  return key;
}

function groupKey(row: VocabRow) {
  if (isBare(row.class)) return "bare shorthands";
  return `${row.class.slice(0, row.class.indexOf(":"))}:`;
}

function groupsFor(rows: VocabRow[]) {
  const groups = new Map<string, VocabRow[]>();
  for (const row of rows) {
    const key = groupKey(row);
    const groupRows = groups.get(key);
    if (groupRows) groupRows.push(row);
    else groups.set(key, [row]);
  }
  return Array.from(groups, ([key, groupRows]): RuleTokenGroup => {
    return {
      title: groupTitle(key, groupRows),
      rows: groupRows.map((row) => ({ className: row.class, css: row.css })),
    };
  });
}

function guidanceRowsFor(rows: VocabRow[]): RuleGuidanceRow[] {
  return rows.map((row) => ({
    className: row.class,
    css: row.css,
    guidance: explainCssDeclarations(row.css),
  }));
}

function safeExampleRows(rows: VocabRow[]) {
  const preferred = rows.filter((row) => {
    const css = row.css;
    return !css.includes("display:none") && !css.includes("visibility:hidden") && !css.includes("content-visibility:hidden") && !css.includes("opacity:0") && !css.startsWith("all:");
  });
  return (preferred.length > 0 ? preferred : rows).slice(0, exampleLimit);
}

function cssForExample(css: string) {
  return css.replace(/\}+$/g, "");
}

function exampleOwner(category: string, property: string) {
  return `${category}-${property}`.replace(/[^a-z0-9-]/g, "-");
}

function exampleCss(owner: string, rows: readonly VocabRow[]) {
  const base = `.vr-example-subject { box-sizing: border-box; min-width: 56px; min-height: 36px; display: inline-grid; place-items: center; padding: 8px 10px; border: 1px solid color-mix(in oklab, currentColor 18%, transparent); background: Canvas; color: CanvasText; }`;
  const scoped = rows.map((row, index) => `.vr-example-subject[data-example-owner="${owner}"][data-example-index="${index}"] { ${cssForExample(row.css)} }`);
  return [base, ...scoped].join("\n");
}

function RuleExamplePreview({ category, property, rows }: { category: string; property: string; rows: VocabRow[] }) {
  const examples = safeExampleRows(rows);
  if (examples.length === 0) return null;
  const owner = exampleOwner(category, property);

  return (
    <DemoSection label={`${property} examples`} note="Representative rendered samples for this property page. Each sample applies one generated token to the preview box below it.">
      <style>{exampleCss(owner, examples)}</style>
      <div style={exampleGrid}>
        {examples.map((row, index) => (
          <div key={row.class} style={exampleCard}>
            <code style={exampleLabel}>{row.class}</code>
            <div style={exampleFrame}>
              <span className="vr-example-subject" data-example-owner={owner} data-example-index={index} data-example-token={row.class}>
                Sample
              </span>
            </div>
          </div>
        ))}
      </div>
    </DemoSection>
  );
}

function labelFor(property: string, groups: RuleTokenGroup[]) {
  const prefixes = groups.map((group) => {
    const className = group.rows[0]?.className ?? "";
    return isBare(className) ? group.title : `${className.slice(0, className.indexOf(":"))}:`;
  });
  const unique = Array.from(new Set(prefixes));
  if (unique.length === 0) return property;
  if (unique.length <= 4) return unique.join(" / ");
  return property;
}

function RuleCoverage({ category, property, rows, compact }: { category: string; property: string; rows: VocabRow[]; compact: boolean }) {
  const groups = groupsFor(rows);
  if (groups.length === 0) return null;
  return <RuleGuidanceSection label={labelFor(property, groups)} note={readableTokenHint(rows, compact)} rows={guidanceRowsFor(rows)} guidanceHeader="Description" anchorPrefix={`${category}-${property}`} />;
}

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  const compact = rows.length <= compactClassLimit;
  const hasAuthoredGuidance = Boolean(Demo) && (authoredGuidanceCategories.has(category) || authoredGuidanceProperties.has(`${category}/${property}`));
  const ruleCoverage = hasAuthoredGuidance ? null : <RuleCoverage category={category} property={property} rows={rows} compact={compact} />;
  return () => (
    <div style={pageStack}>
      {!Demo ? <PropertyIntro title={property} intro={learningIntroForProperty(category, property, rows)} /> : null}
      {!Demo ? <RuleExamplePreview category={category} property={property} rows={rows} /> : null}
      {Demo && compact ? (
        <RuleReferenceProvider reference={ruleCoverage}>
          <Demo />
        </RuleReferenceProvider>
      ) : Demo ? (
        <div style={groupPreview}>
          <Demo />
        </div>
      ) : null}
      {Demo && compact ? null : ruleCoverage}
    </div>
  );
}
