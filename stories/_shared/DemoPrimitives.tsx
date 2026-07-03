import { type CSSProperties, type ReactNode } from "react";
import { ruleFrame, rulePreviewRow } from "./RuleTokenGallery";

export const demoFrame: CSSProperties = {
  ...ruleFrame,
  background: "color-mix(in oklab, currentColor 3%, transparent)",
  padding: 12,
};

export const demoCompactFrame: CSSProperties = { ...demoFrame, padding: 8 };
export const demoChip: CSSProperties = { padding: "8px 10px", borderRadius: 6, display: "inline-block" };
export const demoSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" };
export const demoLabeledSample: CSSProperties = { display: "grid", gap: 6 };
export const demoSampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };
export const demoWrapRow: CSSProperties = { ...rulePreviewRow, gap: 10, alignItems: "center" };
export const demoTokenLabel: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", overflowWrap: "anywhere", wordBreak: "break-word" };

export function LabeledSample({ label, children, style }: { label: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ ...demoLabeledSample, ...style }}>
      <p style={demoSampleLabel}>{label}</p>
      {children}
    </div>
  );
}

export function TokenLabel({ children }: { children: ReactNode }) {
  return <code style={demoTokenLabel}>{children}</code>;
}
