// Renders a category's generated classes as a compact list. The emitted CSS for
// each class is kept out of the way and revealed in a popover on hover, so the
// default view stays a clean, scannable column of class names.
// Mounted beside each rules/<category> demo on the property page.

import { formatCss } from "./formatCss";

export type VocabRow = { class: string; css: string };

// Theme-aware via currentColor / --color-* so it adapts to light & dark. The
// input class carries the one accent; the emitted rule shows on hover only.
// Plain `vt-*` class names (no colon) are ignored by the TeaCSS scanner.
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const styles = `
.vt-root { color: var(--color-foreground); font-family: ${mono}; }
.vt-caption { margin: 0 0 6px; padding: 0 8px; font-size: 11px; letter-spacing: 0.04em; color: color-mix(in oklab, currentColor 45%, transparent); }
.vt-row { position: relative; display: flex; align-items: center; gap: 16px; min-height: 30px; padding: 4px 8px; border-bottom: 1px solid color-mix(in oklab, currentColor 9%, transparent); font-size: 12.5px; }
.vt-row:hover { background: color-mix(in oklab, currentColor 4%, transparent); }
.vt-class { color: #7c3aed; }
.vt-hint { margin-left: auto; color: color-mix(in oklab, currentColor 28%, transparent); font-size: 12px; }
.vt-pop { position: absolute; left: 8px; top: calc(100% - 1px); z-index: 10; display: none; max-width: 560px; white-space: pre-wrap; line-height: 1.5; font-size: 12.5px; background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 16%, transparent); border-radius: 8px; padding: 10px 12px; box-shadow: 0 8px 28px color-mix(in oklab, currentColor 20%, transparent); }
.vt-row:hover .vt-pop { display: block; }
.vt-row:hover .vt-hint { color: #7c3aed; }
`;

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <div className="vt-root">
      <style>{styles}</style>
      <p className="vt-caption">Hover a class for its emitted CSS</p>
      <div>
        {rows.map((r) => (
          <div className="vt-row" key={r.class}>
            <code className="vt-class">{r.class}</code>
            <span className="vt-hint" aria-hidden="true">{"{…}"}</span>
            <div className="vt-pop">
              <code>{formatCss(r.class, r.css)}</code>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
