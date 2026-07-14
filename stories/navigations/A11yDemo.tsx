import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedNote } from "../_shared/SupportNotes";
import { referenceRows, rowsByValue } from "../_shared/tokenReferenceRows";
import adjustmentsTable from "../_vocab/tables.generated/adjustments.json";
import navigationsTable from "../_vocab/tables.generated/navigations.json";

const a11yTable = { ...adjustmentsTable, ...navigationsTable } as GeneratedVocabTable;
const buttonClassName =
  "appearance:none justify-self:start p-y:[10px] p-x:[14px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] text-color:inherit font-family:inherit font-size:inherit line-height:inherit cursor:pointer outline-offset:3";
const sampleFrameClassName = `${ruleFrameClassName} m:0 p:3x line-height:[1.6]`;
const forcedColorSampleClassName = "box-sizing:border-box min-w:0 p:3x text-color:white bg-image:[linear-gradient(135deg,#0f766e,#ec4899)] border-width:2 border-style:solid border-color:transparent";

type A11yExampleGroup = CoreExampleGroup<ReactNode>;

function screenReaderGuidance(_value: string, className: string) {
  if (className === "sr:only") return "Use to keep extra context available to assistive technology while removing it from the visual layout.";
  return "Use after sr:only to return content to the normal visual flow, such as focus-revealed skip links.";
}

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

function ScreenReaderTokenReference() {
  const rows = rowsForA11y("screen-reader", screenReaderGuidance);
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(rows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="screen-reader" groups={groups} />;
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
      rows: referenceRows(rowsByValue(rows, ["inherit", "initial", "revert", "revert-layer", "unset"])),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="forced-color-adjust" groups={groups} />;
}

export function ScreenReaderDemo() {
  const groups: A11yExampleGroup[] = [
    {
      title: "Assistive-only context",
      note: "Use sr:only for accessible labels or hidden context that should remain available to assistive technology.",
      samples: [
        <LabeledSample key="published" label="sr:only">
          <p className={sampleFrameClassName}>
            <span className="sr:only">Screen reader only: </span>
            <strong>Published</strong>
          </p>
        </LabeledSample>,
        <LabeledSample key="profile" label="sr:only">
          <button type="button" className={buttonClassName}>
            <span className="sr:only">Open account settings: </span>
            Edit profile
          </button>
        </LabeledSample>,
      ],
    },
    {
      title: "Visible reset",
      note: "Use sr:visible after sr:only to return content to the normal visual flow, such as focus-revealed skip links.",
      samples: [
        <LabeledSample key="visible" label="sr:only sr:visible@focus">
          <a href="#screen-reader-demo-target" className={`sr:only sr:visible@focus ${buttonClassName}`}>
            Skip to example target
          </a>
          <p id="screen-reader-demo-target" tabIndex={-1} className={sampleFrameClassName}>
            Focused skip links use sr:visible to re-enter the visual layout.
          </p>
        </LabeledSample>,
      ],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="screen-reader"
      intro="Screen-reader utilities hide content visually while preserving or restoring assistive-technology access."
      examplesNote="Core screen-reader forms: visually hidden assistive-only content and the visible reset utility."
      reference={<ScreenReaderTokenReference />}
      referenceNote="TeaCSS-supported screen-reader utility forms."
    >
      <A11yCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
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
