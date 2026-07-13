import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import type { GeneratedGuidanceRow } from "../_shared/generatedGuidance";
import type { StandardGeneratedExampleGroup } from "../_shared/StandardGeneratedSections";
import { tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { isGlobalKeywordValue } from "../_shared/tokenReferenceRows";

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
  note: ReactNode;
  renderGeneratedSample?: (row: GeneratedGuidanceRow) => ReactNode;
  rows: readonly GeneratedGuidanceRow[];
};

const generatedSampleClassName = `${demoCompactFrameClassName} box-sizing:border-box m:0 w:[380px] max-w:full`;
const authoredSampleNoteClassName = "m:0 max-w:[58ch] font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";

// Generated Core examples apply these classes dynamically. Keep the literal
// source list beside the renderer so Storybook's TeaCSS scan emits their CSS.
export const typographyExampleSourceHint =
  "text-align:left text-align:center text-align:right text-align:justify text-align:start text-align:end text-align:match-parent text-align:justify-all text-align-last:auto text-align-last:start text-align-last:end text-align-last:left text-align-last:right text-align-last:center text-align-last:justify text-align-all:start text-align-all:end text-align-all:left text-align-all:right text-align-all:center text-align-all:justify text-align-all:match-parent text-group-align:none text-group-align:start text-group-align:end text-group-align:left text-group-align:right text-group-align:center text-justify:auto text-justify:none text-justify:inter-word text-justify:inter-character line-height:none line-height:normal line-height:1x line-height:2x line-height:3x line-height:4x line-height:5x line-height:6x line-height:7x line-height:8x line-height:9x initial-letter:normal initial-letter-align:alphabetic initial-letter-align:ideographic initial-letter-align:hanging initial-letter-align:leading initial-letter-align:border-box initial-letter-wrap:none initial-letter-wrap:first initial-letter-wrap:all initial-letter-wrap:grid text-box-trim:none text-box-trim:trim-start text-box-trim:trim-end text-box-trim:trim-both text-box-edge:auto text-box-edge:text text-box-edge:ideographic text-box-edge:ideographic-ink text-wrap:wrap text-wrap:nowrap text-wrap:balance text-wrap:pretty text-wrap:stable text-wrap-mode:wrap text-wrap-mode:nowrap text-wrap-style:auto text-wrap-style:balance text-wrap-style:stable text-wrap-style:pretty white-space:normal white-space:nowrap white-space:pre white-space:pre-line white-space:pre-wrap white-space:break-spaces white-space-collapse:collapse white-space-collapse:discard white-space-collapse:preserve white-space-collapse:preserve-breaks white-space-collapse:preserve-spaces white-space-collapse:break-spaces white-space-trim:none white-space-trim:discard-before white-space-trim:discard-after white-space-trim:discard-inner wrap-before:auto wrap-before:avoid wrap-before:avoid-line wrap-before:avoid-flex wrap-before:line wrap-before:flex wrap-after:auto wrap-after:avoid wrap-after:avoid-line wrap-after:avoid-flex wrap-after:line wrap-after:flex wrap-inside:auto wrap-inside:avoid line-break:auto line-break:loose line-break:normal line-break:strict line-break:anywhere overflow-wrap:normal overflow-wrap:break-word overflow-wrap:anywhere overflow-wrap:break word-break:normal word-break:break-all word-break:keep-all word-break:break-word word-break:auto-phrase word-break:all word-break:keep text-color:transparent text-color:current text-color:black text-color:white text-transform:none text-transform:uppercase text-transform:lowercase text-transform:capitalize text-transform:normalcase text-transform:full-width text-transform:full-size-kana text-autospace:normal text-autospace:auto text-autospace:no-autospace text-autospace:ideograph-alpha text-autospace:ideograph-numeric text-autospace:punctuation text-autospace:insert text-autospace:replace text-spacing:none text-spacing:auto text-spacing:normal text-spacing:space-all text-spacing:space-first text-spacing:trim-start text-spacing:trim-both text-spacing:trim-all text-spacing:no-autospace text-spacing:ideograph-alpha text-spacing:ideograph-numeric text-spacing:punctuation text-spacing:insert text-spacing:replace text-spacing-trim:space-all text-spacing-trim:normal text-spacing-trim:space-first text-spacing-trim:trim-start text-spacing-trim:trim-both text-spacing-trim:trim-all text-spacing-trim:auto letter-spacing:1x letter-spacing:2x letter-spacing:3x letter-spacing:4x letter-spacing:5x letter-spacing:6x letter-spacing:7x letter-spacing:8x letter-spacing:9x letter-spacing:normal word-spacing:1x word-spacing:2x word-spacing:3x word-spacing:4x word-spacing:5x word-spacing:6x word-spacing:7x word-spacing:8x word-spacing:9x word-spacing:normal word-space-transform:none word-space-transform:space word-space-transform:ideographic-space word-space-transform:auto-phrase hyphens:none hyphens:manual hyphens:auto hyphenate-character:auto hyphenate-limit-chars:auto hyphenate-limit-lines:no-limit hyphenate-limit-last:none hyphenate-limit-last:always hyphenate-limit-last:column hyphenate-limit-last:page hyphenate-limit-last:spread vertical-align:baseline vertical-align:sub vertical-align:super vertical-align:text-top vertical-align:text-bottom vertical-align:middle vertical-align:top vertical-align:bottom line-grid:match-parent line-grid:create line-snap:none line-snap:baseline line-snap:contain line-fit-edge:leading line-fit-edge:text line-fit-edge:ideographic line-fit-edge:ideographic-ink box-snap:none box-snap:block-start box-snap:block-end box-snap:center box-snap:first-baseline box-snap:last-baseline baseline-source:auto baseline-source:first baseline-source:last baseline-shift:sub baseline-shift:super baseline-shift:top baseline-shift:center baseline-shift:bottom dominant-baseline:auto dominant-baseline:text-bottom dominant-baseline:alphabetic dominant-baseline:ideographic dominant-baseline:middle dominant-baseline:central dominant-baseline:mathematical dominant-baseline:hanging dominant-baseline:text-top alignment-baseline:baseline alignment-baseline:text-bottom alignment-baseline:alphabetic alignment-baseline:ideographic alignment-baseline:middle alignment-baseline:central alignment-baseline:mathematical alignment-baseline:text-top block-step-size:none block-step-insert:margin-box block-step-insert:padding-box block-step-insert:content-box block-step-align:auto block-step-align:center block-step-align:start block-step-align:end block-step-round:up block-step-round:down block-step-round:nearest inline-sizing:normal inline-sizing:stretch writing-mode:horizontal-tb writing-mode:vertical-rl writing-mode:vertical-lr writing-mode:sideways-rl writing-mode:sideways-lr direction:ltr direction:rtl unicode-bidi:normal unicode-bidi:embed unicode-bidi:isolate unicode-bidi:bidi-override unicode-bidi:isolate-override unicode-bidi:plaintext text-orientation:mixed text-orientation:upright text-orientation:sideways text-orientation:sideways-right text-orientation:use-glyph-orientation text-combine-upright:none text-combine-upright:all ruby-position:alternate ruby-position:over ruby-position:under ruby-position:inter-character ruby-align:start ruby-align:center ruby-align:space-between ruby-align:space-around ruby-merge:separate ruby-merge:merge ruby-merge:auto ruby-overhang:auto ruby-overhang:none";

// Generated decorations Core examples use the same taxonomy helper. Keep every
// generated CSS-keyword class literal here so TeaCSS can discover dynamic rows.
export const decorationsExampleSourceHint =
  "decoration-line:underline decoration-line:overline decoration-line:strikeline decoration-line:blink decoration-line:none decoration-color:transparent decoration-color:current decoration-color:black decoration-color:white decoration-style:solid decoration-style:double decoration-style:dotted decoration-style:dashed decoration-style:wavy decoration-thickness:auto decoration-thickness:from-font decoration-skip-ink:auto decoration-skip-ink:none decoration-skip-ink:all decoration-skip-box:none decoration-skip-box:all decoration-skip-inset:none decoration-skip-inset:auto decoration-skip-self:auto decoration-skip-self:skip-all decoration-skip-self:skip-underline decoration-skip-self:skip-overline decoration-skip-self:skip-line-through decoration-skip-self:no-skip decoration-skip-spaces:none decoration-skip-spaces:all decoration-skip-spaces:start decoration-skip-spaces:end underline-offset:auto underline-position:auto underline-position:under underline-position:left underline-position:right text-emphasis-style:none text-emphasis-style:filled text-emphasis-style:open text-emphasis-style:dot text-emphasis-style:circle text-emphasis-style:double-circle text-emphasis-style:triangle text-emphasis-style:sesame text-emphasis-color:transparent text-emphasis-color:current text-emphasis-color:black text-emphasis-color:white text-emphasis-position:over text-emphasis-position:under text-emphasis-skip:spaces text-emphasis-skip:punctuation text-emphasis-skip:symbols text-emphasis-skip:narrow text-stroke-width:0 text-stroke-width:1 text-stroke-width:2 text-stroke-width:3 text-stroke-width:4 text-stroke-width:5 text-stroke-width:6 text-stroke-width:7 text-stroke-width:8 text-stroke-width:9 text-stroke-color:transparent text-stroke-color:current text-stroke-color:black text-stroke-color:white";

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
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className="min-w:0 max-w:full">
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
    <LabeledSample label={<TokenLabel>{row.className}</TokenLabel>} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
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
      <div {...{ [coreTokenAttribute]: row.className }} className="min-w:0 max-w:full">
        {exampleNode(row, children, rows, generatedSampleLabel, renderGeneratedSample)}
      </div>
    ),
  }));
}

export function completeTypographyExampleGroups({ children, completeThemeTokens = true, dataPrefix = "typography", generatedSampleLabel = "typography sample", note, renderGeneratedSample, rows }: CompleteTypographyExampleGroupsOptions): readonly StandardGeneratedExampleGroup[] {
  const themeRows = rows.filter((row) => isThemeTypographyRow(row));
  const cssKeywordRows = rows.filter((row) => !isThemeTypographyRow(row) && !isSupportedTypographyForm(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = rows.filter((row) => isSupportedTypographyForm(row) && filteredAuthoredTree(children, row.className, rows));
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
      note: <>{note} Representative arbitrary, numeric, variable, or project-default forms authored for this page.</>,
      samples: groupedSamples(supportedRows, children, rows, dataPrefix, generatedSampleLabel, renderGeneratedSample),
    });
  }

  const notes = supplementaryAuthoredContent(children, rows);
  if (notes.length && groups.length) {
    groups[0] = {
      ...groups[0],
      samples: [{ key: "browser-support", node: <div className="min-w:0 max-w:full">{notes}</div> }, ...groups[0].samples],
    };
  }

  return groups;
}
