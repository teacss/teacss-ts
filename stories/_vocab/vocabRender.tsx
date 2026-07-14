import type { ComponentType, CSSProperties, ReactNode } from "react";
import { cssLearningDeclarations, explainCssDeclarations } from "../_shared/cssValueLearning";
import { DemoCanvas, RuleReferenceProvider } from "../_shared/DemoCanvas";
import { learningIntroForProperty } from "../_shared/propertyLearning";
import { type RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { metadataFor, type VocabPageMetadata } from "./pageMetadata";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

const data = tables as Record<string, Record<string, VocabRow[]>>;

const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const exampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, minWidth: 0 };
const exampleCard: CSSProperties = { display: "grid", gap: 8, minWidth: 0 };
const exampleLabel: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12, color: "var(--teacss-accent, #0f766e)", overflowWrap: "anywhere" };
const exampleFrame: CSSProperties = { minHeight: 72, display: "grid", placeItems: "center", padding: 12, overflow: "hidden", outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const sceneShell: CSSProperties = { width: "100%", minHeight: 112, boxSizing: "border-box" };
const sceneFineText: CSSProperties = { fontSize: 11.5, color: muted, lineHeight: 1.35 };
const sceneAccentBox: CSSProperties = { background: "#0f766e", color: "#fff", padding: "5px 8px", fontSize: 12, fontWeight: 650 };
const representativeExampleLimit = 18;
const globalKeywordValues = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const themeVariablePattern = /var\(--(?:color|spacing|container|radius|shadow|inset-shadow|text-shadow|blur|drop-shadow|font-family|font-size|font-weight|line-height|letter-spacing|word-spacing|timing)-/;
const numericValuePattern = /^-?\d+(?:\.\d+)?(?:\/\d+)?$/;
const colorVariablePattern = /var\(--color-([a-z0-9-]+)-(\d+)\)/;
const colorValuePattern = /var\(--color-|currentColor|color-mix\(|#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|lab|lch|oklab|oklch)\(/;
const lengthValuePattern =
  /-?\d+(?:\.\d+)?%|var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-|\b\d+(?:\.\d+)?(?:px|pt|pc|in|cm|mm|rpx|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)\b|calc\(var\(--spacing\)|\b(?:min-content|max-content|fit-content)\b|100vw|100vh/;
const lengthPropertyPattern =
  /(?:^|-)width$|(?:^|-)height$|(?:^|-)size$|(?:^|-)gap$|(?:^|-)margin$|(?:^|-)padding$|(?:^|-)inset$|(?:^|-)offset$|(?:^|-)radius$|(?:^|-)spacing$|(?:^|-)basis$|(?:^|-)indent$|(?:^|-)blur$|(?:^|-)spread$|(?:^|-)outset$|(?:^|-)dashoffset$|line-height|line-padding|tab-size|border-spacing|translate|perspective|distance|stroke-width|outline-width|rule-width|block-step-size|view-timeline-inset|shape-margin|columns|column-width|hyphenate-limit-zone|baseline-shift|initial-letter-wrap/;
const cssKeywordValues = new Set(["auto", "normal", "none", "full", "min", "max", "fit", "stretch", "thin", "medium", "thick", "contain", "cover"]);
const otherColorReferenceGroups = new Set(["css-color-keywords", "supported-forms", "global-keywords", "compatibility-aliases"]);

type ReferenceProfile = "color" | "length" | "semantic";

const rowsFor = (category: string, property: string) => data[category]?.[property] ?? [];
const isBare = (className: string) => !className.includes(":");
const groupedGutterReferenceProperties = new Set(["gap", "rule", "rule-break", "rule-color", "rule-inset", "rule-style", "rule-visibility-items", "rule-width"]);

function firstDeclaration(css: string) {
  const declarations = cssLearningDeclarations(css);
  return declarations.find((decl) => !decl.property.startsWith("--")) ?? declarations[0] ?? null;
}

function referenceRow(row: VocabRow) {
  return {
    className: row.class,
    css: row.css,
    guidance: explainCssDeclarations(row.css),
  };
}

function referenceCssProperty(row: VocabRow) {
  return firstDeclaration(row.css)?.property ?? row.class.split(":", 1)[0];
}

function shouldGroupReferenceByCssProperty(category: string, property: string, rows: readonly VocabRow[]) {
  if (category !== "gutters" || !groupedGutterReferenceProperties.has(property)) return false;
  return new Set(rows.map(referenceCssProperty)).size > 1;
}

function cssPropertyReferenceGroupsFor(rows: readonly VocabRow[]): RuleReferenceGroup[] {
  const groups: RuleReferenceGroup[] = [];
  const indexes = new Map<string, number>();

  for (const row of rows) {
    const property = referenceCssProperty(row);
    let index = indexes.get(property);
    if (index == null) {
      index = groups.length;
      indexes.set(property, index);
      groups.push({ title: property, dataValue: property, rows: [] });
    }
    groups[index].rows = [...groups[index].rows, referenceRow(row)];
  }

  return groups;
}

const semanticReferenceGroups = [
  { key: "theme-tokens", title: tokenReferenceTitles.themeTokens },
  { key: "css-keywords", title: tokenReferenceTitles.cssKeywords },
  { key: "supported-forms", title: tokenReferenceTitles.supportedForms },
  { key: "global-keywords", title: tokenReferenceTitles.globalKeywords },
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

function isVariableOrArbitraryRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  return value.startsWith("$") || value.startsWith("[") || value.includes("|");
}

function isThemeTokenRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  if (value.startsWith("$") || value.startsWith("[")) return false;
  return themeVariablePattern.test(row.css);
}

export function directReferenceRows(rows: readonly VocabRow[]) {
  return rows.filter((row) => row.role !== "alias" && !isGlobalKeywordRow(row) && !isVariableOrArbitraryRow(row) && !isThemeTokenRow(row));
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

type ColorPaletteRow = VocabRow & {
  family: string;
  step: string;
};

function colorPaletteRow(row: VocabRow): ColorPaletteRow | null {
  const value = normalizedValue(tokenValue(row.class)).replace(/\/\d+$/, "");
  const dash = value.lastIndexOf("-");
  if (dash <= 0) return null;

  const family = value.slice(0, dash);
  const step = value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;

  const colorVariable = row.css.match(colorVariablePattern);
  if (!colorVariable || colorVariable[1] !== family || colorVariable[2] !== step) return null;
  return { ...row, family, step };
}

function isColorReferenceRow(row: VocabRow) {
  if (isGlobalKeywordRow(row)) return false;
  const value = normalizedValue(tokenValue(row.class));
  return colorValuePattern.test(row.css) || value === "transparent" || value === "current" || value === "black" || value === "white";
}

function isColorReferencePage(property: string, rows: readonly VocabRow[]) {
  if (!rows.some(isColorReferenceRow)) return false;
  if (property.includes("color")) return true;
  if (/^(?:bg|border|mask)-(?:from|via|to)$/.test(property)) return true;
  return false;
}

function isSupportedColorFormRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  return isVariableOrArbitraryRow(row) || value.includes("/") || row.css.includes("color-mix(");
}

function colorReferenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  const palettes = new Map<string, ColorPaletteRow[]>();
  const cssKeywords: VocabRow[] = [];
  const supportedForms: VocabRow[] = [];
  const globalKeywords: VocabRow[] = [];

  for (const row of rows) {
    if (isGlobalKeywordRow(row)) {
      globalKeywords.push(row);
      continue;
    }

    const palette = colorPaletteRow(row);
    if (palette) {
      const rowsForFamily = palettes.get(palette.family);
      if (rowsForFamily) rowsForFamily.push(palette);
      else palettes.set(palette.family, [palette]);
      continue;
    }

    if (isSupportedColorFormRow(row)) supportedForms.push(row);
    else cssKeywords.push(row);
  }

  return [
    ...Array.from(palettes, ([family, paletteRows]) => ({
      title: family,
      dataValue: family,
      hideTitle: true,
      tokenColumns: 6,
      rows: paletteRows.map(referenceRow),
    })),
    cssKeywords.length
      ? {
          title: "CSS color keywords",
          dataValue: "css-color-keywords",
          rows: cssKeywords.map(referenceRow),
        }
      : null,
    supportedForms.length
      ? {
          title: "Supported forms",
          dataValue: "supported-forms",
          rows: supportedForms.map(referenceRow),
        }
      : null,
    globalKeywords.length
      ? {
          title: "Global keywords",
          dataValue: "global-keywords",
          rows: globalKeywords.map(referenceRow),
        }
      : null,
  ].filter(Boolean) as RuleReferenceGroup[];
}

function isLengthReferenceRow(row: VocabRow) {
  if (isGlobalKeywordRow(row)) return false;
  const value = normalizedValue(tokenValue(row.class));
  return lengthValuePattern.test(row.css) || isVariableOrArbitraryRow(row) || numericValuePattern.test(value) || cssKeywordValues.has(value);
}

function isLengthReferencePage(property: string, rows: readonly VocabRow[]) {
  if (!lengthPropertyPattern.test(property)) return false;
  return rows.some(isLengthReferenceRow);
}

type LengthReferenceKey = "theme-tokens" | "css-keywords" | "supported-forms" | "global-keywords";

const lengthReferenceDefinitions: readonly { key: LengthReferenceKey; title: string }[] = [
  { key: "theme-tokens", title: tokenReferenceTitles.themeTokens },
  { key: "css-keywords", title: tokenReferenceTitles.cssKeywords },
  { key: "supported-forms", title: tokenReferenceTitles.supportedForms },
  { key: "global-keywords", title: tokenReferenceTitles.globalKeywords },
];

function lengthGroupKey(row: VocabRow): LengthReferenceKey {
  if (isGlobalKeywordRow(row)) return "global-keywords";

  const value = normalizedValue(tokenValue(row.class));
  if (/var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-/.test(row.css)) return "theme-tokens";
  if (cssKeywordValues.has(value)) return "css-keywords";
  return "supported-forms";
}

function lengthReferenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  const groupedRows = new Map<LengthReferenceKey, VocabRow[]>();
  for (const row of rows) {
    const key = lengthGroupKey(row);
    const rowsForGroup = groupedRows.get(key);
    if (rowsForGroup) rowsForGroup.push(row);
    else groupedRows.set(key, [row]);
  }

  return lengthReferenceDefinitions.flatMap(({ key, title }) => {
    const rowsForGroup = groupedRows.get(key);
    if (!rowsForGroup) return [];
    return {
      title,
      dataValue: key,
      rows: rowsForGroup.map(referenceRow),
    };
  });
}

function referenceProfileFor(property: string, rows: readonly VocabRow[]): ReferenceProfile {
  if (isColorReferencePage(property, rows)) return "color";
  if (isLengthReferencePage(property, rows)) return "length";
  return "semantic";
}

function formattedList(items: readonly string[]) {
  if (items.length <= 1) return items[0] ?? "Tokens";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function referenceSummaryNoteFor(profile: ReferenceProfile, groups: readonly RuleReferenceGroup[]): ReactNode {
  if (profile === "color") {
    const labels: string[] = [];
    if (groups.some((group) => !otherColorReferenceGroups.has(group.dataValue ?? ""))) labels.push("theme palette tokens");
    if (groups.some((group) => group.dataValue === "css-color-keywords")) labels.push("CSS color keywords");
    if (groups.some((group) => group.dataValue === "supported-forms")) labels.push("supported forms");
    if (groups.some((group) => group.dataValue === "global-keywords")) labels.push("global keywords");
    if (groups.some((group) => group.dataValue === "compatibility-aliases")) labels.push("compatibility aliases");
    return `Complete list of ${formattedList(labels)}. Open when you need the generated surface.`;
  }
  if (profile === "length") {
    const labels = groups.map((group) => {
      if (group.dataValue === "theme-tokens") return "theme tokens";
      if (group.dataValue === "css-keywords") return "supported keywords";
      if (group.dataValue === "supported-forms") return "supported forms";
      if (group.dataValue === "global-keywords") return "global keywords";
      return group.title;
    });
    return `Complete list of ${formattedList(labels)}. Open when you need the generated surface.`;
  }
  return `Complete list of ${formattedList(groups.map((group) => group.title))} for this property. Open when you need the generated surface.`;
}

function semanticReferenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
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
      rows: groupRows.map(referenceRow),
    };
  });

  if (groups.length === 1) groups[0].hideTitle = true;
  return groups;
}

function referenceGroupsFor(profile: ReferenceProfile, rows: VocabRow[]): RuleReferenceGroup[] {
  if (profile === "color") return colorReferenceGroupsFor(rows);
  if (profile === "length") return lengthReferenceGroupsFor(rows);
  return semanticReferenceGroupsFor(rows);
}

function cssForExample(css: string) {
  return css.replace(/\}+$/g, "");
}

function exampleOwner(category: string, property: string) {
  return `${category}-${property}`.replace(/[^a-z0-9-]/g, "-");
}

function exampleCss(owner: string, rows: readonly VocabRow[]) {
  const base = `.vr-example-subject { box-sizing: border-box; min-width: 56px; min-height: 36px; display: inline-grid; place-items: center; padding: 8px 10px; border: 1px solid color-mix(in oklab, currentColor 18%, transparent); background: Canvas; color: CanvasText; }
.vr-example-color { min-width: 76px; min-height: 48px; border-width: 3px; outline: 4px solid currentColor; text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 4px; }
.vr-example-length { min-width: 84px; min-height: 42px; justify-self: start; }`;
  const scoped = rows.map((row, index) => `.vr-example-subject[data-example-owner="${owner}"][data-example-index="${index}"] { ${cssForExample(row.css)} }`);
  return [base, ...scoped].join("\n");
}

function representativeRows(rows: VocabRow[]) {
  if (rows.length <= representativeExampleLimit) return rows;
  return rows.slice(0, representativeExampleLimit);
}

function exampleNote(profile: ReferenceProfile, rows: readonly VocabRow[], previewRows: readonly VocabRow[]) {
  if (rows.length !== previewRows.length) return `Representative samples from ${rows.length} generated tokens. Open Token reference for the complete grouped surface.`;
  if (profile === "color") return "Each sample focuses on one color authoring form while the full palette and CSS color surface stays in Token reference.";
  if (profile === "length") return "Each sample focuses on one length or size authoring form while the full generated surface stays in Token reference.";
  return "Each sample focuses on one generated token form for this property.";
}

function previewLabelForRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  if (!value) return row.class;
  if (value.startsWith("--") || value.startsWith("$")) return value.includes("|") ? value.replace("|", " fallback ") : value;
  if (value.startsWith("[") && value.endsWith("]")) return value.slice(1, -1).replace(/_/g, " ").replace(/-/g, " ");
  return value.replace(/_/g, " ").replace(/-/g, " ");
}

function exampleSubjectProps(category: string, property: string, profile: ReferenceProfile, owner: string, index: number, row: VocabRow, extraClassName = "") {
  return {
    className: `vr-example-subject vr-example-${profile}${extraClassName ? ` ${extraClassName}` : ""} ${row.class}`,
    "data-example-mode": "generated-preview",
    "data-example-profile": profile,
    "data-example-owner": owner,
    "data-example-index": index,
    "data-example-token": row.class,
    "data-example-property": `${category}/${property}`,
  };
}

function exampleSceneFor(category: string, property: string, profile: ReferenceProfile) {
  if (property === "anchor-name" || property === "anchor-scope" || property === "position-anchor" || property === "position-area" || property.startsWith("position-try") || property === "position-visibility") return "anchor-placement";
  if (category === "publishing" || property.startsWith("column") || property === "m-trim" || property === "orphans" || property === "widows") return "article-flow";
  if (category === "overflows" || property.includes("ellipsis") || property.includes("truncate") || property === "max-lines" || property === "continue") return "text-flow";
  if (category === "scrolling" && property.includes("group")) return "scroll-flow";
  if (category === "backgrounds" && property.startsWith("background-position")) return "background-position";
  if (category === "borders" || category === "outlines" || category === "shadows" || property === "border" || property === "outline" || property.includes("shadow-outline")) return "edge-boundary";
  if (category === "transitions" || category === "animations" || property === "keyframes" || property.startsWith("view-transition")) return "motion-state";
  if (category === "adjustments") return "control-state";
  if (category === "navigations") return "navigation-path";
  if (category === "typography" || category === "decorations" || category === "fonts" || category === "contents" || category === "speech") return "type-sample";
  if (profile === "color") return "color-swatch";
  if (profile === "length") return "length-measure";
  return "property-state";
}

function ExampleScene({ category, property, profile, row, owner, index }: { category: string; property: string; profile: ReferenceProfile; row: VocabRow; owner: string; index: number }) {
  const label = previewLabelForRow(row);
  const attrs = exampleSubjectProps(category, property, profile, owner, index, row);
  const scene = exampleSceneFor(category, property, profile);

  if (scene === "anchor-placement") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, position: "relative", minHeight: 132, padding: 10, background: "linear-gradient(135deg, color-mix(in oklab, currentColor 5%, transparent), color-mix(in oklab, currentColor 1%, transparent))" }}>
        <div style={{ ...sceneAccentBox, width: "fit-content" }}>anchor target</div>
        <div {...attrs} style={{ position: "absolute", insetInlineEnd: 10, insetBlockEnd: 12, width: 106, minHeight: 54, alignContent: "center", justifyItems: "center", gap: 3, textAlign: "center" }}>
          <strong style={{ fontSize: 12 }}>floating panel</strong>
          <span style={sceneFineText}>{label}</span>
        </div>
      </div>
    );
  }

  if (scene === "article-flow") {
    return (
      <article {...attrs} data-example-scene={scene} style={{ ...sceneShell, width: "100%", minHeight: 132, padding: 10, fontSize: 12, lineHeight: 1.35 }}>
        <strong>Article layout</strong>
        <p style={{ margin: "6px 0 0" }}>A compact story block shows how this value changes columns, page breaks, and editorial flow.</p>
        <p style={{ margin: "6px 0 0", color: muted }}>Continuation text keeps enough copy for the browser to reveal the layout behavior.</p>
      </article>
    );
  }

  if (scene === "text-flow") {
    return (
      <p {...attrs} data-example-scene={scene} style={{ ...sceneShell, width: "100%", minHeight: 108, margin: 0, padding: 10, fontSize: 12.5, lineHeight: 1.35 }}>
        <strong>Release notes</strong>: this long paragraph is intentionally constrained so overflow, ellipsis, and line limits have real copy to act on.
      </p>
    );
  }

  if (scene === "scroll-flow") {
    return (
      <div {...attrs} data-example-scene={scene} style={{ ...sceneShell, minHeight: 120, padding: 8, overflow: "auto", display: "grid", gap: 6 }}>
        <span style={sceneAccentBox}>scroll target</span>
        <span style={sceneFineText}>marker group</span>
        <span style={{ ...sceneFineText, minHeight: 40 }}>extra scrollable content</span>
      </div>
    );
  }

  if (scene === "background-position") {
    return (
      <div
        {...attrs}
        data-example-scene={scene}
        style={{
          ...sceneShell,
          minHeight: 112,
          backgroundImage: "radial-gradient(circle at center, #0f766e 0 10px, transparent 11px), linear-gradient(135deg, color-mix(in oklab, currentColor 9%, transparent), color-mix(in oklab, currentColor 2%, transparent))",
          backgroundSize: "48px 48px, auto",
          backgroundRepeat: "no-repeat",
        }}
      >
        <span style={{ ...sceneFineText, display: "inline-block", padding: 8 }}>{label}</span>
      </div>
    );
  }

  if (scene === "edge-boundary") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", placeItems: "center", padding: 12 }}>
        <div {...attrs} style={{ minWidth: 92, minHeight: 58, display: "grid", placeItems: "center", padding: 10, background: "color-mix(in oklab, currentColor 4%, transparent)", fontSize: 12, fontWeight: 650 }}>
          edge box
        </div>
      </div>
    );
  }

  if (scene === "motion-state") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", placeItems: "center", padding: 12 }}>
        <div {...attrs} style={{ minWidth: 96, minHeight: 48, display: "grid", placeItems: "center", background: "#0f766e", color: "#fff", fontSize: 12, fontWeight: 650 }}>
          motion state
        </div>
      </div>
    );
  }

  if (scene === "control-state") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", placeItems: "center", padding: 12 }}>
        <button {...attrs} type="button" style={{ border: 0, background: "#0f766e", color: "#fff", padding: "8px 10px", font: "inherit", fontSize: 12, fontWeight: 650 }}>
          control state
        </button>
      </div>
    );
  }

  if (scene === "navigation-path") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5, padding: 8 }}>
        {["up", "current", "right", "left", "next", "down"].map((item) => (
          <span key={item} {...(item === "current" ? attrs : {})} style={{ display: "grid", placeItems: "center", minHeight: 28, background: item === "current" ? "#0f766e" : "color-mix(in oklab, currentColor 7%, transparent)", color: item === "current" ? "#fff" : undefined, fontSize: 11.5 }}>
            {item}
          </span>
        ))}
      </div>
    );
  }

  if (scene === "type-sample") {
    return (
      <p {...attrs} data-example-scene={scene} style={{ ...sceneShell, margin: 0, minHeight: 112, padding: 10, fontSize: 13, lineHeight: 1.45, textDecorationLine: category === "decorations" ? "underline" : undefined }}>
        Type sample with{" "}
        <ruby>
          漢<rt>kan</rt>
        </ruby>
        , wrapped words, and punctuation for the browser to shape.
      </p>
    );
  }

  if (scene === "color-swatch" || scene === "length-measure") {
    return (
      <span {...attrs} data-example-scene={scene}>
        {label}
      </span>
    );
  }

  return (
    <div {...attrs} data-example-scene={scene} style={{ ...sceneShell, minHeight: 96, display: "grid", placeItems: "center", padding: 12, textAlign: "center" }}>
      <strong style={{ fontSize: 12 }}>property state</strong>
      <span style={sceneFineText}>{label}</span>
    </div>
  );
}

function RuleExamplePreview({ category, property, profile, rows }: { category: string; property: string; profile: ReferenceProfile; rows: VocabRow[] }) {
  if (rows.length === 0) return null;
  const previewRows = representativeRows(rows);
  const owner = exampleOwner(category, property);
  const note = exampleNote(profile, rows, previewRows);
  const groups = [
    {
      title: "Representative tokens",
      note,
      samples: previewRows,
    },
  ];

  return (
    <>
      <style>{exampleCss(owner, previewRows)}</style>
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-generated-example-list"
        renderSamples={(group) => (
          <div style={exampleGrid} data-generated-example-samples="">
            {group.samples.map((row, index) => (
              <div key={row.class} style={exampleCard}>
                <code style={exampleLabel}>{row.class}</code>
                <div style={exampleFrame}>
                  <ExampleScene category={category} property={property} profile={profile} row={row} owner={owner} index={index} />
                </div>
              </div>
            ))}
          </div>
        )}
        rowAttribute="data-generated-example-row"
      />
    </>
  );
}

function anchorPrefixFor(category: string, property: string) {
  return `${category}-${property}`.replace(/[^a-z0-9]+/g, "-");
}

function TokenReferenceForProfile({ anchorPrefix, groups, profile }: { anchorPrefix: string; groups: readonly RuleReferenceGroup[]; profile: ReferenceProfile }) {
  if (profile !== "color") return <TokenReferenceGroups groups={groups} anchorPrefix={anchorPrefix} groupDataAttribute="data-family" />;

  const themeGroups = groups.filter((group) => !otherColorReferenceGroups.has(group.dataValue ?? ""));
  const otherGroups = groups.filter((group) => otherColorReferenceGroups.has(group.dataValue ?? ""));

  return (
    <>
      {themeGroups.length ? <TokenReferenceGroups title={tokenReferenceTitles.themeTokens} groups={themeGroups} anchorPrefix={`${anchorPrefix}-theme`} groupDataAttribute="data-family" /> : null}
      {otherGroups.length ? <TokenReferenceGroups groups={otherGroups} anchorPrefix={`${anchorPrefix}-other`} groupDataAttribute="data-family" /> : null}
    </>
  );
}

const tierTone: Record<VocabPageMetadata["tier"], { border: string; background: string; color: string }> = {
  stable: { border: "color-mix(in oklab, #0f766e 34%, transparent)", background: "color-mix(in oklab, #0f766e 7%, transparent)", color: "#0f766e" },
  advanced: { border: "color-mix(in oklab, #2563eb 34%, transparent)", background: "color-mix(in oklab, #2563eb 7%, transparent)", color: "#2563eb" },
  experimental: { border: "color-mix(in oklab, #b45309 38%, transparent)", background: "color-mix(in oklab, #b45309 8%, transparent)", color: "#b45309" },
};

function VocabPageStatus({ property, metadata }: { property: string; metadata: VocabPageMetadata }) {
  const tone = tierTone[metadata.tier];
  const tierGuidance = metadata.tier === "stable" ? "Recommended default surface." : metadata.tier === "advanced" ? "Use when the stable shorthand is not precise enough." : "Confirm browser support before production use.";
  return (
    <aside
      data-vocab-page={property}
      data-vocab-tier={metadata.tier}
      data-vocab-kind={metadata.kind}
      style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 10px", marginBlockEnd: 12, padding: "8px 10px", border: `1px solid ${tone.border}`, background: tone.background, color: "var(--color-foreground)", fontSize: 12, lineHeight: 1.45 }}
    >
      <strong style={{ color: tone.color, textTransform: "uppercase", letterSpacing: "0.055em", fontSize: 10.5 }}>{metadata.tier}</strong>
      <code>{metadata.kind === "mixed" ? `mixed (${metadata.kinds.join(" + ")})` : metadata.kind}</code>
      <span>{tierGuidance}</span>
      {metadata.browserGate ? <span>{metadata.browserGate}</span> : null}
      {metadata.aliases.length ? <span>{metadata.aliases.length} compatibility aliases are listed separately in Token reference.</span> : null}
    </aside>
  );
}

function compatibilityAliasGroup(aliasRows: readonly VocabRow[], canonicalRows: readonly VocabRow[]): RuleReferenceGroup | null {
  if (aliasRows.length === 0) return null;
  return {
    title: "Compatibility aliases",
    dataValue: "compatibility-aliases",
    rows: aliasRows.map((row) => {
      const canonical = canonicalRows.find((candidate) => candidate.css === row.css);
      return {
        ...referenceRow(row),
        guidance: canonical == null ? "Compatibility spelling; prefer the canonical value for new code." : `Prefer ${canonical.class}.`,
      };
    }),
  };
}

export function propRender(category: string, property: string, Demo?: ComponentType) {
  const rows = rowsFor(category, property);
  const canonicalRows = rows.filter((row) => row.role !== "alias");
  const aliasRows = rows.filter((row) => row.role === "alias");
  const pageMetadata = metadataFor(category, property);
  const referenceProfile = referenceProfileFor(property, canonicalRows);
  const groupByCssProperty = shouldGroupReferenceByCssProperty(category, property, canonicalRows);
  const primaryReferenceGroups = groupByCssProperty ? cssPropertyReferenceGroupsFor(canonicalRows) : referenceGroupsFor(referenceProfile, canonicalRows);
  const aliases = compatibilityAliasGroup(aliasRows, canonicalRows);
  const referenceGroups = aliases == null ? primaryReferenceGroups : [...primaryReferenceGroups, aliases];
  const anchorPrefix = anchorPrefixFor(category, property);
  const tokenReference = rows.length > 0 ? groupByCssProperty ? <TokenReferenceGroups groups={referenceGroups} anchorPrefix={anchorPrefix} groupDataAttribute="data-property" /> : <TokenReferenceForProfile profile={referenceProfile} groups={referenceGroups} anchorPrefix={anchorPrefix} /> : null;

  return () => (
    <RuleReferenceProvider reference={tokenReference} referenceNote={rows.length > 0 ? referenceSummaryNoteFor(referenceProfile, referenceGroups) : undefined}>
      <VocabPageStatus property={property} metadata={pageMetadata} />
      {Demo ? (
        <Demo />
      ) : (
        <DemoCanvas title={property} intro={learningIntroForProperty(category, property, canonicalRows)}>
          <RuleExamplePreview category={category} property={property} profile={referenceProfile} rows={canonicalRows} />
        </DemoCanvas>
      )}
    </RuleReferenceProvider>
  );
}
