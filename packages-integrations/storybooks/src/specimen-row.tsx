import type { ReactNode } from "react";
import { Specimen, type SpecimenProps } from "./Specimen";
import { isBareSnippet, specimenCode } from "./specimen-code";
import type { VariantGridRow } from "./VariantGrid";

export interface SpecimenRowOptions {
  /** Frame each specimen and generate its example snippet. Defaults to true. */
  code?: boolean;
  /** Stack specimens vertically instead of wrapping them in a row. */
  stacked?: boolean;
}

/** Creates one free-form row of optionally captioned specimens. */
export function specimenRow(label: string, specimens: (Pick<SpecimenProps, "caption" | "captionKind"> & { node: ReactNode })[], options: SpecimenRowOptions = {}): VariantGridRow {
  const { code = true, stacked = code } = options;
  const snippets = code ? specimens.map((specimen) => specimenCode(specimen.node)) : [];
  const documented = snippets.some((snippet) => !isBareSnippet(snippet));

  return {
    label,
    stacked,
    specimens: specimens.map((specimen, index) => {
      const snippet = snippets[index];
      const example = documented && !isBareSnippet(snippet) ? snippet : undefined;

      return (
        <Specimen caption={specimen.caption} captionKind={specimen.captionKind} code={example} framed={code} key={specimen.caption ?? index}>
          {specimen.node}
        </Specimen>
      );
    }),
  };
}
