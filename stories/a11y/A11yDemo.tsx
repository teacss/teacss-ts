import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, ruleFrame, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

type A11yRow = {
  className: string;
  guidance: ReactNode;
};

const srOnlyStyle: CSSProperties = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 };
const buttonStyle: CSSProperties = { justifySelf: "start", padding: "10px 14px", border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", background: "color-mix(in oklab, currentColor 5%, transparent)", color: "inherit", font: "inherit" };
const sampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };

function A11yGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly A11yRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <DemoSection label={label} note={note}>
        <div style={ruleStack}>
          <RuleGuidanceTable rows={rows} anchorPrefix={`a11y-${title}`} />
          <div style={sampleGrid}>{children}</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScreenReaderDemo() {
  const rows: A11yRow[] = [
    { className: "sr:only", guidance: "Use to keep extra context available to assistive technology while removing it from the visual layout." },
    { className: "sr:visible", guidance: "Use after sr:only to return content to the normal visual flow, such as focus-revealed skip links." },
  ];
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
  const rows: A11yRow[] = [
    { className: "forced-color-adjust:auto", guidance: "Use the browser and operating system defaults for forced-colors mode." },
    { className: "forced-color-adjust:none", guidance: "Use only when an element must keep authored colors in forced-colors mode." },
    { className: "forced-color-adjust:preserve-parent-color", guidance: "Use to preserve inherited parent color behavior while still allowing other forced-color adjustments." },
  ];
  return (
    <A11yGuidedDemo title="forced-color-adjust" intro="Forced color adjust controls whether high-contrast or forced-colors modes may override authored colors." label="forced-color-adjust:" note="Use this sparingly; forced-colors overrides usually improve accessibility for users who enabled them." rows={rows}>
      <div className="forced-color-adjust:none" style={{ padding: 12, color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", forcedColorAdjust: "none" }}>
        keeps this gradient when forced-colors overrides are disabled
      </div>
    </A11yGuidedDemo>
  );
}
