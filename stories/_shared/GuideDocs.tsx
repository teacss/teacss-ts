// Shared primitives for beginner guide-style Storybook pages.
// Class names use the guide-* prefix (no colon), so the TeaCSS scanner ignores
// the Storybook chrome while code samples stay plain text.

import type { ReactNode } from "react";
import { type CodeLanguage, HighlightedCode } from "./CodeHighlight";

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";

export const cssEntryExample = [
  "/* index.css or src/index.css */",
  '@preset "' + presetPackage + '";   /* required - no implicit default */',
  '@source "' + sourceGlob + '";       /* files TeaCSS scans for class strings */',
  "@custom {",
  "  --color-brand-500: #0f766e;",
  "}",
  "@teacss;                             /* placeholder -> generated utilities */",
].join("\n");

export const packageEntryExample = `{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}`;

export const minimalCssEntryExample = ["/* index.css */", '@preset "' + presetPackage + '";', '@source "' + sourceGlob + '";', "@teacss;"].join("\n");

export const guideStyles = `
.guide-root { font-family: ${sans}; color: var(--color-foreground); max-width: 880px; line-height: 1.6; }
.guide-title { margin: 0 0 4px; font-size: 22px; font-weight: 650; letter-spacing: 0; }
.guide-lead { margin: 0 0 6px; font-size: 14px; color: color-mix(in oklab, currentColor 62%, transparent); max-width: 72ch; }
.guide-lead code { font-family: ${mono}; font-size: 12.5px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; }
.guide-strong { color: var(--color-foreground); font-weight: 650; }

.guide-step { display: grid; grid-template-columns: 30px 1fr; gap: 0 14px; padding: 18px 0; border-top: 1px solid color-mix(in oklab, currentColor 12%, transparent); }
.guide-num { width: 26px; height: 26px; display: grid; place-items: center; font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--color-background); background: var(--color-foreground); }
.guide-h { margin: 2px 0 8px; font-size: 16px; font-weight: 620; }
.guide-p { margin: 0 0 10px; font-size: 13.5px; color: color-mix(in oklab, currentColor 74%, transparent); }
.guide-p code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }

.guide-code { font-family: ${mono}; font-size: 12.5px; line-height: 1.65; background: #2d2a2e; color: #e7e4e8; padding: 12px 15px; margin: 0 0 10px; overflow-x: auto; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); white-space: pre; }
.guide-code code { font-family: inherit; }

.guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin: 0 0 10px; }
.guide-card { border: 1px solid color-mix(in oklab, currentColor 12%, transparent); padding: 12px; background: color-mix(in oklab, currentColor 3%, transparent); }
.guide-card-title { margin: 0 0 5px; font-size: 13px; font-weight: 650; }
.guide-card-text { margin: 0; font-size: 12.5px; color: color-mix(in oklab, currentColor 66%, transparent); }
.guide-list { margin: 0 0 10px; padding-left: 18px; display: grid; gap: 5px; font-size: 13px; color: color-mix(in oklab, currentColor 72%, transparent); }
.guide-list code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }
.guide-note { margin: 0 0 10px; padding: 10px 12px; border-left: 3px solid var(--teacss-accent, #0f766e); background: color-mix(in oklab, var(--teacss-accent, #0f766e) 8%, transparent); font-size: 13px; color: color-mix(in oklab, currentColor 78%, transparent); }
.guide-note code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }
.guide-table { width: 100%; border-collapse: collapse; margin: 0 0 10px; font-size: 12.5px; }
.guide-table th { text-align: left; font-weight: 650; color: color-mix(in oklab, currentColor 82%, transparent); border-bottom: 1px solid color-mix(in oklab, currentColor 14%, transparent); padding: 7px 8px; }
.guide-table td { border-bottom: 1px solid color-mix(in oklab, currentColor 9%, transparent); padding: 7px 8px; vertical-align: top; }
.guide-table code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; white-space: nowrap; }
`;

export function GuidePage({ children }: { children: ReactNode }) {
  return (
    <div className="guide-root">
      <style>{guideStyles}</style>
      {children}
    </div>
  );
}

export const GuideCode = ({ children, language = "auto" }: { children: string; language?: CodeLanguage }) => (
  <pre className="guide-code">
    <code>
      <HighlightedCode code={children} language={language} />
    </code>
  </pre>
);

export function GuideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="guide-card">
      <h3 className="guide-card-title">{title}</h3>
      <p className="guide-card-text">{children}</p>
    </div>
  );
}

export function GuideStep({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="guide-step">
      <div className="guide-num">{n}</div>
      <div>
        <h3 className="guide-h">{title}</h3>
        {children}
      </div>
    </div>
  );
}
