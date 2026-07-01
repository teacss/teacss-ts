import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGrid as sampleGrid } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection, ruleFrame } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";

type A11yRow = RuleGuidanceRow & {
  value: string;
};

const a11yTable = tables.a11y as Record<string, VocabRow[]>;
const srOnlyStyle: CSSProperties = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 };
const buttonStyle: CSSProperties = { justifySelf: "start", padding: "10px 14px", border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", background: "color-mix(in oklab, currentColor 5%, transparent)", color: "inherit", font: "inherit" };

const tokenValue = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): A11yRow[] {
  return (a11yTable[property] ?? []).map((row) => {
    const value = tokenValue(row.class);
    return { className: row.class, css: row.css, guidance: guidance(value, row.class), value };
  });
}

function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property} value.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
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

function A11yGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly A11yRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} anchorPrefix={`a11y-${title}`}>
        <div style={sampleGrid}>{children}</div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ScreenReaderDemo() {
  const rows = rowsFor("screen-reader", screenReaderGuidance);
  return (
    <A11yGuidedDemo title="screen-reader" intro="Screen-reader utilities hide content visually while preserving or restoring assistive-technology access." label="sr:" note="Use these classes for accessible labels, hidden context, and reset states where visual and assistive experiences need different text." rows={rows}>
      <p style={{ ...ruleFrame, padding: 12, margin: 0, lineHeight: 1.6 }}>
        <span className="sr:only" style={srOnlyStyle}>
          Screen reader only:{" "}
        </span>
        <strong>Published</strong>
      </p>
      <button type="button" style={buttonStyle}>
        <span className="sr:only" style={srOnlyStyle}>
          Open account settings:{" "}
        </span>
        Edit profile
      </button>
      <p className="sr:only sr:visible" style={{ ...ruleFrame, padding: 12, margin: 0, lineHeight: 1.6 }}>
        sr:visible resets sr:only, so this line stays visible.
      </p>
    </A11yGuidedDemo>
  );
}

export function ForcedColorAdjustDemo() {
  const rows = rowsFor("forced-color-adjust", forcedColorAdjustGuidance);
  return (
    <A11yGuidedDemo title="forced-color-adjust" intro="Forced color adjust controls whether high-contrast or forced-colors modes may override authored colors." label="forced-color-adjust:" note="Use this sparingly; forced-colors overrides usually improve accessibility for users who enabled them." rows={rows}>
      <div className="forced-color-adjust:none" style={{ padding: 12, color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", forcedColorAdjust: "none" }}>
        keeps this gradient when forced-colors overrides are disabled
      </div>
    </A11yGuidedDemo>
  );
}
