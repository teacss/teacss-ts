import { DemoSection } from "@teacss/storybooks/standard/DemoCanvas";
import { demoCompactFrameClassName, LabeledSample, TokenLabel } from "@teacss/storybooks/standard/DemoPrimitives";
import type { GeneratedGuidanceRow } from "@teacss/storybooks/standard/generatedGuidance";
import type { StandardGeneratedExampleGroup } from "@teacss/storybooks/standard/StandardGeneratedSections";
import { tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import { isGlobalKeywordValue } from "@teacss/storybooks/standard/tokenReferenceRows";
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

export { typographyExampleSourceHint } from "./typographyExampleSource.generated";

type FilterableElementProps = {
  "data-min-content-comparison"?: string;
  "data-support"?: string;
  children?: ReactNode;
  className?: string;
  codeLabels?: boolean;
  label?: ReactNode;
  note?: ReactNode;
  samples?: readonly { className: string }[];
};

type CompleteTypographyExampleGroupsOptions = {
  children: ReactNode;
  completeThemeTokens?: boolean;
  dataPrefix?: "decorations" | "typography";
  generatedSampleLabel?: string;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  note: ReactNode;
  renderGeneratedSample?: (row: GeneratedGuidanceRow) => ReactNode;
  rows: readonly GeneratedGuidanceRow[];
};

const generatedSampleClassName = `${demoCompactFrameClassName} box-sizing:border-box m:0 w:[380px] max-w:100%`;
const authoredSampleNoteClassName = "m:0 max-w:[58ch] font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";

export function isThemeTypographyRow(row: GeneratedGuidanceRow) {
  if (row.value.startsWith("$")) return false;
  if (/var\(--(?:line-height|letter-spacing|word-spacing)-/.test(row.css ?? "")) return true;
  const palette = row.css?.match(/var\(--color-([a-z0-9-]+)-(\d+)\)/);
  return palette != null && row.value === `${palette[1]}-${palette[2]}`;
}

export function isSupportedTypographyForm(row: GeneratedGuidanceRow) {
  if (!row.className.includes(":")) return true;
  if (row.value === "px" || row.value.includes("/") || row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

function labelMatchesClassName(label: ReactNode, className: string) {
  return typeof label === "string" && (label === className || label.startsWith(`${className} `));
}

function labelMatchesAnyRow(label: ReactNode, rows: readonly GeneratedGuidanceRow[]) {
  return rows.some((row) => labelMatchesClassName(label, row.className));
}

function samplesForClassName(samples: readonly { className: string }[], className: string) {
  return samples.filter((sample) => sample.className === className || sample.className.startsWith(`${className} `));
}

function firstAuthoredClassName(node: ReactNode, rows: readonly GeneratedGuidanceRow[]): string | null {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<FilterableElementProps>(child)) continue;
    const element = child as ReactElement<FilterableElementProps>;
    if (element.type === BrowserGatedCssNote || isAuthoredComparisonContext(element.props)) continue;

    const labeledRow = rows.find((row) => labelMatchesClassName(element.props.label, row.className));
    if (labeledRow) return labeledRow.className;

    for (const sample of element.props.samples ?? []) {
      const sampleRow = rows.find((row) => sample.className === row.className || sample.className.startsWith(`${row.className} `));
      if (sampleRow) return sampleRow.className;
    }

    if (element.props.children) {
      const nestedClassName = firstAuthoredClassName(element.props.children, rows);
      if (nestedClassName) return nestedClassName;
    }
  }

  return null;
}

function authoredDemoSectionSample({ children, label, note }: FilterableElementProps) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className="min-w:0 max-w:100%">
      {note ? <p className={authoredSampleNoteClassName}>{note}</p> : null}
      {children}
    </LabeledSample>
  );
}

function isAuthoredComparisonContext(props: FilterableElementProps) {
  return props["data-min-content-comparison"] != null || props["data-support"] === "comparison-context";
}

function filteredAuthoredTree(node: ReactNode, className: string, rows: readonly GeneratedGuidanceRow[]): ReactNode {
  const filtered: ReactNode[] = [];

  for (const child of Children.toArray(node)) {
    if (!isValidElement<FilterableElementProps>(child)) continue;
    const element = child as ReactElement<FilterableElementProps>;
    const { children, label, samples } = element.props;

    if (element.type === BrowserGatedCssNote || isAuthoredComparisonContext(element.props)) continue;

    if (element.type === DemoSection) {
      if (labelMatchesAnyRow(label, rows)) {
        if (labelMatchesClassName(label, className)) filtered.push(authoredDemoSectionSample(element.props));
      } else if (children) {
        const filteredChildren = filteredAuthoredTree(children, className, rows);
        if (Children.count(filteredChildren)) {
          const sectionNote = element.props.note && firstAuthoredClassName(children, rows) === className ? <p className={authoredSampleNoteClassName}>{element.props.note}</p> : null;
          filtered.push(
            sectionNote ? (
              <>
                {sectionNote}
                {filteredChildren}
              </>
            ) : (
              filteredChildren
            ),
          );
        }
      }
      continue;
    }

    if (labelMatchesAnyRow(label, rows)) {
      if (labelMatchesClassName(label, className)) filtered.push(element);
      continue;
    }

    if (samples?.length) {
      const matchingSamples = samplesForClassName(samples, className);
      if (matchingSamples.length) filtered.push(cloneElement(element, { codeLabels: true, samples: matchingSamples }));
      continue;
    }

    if (!children) continue;
    const filteredChildren = filteredAuthoredTree(children, className, rows);
    if (Children.count(filteredChildren)) filtered.push(cloneElement(element, undefined, filteredChildren));
  }

  if (!filtered.length) return null;
  return filtered.length === 1 ? filtered[0] : filtered;
}

function supplementaryAuthoredContent(node: ReactNode, rows: readonly GeneratedGuidanceRow[]): ReactNode[] {
  const notes: ReactNode[] = [];

  for (const child of Children.toArray(node)) {
    if (!isValidElement<FilterableElementProps>(child)) continue;
    const element = child as ReactElement<FilterableElementProps>;
    if (element.type === BrowserGatedCssNote) {
      notes.push(element);
      continue;
    }
    if (isAuthoredComparisonContext(element.props)) {
      notes.push(element);
      continue;
    }
    if (labelMatchesAnyRow(element.props.label, rows)) continue;
    if (element.props.children) notes.push(...supplementaryAuthoredContent(element.props.children, rows));
  }

  return notes;
}

function GeneratedTypographySample({ label, row }: { label: string; row: GeneratedGuidanceRow }) {
  return (
    <LabeledSample label={<TokenLabel>{row.className}</TokenLabel>} className="min-w:0 max-w:100% overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p data-typography-generated-sample={row.className} className={`${row.className} ${generatedSampleClassName}`}>
        {row.value.replaceAll("-", " ")} {label}
      </p>
    </LabeledSample>
  );
}

function exampleNode(row: GeneratedGuidanceRow, children: ReactNode, rows: readonly GeneratedGuidanceRow[], generatedSampleLabel: string, renderGeneratedSample?: (row: GeneratedGuidanceRow) => ReactNode) {
  return filteredAuthoredTree(children, row.className, rows) ?? renderGeneratedSample?.(row) ?? <GeneratedTypographySample label={generatedSampleLabel} row={row} />;
}

function groupedSamples(groupRows: readonly GeneratedGuidanceRow[], children: ReactNode, rows: readonly GeneratedGuidanceRow[], dataPrefix: "decorations" | "typography", generatedSampleLabel: string, renderGeneratedSample?: (row: GeneratedGuidanceRow) => ReactNode) {
  const coreTokenAttribute = `data-${dataPrefix}-core-token`;
  return groupRows.map((row) => ({
    key: row.className,
    node: (
      <div {...{ [coreTokenAttribute]: row.className }} className="min-w:0 max-w:100%">
        {exampleNode(row, children, rows, generatedSampleLabel, renderGeneratedSample)}
      </div>
    ),
  }));
}

export function completeTypographyExampleGroups({
  children,
  completeThemeTokens = true,
  dataPrefix = "typography",
  generatedSampleLabel = "typography sample",
  isSupportedForm = isSupportedTypographyForm,
  note,
  renderGeneratedSample,
  rows,
}: CompleteTypographyExampleGroupsOptions): readonly StandardGeneratedExampleGroup[] {
  const themeRows = rows.filter((row) => isThemeTypographyRow(row));
  const cssKeywordRows = rows.filter((row) => !isThemeTypographyRow(row) && !isSupportedForm(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = rows.filter((row) => isSupportedForm(row) && filteredAuthoredTree(children, row.className, rows));
  const visibleThemeRows = completeThemeTokens ? themeRows : themeRows.filter((row) => filteredAuthoredTree(children, row.className, rows));
  const groups: StandardGeneratedExampleGroup[] = [];

  if (visibleThemeRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      note: completeThemeTokens ? "Every configured typography theme token for this property." : "Representative theme tokens for this property; the complete palette remains in Token reference.",
      samples: groupedSamples(visibleThemeRows, children, rows, dataPrefix, generatedSampleLabel, renderGeneratedSample),
    });
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      note,
      samples: groupedSamples(cssKeywordRows, children, rows, dataPrefix, generatedSampleLabel, renderGeneratedSample),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      note: <>{cssKeywordRows.length ? null : note} Representative arbitrary, numeric, variable, or TeaCSS-specific forms authored for this page.</>,
      samples: groupedSamples(supportedRows, children, rows, dataPrefix, generatedSampleLabel, renderGeneratedSample),
    });
  }

  const notes = supplementaryAuthoredContent(children, rows);
  if (notes.length && groups.length) {
    groups[0] = {
      ...groups[0],
      samples: [{ key: "browser-support", node: <div className="min-w:0 max-w:100%">{notes}</div> }, ...groups[0].samples],
    };
  }

  return groups;
}
