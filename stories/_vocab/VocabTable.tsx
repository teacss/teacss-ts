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
const sans = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const accent = "#7c3aed";
const styles = `
.vt-root { color: var(--color-foreground); border-radius: 12px; padding: 18px 20px 20px; background: color-mix(in oklab, currentColor 3%, transparent); border: 1px solid color-mix(in oklab, currentColor 8%, transparent); }
.vt-head { display: flex; align-items: baseline; gap: 10px; margin: 0 0 14px; font-family: ${sans}; }
.vt-eyebrow { margin: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: color-mix(in oklab, currentColor 50%, transparent); }
.vt-hint { margin: 0; font-size: 12px; color: color-mix(in oklab, currentColor 42%, transparent); }
.vt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(156px, 1fr)); gap: 0 4px; font-family: ${mono}; }
.vt-chip { position: relative; padding: 3px 7px; border-radius: 5px; font-size: 12px; line-height: 1.65; color: color-mix(in oklab, currentColor 72%, transparent); cursor: default; overflow-wrap: anywhere; transition: color .1s ease, background .1s ease; }
.vt-chip:hover { color: ${accent}; background: color-mix(in oklab, ${accent} 9%, transparent); }
.vt-pop { position: absolute; left: 0; top: calc(100% + 2px); z-index: 10; display: none; width: max-content; max-width: min(560px, 80vw); white-space: pre-wrap; line-height: 1.55; font-size: 12.5px; color: var(--color-foreground); background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 14%, transparent); border-radius: 8px; padding: 10px 12px; box-shadow: 0 10px 30px color-mix(in oklab, currentColor 22%, transparent); }
.vt-chip:hover .vt-pop { display: block; }
`;

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  return (
    <div className="vt-root">
      <style>{styles}</style>
      <div className="vt-head">
        <h3 className="vt-eyebrow">Reference</h3>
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
