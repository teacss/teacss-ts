import { type CSSProperties, type ReactNode } from "react";
import { ruleFrame, ruleFrameClassName, rulePreviewRow, rulePreviewRowClassName } from "./RuleTokenGallery";

export const demoFrameClassName = `${ruleFrameClassName} bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] p:3x`;
export const demoFrame: CSSProperties = {
  ...ruleFrame,
  background: "color-mix(in oklab, currentColor 3%, transparent)",
  padding: 12,
};

export const demoCompactFrameClassName = `${ruleFrameClassName} bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] p:2x`;
export const demoChipClassName = "display:inline-block radius:2x p-x:[10px] p-y:2x";
export const demoSampleLabelClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
export const demoLabeledSampleClassName = "display:grid gap:[6px]";
export const demoSampleGridClassName = `${rulePreviewRowClassName} gap:3x`;
export const demoWrapRowClassName = `${rulePreviewRowClassName} gap:[10px] align-items:center`;
export const demoTokenLabelClassName = "font-family:mono overflow-wrap:anywhere word-break:break-word";

export const demoCompactFrame: CSSProperties = { ...demoFrame, padding: 8 };
export const demoChip: CSSProperties = { padding: "8px 10px", borderRadius: 6, display: "inline-block" };
export const demoSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" };
export const demoLabeledSample: CSSProperties = { display: "grid", gap: 6 };
export const demoSampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };
export const demoWrapRow: CSSProperties = { ...rulePreviewRow, gap: 10, alignItems: "center" };
export const demoTokenLabel: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", overflowWrap: "anywhere", wordBreak: "break-word" };

export function LabeledSample({ label, children, className, style }: { label: ReactNode; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className ? `${demoLabeledSampleClassName} ${className}` : demoLabeledSampleClassName} style={style}>
      <p className={demoSampleLabelClassName}>{label}</p>
      {children}
    </div>
  );
}

export function TokenLabel({ children }: { children: ReactNode }) {
  return <code className={demoTokenLabelClassName}>{children}</code>;
}
