import type { IconifyJSON } from "@iconify/types";
import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import { useMemo, useRef, useState } from "react";
import { copyIconClass } from "./copyIconClass";

export interface IconEntry {
  /** Icon id within the collection, as written after the collection prefix. */
  name: string;
  /** Raw SVG markup for the icon body. */
  body: string;
  /** The id this entry is an alias of, when it is one. */
  aliasOf?: string;
}

/**
 * Flatten an Iconify dataset into the catalog's cells: every icon, then every
 * alias resolved to the body it points at. Hidden icons are deprecated
 * spellings the set keeps for compatibility and are left out.
 */
export function collectionEntries(collection: IconifyJSON): IconEntry[] {
  const entries: IconEntry[] = [];
  for (const [name, icon] of Object.entries(collection.icons)) {
    if ((icon as { hidden?: boolean }).hidden) continue;
    entries.push({ name, body: icon.body });
  }
  for (const [name, alias] of Object.entries(collection.aliases ?? {})) {
    const parent = collection.icons[alias.parent];
    if (!parent || (parent as { hidden?: boolean }).hidden) continue;
    entries.push({ name, body: parent.body, aliasOf: alias.parent });
  }
  return entries.sort((left, right) => left.name.localeCompare(right.name));
}

const cellClassName =
  "d:grid place-items:center min-h:[56px] p:3x rd:2x border-width:1 border-style:solid text-color:neutral-950 cursor:pointer appearance:none border-color:neutral-600@hover bg-color:neutral-200@hover outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:primary-900@focus-visible outline-offset:2";

function IconCell({ entry, token, size, copied, onCopy }: { entry: IconEntry; token: string; size: { width: number; height: number }; copied: boolean; onCopy: (token: string) => void }) {
  // The class name lives in the tooltip and the accessible name rather than a
  // visible label, so the grid stays dense; clicking copies it.
  const hint = entry.aliasOf ? `${token} — alias of ${entry.aliasOf}` : token;
  return (
    <li className="d:contents">
      <button
        type="button"
        onClick={() => onCopy(token)}
        title={copied ? `${token} — copied` : hint}
        aria-label={hint}
        data-icon-cell={entry.name}
        data-copied={copied || undefined}
        className={`${cellClassName} ${copied ? "border-color:primary-900 bg-color:primary-150" : "border-color:neutral-300 bg-color:neutral-100"}`}
      >
        {/* Drawn from the same dataset the preset bundles: emitting ~2000
            utilities into this page would embed as many SVG data URIs. */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${size.width} ${size.height}`}
          width="24"
          height={(24 * size.height) / size.width}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: icon bodies come from the bundled Iconify datasets, not user input.
          dangerouslySetInnerHTML={{ __html: entry.body }}
        />
      </button>
    </li>
  );
}

const searchClassName = "w:100% min-w:0 min-h:[42px] p-y:2x p-x:3x rd:2x border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 font-size:[14px] outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:primary-900@focus-visible outline-offset:2";
const gridClassName = "d:grid gap:2x p:0 m:0 list-style-type:none grid-columns:[repeat(auto-fill,minmax(52px,1fr))]";
const summaryClassName = "m:0 font-size:[13px] line-height:[1.5] text-color:neutral-900";
const clearClassName =
  "min-h:[42px] p-x:3x rd:2x border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 font-size:[13px] cursor:pointer bg-color:neutral-200@hover opacity:50@disabled cursor:default@disabled outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:primary-900@focus-visible outline-offset:2";

type CopyFeedback = { token: string; status: "copying" | "copied" | "failed" };

export function IconCatalog({ collection, prefix, title, intro }: { collection: IconifyJSON; prefix: string; title: string; intro: React.ReactNode }) {
  const entries = useMemo(() => collectionEntries(collection), [collection]);
  const size = { width: collection.width ?? 24, height: collection.height ?? 24 };
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<CopyFeedback | null>(null);
  const copyRequest = useRef(0);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? entries.filter((entry) => entry.name.includes(needle)) : entries;
  }, [entries, query]);

  const copy = async (token: string) => {
    const request = ++copyRequest.current;
    setFeedback({ token, status: "copying" });
    const succeeded = await copyIconClass(token, navigator.clipboard);
    if (request === copyRequest.current) setFeedback({ token, status: succeeded ? "copied" : "failed" });
  };

  return (
    <DemoCanvas title={title} intro={intro} inlineExamples>
      <div className="d:grid gap:5x w:100%" data-icon-catalog={prefix}>
        <section aria-label="Icon search and copy tools" className="d:grid gap:3x p:4x rd:3x border-width:1 border-style:solid border-color:neutral-400 bg-color:neutral-150">
          <div className="d:flex flex-wrap:wrap align-items:end gap:3x">
            <label className="d:grid gap:2x flex:1 min-w:[min(240px,100%)] font-size:[13px] font-weight:6x text-color:neutral-950">
              Search icons
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name…" aria-label={`Search icons in ${title}`} className={searchClassName} />
            </label>
            <button type="button" onClick={() => setQuery("")} disabled={!query} className={clearClassName}>
              Clear search
            </button>
          </div>
          <div className="d:flex flex-wrap:wrap align-items:center justify-content:space-between gap:2x">
            <p className={summaryClassName}>Hover to see a class. Click or press Enter to copy it.</p>
            <p className="m:0 font-family:mono font-size:[12px] text-color:neutral-950" aria-live="polite" aria-atomic="true">
              {visible.length === entries.length ? `${entries.length} icons` : `${visible.length} of ${entries.length} icons`}
            </p>
          </div>
        </section>
        <div className="d:grid gap:2x min-w:0">
          <p role="status" aria-atomic="true" className={`${summaryClassName} min-h:[20px] overflow-wrap:anywhere`}>
            {feedback?.status === "copied" ? `Copied ${feedback.token}` : feedback?.status === "copying" ? `Copying ${feedback.token}…` : feedback?.status === "failed" ? "Could not copy. Select the class below and copy it manually." : "Choose any icon to copy its TeaCSS class."}
          </p>
          {feedback?.status === "failed" ? <input type="text" readOnly value={feedback.token} aria-label="Icon class to copy manually" onFocus={(event) => event.currentTarget.select()} className={`${searchClassName} font-family:mono`} /> : null}
        </div>
        {visible.length === 0 ? (
          <div className="d:grid justify-items:center gap:3x p-y:10x p-x:4x border-width:1 border-style:dashed border-color:neutral-500 rd:3x text-align:center">
            <p className="m:0 font-size:[16px] font-weight:6x text-color:neutral-950">No matching icons</p>
            <p className={summaryClassName}>No icon name contains “{query.trim()}”. Try a shorter name or clear the search.</p>
            <button type="button" onClick={() => setQuery("")} className={clearClassName}>
              Show all icons
            </button>
          </div>
        ) : (
          <ul className={gridClassName} aria-label={`${title} icons`}>
            {visible.map((entry) => (
              <IconCell key={entry.name} entry={entry} token={`${prefix}-${entry.name}`} size={size} copied={feedback?.status === "copied" && feedback.token === `${prefix}-${entry.name}`} onCopy={copy} />
            ))}
          </ul>
        )}
      </div>
    </DemoCanvas>
  );
}
