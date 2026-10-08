import type { ReactElement, ReactNode } from "react";
import { useSiteContext } from "./site/context";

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
  /** One active example, supplied by the story's private learning adapter. */
  workbench?: ReactNode;
}

/** One labeled section per variant, state, or composition row. */
export function VariantGrid({ rows, title, workbench }: VariantGridProps): ReactElement {
  const page = useSiteContext();
  const pageTitle = title ?? page?.name ?? "Shortcut specimens";
  return (
    <div className="d:flex flex-direction:column gap:8 align-items:stretch">
      <header className="d:grid gap:4 p-b:7 border-b-width:1 border-color:neutral-400">
        <h1 className="m:0 font-size:[34px] font-size:[28px]@max-[620px] font-weight:7x line-height:[1.2] letter-spacing:[-0.025em] text-color:neutral-950">{pageTitle}</h1>
        <p className="m:0 max-w:[65ch] font-size:3x line-height:[1.7] text-color:neutral-900">Explore the structure, variations, and compositions. Official provides the shape; Standard utilities make it yours.</p>
        <div className="d:flex flex-wrap:wrap gap:3 align-items:center font-size:1x text-color:neutral-900">
          <code className="p-y:1 p-x:2 rd:2x bg-color:neutral-150 font-family:mono text-color:neutral-950">@presets "standard,official";</code>
          <span>
            {rows.length} example {rows.length === 1 ? "group" : "groups"}
          </span>
          <span>Live preview + copyable markup</span>
        </div>
      </header>
      {workbench}
      {rows.map((row) => (
        <section className="d:flex flex-direction:column gap:5 min-w:0" key={row.label}>
          <h2 data-doc-heading="" className="d:flex align-items:center gap:4 m:0 min-w:0 font-size:4x font-weight:6x line-height:[1.4] text-color:neutral-950">
            {row.label}
            <span aria-hidden="true" className="flex:1 border-t-width:1 border-color:neutral-400" />
          </h2>
          <div className={row.stacked ? "d:flex flex-direction:column gap:5 align-items:stretch min-w:0" : "d:flex flex-wrap:wrap gap:5 align-items:start min-w:0"}>{row.specimens}</div>
        </section>
      ))}
    </div>
  );
}
