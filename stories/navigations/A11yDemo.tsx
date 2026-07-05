import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample, demoSampleGrid as sampleGrid } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import tables from "../_vocab/tables.generated.json";

const a11yTable = { ...tables.adjustments, ...tables.navigations } as GeneratedVocabTable;
const buttonStyle: CSSProperties = { justifySelf: "start", padding: "10px 14px", border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", background: "color-mix(in oklab, currentColor 5%, transparent)", color: "inherit", font: "inherit" };
const sampleFrame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 12, margin: 0, lineHeight: 1.6 };

type A11yExampleGroup = CoreExampleGroup<ReactNode>;

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly GeneratedGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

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
  return <CoreExampleGroups groups={groups} listAttribute="data-a11y-example-list" renderSamples={(group) => <div style={sampleGrid}>{group.samples}</div>} rowAttribute="data-a11y-example-row" />;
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
          <p style={sampleFrame}>
            <span className="sr:only">Screen reader only: </span>
            <strong>Published</strong>
          </p>
        </LabeledSample>,
        <LabeledSample key="profile" label="sr:only">
          <button type="button" style={buttonStyle}>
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
        <LabeledSample key="visible" label="sr:only sr:visible">
          <p className="sr:only sr:visible" style={sampleFrame}>
            sr:visible resets sr:only, so this line stays visible.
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
      examplesNote="Core forced-color-adjust form: use authored colors only when forced-colors overrides would break the control."
      reference={<ForcedColorAdjustTokenReference />}
      referenceNote="CSS keywords and global keywords for forced-color-adjust."
    >
      <A11yCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use this sparingly; forced-colors overrides usually improve accessibility for users who enabled them.",
            samples: [
              <LabeledSample key="none" label="forced-color-adjust:none">
                <div className="forced-color-adjust:none" style={{ padding: 12, color: "#fff", background: "linear-gradient(135deg,#0f766e,#ec4899)" }}>
                  keeps this gradient when forced-colors overrides are disabled
                </div>
              </LabeledSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
