import type { ComponentType, CSSProperties, ReactNode } from "react";
import { explainCssDeclarations } from "../_shared/cssValueLearning";
import { PropertyIntro, RuleReferenceProvider } from "../_shared/DemoCanvas";
import { learningIntroForProperty } from "../_shared/propertyLearning";
import { type RuleGuidanceRow, RuleGuidanceSection, type RuleTokenGroup } from "../_shared/RuleTokenGallery";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

const data = tables as Record<string, Record<string, VocabRow[]>>;

const pageStack: CSSProperties = { display: "grid", gap: 24 };
const groupPreview: CSSProperties = { display: "grid", gap: 12 };
const compactClassLimit = 30;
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
  const declarations = css
    .split(";")
    .map((part) => {
      const match = part.match(/^\s*([-\w]+)\s*:\s*(.+?)\s*$/);
      return match ? { property: match[1], value: match[2] } : null;
    })
    .filter((decl): decl is { property: string; value: string } => Boolean(decl));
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
    groups.set(key, [...(groups.get(key) ?? []), row]);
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
