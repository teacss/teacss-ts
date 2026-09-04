import type { IconifyJSON } from "@iconify/types";
import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import { useMemo, useState } from "react";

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
  "d:grid place-items:center p:2x rd:2x border-width:1 border-color:transparent bg-color:transparent text-color:inherit cursor:pointer appearance:none border-color:[color-mix(in_oklab,currentColor_16%,transparent)]@hover bg-color:[color-mix(in_oklab,currentColor_6%,transparent)]@hover outline-width:2@focus-visible outline-offset:1 outline-color:$teacss-accent";

function IconCell({ entry, token, size, copied, onCopy }: { entry: IconEntry; token: string; size: { width: number; height: number }; copied: boolean; onCopy: (token: string) => void }) {
  // The class name lives in the tooltip and the accessible name rather than a
  // visible label, so the grid stays dense; clicking copies it.
  const hint = entry.aliasOf ? `${token} — alias of ${entry.aliasOf}` : token;
  return (
    <li className="d:contents">
      <button type="button" onClick={() => onCopy(token)} title={copied ? `${token} — copied` : hint} aria-label={hint} data-icon-cell={entry.name} className={cellClassName}>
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

const searchClassName = "w:100% max-w:[320px] p-y:2x p-x:3x rd:2x border-width:1 border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:transparent text-color:inherit font-size:[13px]";
const gridClassName = "d:grid gap:1x p:0 m:0 list-style-type:none grid-columns:[repeat(auto-fill,minmax(44px,1fr))]";
const summaryClassName = "font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";

export function IconCatalog({ collection, prefix, title, intro }: { collection: IconifyJSON; prefix: string; title: string; intro: React.ReactNode }) {
  const entries = useMemo(() => collectionEntries(collection), [collection]);
  const size = { width: collection.width ?? 24, height: collection.height ?? 24 };
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | undefined>();

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? entries.filter((entry) => entry.name.includes(needle)) : entries;
  }, [entries, query]);

  const copy = (token: string) => {
    setCopied(token);
    void navigator.clipboard?.writeText(token).catch(() => undefined);
  };

  return (
    <DemoCanvas title={title} intro={intro} examplesNote="Every icon in the set. Hover one for its class name, click to copy it.">
      <div className="d:flex flex-direction:column gap:4x w:100%">
        <div className="d:flex flex-wrap:wrap align-items:center gap:3x">
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Filter ${entries.length} icons`} aria-label={`Filter ${prefix} icons`} className={searchClassName} />
          <span className={summaryClassName} aria-live="polite">
            {copied ? `Copied ${copied}` : visible.length === entries.length ? `${entries.length} icons` : `${visible.length} of ${entries.length} icons`}
          </span>
        </div>
        {visible.length === 0 ? (
          <p className={summaryClassName}>No icon name contains “{query.trim()}”.</p>
        ) : (
          <ul className={gridClassName}>
            {visible.map((entry) => (
              <IconCell key={entry.name} entry={entry} token={`${prefix}-${entry.name}`} size={size} copied={copied === `${prefix}-${entry.name}`} onCopy={copy} />
            ))}
          </ul>
        )}
      </div>
    </DemoCanvas>
  );
}
