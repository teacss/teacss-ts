import type { ReactElement, ReactNode } from "react";

export interface VariantGridRow {
  /** Section heading: a variant axis, "state", or a composition label. */
  label: string;
  specimens: ReactNode[];
  /** Stack specimens vertically instead of wrapping them in a row. */
  stacked?: boolean;
}

export interface VariantGridProps {
  rows: VariantGridRow[];
  /** Accessible page title for the isolated story canvas. */
  title?: string;
}

/** One labeled section per variant, state, or composition row. */
export function VariantGrid({ rows, title = "Shortcut specimens" }: VariantGridProps): ReactElement {
  return (
    <div className="d:flex flex-direction:column gap:8 align-items:stretch">
      <h1 className="story-visually-hidden">{title}</h1>
      {rows.map((row) => (
        <section className="d:flex flex-direction:column gap:3 min-w:0" key={row.label}>
          <h2 className="d:flex align-items:center gap:2.5 m:0 min-w:0 font-size:2x font-weight:6x line-height:[1.4] text-color:$color-foreground">
            {row.label}
            <span aria-hidden="true" className="flex:1 border-t-width:1 border-color:$color-border" />
          </h2>
          <div className={row.stacked ? "d:flex flex-direction:column gap:5 align-items:stretch min-w:0" : "d:flex flex-wrap:wrap gap:5 align-items:start min-w:0"}>{row.specimens}</div>
        </section>
      ))}
    </div>
  );
}
