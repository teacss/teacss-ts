// bases/Syntax — the editor token-highlighting design, rendered from the real
// language-service tokenizer output (segments.generated.json, produced by
// scripts/gen-syntax.mjs). Each example is decomposed into its grammatical parts
// and colored by role, matching the TeaCSS VS Code extension's dark palette.
// `syn-*` class names carry no colon, so the TeaCSS scanner ignores them.

import type { CSSProperties, ReactNode } from "react";
import data from "./segments.generated.json";

type Role = "property" | "value" | "bare" | "condition" | "separator" | "combinator" | "important" | "variable" | "bracket" | "group";
type Token = { text: string; segments: { text: string; role: Role }[] };
type Section = { label: string; tokens: Token[] };

// The extension's dark-theme palette (soft, color-blind-tuned). One color per role.
const COLOR: Record<Role, string> = {
  property: "#afcef6",
  value: "#9d7ed6",
  bare: "#be87c8",
  condition: "#67c7c9",
  separator: "#f390b3",
  combinator: "#bdbdc2",
  important: "#dfae5e",
  variable: "#9a93b8",
  bracket: "#c5b698",
  group: "#a1a1a7",
};

const LEGEND: [Role, string][] = [
  ["property", "property"],
  ["value", "value"],
  ["bare", "bare value"],
  ["condition", "condition"],
  ["separator", ": @ separator"],
  ["combinator", ". # > _ + ~ combinator"],
  ["important", "! important"],
  ["variable", "$ variable"],
  ["bracket", "[ ] _ arbitrary"],
  ["group", "{ } ; group"],
];

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

const styles = `
.syn-root { font-family: ${sans}; color: var(--color-foreground); max-width: 920px; }
.syn-head { display: grid; gap: 6px; margin: 0 0 14px; }
.syn-title { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
.syn-sub { margin: 0; font-size: 13px; line-height: 1.6; color: color-mix(in oklab, currentColor 56%, transparent); max-width: 70ch; }
.syn-legend { display: flex; flex-wrap: wrap; gap: 8px 14px; font-family: ${mono}; font-size: 11.5px; margin: 0 0 12px; }
.syn-key { display: flex; align-items: center; gap: 7px; color: color-mix(in oklab, currentColor 60%, transparent); }
.syn-swatch { width: 11px; height: 11px; border-radius: 3px; }
.syn-panel { background: #2d2a2e; border-radius: 12px; padding: 2px 18px 14px; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); }
.syn-sec { display: grid; gap: 7px; padding: 11px 0; border-top: 1px solid #3a373b; }
.syn-sec:first-child { border-top: 0; }
.syn-label { font-family: ${sans}; font-size: 11px; color: #939293; }
.syn-count { color: #6a686b; }
.syn-row { display: flex; flex-wrap: wrap; gap: 6px 18px; font-family: ${mono}; font-size: 12.5px; line-height: 1.5; }
.syn-tok { white-space: nowrap; }
`;

function Chip({ token }: { token: Token }): ReactNode {
  return (
    <span className="syn-tok">
      {token.segments.map((seg, i) => (
        <span key={i} style={{ color: COLOR[seg.role] }}>
          {seg.text}
        </span>
      ))}
    </span>
  );
}

export function SyntaxReference(): ReactNode {
  const sections = data as Section[];
  const total = sections.reduce((n, s) => n + s.tokens.length, 0);
  const wrap: CSSProperties = { display: "grid", gap: 4 };
  return (
    <div className="syn-root">
      <style>{styles}</style>
      <header className="syn-head">
        <h2 className="syn-title">Syntax</h2>
        <p className="syn-sub">
          How the TeaCSS editor extension colors a utility. Every token is split into its grammatical parts — property, value, conditions, and the punctuation that joins them — and tinted by role from one soft, color-blind-tuned palette. {total} examples across {sections.length} groups, decomposed by the real
          language-service tokenizer.
        </p>
      </header>
      <div className="syn-legend">
        {LEGEND.map(([role, label]) => (
          <span className="syn-key" key={role}>
            <span className="syn-swatch" style={{ background: COLOR[role] }} />
            {label}
          </span>
        ))}
      </div>
      <div className="syn-panel" style={wrap}>
        {sections.map((sec) => (
          <section className="syn-sec" key={sec.label}>
            <div className="syn-label">
              {sec.label} <span className="syn-count">· {sec.tokens.length}</span>
            </div>
            <div className="syn-row">
              {sec.tokens.map((tok) => (
                <Chip token={tok} key={tok.text} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
