// Renders a category's generated classes as a two-column grid of class names.
// The emitted CSS for each class is kept out of
// the way and revealed in a popover on hover, so the default view stays a clean,
// dense, scannable index. Mounted beside each standard/<category> demo.

import type { CSSProperties } from "react";
import { HighlightedCode } from "../_shared/CodeHighlight";
import { formatCss } from "./formatCss";

export type VocabRow = {
  class: string;
  css: string;
  role?: "alias";
  kind?: "direct" | "shorthand" | "recipe" | "composer";
  tier?: "stable" | "advanced" | "experimental";
  browserGate?: string;
};

// Theme-aware via currentColor / --color-* so it adapts to light & dark. The
// input class carries the one accent; the emitted rule shows on hover only.
// Plain `vt-*` class names (no colon) are ignored by the TeaCSS scanner.
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const accent = "var(--teacss-accent, #0f766e)";
const styles = `
.vt-root { color: var(--color-foreground); padding: 18px 20px 20px; background: color-mix(in oklab, currentColor 3%, transparent); border: 1px solid color-mix(in oklab, currentColor 8%, transparent); }
.vt-head { display: flex; align-items: baseline; gap: 10px; margin: 0 0 14px; font-family: ${sans}; }
.vt-eyebrow { margin: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: color-mix(in oklab, currentColor 50%, transparent); }
.vt-hint { margin: 0; font-size: 12px; color: color-mix(in oklab, currentColor 42%, transparent); }
.vt-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 4px; font-family: ${mono}; }
.vt-divider { height: 1px; margin: 12px 2px; background: color-mix(in oklab, currentColor 12%, transparent); }
.vt-chip { position: relative; padding: 3px 7px; font-size: 12px; line-height: 1.65; color: color-mix(in oklab, currentColor 72%, transparent); cursor: default; overflow-wrap: anywhere; transition: color .1s ease, background .1s ease; }
.vt-chip:hover { color: ${accent}; background: color-mix(in oklab, ${accent} 9%, transparent); }
/* Fallback (no CSS anchor positioning, e.g. Firefox): a plain chip-relative
   popover below the class. */
.vt-pop { position: absolute; left: 0; top: calc(100% + 2px); z-index: 10; display: none; width: max-content; max-width: min(440px, calc(100vw - 24px)); white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.55; font-size: 12.5px; color: var(--color-foreground); background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 14%, transparent); padding: 10px 12px; box-shadow: 0 10px 30px color-mix(in oklab, currentColor 22%, transparent); }
/* Last-resort fallbacks: pin to the viewport's right edge (below, then above) so
   a popover wider than the room on either side of its chip — which can't be
   solved by flipping — still fits on screen at narrow viewports. */
@position-try --vt-shift { left: auto; right: 12px; top: calc(anchor(bottom) + 2px); bottom: auto; }
@position-try --vt-shift-up { left: auto; right: 12px; bottom: calc(anchor(top) + 2px); top: auto; }
/* With anchor positioning: pin to the chip but make the containing block the
   viewport (position: fixed) so position-try can flip the popover left/above
   when it would leave the viewport — it never forces a horizontal scrollbar. */
@supports (anchor-name: --x) {
  .vt-pop { position: fixed; left: anchor(left); right: auto; top: calc(anchor(bottom) + 2px); bottom: auto; position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block, --vt-shift, --vt-shift-up; }
}
.vt-chip:hover .vt-pop { display: block; }
`;

// anchor-name / position-anchor aren't in React's CSSProperties type yet. Each
// chip gets a unique anchor name so its popover anchors to it (not to the last
// chip on the page) and position-try can flip it to stay in the viewport.
const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;

// A bare vocabulary row has no utility-value separator (for example a variable
// declaration); a prefixed class carries a colon (`box-sizing:border-box`). Anchor names stay
// unique by keying off each row's index in the original list.
const isBare = (cls: string) => !cls.includes(":");

function Chip({ row, anchor }: { row: VocabRow; anchor: string }) {
  return (
    <div className="vt-chip" style={anchorName(anchor)} data-token={row.class}>
      <code>{row.class}</code>
      <div className="vt-pop" style={positionAnchor(anchor)}>
        <code>
          <HighlightedCode code={formatCss(row.class, row.css)} language="css" />
        </code>
      </div>
    </div>
  );
}

export function VocabTable({ rows }: { rows: VocabRow[] }) {
  const items = rows.map((row, i) => ({ row, anchor: `--vt-c${i}` }));
  const prefixed = items.filter((x) => !isBare(x.row.class));
  const bare = items.filter((x) => isBare(x.row.class));
  return (
    <div className="vt-root">
      <style>{styles}</style>
      <div className="vt-head">
        <h3 className="vt-eyebrow">Reference</h3>
        <p className="vt-hint">hover a class for its emitted CSS</p>
      </div>
      <div className="vt-grid">
        {prefixed.map((x) => (
          <Chip key={x.row.class} row={x.row} anchor={x.anchor} />
        ))}
      </div>
      {bare.length > 0 && (
        <>
          {/* Bare values (no prefix) are set off from the prefixed classes. */}
          <div className="vt-divider" />
          <div className="vt-grid">
            {bare.map((x) => (
              <Chip key={x.row.class} row={x.row} anchor={x.anchor} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
