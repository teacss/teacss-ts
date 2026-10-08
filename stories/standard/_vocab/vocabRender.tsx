import { LearningSession, withLearningResources } from "@teacss/storybooks/learning";
import { cssLearningDeclarations, explainCssDeclarations } from "@teacss/storybooks/standard/cssValueLearning";
import { DemoCanvas, RuleReferenceProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { groupCssBackedPaletteRows } from "@teacss/storybooks/standard/PaletteReference";
import { learningIntroForProperty } from "@teacss/storybooks/standard/propertyLearning";
import { type RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { compatibilityAliasGroup, globalKeywordValues } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { ComponentType, CSSProperties } from "react";
import { standardLearningDefinition } from "../_learning/registry";
import { metadataFor, type VocabPageMetadata } from "./pageMetadata";
import type { VocabRow, VocabTable } from "./types";

const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const exampleGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap:3 min-w:0";
const exampleCardClassName = "d:grid gap:2 min-w:0";
const exampleLabelClassName = "font-family:mono font-size:[13px] text-color:primary-900 overflow-wrap:anywhere";
const exampleFrameClassName = "min-h:18 d:grid place-items:center p:3 overflow:hidden border-width:1 border-color:neutral-400 rd:2x bg-color:neutral-150";
const sceneShell: CSSProperties = { width: "100%", minHeight: 112, boxSizing: "border-box" };
const sceneFineText: CSSProperties = { fontSize: 11.5, color: muted, lineHeight: 1.35 };
const sceneAccentBox: CSSProperties = { background: "var(--color-primary-900)", color: "var(--color-primary-100)", padding: "5px 8px", fontSize: 12, fontWeight: 650 };
const representativeExampleLimit = 18;
const globalKeywordValueSet = new Set(globalKeywordValues);
const themeVariablePattern = /var\(--(?:color|spacing|container|radius|shadow|inset-shadow|text-shadow|blur|drop-shadow|font-family|font-size|font-weight|line-height|letter-spacing|word-spacing|timing)-/;
const numericValuePattern = /^-?\d+(?:\.\d+)?(?:\/\d+)?$/;
const colorValuePattern = /var\(--color-|currentColor|color-mix\(|#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|lab|lch|oklab|oklch)\(/;
const lengthValuePattern =
  /-?\d+(?:\.\d+)?%|var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-|\b\d+(?:\.\d+)?(?:px|pt|pc|in|cm|mm|rpx|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)\b|calc\(var\(--spacing\)|\b(?:min-content|max-content|fit-content)\b|100vw|100vh/;
const lengthPropertyPattern =
  /(?:^|-)width$|(?:^|-)height$|(?:^|-)size$|(?:^|-)gap$|(?:^|-)margin$|(?:^|-)padding$|(?:^|-)inset$|(?:^|-)offset$|(?:^|-)radius$|(?:^|-)spacing$|(?:^|-)basis$|(?:^|-)indent$|(?:^|-)blur$|(?:^|-)spread$|(?:^|-)outset$|(?:^|-)dashoffset$|line-height|line-padding|tab-size|border-spacing|translate|perspective|distance|stroke-width|outline-width|rule-width|block-step-size|view-timeline-inset|shape-margin|columns|column-width|hyphenate-limit-zone|baseline-shift|initial-letter-wrap/;
const cssKeywordValues = new Set(["auto", "normal", "none", "min", "max", "fit", "stretch", "thin", "medium", "thick", "contain", "cover"]);
const otherColorReferenceGroups = new Set(["css-color-keywords", "supported-forms", "global-keywords", "compatibility-aliases"]);

type ReferenceProfile = "color" | "length" | "semantic";

const isBare = (className: string) => !className.includes(":");
const groupedGutterReferenceProperties = new Set(["gap", "rule", "rule-break", "rule-color", "rule-inset", "rule-style", "rule-visibility-items", "rule-width"]);

function firstDeclaration(css: string) {
  const declarations = cssLearningDeclarations(css);
  return declarations.find((decl) => !decl.property.startsWith("--")) ?? declarations[0] ?? null;
}

function referenceRow(row: VocabRow) {
  const guidance = explainCssDeclarations(row.css);
  return {
    className: row.class,
    css: row.css,
    guidance: row.browserGate == null ? guidance : `${guidance} ${row.tier === "experimental" ? "Experimental token." : "Support note:"} ${row.browserGate}`,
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

const referenceGroupDefinitions = [
  { key: "theme-tokens", title: tokenReferenceTitles.themeTokens },
  { key: "css-keywords", title: tokenReferenceTitles.cssKeywords },
  { key: "supported-forms", title: tokenReferenceTitles.supportedForms },
  { key: "global-keywords", title: tokenReferenceTitles.globalKeywords },
] as const;

type ReferenceGroupKey = (typeof referenceGroupDefinitions)[number]["key"];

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
  return globalKeywordValueSet.has(normalizedValue(tokenValue(row.class)));
}

function isVariableOrArbitraryRow(row: VocabRow) {
  const value = normalizedValue(tokenValue(row.class));
  return value.startsWith("$") || value.startsWith("[") || value.includes("|");
}

function tokenPrefix(className: string) {
  const separator = className.indexOf(":");
  return separator < 0 ? "" : className.slice(0, separator);
}

export function referenceRowsWithoutDuplicateEscapes(rows: readonly VocabRow[]) {
  const firstClassCss = new Set(rows.filter((row) => !isVariableOrArbitraryRow(row)).map((row) => `${tokenPrefix(row.class)}\0${row.css}`));
  return rows.filter((row) => !isVariableOrArbitraryRow(row) || !firstClassCss.has(`${tokenPrefix(row.class)}\0${row.css}`));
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
  if (numericValuePattern.test(value) || value.includes("/") || value === "px") return true;

  const declaration = firstDeclaration(row.css);
  if (!declaration || isBare(row.class)) return false;

  return value !== normalizedValue(declaration.value);
}

function semanticGroupKey(row: VocabRow): ReferenceGroupKey {
  if (isGlobalKeywordRow(row)) return "global-keywords";
  if (isThemeTokenRow(row)) return "theme-tokens";
  if (isSupportedFormRow(row)) return "supported-forms";
  return "css-keywords";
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
  const { palettes, special } = groupCssBackedPaletteRows(
    rows,
    (row) => normalizedValue(tokenValue(row.class)).replace(/\/\d+$/, ""),
    (row) => row.css,
  );
  const cssKeywords: VocabRow[] = [];
  const supportedForms: VocabRow[] = [];
  const globalKeywords: VocabRow[] = [];

  for (const row of special) {
    if (isGlobalKeywordRow(row)) {
      globalKeywords.push(row);
      continue;
    }

    if (isSupportedColorFormRow(row)) supportedForms.push(row);
    else cssKeywords.push(row);
  }

  return [
    ...palettes.map(({ family, rows: paletteRows }) => ({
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

function lengthGroupKey(row: VocabRow): ReferenceGroupKey {
  if (isGlobalKeywordRow(row)) return "global-keywords";

  const value = normalizedValue(tokenValue(row.class));
  if (/var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-/.test(row.css)) return "theme-tokens";
  if (cssKeywordValues.has(value)) return "css-keywords";
  return "supported-forms";
}

function groupedReferenceRows(rows: VocabRow[], groupKey: (row: VocabRow) => ReferenceGroupKey): RuleReferenceGroup[] {
  const groupedRows = new Map<ReferenceGroupKey, VocabRow[]>();
  for (const row of rows) {
    const key = groupKey(row);
    const rowsForGroup = groupedRows.get(key);
    if (rowsForGroup) rowsForGroup.push(row);
    else groupedRows.set(key, [row]);
  }

  return referenceGroupDefinitions.flatMap(({ key, title }) => {
    const rowsForGroup = groupedRows.get(key);
    if (!rowsForGroup) return [];
    return {
      title,
      dataValue: key,
      rows: rowsForGroup.map(referenceRow),
    };
  });
}

function lengthReferenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  return groupedReferenceRows(rows, lengthGroupKey);
}

function referenceProfileFor(property: string, rows: readonly VocabRow[]): ReferenceProfile {
  if (isColorReferencePage(property, rows)) return "color";
  if (isLengthReferencePage(property, rows)) return "length";
  return "semantic";
}

function semanticReferenceGroupsFor(rows: VocabRow[]): RuleReferenceGroup[] {
  const groups = groupedReferenceRows(rows, semanticGroupKey);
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
  const forms = new Map<ReferenceGroupKey, Map<string, VocabRow[]>>();
  for (const row of rows) {
    const key = semanticGroupKey(row);
    let prefixes = forms.get(key);
    if (!prefixes) {
      prefixes = new Map();
      forms.set(key, prefixes);
    }
    const prefix = tokenPrefix(row.class);
    const prefixRows = prefixes.get(prefix) ?? [];
    prefixRows.push(row);
    prefixes.set(prefix, prefixRows);
  }
  // Sample across value forms and prefixes before filling in longer scales.
  const queues = [...forms.values()].map((prefixes) => {
    const prefixRows = [...prefixes.values()].map((values) => {
      const indexes = [...new Set([0, values.length - 1, Math.floor(values.length / 2), ...values.map((_, index) => index)])];
      return indexes.map((index) => values[index]);
    });
    const queue: VocabRow[] = [];
    for (let index = 0; prefixRows.some((values) => index < values.length); index++) {
      for (const values of prefixRows) if (values[index]) queue.push(values[index]);
    }
    return queue;
  });
  const selected: VocabRow[] = [];
  for (let index = 0; selected.length < representativeExampleLimit && queues.some((values) => index < values.length); index++) {
    for (const values of queues) {
      if (values[index] && selected.length < representativeExampleLimit) selected.push(values[index]);
    }
  }
  return selected;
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
  if (category === "overflows" || property.includes("ellipsis") || property.includes("text-truncate") || property === "max-lines" || property === "continue") return "text-flow";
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
          backgroundImage: "radial-gradient(circle at center, var(--color-primary-900) 0 10px, transparent 11px), linear-gradient(135deg, color-mix(in oklab, currentColor 9%, transparent), color-mix(in oklab, currentColor 2%, transparent))",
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
        <div {...attrs} style={{ minWidth: 96, minHeight: 48, display: "grid", placeItems: "center", background: "var(--color-primary-900)", color: "var(--color-primary-100)", fontSize: 12, fontWeight: 650 }}>
          motion state
        </div>
      </div>
    );
  }

  if (scene === "control-state") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", placeItems: "center", padding: 12 }}>
        <button {...attrs} type="button" style={{ border: 0, background: "var(--color-primary-900)", color: "var(--color-primary-100)", padding: "8px 10px", font: "inherit", fontSize: 12, fontWeight: 650 }}>
          control state
        </button>
      </div>
    );
  }

  if (scene === "navigation-path") {
    return (
      <div data-example-scene={scene} style={{ ...sceneShell, minHeight: 112, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5, padding: 8 }}>
        {["up", "current", "right", "left", "next", "down"].map((item) => (
          <span
            key={item}
            {...(item === "current" ? attrs : {})}
            style={{ display: "grid", placeItems: "center", minHeight: 28, background: item === "current" ? "var(--color-primary-900)" : "color-mix(in oklab, currentColor 7%, transparent)", color: item === "current" ? "var(--color-primary-100)" : undefined, fontSize: 11.5 }}
          >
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
  const exampleNotes: Record<ReferenceGroupKey, string> = {
    "theme-tokens": "Compare named values from the theme. These follow the configured scale or palette.",
    "css-keywords": "Use a CSS keyword to select the behavior directly.",
    "supported-forms": "Compare numeric values, custom CSS, and variables where this property supports them.",
    "global-keywords": "Control inheritance and reset behavior with CSS global keywords.",
  };
  const groups = referenceGroupDefinitions.flatMap(({ key, title }) => {
    const samples = previewRows.filter((row) => semanticGroupKey(row) === key);
    return samples.length ? [{ title, note: exampleNotes[key], samples }] : [];
  });

  return (
    <>
      <style>{exampleCss(owner, previewRows)}</style>
      <p className="m:0 m-n:6 max-w:[70ch] font-size:[14px] text-color:neutral-900">{exampleNote(profile, rows, previewRows)}</p>
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-generated-example-list"
        renderSamples={(group) => (
          <div className={exampleGridClassName} data-generated-example-samples="">
            {group.samples.map((row) => (
              <div key={row.class} className={exampleCardClassName}>
                <code className={exampleLabelClassName}>{row.class}</code>
                <div className={exampleFrameClassName}>
                  <ExampleScene category={category} property={property} profile={profile} row={row} owner={owner} index={previewRows.indexOf(row)} />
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

const tierTone: Record<VocabPageMetadata["tier"], string> = {
  stable: "bg-color:primary-200 text-color:primary-950",
  advanced: "bg-color:general-200 text-color:general-950",
  experimental: "bg-color:warning-200 text-color:warning-950",
};

function VocabPageStatus({ property, metadata, rows }: { property: string; metadata: VocabPageMetadata; rows: readonly VocabRow[] }) {
  const tierGuidance = metadata.tier === "stable" ? "Recommended default surface." : metadata.tier === "advanced" ? "Use when the stable shorthand is not precise enough." : "TeaCSS experimental surface; expect the authoring contract to change.";
  const experimentalTokenCount = Object.values(metadata.tokenStatuses ?? {}).filter((status) => status.tier === "experimental").length;
  const prefixes = [...new Set(rows.map((row) => tokenPrefix(row.class)).filter(Boolean))];
  const valueForms = referenceGroupDefinitions.filter(({ key }) => rows.some((row) => semanticGroupKey(row) === key));
  return (
    <aside aria-label="Property overview" data-vocab-page={property} data-vocab-tier={metadata.tier} data-vocab-kind={metadata.kind} className="d:grid gap:4 p:5 rd:3x bg-color:neutral-150 text-color:neutral-950 font-size:[14px] line-height:[1.6] min-w:0">
      <div className="d:flex flex-wrap:wrap align-items:center gap:3">
        <strong className={`p-inline:2 p-block:1 rd:2x font-size:[12px] font-weight:6x ${tierTone[metadata.tier]}`}>{metadata.tier}</strong>
        <span>{tierGuidance}</span>
        <span className="text-color:neutral-900">CSS mapping: {metadata.kind === "mixed" ? metadata.kinds.join(" + ") : metadata.kind}</span>
      </div>
      <dl className="m:0 d:grid gap:3 min-w:0">
        {prefixes.length ? (
          <div className="d:grid grid-columns:[110px_minmax(0,1fr)] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2 min-w:0">
            <dt className="font-weight:6x">Utility prefixes</dt>
            <dd className="m:0 d:flex flex-wrap:wrap gap:2 min-w:0">
              {prefixes.map((prefix) => (
                <code key={prefix} className="p-inline:2 rd:1x bg-color:neutral-200 text-color:primary-900 overflow-wrap:anywhere">
                  {prefix}
                </code>
              ))}
            </dd>
          </div>
        ) : null}
        {valueForms.length ? (
          <div className="d:grid grid-columns:[110px_minmax(0,1fr)] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2 min-w:0">
            <dt className="font-weight:6x">Value groups</dt>
            <dd className="m:0 text-color:neutral-900">{valueForms.map(({ title }) => title).join(" · ")}</dd>
          </div>
        ) : null}
      </dl>
      {metadata.browserGate ? <span>{metadata.browserGate}</span> : null}
      {experimentalTokenCount > 0 ? (
        <span>
          {experimentalTokenCount} experimental {experimentalTokenCount === 1 ? "token is" : "tokens are"} labeled in Token reference.
        </span>
      ) : null}
      {metadata.aliases.length ? <span>{metadata.aliases.length} compatibility aliases are listed separately in Token reference.</span> : null}
    </aside>
  );
}

export function propRender(category: string, property: string, Demo?: ComponentType) {
  return (args?: Record<string, unknown>, context?: { loaded?: Record<string, unknown> }) => {
    const table = context?.loaded?.standardVocabTable as VocabTable | undefined;
    const rows = table?.[property] ?? [];
    const canonicalRows = referenceRowsWithoutDuplicateEscapes(rows.filter((row) => row.role !== "alias"));
    const pageMetadata = metadataFor(category, property);
    const referenceProfile = referenceProfileFor(property, canonicalRows);

    const definition = standardLearningDefinition(category, property);
    const node = (
      <RuleReferenceProvider reference={rows.length > 0 ? () => <GeneratedTokenReference category={category} property={property} rows={rows} /> : null} overview={<VocabPageStatus property={property} metadata={pageMetadata} rows={canonicalRows} />}>
        {Demo ? (
          <Demo />
        ) : (
          <DemoCanvas title={property} intro={learningIntroForProperty(category, property, canonicalRows)}>
            <RuleExamplePreview category={category} property={property} profile={referenceProfile} rows={canonicalRows} />
          </DemoCanvas>
        )}
      </RuleReferenceProvider>
    );
    return definition ? (
      <LearningSession definition={withLearningResources(definition, context?.loaded)} args={args}>
        {node}
      </LearningSession>
    ) : (
      node
    );
  };
}

export function GeneratedTokenReference({ category, property, rows }: { category: string; property: string; rows: readonly VocabRow[] }) {
  const tokenStatuses = metadataFor(category, property).tokenStatuses ?? {};
  const rowsWithStatuses = rows.map((row) => {
    const status = tokenStatuses[row.class];
    return status == null ? row : { ...row, ...status };
  });
  const canonicalRows = referenceRowsWithoutDuplicateEscapes(rowsWithStatuses.filter((row) => row.role !== "alias"));
  const aliasRows = rowsWithStatuses.filter((row) => row.role === "alias");
  const referenceProfile = referenceProfileFor(property, canonicalRows);
  const groupByCssProperty = shouldGroupReferenceByCssProperty(category, property, canonicalRows);
  const primaryReferenceGroups = groupByCssProperty ? cssPropertyReferenceGroupsFor(canonicalRows) : referenceGroupsFor(referenceProfile, canonicalRows);
  const aliases = compatibilityAliasGroup(
    aliasRows.map((row) => ({ className: row.class, css: row.css })),
    canonicalRows.map((row) => ({ className: row.class, css: row.css })),
  );
  const referenceGroups = aliases == null ? primaryReferenceGroups : [...primaryReferenceGroups, aliases];
  const anchorPrefix = anchorPrefixFor(category, property);

  return groupByCssProperty ? <TokenReferenceGroups groups={referenceGroups} anchorPrefix={anchorPrefix} groupDataAttribute="data-property" /> : <TokenReferenceForProfile profile={referenceProfile} groups={referenceGroups} anchorPrefix={anchorPrefix} />;
}
