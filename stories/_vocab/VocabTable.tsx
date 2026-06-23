// Renders a category's generated classes as a multi-column grid of class names
// that fills the available width. The emitted CSS for each class is kept out of
// the way and revealed in a popover on hover, so the default view stays a clean,
// dense, scannable index. Mounted beside each rules/<category> demo.

import { formatCss } from "./formatCss";

export type VocabRow = { class: string; css: string };

// Theme-aware via currentColor / --color-* so it adapts to light & dark. The
// input class carries the one accent; the emitted rule shows on hover only.
// Plain `vt-*` class names (no colon) are ignored by the TeaCSS scanner.
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const styles = `
.vt-root { color: var(--color-foreground); }
.vt-head { display: flex; align-items: baseline; gap: 8px; margin: 0 0 12px; padding: 0 2px 12px; border-bottom: 1px solid color-mix(in oklab, currentColor 10%, transparent); font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
.vt-title { margin: 0; font-size: 13px; font-weight: 600; color: var(--color-foreground); }
.vt-hint { margin: 0; font-size: 12px; color: color-mix(in oklab, currentColor 45%, transparent); }
.vt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 1px 6px; font-family: ${mono}; }
.vt-chip { position: relative; padding: 4px 8px; border-radius: 6px; font-size: 12.5px; line-height: 1.5; color: #7c3aed; cursor: default; overflow-wrap: anywhere; }
.vt-chip:hover { background: color-mix(in oklab, currentColor 5%, transparent); }
.vt-pop { position: absolute; left: 0; top: calc(100% - 1px); z-index: 10; display: none; width: max-content; max-width: min(560px, 80vw); white-space: pre-wrap; line-height: 1.5; font-size: 12.5px; color: var(--color-foreground); background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 16%, transparent); border-radius: 8px; padding: 10px 12px; box-shadow: 0 8px 28px color-mix(in oklab, currentColor 20%, transparent); }
.vt-chip:hover .vt-pop { display: block; }
`;

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <div className="vt-root">
      <style>{styles}</style>
      <div className="vt-head">
        <h3 className="vt-title">Quick reference</h3>
        <p className="vt-hint">hover a class for its emitted CSS</p>
      </div>
      <div className="vt-grid">
        {rows.map((r) => (
          <div className="vt-chip" key={r.class}>
            <code>{r.class}</code>
            <div className="vt-pop">
              <code>{formatCss(r.class, r.css)}</code>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
