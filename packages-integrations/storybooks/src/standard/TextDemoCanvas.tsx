import type { ReactNode } from "react";
import { completeTypographyExampleGroups, isSupportedTypographyForm } from "../../../../stories/standard/typography/TypographyExamples";
import { demoCompactFrameClassName, demoSampleGridClassName, LabeledSample, TokenLabel } from "./DemoPrimitives";
import type { GeneratedGuidanceRow, GeneratedVocabTable } from "./generatedGuidance";
import { StandardGeneratedDemo, standardGeneratedRows } from "./StandardGeneratedSections";
import { CssSupportStatus } from "./SupportNotes";

export const textFrameClassName = `${demoCompactFrameClassName} box-sizing:border-box m:0`;
const sampleSupportClassName = "d:flex flex-wrap:wrap gap:1x m-b:1x";

export type TextSample = {
  className: string;
  sampleClassName?: string;
  children: ReactNode;
  layoutClassName?: string;
  contextClassName?: string;
  dir?: "ltr" | "rtl";
  lang?: string;
  support?: {
    property: string;
    value: string;
  };
};

export function SampleSupport({ property, value }: { property: string; value: string }) {
  return (
    <span className={sampleSupportClassName}>
      <CssSupportStatus property={property} value={value} />
    </span>
  );
}

export function TextSamples({ codeLabels = false, samples }: { codeLabels?: boolean; samples: readonly TextSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={codeLabels ? <TokenLabel>{sample.className}</TokenLabel> : sample.className} className="min-w:0 max-w:100% overflow-x:auto grid-columns:[minmax(0,1fr)]">
          {sample.support ? <SampleSupport property={sample.support.property} value={sample.support.value} /> : null}
          {sample.contextClassName ? (
            <div className={sample.contextClassName}>
              <p className={`${sample.sampleClassName ?? sample.className} ${sample.layoutClassName ?? "w:[260px] max-w:100%"} ${textFrameClassName}`} data-text-sample={sample.className} dir={sample.dir} lang={sample.lang}>
                {sample.children}
              </p>
            </div>
          ) : (
            <p className={`${sample.sampleClassName ?? sample.className} ${sample.layoutClassName ?? "w:[260px] max-w:100%"} ${textFrameClassName}`} data-text-sample={sample.className} dir={sample.dir} lang={sample.lang}>
              {sample.children}
            </p>
          )}
        </LabeledSample>
      ))}
    </div>
  );
}

export function colorGuidance(target: string, value: string) {
  if (value === "transparent") return `Makes the ${target} transparent while keeping the element in flow.`;
  if (value === "current") return `Uses currentColor so the ${target} follows the surrounding text color.`;
  if (value === "black" || value === "white") return `Uses the literal ${value} color for the ${target}.`;
  return `Uses the ${value} palette color for the ${target}.`;
}

export type TextCanvasProps = {
  title: string;
  intro: ReactNode;
  property: string;
  label: ReactNode;
  note: ReactNode;
  children: ReactNode;
  table: GeneratedVocabTable;
  guidance: (value: string, className: string) => ReactNode;
  sourceHint?: string;
  standard?: boolean;
  dataPrefix?: "decorations" | "typography";
  generatedSampleLabel?: string;
  renderGeneratedSample?: (row: GeneratedGuidanceRow) => ReactNode;
  exampleTitleForSection?: (label: string, index: number) => ReactNode;
  groupReferenceRowsByCssProperty?: boolean;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  referenceGroupDataAttribute?: `data-${string}`;
};

export function TextDemoCanvas(props: TextCanvasProps) {
  const { title, intro, property, label, note, children, table, guidance, sourceHint, standard = false, dataPrefix = "typography", generatedSampleLabel = "typography sample", renderGeneratedSample, exampleTitleForSection, groupReferenceRowsByCssProperty, isSupportedForm, referenceGroupDataAttribute } = props;
  const rows = standard ? standardGeneratedRows(table, property, guidance) : [];
  const resolvedSupportedForm = isSupportedForm ?? (standard ? isSupportedTypographyForm : undefined);
  const isColorProperty = property.endsWith("-color");
  const exampleGroups = standard
    ? completeTypographyExampleGroups({
        children,
        completeThemeTokens: !isColorProperty,
        dataPrefix,
        generatedSampleLabel,
        isSupportedForm: resolvedSupportedForm,
        note,
        renderGeneratedSample,
        rows,
      })
    : undefined;
  const examplesNote = standard ? (isColorProperty ? "Representative theme tokens and CSS color keywords are shown here; the complete palette and keyword surface remains in Token reference." : "Every CSS keyword is shown, followed by representative supported forms when available.") : undefined;
  const referenceNote = standard ? (isColorProperty ? `Theme palette tokens, CSS color keywords, TeaCSS-supported forms, and global keywords for ${property}.` : `Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${property}.`) : undefined;

  return (
    <StandardGeneratedDemo
      anchorPrefix={`text-${property}`}
      exampleGroups={exampleGroups}
      examplesNote={examplesNote}
      exampleTitleForSection={exampleTitleForSection}
      groupReferenceRowsByCssProperty={groupReferenceRowsByCssProperty}
      guidance={guidance}
      intro={intro}
      isSupportedForm={resolvedSupportedForm}
      label={label}
      listAttribute={standard ? (`data-${dataPrefix}-example-list` as `data-${string}`) : undefined}
      note={note}
      property={property}
      referenceGroupDataAttribute={referenceGroupDataAttribute}
      referenceNote={referenceNote}
      rowAttribute={standard ? (`data-${dataPrefix}-example-row` as `data-${string}`) : undefined}
      sourceHint={sourceHint}
      splitDemoSections
      table={table}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}
