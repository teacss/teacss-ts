import type { ComponentType, CSSProperties } from "react";
import { RuleReferenceProvider } from "../_shared/DemoCanvas";
import { RuleExample, type RuleGuidanceRow, RuleGuidanceTable, type RuleTokenGroup, RuleTokenGroups, ruleStack } from "../_shared/RuleTokenGallery";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

const data = tables as Record<string, Record<string, VocabRow[]>>;

const pageStack: CSSProperties = { display: "grid", gap: 24 };
const groupPreview: CSSProperties = { display: "grid", gap: 12 };
const compactClassLimit = 30;
const authoredGuidanceCategories = new Set(["a11y", "compositing", "containment", "fonts", "rendering", "tables", "transitions", "variable"]);

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const isBare = (className: string) => !className.includes(":");

function firstDeclarationProperty(css: string) {
  const match = css.match(/^\s*([-\w]+)\s*:/);
  return match?.[1];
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

function declarationsFor(css: string) {
  return css
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .map((declaration) => {
      const colonIndex = declaration.indexOf(":");
      if (colonIndex === -1) return null;
      return {
        property: declaration.slice(0, colonIndex),
        value: declaration.slice(colonIndex + 1),
      };
    })
    .filter((declaration): declaration is { property: string; value: string } => Boolean(declaration));
}

function descriptionForCss(css: string) {
  const declarations = declarationsFor(css);
  if (declarations.length === 0) return "Emits the generated CSS declaration.";
  if (declarations.length === 1) {
    const declaration = declarations[0];
    return (
      <>
        Sets <code>{declaration.property}</code> to <code>{declaration.value}</code>.
      </>
    );
  }
  const properties = Array.from(new Set(declarations.map((declaration) => declaration.property)));
  if (properties.length <= 3) {
    return (
      <>
        Sets <code>{properties.join(" + ")}</code> together from the same utility.
      </>
    );
  }
  return (
    <>
      Emits {declarations.length} declarations covering <code>{properties.slice(0, 3).join(" + ")}</code> and related generated variables.
    </>
  );
}

function guidanceRowsFor(rows: VocabRow[]): RuleGuidanceRow[] {
  return rows.map((row) => ({
    className: row.class,
    css: row.css,
    guidance: descriptionForCss(row.css),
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
  if (compact) {
    return (
      <RuleExample label={labelFor(property, groups)} note={`Available ${property} classes. Hover a class to inspect the emitted CSS.`}>
        <RuleGuidanceTable rows={guidanceRowsFor(rows)} guidanceHeader="Description" anchorPrefix={`${category}-${property}`} />
      </RuleExample>
    );
  }
  return (
    <RuleExample label={labelFor(property, groups)} note={`Available ${property} classes. Hover a token to inspect the emitted CSS.`}>
      <div style={ruleStack}>
        <RuleTokenGroups groups={groups} anchorPrefix={`${category}-${property}`} />
      </div>
    </RuleExample>
  );
}

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  const compact = rows.length <= compactClassLimit;
  const hasAuthoredGuidance = authoredGuidanceCategories.has(category);
  const ruleCoverage = hasAuthoredGuidance ? null : <RuleCoverage category={category} property={property} rows={rows} compact={compact} />;
  return () => (
    <div style={pageStack}>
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
