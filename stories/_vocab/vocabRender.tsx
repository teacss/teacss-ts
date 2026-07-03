import type { ComponentType, CSSProperties, ReactNode } from "react";
import { cssLearningDeclarations, explainCssDeclarations } from "../_shared/cssValueLearning";
import { DemoCanvas, DemoSection, RuleReferenceProvider } from "../_shared/DemoCanvas";
import { learningIntroForProperty } from "../_shared/propertyLearning";
import { type RuleReferenceGroup, RuleReferenceSection } from "../_shared/RuleTokenGallery";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

const data = tables as Record<string, Record<string, VocabRow[]>>;

const exampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 };
const exampleCard: CSSProperties = { display: "grid", gap: 8, minWidth: 0 };
const exampleLabel: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12, color: "var(--teacss-accent, #0f766e)", overflowWrap: "anywhere" };
const exampleFrame: CSSProperties = { minHeight: 72, display: "grid", placeItems: "center", padding: 12, overflow: "hidden", outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const representativeExampleLimit = 18;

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

function referenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  const groups = new Map<string, VocabRow[]>();
  for (const row of rows) {
    const key = groupKey(row);
    const groupRows = groups.get(key);
    if (groupRows) groupRows.push(row);
    else groups.set(key, [row]);
  }
  return Array.from(groups, ([key, groupRows]) => {
    return {
      title: groupTitle(key, groupRows),
      dataValue: key,
      rows: groupRows.map((row) => ({
        className: row.class,
        css: row.css,
        guidance: explainCssDeclarations(row.css),
      })),
    };
  });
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

function representativeRows(rows: VocabRow[]) {
  if (rows.length <= representativeExampleLimit) return rows;
  return rows.slice(0, representativeExampleLimit);
}

function RuleExamplePreview({ category, property, rows }: { category: string; property: string; rows: VocabRow[] }) {
  if (rows.length === 0) return null;
  const previewRows = representativeRows(rows);
  const owner = exampleOwner(category, property);

  const note =
    rows.length === previewRows.length
      ? "Each sample injects the emitted CSS for its token into the preview box below it; use the Token reference section for the real class contract."
      : `Representative emitted-CSS previews from ${rows.length} generated tokens. The complete token surface is in the Token reference section below.`;

  return (
    <DemoSection label={`${property} examples`} note={note}>
      <style>{exampleCss(owner, previewRows)}</style>
      <div style={exampleGrid}>
        {previewRows.map((row, index) => (
          <div key={row.class} style={exampleCard}>
            <code style={exampleLabel}>{row.class}</code>
            <div style={exampleFrame}>
              <span className="vr-example-subject" data-example-mode="emitted-css-proof" data-example-owner={owner} data-example-index={index} data-example-token={row.class}>
                Sample
              </span>
            </div>
          </div>
        ))}
      </div>
    </DemoSection>
  );
}

function anchorPrefixFor(category: string, property: string) {
  return `${category}-${property}`.replace(/[^a-z0-9]+/g, "-");
}

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  const tokenReference = rows.length > 0 ? <RuleReferenceSection title="All tokens" note={readableTokenHint(rows, false)} groups={referenceGroupsFor(rows)} anchorPrefix={anchorPrefixFor(category, property)} /> : null;

  return () => (
    <RuleReferenceProvider reference={tokenReference}>
      {Demo ? (
        <Demo />
      ) : (
        <DemoCanvas title={property} intro={learningIntroForProperty(category, property, rows)}>
          <RuleExamplePreview category={category} property={property} rows={rows} />
        </DemoCanvas>
      )}
    </RuleReferenceProvider>
  );
}
