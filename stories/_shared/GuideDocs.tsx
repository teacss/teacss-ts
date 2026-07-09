// Shared primitives for beginner guide-style Storybook pages.
// Class names use the guide-* prefix (no colon), so the TeaCSS scanner ignores
// the Storybook chrome while code samples stay plain text.

import type { ReactNode } from "react";
import { type CodeLanguage, HighlightedCode } from "./CodeHighlight";

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";

export const cssEntryExample = ["/* index.css or src/index.css */", '@preset "' + presetPackage + '";   /* required */', '@source "' + sourceGlob + '";       /* scanned files */', "@custom {", "  --color-brand-500: #0f766e;", "}", "@teacss;                             /* generated utilities */"].join("\n");

export const packageEntryExample = `{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}`;

export const minimalCssEntryExample = ["/* index.css */", '@preset "' + presetPackage + '";', '@source "' + sourceGlob + '";', "@teacss;"].join("\n");

export const guideStyles = `
.guide-root {
  --guide-muted: color-mix(in oklab, currentColor 62%, transparent);
  --guide-soft: color-mix(in oklab, currentColor 4%, transparent);
  --guide-line: color-mix(in oklab, currentColor 12%, transparent);
  --guide-line-strong: color-mix(in oklab, currentColor 18%, transparent);
  --guide-chip: color-mix(in oklab, currentColor 8%, transparent);
  --guide-accent: var(--teacss-accent, #0f766e);
  font-family: ${sans};
  color: var(--color-foreground);
  max-width: 1040px;
  line-height: 1.6;
}
.guide-root * { box-sizing: border-box; }
.guide-root code { font-family: ${mono}; }
.guide-header { display: grid; gap: 12px; padding: 0 0 22px; border-bottom: 1px solid var(--guide-line-strong); }
.guide-eyebrow { margin: 0; font-family: ${mono}; font-size: 12px; font-weight: 650; color: var(--guide-accent); }
.guide-title { margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 0; line-height: 1.18; }
.guide-lead { margin: 0; font-size: 14px; color: var(--guide-muted); max-width: 75ch; }
.guide-link { color: var(--guide-accent); text-decoration-thickness: 1px; text-underline-offset: 2px; }
.guide-lead code,
.guide-p code,
.guide-list code,
.guide-note code,
.guide-card-text code,
.guide-table code,
.guide-choice-copy code {
  font-family: ${mono};
  font-size: 12px;
  background: var(--guide-chip);
  padding: 1px 5px;
  white-space: nowrap;
}
.guide-strong { color: var(--color-foreground); font-weight: 650; }
.guide-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 2px; }
.guide-summary-item { min-width: 0; border: 1px solid var(--guide-line); border-top: 3px solid var(--guide-accent); background: var(--guide-soft); padding: 11px 12px; }
.guide-summary-item:nth-child(2) { border-top-color: #2563eb; }
.guide-summary-item:nth-child(3) { border-top-color: #b45309; }
.guide-summary-item:nth-child(4) { border-top-color: #be123c; }
.guide-summary-label { display: block; margin: 0 0 2px; font-family: ${mono}; font-size: 11px; font-weight: 650; color: var(--guide-muted); }
.guide-summary-value { display: block; margin: 0; font-size: 13px; font-weight: 700; color: var(--color-foreground); }
.guide-summary-copy { margin: 3px 0 0; font-size: 12px; line-height: 1.45; color: var(--guide-muted); }

.guide-step { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 0 16px; padding: 22px 0; border-top: 1px solid var(--guide-line); }
.guide-header + .guide-step { border-top: 0; }
.guide-num { width: 30px; height: 30px; display: grid; place-items: center; font-family: ${mono}; font-size: 13px; font-weight: 700; color: var(--color-background); background: var(--color-foreground); }
.guide-step-body { min-width: 0; display: grid; gap: 10px; }
.guide-h { margin: 1px 0 0; font-size: 17px; font-weight: 700; letter-spacing: 0; line-height: 1.35; }
.guide-p { margin: 0; font-size: 13.5px; color: color-mix(in oklab, currentColor 74%, transparent); max-width: 78ch; }
.guide-section-label { margin: 4px 0 0; font-family: ${mono}; font-size: 11.5px; font-weight: 650; color: var(--guide-muted); }

.guide-code { font-family: ${mono}; font-size: 12.5px; line-height: 1.65; background: #2d2a2e; color: #e7e4e8; padding: 13px 15px; margin: 0; overflow-x: auto; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); white-space: pre; max-width: 100%; }
.guide-code code { font-family: inherit; }

.guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin: 0; }
.guide-card { border: 1px solid var(--guide-line); padding: 12px; background: var(--guide-soft); min-width: 0; }
.guide-card-title { margin: 0 0 5px; font-size: 13px; font-weight: 700; letter-spacing: 0; }
.guide-card-text { margin: 0; font-size: 12.5px; color: color-mix(in oklab, currentColor 66%, transparent); }
.guide-choice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.guide-choice { display: grid; align-content: start; gap: 9px; min-width: 0; border: 1px solid var(--guide-line); background: color-mix(in oklab, currentColor 2.5%, transparent); padding: 13px; }
.guide-choice-title { margin: 0; font-size: 13px; font-weight: 700; }
.guide-choice-copy { margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--guide-muted); }
.guide-split { display: grid; grid-template-columns: minmax(220px, 0.82fr) minmax(300px, 1.18fr); gap: 16px; align-items: start; }
.guide-stack { display: grid; gap: 10px; min-width: 0; }
.guide-flow { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.guide-flow li { display: flex; align-items: center; min-height: 28px; padding: 4px 9px; border: 1px solid var(--guide-line); background: var(--guide-soft); font-size: 12.5px; font-weight: 650; }
.guide-list { margin: 0; padding-left: 18px; display: grid; gap: 5px; font-size: 13px; color: color-mix(in oklab, currentColor 72%, transparent); }
.guide-note { margin: 0; padding: 10px 12px; border-left: 3px solid var(--guide-accent); background: color-mix(in oklab, var(--guide-accent) 8%, transparent); font-size: 13px; color: color-mix(in oklab, currentColor 78%, transparent); }
.guide-table { width: 100%; border-collapse: collapse; margin: 0; font-size: 12.5px; }
.guide-table th { text-align: left; font-weight: 700; color: color-mix(in oklab, currentColor 82%, transparent); border-bottom: 1px solid var(--guide-line-strong); padding: 7px 8px; }
.guide-table td { border-bottom: 1px solid color-mix(in oklab, currentColor 9%, transparent); padding: 7px 8px; vertical-align: top; }
@media (max-width: 860px) {
  .guide-summary,
  .guide-choice-grid,
  .guide-split { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  .guide-title { font-size: 24px; }
  .guide-step { grid-template-columns: minmax(0, 1fr); gap: 9px; }
  .guide-num { width: 28px; height: 28px; }
}
`;

export function GuidePage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `guide-root ${className}` : "guide-root"}>
      <style>{guideStyles}</style>
      {children}
    </div>
  );
}

export function GuideW3cLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a className="guide-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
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
      <div className="guide-step-body">
        <h3 className="guide-h">{title}</h3>
        {children}
      </div>
    </div>
  );
}
