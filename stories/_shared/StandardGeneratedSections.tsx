import { cssNamedColors } from "@teacss/rule-helpers/constants";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { DemoCanvas, DemoCanvasWithReference, DemoSection } from "./DemoCanvas";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "./generatedGuidance";
import type { PaletteSwatchRow } from "./PaletteReference";
import type { RuleReferenceGroup, RuleReferenceSubgroup } from "./RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "./StandardStorySections";
import { isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "./tokenReferenceRows";

type DataAttribute = `data-${string}`;

type GeneratedExampleSample = {
  key: string;
  node: ReactNode;
};

export type StandardGeneratedExampleGroup = CoreExampleGroup<GeneratedExampleSample>;
export type StandardGeneratedExampleGroupInput = Omit<StandardGeneratedExampleGroup, "title">;

type DemoSectionProps = {
  children: ReactNode;
  label: string;
  note?: ReactNode;
};

type StandardGeneratedTokenReferenceProps = {
  anchorPrefix: string;
  cssKeywordTitle?: string;
  extraRows?: readonly GeneratedGuidanceRow[];
  groupDataAttribute?: DataAttribute;
  groupRowsByCssProperty?: boolean;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  property?: string;
  rows: readonly GeneratedGuidanceRow[];
  themeTokenValues?: readonly string[];
};

type StandardGeneratedDemoProps = {
  anchorPrefix?: string;
  children: ReactNode;
  cssKeywordTitle?: string;
  examplesNote?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  exampleTitleForSection?: (label: string, index: number) => ReactNode;
  extraReferenceRows?: readonly GeneratedGuidanceRow[];
  guidance: (value: string, className: string) => ReactNode;
  groupReferenceRowsByCssProperty?: boolean;
  intro: ReactNode;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  label?: ReactNode;
  listAttribute?: DataAttribute;
  note?: ReactNode;
  property: string;
  referenceGroupDataAttribute?: DataAttribute;
  referenceNote?: ReactNode;
  rowAttribute?: DataAttribute;
  sourceHint?: string;
  splitDemoSections?: boolean;
  table: GeneratedVocabTable;
  themeTokenValues?: readonly string[];
  title: ReactNode;
};

const generatedSamplesClassName = "d:grid gap:3x";

export function standardGeneratedReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className,
    css,
    guidance,
    value: tokenValueFromClassName(className),
  };
}

export function standardGeneratedRows(table: GeneratedVocabTable, property: string, guidance: (value: string, className: string) => ReactNode) {
  return rowsForGeneratedGuidance(table, property, guidance).filter((row) => row.role !== "alias");
}

export function standardGeneratedExampleGroups(title: ReactNode, groups: readonly StandardGeneratedExampleGroupInput[]): readonly StandardGeneratedExampleGroup[] {
  return groups.map((group) => ({ ...group, title }));
}

function dataKey(value: ReactNode) {
  if (typeof value === "string" || typeof value === "number") return String(value).replace(/[^a-z0-9]+/g, "");
  return "generated";
}

function defaultIsSupportedForm(row: GeneratedGuidanceRow) {
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value)) return true;
  if (row.value.startsWith("url(")) return true;
  return false;
}

function isDemoSection(child: ReactNode): child is ReactElement<DemoSectionProps> {
  return isValidElement<DemoSectionProps>(child) && child.type === DemoSection;
}

function exampleGroupsFromDemoSections(children: ReactNode, title: ReactNode, note: ReactNode, titleForSection?: (label: string, index: number) => ReactNode): readonly StandardGeneratedExampleGroup[] {
  const groups: StandardGeneratedExampleGroup[] = [];
  const leading: ReactNode[] = [];

  for (const child of Children.toArray(children)) {
    if (isDemoSection(child)) {
      const index = groups.length;
      groups.push({
        title: titleForSection?.(child.props.label, index) ?? title,
        note: child.props.note,
        samples: [{ key: `section-${index}`, node: child.props.children }],
      });
      continue;
    }

    leading.push(child);
  }

  if (!groups.length) {
    return [{ title, note, samples: [{ key: "fallback", node: children }] }];
  }

  if (leading.length) {
    groups[0] = {
      ...groups[0],
      samples: [...leading.map((node, index) => ({ key: `leading-${index}`, node })), ...groups[0].samples],
    };
  }

  return groups;
}

const groupedCssKeywordProperties = {
  "box-sizing": {
    aliasDataValue: "box-sizing-aliases",
    aliasTitle: "box-sizing aliases",
    prefixedDataValue: "box-sizing",
    prefixedPrefix: "box-sizing:",
    prefixedTitle: "box-sizing",
  },
  clear: {
    aliasDataValue: "clear-aliases",
    aliasTitle: "clear aliases",
    prefixedDataValue: "clear",
    prefixedPrefix: "clear:",
    prefixedTitle: "clear",
  },
  display: {
    aliasDataValue: "display",
    aliasTitle: "display",
    prefixedDataValue: "display",
    prefixedPrefix: "d:",
    prefixedTitle: "display",
  },
  float: {
    aliasDataValue: "float-aliases",
    aliasTitle: "float aliases",
    prefixedDataValue: "float",
    prefixedPrefix: "float:",
    prefixedTitle: "float",
  },
  overlay: {
    aliasDataValue: "overlay-aliases",
    aliasTitle: "overlay aliases",
    prefixedDataValue: "overlay",
    prefixedPrefix: "overlay:",
    prefixedTitle: "overlay",
  },
  position: {
    aliasDataValue: "position-aliases",
    aliasTitle: "position aliases",
    prefixedDataValue: "position",
    prefixedPrefix: "position:",
    prefixedTitle: "position",
  },
  visibility: {
    aliasDataValue: "visibility-aliases",
    aliasTitle: "visibility aliases",
    prefixedDataValue: "visibility",
    prefixedPrefix: "vis:",
    prefixedTitle: "visibility",
  },
  "z-index": {
    aliasDataValue: "z-index-aliases",
    aliasTitle: "z-index aliases",
    prefixedDataValue: "z-index",
    prefixedPrefix: "z-index:",
    prefixedTitle: "z-index",
  },
} as const;

const groupedPrefixReferenceProperties = {
  inset: [
    { title: "inset", dataValue: "i", prefix: "i:" },
    { title: "left + right", dataValue: "i-x", prefix: "i-x:" },
    { title: "top + bottom", dataValue: "i-y", prefix: "i-y:" },
    { title: "inset-inline", dataValue: "i-a", prefix: "i-a:" },
    { title: "inset-block", dataValue: "i-c", prefix: "i-c:" },
    { title: "inset-inline-start", dataValue: "i-s", prefix: "i-s:" },
    { title: "inset-inline-end", dataValue: "i-e", prefix: "i-e:" },
    { title: "inset-block-start", dataValue: "i-u", prefix: "i-u:" },
    { title: "inset-block-end", dataValue: "i-n", prefix: "i-n:" },
    { title: "top", dataValue: "i-t", prefix: "i-t:" },
    { title: "right", dataValue: "i-r", prefix: "i-r:" },
    { title: "bottom", dataValue: "i-b", prefix: "i-b:" },
    { title: "left", dataValue: "i-l", prefix: "i-l:" },
  ],
  "overflow-clip-margin": [
    { title: "overflow-clip-margin", dataValue: "overflow-m", prefix: "overflow-m:" },
    { title: "overflow-clip-margin-left + overflow-clip-margin-right", dataValue: "overflow-m-x", prefix: "overflow-m-x:" },
    { title: "overflow-clip-margin-top + overflow-clip-margin-bottom", dataValue: "overflow-m-y", prefix: "overflow-m-y:" },
    { title: "overflow-clip-margin-inline", dataValue: "overflow-m-a", prefix: "overflow-m-a:" },
    { title: "overflow-clip-margin-block", dataValue: "overflow-m-c", prefix: "overflow-m-c:" },
    { title: "overflow-clip-margin-inline-start", dataValue: "overflow-m-s", prefix: "overflow-m-s:" },
    { title: "overflow-clip-margin-inline-end", dataValue: "overflow-m-e", prefix: "overflow-m-e:" },
    { title: "overflow-clip-margin-block-start", dataValue: "overflow-m-u", prefix: "overflow-m-u:" },
    { title: "overflow-clip-margin-block-end", dataValue: "overflow-m-n", prefix: "overflow-m-n:" },
    { title: "overflow-clip-margin-top", dataValue: "overflow-m-t", prefix: "overflow-m-t:" },
    { title: "overflow-clip-margin-right", dataValue: "overflow-m-r", prefix: "overflow-m-r:" },
    { title: "overflow-clip-margin-bottom", dataValue: "overflow-m-b", prefix: "overflow-m-b:" },
    { title: "overflow-clip-margin-left", dataValue: "overflow-m-l", prefix: "overflow-m-l:" },
  ],
} as const;

function groupedCssKeywordSections(property: string, rows: readonly GeneratedGuidanceRow[]) {
  const group = groupedCssKeywordProperties[property as keyof typeof groupedCssKeywordProperties];
  if (!group) return null;

  return [
    {
      title: group.prefixedTitle,
      dataValue: group.prefixedDataValue,
      rows: referenceRows(rows.filter((row) => row.className.startsWith(group.prefixedPrefix))),
    },
    {
      title: group.aliasTitle,
      dataValue: group.aliasDataValue,
      rows: referenceRows(rows.filter((row) => !row.className.includes(":"))),
    },
  ].filter((section) => section.rows.length > 0);
}

function groupedPrefixReferenceSections(property: string, rows: readonly GeneratedGuidanceRow[]): RuleReferenceSubgroup[] | null {
  const groups = groupedPrefixReferenceProperties[property as keyof typeof groupedPrefixReferenceProperties];
  if (!groups) return null;

  const sections = groups
    .map((group): RuleReferenceSubgroup => {
      const groupRows = rows.filter((row) => row.className.startsWith(group.prefix));
      return {
        title: group.title,
        dataValue: group.dataValue,
        rows: referenceRows(groupRows),
      };
    })
    .filter((section) => section.rows.length > 0);

  return sections.length ? sections : null;
}

function cssPropertyFromReferenceRow(row: GeneratedGuidanceRow) {
  const declarations = row.css
    ?.split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean);
  const properties =
    declarations
      ?.map((declaration) => {
        const colonIndex = declaration.indexOf(":");
        return colonIndex === -1 ? "" : declaration.slice(0, colonIndex);
      })
      .filter(Boolean) ?? [];
  if (properties.length) return properties.join(" + ");
  return row.className.split(":", 1)[0];
}

function classNamePrefix(row: GeneratedGuidanceRow) {
  const colonIndex = row.className.indexOf(":");
  return colonIndex === -1 ? row.className : row.className.slice(0, colonIndex);
}

function cssPropertyReferenceSections(rows: readonly GeneratedGuidanceRow[]): RuleReferenceSubgroup[] {
  const groups: Array<{ title: string; dataValue: string; rows: GeneratedGuidanceRow[] }> = [];
  const indexes = new Map<string, number>();

  for (const row of rows) {
    const dataValue = classNamePrefix(row);
    const title = cssPropertyFromReferenceRow(row);
    const key = `${dataValue}\0${title}`;
    let index = indexes.get(key);
    if (index == null) {
      index = groups.length;
      indexes.set(key, index);
      groups.push({ title, dataValue, rows: [] });
    }
    groups[index].rows.push(row);
  }

  return groups.map((group) => ({
    title: group.title,
    dataValue: group.dataValue,
    rows: referenceRows(group.rows),
  }));
}

type PaletteReferenceRow = PaletteSwatchRow<GeneratedGuidanceRow>;

function paletteReferenceRow(row: GeneratedGuidanceRow): PaletteReferenceRow | null {
  const match = row.css?.match(/var\(--color-([a-z0-9-]+)-(\d+)\)/);
  if (!match || row.value !== `${match[1]}-${match[2]}`) return null;
  return { ...row, family: match[1], step: match[2] };
}

function namedColorRows(rows: readonly GeneratedGuidanceRow[]) {
  const template = rows.find((row) => row.value === "black" && row.css);
  if (!template?.css) return [];

  const existing = new Set(rows.map((row) => row.value));
  const colonIndex = template.className.indexOf(":");
  const prefix = colonIndex === -1 ? "" : template.className.slice(0, colonIndex + 1);

  return Array.from(cssNamedColors)
    .filter((value) => !existing.has(value))
    .map(
      (value): GeneratedGuidanceRow => ({
        className: `${prefix}${value}`,
        css: template.css?.replace(/\bblack\b/g, value),
        guidance: `Uses the CSS named color ${value}.`,
        value,
      }),
    );
}

function compatibilityAliasGroup(aliasRows: readonly GeneratedGuidanceRow[], canonicalRows: readonly GeneratedGuidanceRow[]): RuleReferenceGroup | null {
  if (!aliasRows.length) return null;

  return {
    title: "Compatibility aliases",
    dataValue: "compatibility-aliases",
    rows: referenceRows(
      aliasRows.map((row) => {
        const canonical = canonicalRows.find((candidate) => candidate.css === row.css);
        return {
          ...row,
          guidance: canonical == null ? "Compatibility spelling; prefer the canonical value for new code." : `Prefer ${canonical.className}.`,
        };
      }),
    ),
  };
}

function StandardGeneratedColorTokenReference({ anchorPrefix, groupDataAttribute, isSupportedForm, rows }: { anchorPrefix: string; groupDataAttribute?: DataAttribute; isSupportedForm: (row: GeneratedGuidanceRow) => boolean; rows: readonly GeneratedGuidanceRow[] }) {
  const canonicalRows = rows.filter((row) => row.role !== "alias");
  const aliasRows = rows.filter((row) => row.role === "alias");
  const palettes = new Map<string, PaletteReferenceRow[]>();
  const nonPaletteRows: GeneratedGuidanceRow[] = [];

  for (const row of canonicalRows) {
    const palette = paletteReferenceRow(row);
    if (!palette) {
      nonPaletteRows.push(row);
      continue;
    }
    const familyRows = palettes.get(palette.family);
    if (familyRows) familyRows.push(palette);
    else palettes.set(palette.family, [palette]);
  }

  const cssKeywordRows = [...nonPaletteRows.filter((row) => !isSupportedForm(row) && !isGlobalKeywordValue(row.value)), ...namedColorRows(nonPaletteRows)];
  const supportedRows = nonPaletteRows.filter((row) => isSupportedForm(row));
  const globalRows = nonPaletteRows.filter((row) => isGlobalKeywordValue(row.value));
  const paletteGroups: RuleReferenceGroup[] = Array.from(palettes, ([family, familyRows]) => ({
    title: family,
    adaptiveColumns: true,
    dataValue: family,
    hideTitle: true,
    tokenColumns: 6,
    rows: referenceRows(familyRows),
  }));
  const otherGroups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(cssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalRows),
    },
    compatibilityAliasGroup(aliasRows, canonicalRows),
  ].filter((group): group is RuleReferenceGroup => group != null && group.rows.length > 0);

  return (
    <>
      <TokenReferenceGroups title={tokenReferenceTitles.themeTokens} anchorPrefix={`${anchorPrefix}-theme`} groupDataAttribute={groupDataAttribute} groups={paletteGroups} />
      <TokenReferenceGroups anchorPrefix={`${anchorPrefix}-other`} groupDataAttribute={groupDataAttribute} groups={otherGroups} />
    </>
  );
}

export function StandardGeneratedTokenReference({ anchorPrefix, cssKeywordTitle = tokenReferenceTitles.cssKeywords, extraRows, groupDataAttribute, groupRowsByCssProperty = false, isSupportedForm = defaultIsSupportedForm, property = "", rows, themeTokenValues = [] }: StandardGeneratedTokenReferenceProps) {
  const allRows = withAdditionalRows(rows, extraRows);
  const canonicalRows = allRows.filter((row) => row.role !== "alias");
  const aliasRows = allRows.filter((row) => row.role === "alias");
  const paletteRows = canonicalRows.filter((row) => paletteReferenceRow(row));
  if (paletteRows.length >= 10) return <StandardGeneratedColorTokenReference anchorPrefix={anchorPrefix} groupDataAttribute={groupDataAttribute} isSupportedForm={isSupportedForm} rows={allRows} />;

  const themeTokenValueSet = new Set(themeTokenValues);
  const themeTokenRows = canonicalRows.filter((row) => themeTokenValueSet.has(row.value));
  const cssKeywordRows = canonicalRows.filter((row) => !themeTokenValueSet.has(row.value) && !isSupportedForm(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = canonicalRows.filter((row) => !themeTokenValueSet.has(row.value) && isSupportedForm(row));
  const globalRows = canonicalRows.filter((row) => isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [];

  if (themeTokenRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: referenceRows(themeTokenRows),
    });
  }

  if (cssKeywordRows.length) {
    const cssKeywordSections = groupRowsByCssProperty ? cssPropertyReferenceSections(cssKeywordRows) : (groupedPrefixReferenceSections(property, cssKeywordRows) ?? groupedCssKeywordSections(property, cssKeywordRows));
    if (cssKeywordSections) {
      groups.push({
        title: cssKeywordTitle,
        dataValue: "css-keywords",
        rows: [],
        sections: cssKeywordSections,
      });
    } else {
      groups.push({
        title: cssKeywordTitle,
        dataValue: "css-keywords",
        rows: referenceRows(cssKeywordRows),
      });
    }
  }

  if (supportedRows.length) {
    const supportedSections = groupRowsByCssProperty ? cssPropertyReferenceSections(supportedRows) : groupedPrefixReferenceSections(property, supportedRows);
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: supportedSections ? [] : referenceRows(supportedRows),
      sections: supportedSections ?? undefined,
    });
  }

  if (globalRows.length) {
    const globalSections = groupRowsByCssProperty ? cssPropertyReferenceSections(globalRows) : groupedPrefixReferenceSections(property, globalRows);
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: globalSections ? [] : referenceRows(globalRows),
      sections: globalSections ?? undefined,
    });
  }

  const aliases = compatibilityAliasGroup(aliasRows, canonicalRows);
  if (aliases) groups.push(aliases);

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groupDataAttribute={groupDataAttribute} groups={groups} />;
}

export function StandardGeneratedDemo({
  anchorPrefix,
  children,
  cssKeywordTitle,
  examplesNote = "Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught.",
  exampleGroups,
  exampleTitleForSection,
  extraReferenceRows,
  guidance,
  groupReferenceRowsByCssProperty,
  intro,
  isSupportedForm,
  label,
  listAttribute,
  note,
  property,
  referenceGroupDataAttribute,
  referenceNote,
  rowAttribute,
  sourceHint,
  splitDemoSections,
  table,
  themeTokenValues,
  title,
}: StandardGeneratedDemoProps) {
  const rows = rowsForGeneratedGuidance(table, property, guidance);
  const key = dataKey(title);
  const groups: readonly StandardGeneratedExampleGroup[] =
    exampleGroups ??
    (splitDemoSections
      ? exampleGroupsFromDemoSections(children, property, note, exampleTitleForSection)
      : [
          {
            title: label ?? `${property}:`,
            note,
            samples: [{ key, node: children }],
          },
        ]);

  const examples = (
    <CoreExampleGroups
      groups={groups}
      listAttribute={listAttribute ?? (`data-${key}-example-list` as DataAttribute)}
      renderSamples={(group) => (
        <div className={generatedSamplesClassName}>
          {group.samples.map((sample) => (
            <div key={sample.key}>{sample.node}</div>
          ))}
        </div>
      )}
      rowAttribute={rowAttribute ?? (`data-${key}-example-row` as DataAttribute)}
      sourceHint={sourceHint}
    />
  );

  if (!rows.length && !extraReferenceRows?.length) {
    return (
      <DemoCanvas title={title} intro={intro} examplesNote={examplesNote}>
        {examples}
      </DemoCanvas>
    );
  }

  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={examplesNote}
      reference={
        <StandardGeneratedTokenReference
          anchorPrefix={anchorPrefix ?? property}
          cssKeywordTitle={cssKeywordTitle}
          extraRows={extraReferenceRows}
          groupDataAttribute={referenceGroupDataAttribute}
          groupRowsByCssProperty={groupReferenceRowsByCssProperty}
          isSupportedForm={isSupportedForm}
          property={property}
          rows={rows}
          themeTokenValues={themeTokenValues}
        />
      }
      referenceNote={referenceNote ?? `CSS keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
    >
      {examples}
    </DemoCanvasWithReference>
  );
}
