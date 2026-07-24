import type { ReactNode } from "react";
import { ruleFrameClassName } from "./RuleTokenGallery";

export const demoFrameClassName = `${ruleFrameClassName} p:3x`;
export const demoCompactFrameClassName = `${ruleFrameClassName} p:2x`;
export const demoChipClassName = "d:inline-block radius:2x p-x:[10px] p-y:2x";
export const demoSampleLabelClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
export const demoLabeledSampleClassName = "d:grid gap:[6px]";
export const demoSampleGridClassName = "d:flex flex-wrap:wrap gap:3x align-items:start";
export const demoWrapRowClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:center";
export const demoTokenLabelClassName = "font-family:mono overflow-wrap:anywhere word-break:break-word";

export function LabeledSample({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={className ? `${demoLabeledSampleClassName} ${className}` : demoLabeledSampleClassName}>
      <p className={demoSampleLabelClassName}>{label}</p>
      {children}
    </div>
  );
}

export function TokenLabel({ children }: { children: ReactNode }) {
  return <code className={demoTokenLabelClassName}>{children}</code>;
}
