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
    <div className="d:flex flex-direction:column gap:4 ali:stretch min-w:0">
      <header className="d:grid gap:4 p-n:4 border-n-width:1 border-color:neutral-500">
        <h1 className="m:0 font-size:5x font-weight:6x line-height:4x letter-spacing:0 text-color:neutral-950 overflow-wrap:anywhere">{pageTitle}</h1>
        <p className="m:0 max-w:[65ch] font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900">Explore the structure, variations, and compositions. Official provides the shape; Standard utilities make it yours.</p>
        <div className="d:flex flex-wrap:wrap gap:3 ali:center font-size:1x line-height:2x text-color:neutral-900">
          <code className="p-block:1 p-inline:2 rd:1x bg-color:neutral-100 font-family:mono text-color:neutral-950 overflow-wrap:anywhere">@presets "standard,icons,official";</code>
          <span>
            {rows.length} example {rows.length === 1 ? "group" : "groups"}
          </span>
          <span>Live preview + copyable markup</span>
        </div>
      </header>
      {workbench}
      {rows.map((row) => (
        <section className="d:flex flex-direction:column gap:4 min-w:0" key={row.label}>
          <h2 data-doc-heading="" className="d:flex ali:center gap:4 m:0 min-w:0 font-size:3x font-weight:6x line-height:[calc(var(--spacing)*5.5)] text-color:neutral-950 overflow-wrap:anywhere">
            {row.label}
            <span aria-hidden="true" className="flex:1 border-u-width:1 border-color:neutral-500" />
          </h2>
          <div className={row.stacked ? "d:flex flex-direction:column gap:4 ali:stretch min-w:0" : "d:flex flex-wrap:wrap gap:4 ali:start min-w:0"}>{row.specimens}</div>
        </section>
      ))}
    </div>
  );
}
