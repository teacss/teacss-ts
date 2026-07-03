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
const globalKeywordValues = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const themeVariablePattern = /var\(--(?:color|spacing|container|radius|shadow|inset-shadow|text-shadow|blur|drop-shadow|font-family|font-size|font-weight|line-height|letter-spacing|word-spacing|timing)-/;
const numericValuePattern = /^-?\d+(?:\.\d+)?(?:\/\d+)?$/;

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const isBare = (className: string) => !className.includes(":");

function firstDeclaration(css: string) {
  const declarations = cssLearningDeclarations(css);
  return declarations.find((decl) => !decl.property.startsWith("--")) ?? declarations[0] ?? null;
}

const semanticReferenceGroups = [
  { key: "theme-tokens", title: "Theme tokens" },
  { key: "css-keywords", title: "CSS keywords" },
  { key: "supported-forms", title: "Supported forms" },
  { key: "global-keywords", title: "Global keywords" },
] as const;

type SemanticReferenceGroupKey = (typeof semanticReferenceGroups)[number]["key"];

function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  const rawValue = colonIndex === -1 ? className : className.slice(colonIndex + 1);
  const conditionIndex = rawValue.indexOf("@");
  return conditionIndex === -1 ? rawValue : rawValue.slice(0, conditionIndex);
}

function normalizedValue(value: string) {
  return value.trim().replace(/!$/, "");
}

function isGlobalKeywordRow(row: VocabRow) {
  return globalKeywordValues.has(normalizedValue(tokenValue(row.class)));
}

function isThemeTokenRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  if (value.startsWith("$") || value.startsWith("[")) return false;
  return themeVariablePattern.test(row.css);
}

function isSupportedFormRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  if (value.startsWith("$") || value.startsWith("[") || value.includes("|")) return true;
  if (numericValuePattern.test(value) || value.includes("/") || value === "px" || value === "full") return true;

  const declaration = firstDeclaration(row.css);
  if (!declaration || isBare(row.class)) return false;

  return value !== normalizedValue(declaration.value);
}

function semanticGroupKey(row: VocabRow): SemanticReferenceGroupKey {
  if (isGlobalKeywordRow(row)) return "global-keywords";
  if (isSupportedFormRow(row)) return "supported-forms";
  if (isThemeTokenRow(row)) return "theme-tokens";
  return "css-keywords";
}

function formattedList(items: readonly string[]) {
  if (items.length <= 1) return items[0] ?? "Tokens";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function referenceSummaryNoteFor(groups: readonly RuleReferenceGroup[]): ReactNode {
  return `Complete list of ${formattedList(groups.map((group) => group.title))} for this property. Open when you need the generated surface.`;
}

function referenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  const groupedRows = new Map<SemanticReferenceGroupKey, VocabRow[]>();
  for (const row of rows) {
    const key = semanticGroupKey(row);
    const rowsForGroup = groupedRows.get(key);
    if (rowsForGroup) rowsForGroup.push(row);
    else groupedRows.set(key, [row]);
  }

  const groups: RuleReferenceGroup[] = semanticReferenceGroups.flatMap(({ key, title }) => {
    const groupRows = groupedRows.get(key);
    if (!groupRows) return [];

    return {
      title,
      dataValue: key,
      rows: groupRows.map((row) => ({
        className: row.class,
        css: row.css,
        guidance: explainCssDeclarations(row.css),
      })),
    };
  });

  if (groups.length === 1) groups[0].hideTitle = true;
  return groups;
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
  const referenceGroups = referenceGroupsFor(rows);
  const tokenReference = rows.length > 0 ? <RuleReferenceSection groups={referenceGroups} anchorPrefix={anchorPrefixFor(category, property)} /> : null;

  return () => (
    <RuleReferenceProvider reference={tokenReference} referenceNote={rows.length > 0 ? referenceSummaryNoteFor(referenceGroups) : undefined}>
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
