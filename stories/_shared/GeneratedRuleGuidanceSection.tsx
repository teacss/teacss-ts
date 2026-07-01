import type { ReactNode } from "react";
import { type GeneratedVocabTable, rowsForGeneratedGuidance } from "./generatedGuidance";
import { RuleGuidanceSection } from "./RuleTokenGallery";

export function GeneratedRuleGuidanceSection({
  table,
  property,
  label = `${property}:`,
  note,
  guidance,
  anchorPrefix = property,
  bareGroupTitle,
  children,
}: {
  table: GeneratedVocabTable;
  property: string;
  label?: string;
  note?: ReactNode;
  guidance: (value: string, className: string) => ReactNode;
  anchorPrefix?: string;
  bareGroupTitle?: string;
  children?: ReactNode;
}) {
  return (
    <RuleGuidanceSection label={label} note={note} rows={rowsForGeneratedGuidance(table, property, guidance)} guidanceHeader="Description" anchorPrefix={anchorPrefix} bareGroupTitle={bareGroupTitle}>
      {children}
    </RuleGuidanceSection>
  );
}
