import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import type { RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedNote } from "@teacss/storybooks/standard/SupportNotes";
import { globalKeywordValues, referenceRows, rowsByValue } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { ReactNode } from "react";
import adjustmentsTable from "../_vocab/tables.generated/adjustments.json";

const a11yTable = adjustmentsTable as GeneratedVocabTable;
const forcedColorSampleClassName = "box-sizing:border-box min-w:0 p:3x text-color:primary-100 bg-image:[linear-gradient(135deg,var(--color-primary-900),var(--color-neutral-900))] border-width:2 border-style:solid border-color:transparent";

type A11yExampleGroup = CoreExampleGroup<ReactNode>;

function forcedColorAdjustGuidance(value: string) {
  if (value === "auto") return "Use the browser and operating system defaults for forced-colors mode.";
  if (value === "none") return "Use only when an element must keep authored colors in forced-colors mode.";
  if (value === "preserve-parent-color") return "Preserve inherited parent color behavior while still allowing other forced-color adjustments.";
  return cascadeGuidance("forced-color-adjust", value);
}

function rowsForA11y(property: string, guidance: (value: string, className: string) => ReactNode) {
  return rowsForGeneratedGuidance(a11yTable, property, guidance);
}

function A11yCoreExamples({ groups }: { groups: readonly A11yExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-a11y-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-a11y-example-row" />;
}

function ForcedColorAdjustTokenReference() {
  const rows = rowsForA11y("forced-color-adjust", (value) => forcedColorAdjustGuidance(value));
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(rowsByValue(rows, ["auto", "none", "preserve-parent-color"])),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(rowsByValue(rows, globalKeywordValues)),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="forced-color-adjust" groups={groups} />;
}

export function ForcedColorAdjustDemo() {
  return (
    <DemoCanvasWithReference
      title="forced-color-adjust"
      intro="Forced color adjust controls whether high-contrast or forced-colors modes may override authored colors."
      examplesNote="Core forced-color-adjust forms: allow system forced colors by default, or preserve authored colors only when overrides would break meaning."
      reference={<ForcedColorAdjustTokenReference />}
      referenceNote="CSS keywords and global keywords for forced-color-adjust."
    >
      <A11yCoreExamples
        groups={[
          {
            title: "forced-color-adjust",
            note: "Use none sparingly; forced-colors overrides usually improve accessibility for users who enabled them.",
            samples: [
              <BrowserGatedNote key="support">Environment-gated comparison: In ordinary color mode both cards keep their authored colors. Enable forced-colors emulation or a system high-contrast mode to observe auto being adjusted while none stays authored.</BrowserGatedNote>,
              <LabeledSample key="auto" label="forced-color-adjust:auto">
                <div data-forced-color-sample="auto" className={`forced-color-adjust:auto ${forcedColorSampleClassName}`}>
                  auto lets forced-colors mode substitute system colors
                </div>
              </LabeledSample>,
              <LabeledSample key="none" label="forced-color-adjust:none">
                <div data-forced-color-sample="none" className={`forced-color-adjust:none ${forcedColorSampleClassName}`}>
                  none keeps this authored gradient in forced-colors mode
                </div>
              </LabeledSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
