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
  /** Content above the specimens, supplied by the story's private learning adapter: the class table and one active example. */
  workbench?: ReactNode;
}

/** One labeled section per variant, state, or composition row. */
export function VariantGrid({ rows, title, workbench }: VariantGridProps): ReactElement {
  const page = useSiteContext();
  const pageTitle = title ?? page?.name ?? "Shortcut specimens";
  return (
    <div className="d:flex flex-direction:column gap:4 ali:stretch min-w:0">
      <header className="d:grid gap:4 p-n:4 border-n-width:1 border-color:neutral-500">
        <h1 className="m:0 heading-6x text-color:neutral-950 overflow-wrap:anywhere">{pageTitle}</h1>
        <p className="m:0 max-w:[34em] prose-3x prose-2x@sm text-color:neutral-900">Explore the structure, variations, and compositions. Official provides the shape; Standard utilities make it yours.</p>
        <div className="d:flex flex-wrap:wrap gap:3 ali:center label-1x text-color:neutral-900">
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
          <h2 data-doc-heading="" className="d:flex ali:center gap:4 m:0 min-w:0 heading-3x text-color:neutral-950 overflow-wrap:anywhere">
            {row.label}
            <span aria-hidden="true" className="flex:1 border-u-width:1 border-color:neutral-500" />
          </h2>
          <div className={row.stacked ? "d:flex flex-direction:column gap:4 ali:stretch min-w:0" : "d:flex flex-wrap:wrap gap:4 ali:start min-w:0"}>{row.specimens}</div>
        </section>
      ))}
    </div>
  );
}
