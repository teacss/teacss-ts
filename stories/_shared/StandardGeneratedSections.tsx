import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "./DemoCanvas";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "./generatedGuidance";
import type { RuleReferenceGroup } from "./RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "./StandardStorySections";
import { isGlobalKeywordValue, referenceRows, withAdditionalRows } from "./tokenReferenceRows";

type DataAttribute = `data-${string}`;

type GeneratedExampleSample = {
  key: string;
  node: ReactNode;
};

export type StandardGeneratedExampleGroup = CoreExampleGroup<GeneratedExampleSample>;

type StandardGeneratedTokenReferenceProps = {
  anchorPrefix: string;
  cssKeywordTitle?: string;
  extraRows?: readonly GeneratedGuidanceRow[];
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  property?: string;
  rows: readonly GeneratedGuidanceRow[];
};

type StandardGeneratedDemoProps = {
  anchorPrefix?: string;
  children: ReactNode;
  cssKeywordTitle?: string;
  examplesNote?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  extraReferenceRows?: readonly GeneratedGuidanceRow[];
  guidance: (value: string, className: string) => ReactNode;
  intro: ReactNode;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  label?: ReactNode;
  listAttribute?: DataAttribute;
  note?: ReactNode;
  property: string;
  referenceNote?: ReactNode;
  rowAttribute?: DataAttribute;
  table: GeneratedVocabTable;
  title: ReactNode;
};

export function standardGeneratedReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  const colonIndex = className.indexOf(":");
  return {
    className,
    css,
    guidance,
    value: colonIndex === -1 ? className : className.slice(colonIndex + 1),
  };
}

export function standardGeneratedRows(table: GeneratedVocabTable, property: string, guidance: (value: string, className: string) => ReactNode) {
  return rowsForGeneratedGuidance(table, property, guidance);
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
    aliasDataValue: "display-aliases",
    aliasTitle: "display aliases",
    prefixedDataValue: "display",
    prefixedPrefix: "display:",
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
    prefixedPrefix: "z:",
    prefixedTitle: "z-index",
  },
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

export function StandardGeneratedTokenReference({ anchorPrefix, cssKeywordTitle = tokenReferenceTitles.cssKeywords, extraRows, isSupportedForm = defaultIsSupportedForm, property = "", rows }: StandardGeneratedTokenReferenceProps) {
  const allRows = withAdditionalRows(rows, extraRows);
  const cssKeywordRows = allRows.filter((row) => !isSupportedForm(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = allRows.filter((row) => isSupportedForm(row));
  const globalRows = allRows.filter((row) => isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [];

  if (cssKeywordRows.length) {
    const cssKeywordSections = groupedCssKeywordSections(property, cssKeywordRows);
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
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  if (globalRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

export function StandardGeneratedDemo({
  anchorPrefix,
  children,
  cssKeywordTitle,
  examplesNote = "Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught.",
  exampleGroups,
  extraReferenceRows,
  guidance,
  intro,
  isSupportedForm,
  label,
  listAttribute,
  note,
  property,
  referenceNote,
  rowAttribute,
  table,
  title,
}: StandardGeneratedDemoProps) {
  const rows = standardGeneratedRows(table, property, guidance);
  const key = dataKey(title);
  const groups: readonly StandardGeneratedExampleGroup[] = exampleGroups ?? [
    {
      title: label ?? `${property}:`,
      note,
      samples: [{ key, node: children }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={examplesNote}
      reference={<StandardGeneratedTokenReference anchorPrefix={anchorPrefix ?? property} cssKeywordTitle={cssKeywordTitle} extraRows={extraReferenceRows} isSupportedForm={isSupportedForm} property={property} rows={rows} />}
      referenceNote={referenceNote ?? `CSS keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
    >
      <CoreExampleGroups
        groups={groups}
        listAttribute={listAttribute ?? (`data-${key}-example-list` as DataAttribute)}
        renderSamples={(group) => (
          <div style={{ display: "grid", gap: 12 }}>
            {group.samples.map((sample) => (
              <div key={sample.key}>{sample.node}</div>
            ))}
          </div>
        )}
        rowAttribute={rowAttribute ?? (`data-${key}-example-row` as DataAttribute)}
      />
    </DemoCanvasWithReference>
  );
}
