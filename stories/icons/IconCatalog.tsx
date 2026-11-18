import type { IconifyJSON } from "@iconify/types";
import { COPY_LABELS, useCopy } from "@teacss/storybooks/learning";
import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";
import { useMemo, useRef, useState } from "react";
import { collectionEntries, type IconEntry } from "./iconEntries";

export { collectionEntries } from "./iconEntries";

const cellClassName =
  "d:grid pli:center gap:1 w:100% min-w:0 min-h:[56px] p:2x rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover text-color:neutral-950 cursor:pointer appearance:none outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const searchClassName =
  "w:100% min-w:0 min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const controlClassName =
  "min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2 opacity:50@disabled cursor:default@disabled";
const summaryClassName = "m:0 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900";

function IconCell({ entry, token, size, status, onCopy }: { entry: IconEntry; token: string; size: { width: number; height: number }; status: "copied" | "failed" | undefined; onCopy: () => void }) {
  return (
    <li className="d:flex min-w:0">
      <button
        type="button"
        onClick={onCopy}
        title={entry.aliasOf ? `${token} — alias of ${entry.aliasOf}` : token}
        data-icon-cell={entry.name}
        className={`${cellClassName} ${status === "failed" ? "bg-color:failure-200" : status === "copied" ? "bg-color:primary-200" : "bg-color:neutral-200 bg-color:neutral-300@hover"}`}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${size.width} ${size.height}`}
          width="24"
          height={(24 * size.height) / size.width}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: bodies come only from the locked local Iconify collection.
          dangerouslySetInnerHTML={{ __html: entry.body }}
        />
        <span className="max-w:100% font-size:1x line-height:2x text-color:neutral-900 text-truncate">
          {status ? (
            COPY_LABELS[status]
          ) : (
            <>
              <span className="sr-only">Copy </span>
              {entry.name}
            </>
          )}
        </span>
      </button>
    </li>
  );
}

type CatalogProps = { collection: IconifyJSON; prefix: string; title: string; intro: React.ReactNode };

export function IconCatalog({ collection, prefix, title, intro }: CatalogProps) {
  const entries = useMemo(() => collectionEntries(collection), [collection]);
  const size = { width: collection.width ?? 24, height: collection.height ?? 24 };
  const [query, setQuery] = useState("");
  const [copied, copy] = useCopy();
  const search = useRef<HTMLInputElement>(null);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? entries.filter((entry) => entry.name.includes(needle)) : entries;
  }, [entries, query]);
  const clear = () => {
    setQuery("");
    search.current?.focus();
  };
  return (
    <section className="d:grid gap:6 min-w:0">
      <PropertyIntro title={title} intro={intro} />
      <div className="d:grid gap:5x w:100%" data-icon-catalog={prefix}>
        <section aria-label="Icon search" className="d:grid gap:3 p:4 rd:4x bg-color:neutral-100">
          <div className="d:flex flex-wrap:wrap ali:end gap:3x">
            <label className="d:grid gap:1 flex:1 min-w:[min(240px,100%)] font-size:1x line-height:2x font-weight:6x text-color:neutral-950">
              Search icons
              <input ref={search} type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search by name…" aria-label={`Search icons in ${title}`} className={searchClassName} />
            </label>
            <button type="button" onClick={clear} disabled={!query} className={controlClassName}>
              Clear search
            </button>
          </div>
          <div className="d:flex flex-wrap:wrap ali:center juc:space-between gap:2x">
            <p className={summaryClassName}>Click an icon to copy its class.</p>
            <p className="m:0 label-1x font-variant-numeric:tabular-nums text-color:neutral-950" aria-live="polite" aria-atomic="true">
              {visible.length === entries.length ? `${entries.length} icons` : `${visible.length} of ${entries.length} icons`}
            </p>
          </div>
        </section>
        <p className="sr-only" role="status">
          {copied.status === "idle" ? "" : `${COPY_LABELS[copied.status]}: ${copied.text}`}
        </p>
        {visible.length === 0 ? (
          <div className="d:grid jui:center gap:3x p-block:10x p-inline:4x border-width:1 border-style:dashed border-color:neutral-500 rd:4x text-align:center">
            <p className="m:0 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x text-color:neutral-950">No matching icons</p>
            <p className={summaryClassName}>No icon name contains “{query.trim()}”. Try a shorter name or clear the search.</p>
            <button type="button" onClick={clear} className={controlClassName}>
              Show all icons
            </button>
          </div>
        ) : (
          <ul className="d:grid gap:2x p:0 m:0 list-style-type:none grid-columns:[repeat(auto-fill,minmax(6.5rem,1fr))]" aria-label={`${title} icons`}>
            {visible.map((entry) => {
              const token = `${prefix}-${entry.name}`;
              return <IconCell key={entry.name} entry={entry} token={token} size={size} status={copied.status !== "idle" && copied.text === token ? copied.status : undefined} onCopy={() => copy(token)} />;
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
