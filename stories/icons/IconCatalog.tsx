import type { IconifyJSON } from "@iconify/types";
import { CodePanel, CopyButton, LearningSession, learningShareUrl, useLearning } from "@teacss/storybooks/learning";
import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";
import { useEffect, useMemo, useRef, useState } from "react";
import { collectionEntries, type IconEntry } from "./iconEntries";
import { iconLearning, iconUsageCode } from "./iconLearning";
import { loadIconRule } from "./rules.generated/loader.generated";

export { collectionEntries } from "./iconEntries";

const cellClassName = "d:grid pli:center min-h:[56px] p:3x rd:2x border-width:1 border-style:solid text-color:neutral-950 cursor:pointer appearance:none border-color:neutral-700@hover outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const searchClassName =
  "w:100% min-w:0 min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2";
const controlClassName =
  "min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-family:sans font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-width:2@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible outline-offset:2 opacity:50@disabled cursor:default@disabled bg-color:primary-200@aria-pressed bg-color:primary-300@aria-pressed@hover border-color:primary-900@aria-pressed font-weight:6x@aria-pressed";
const summaryClassName = "m:0 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm text-color:neutral-900";

function IconCell({ entry, token, size, selected, onSelect }: { entry: IconEntry; token: string; size: { width: number; height: number }; selected: boolean; onSelect: () => void }) {
  const hint = entry.aliasOf ? `${token} — alias of ${entry.aliasOf}` : token;
  return (
    <li className="d:contents">
      <button
        type="button"
        onClick={onSelect}
        title={hint}
        aria-label={hint}
        aria-pressed={selected}
        data-icon-cell={entry.name}
        className={`${cellClassName} ${selected ? "border-color:neutral-600 bg-color:primary-200 bg-color:primary-300@hover" : "border-color:neutral-600 bg-color:neutral-200 bg-color:neutral-300@hover"}`}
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
        {selected ? (
          <span className="font-size:1x line-height:2x font-weight:6x" aria-hidden="true">
            ✓
          </span>
        ) : null}
      </button>
    </li>
  );
}

function IconDetails({ collection, entry }: { collection: string; entry: IconEntry }) {
  const token = `icon:${collection}-${entry.name}`;
  const [rule, setRule] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState("usage");
  useEffect(() => {
    let current = true;
    setRule(null);
    setFailed(false);
    void loadIconRule(collection, entry.name).then(
      (css) => {
        if (current) setRule(css);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [collection, entry.name, attempt]);
  return (
    <section id="selected-icon" tabIndex={-1} aria-label="Selected icon" className="d:grid gap:3 min-w:0 p:4 bg-color:neutral-100 rd:4x">
      <div className="d:flex flex-wrap:wrap ali:center gap:4">
        <div className="d:grid pli:center min-w:[80px] min-h:[80px] bg-color:neutral-150 rd:2x" aria-busy={!rule && !failed}>
          {rule ? (
            <>
              <style data-icon-preview-css={token}>{rule}</style>
              <span aria-hidden="true" className={`${token} font-size:[32px]`} data-icon-preview={entry.name} />
            </>
          ) : (
            <span className={summaryClassName}>{failed ? "Preview unavailable" : "Loading preview…"}</span>
          )}
        </div>
        <div className="d:grid gap:1 min-w:0 flex:1">
          <h2 className="m:0 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x overflow-wrap:anywhere">{entry.name}</h2>
          <code className="font-family:mono font-size:[14px] overflow-wrap:anywhere user-select:text" data-icon-class="">
            {token}
          </code>
          {entry.aliasOf ? <p className={summaryClassName}>Alias of {entry.aliasOf}. Copying preserves this alias name.</p> : null}
          <p className={summaryClassName}>{["flagpack", "crypto"].includes(collection) ? "Keeps its original colors and aspect ratio." : "Follows the surrounding text color through a CSS mask."}</p>
        </div>
        <CopyButton text={token} label="Copy class" />
      </div>
      {failed ? (
        <div className="d:grid gap:2">
          <p role="status" className={summaryClassName}>
            The generated preview could not load. You can still copy this known icon’s class or retry.
          </p>
          <button
            type="button"
            className={controlClassName}
            onClick={() => {
              document.getElementById("selected-icon")?.focus({ preventScroll: true });
              setAttempt((value) => value + 1);
            }}
          >
            Retry preview
          </button>
        </div>
      ) : null}
      <div className="d:flex flex-wrap:wrap gap:2">
        <button type="button" className={controlClassName} aria-pressed={tab === "usage"} onClick={() => setTab("usage")}>
          {tab === "usage" ? <span aria-hidden="true">✓ </span> : null}Usage code
        </button>
        <button type="button" className={controlClassName} aria-pressed={tab === "css"} onClick={() => setTab("css")}>
          {tab === "css" ? <span aria-hidden="true">✓ </span> : null}Generated CSS
        </button>
      </div>
      {tab === "usage" ? <CodePanel code={iconUsageCode(collection, entry.name)} defaultOpen /> : rule ? <CodePanel code={rule} defaultOpen /> : <p className={summaryClassName}>{failed ? "Generated CSS is unavailable until the preview loads." : "Loading generated CSS…"}</p>}
    </section>
  );
}

type CatalogProps = { collection: IconifyJSON; prefix: string; title: string; intro: React.ReactNode; args?: Record<string, unknown> };

function CatalogContents({ collection, prefix, title, intro }: CatalogProps) {
  const session = useLearning();
  if (!session) throw new Error("Icon catalog needs a learning session");
  const entries = useMemo(() => collectionEntries(collection), [collection]);
  const size = { width: collection.width ?? 24, height: collection.height ?? 24 };
  const [query, setQuery] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const selected = entries.find((entry) => entry.name === session.args.icon) ?? entries[0];
  const configuration = JSON.stringify(session.args);
  useEffect(() => {
    setShareUrl(learningShareUrl(window.location.href, session.definition.id, session.args, session.globals));
  }, [configuration, session.definition.id, JSON.stringify(session.globals)]);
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
      <div className="d:grid gap:5x w:100%" data-icon-catalog={prefix} data-learning-scene={String(session.args.scene)} data-learning-args={JSON.stringify(session.args)}>
        <section aria-label="Icon search and selection tools" className="d:grid gap:3 p:4 rd:4x bg-color:neutral-100">
          <div className="d:flex flex-wrap:wrap ali:end gap:3x">
            <label className="d:grid gap:1 flex:1 min-w:[min(240px,100%)] font-size:1x line-height:2x font-weight:6x text-color:neutral-950">
              Search icons
              <input ref={search} type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search by name…" aria-label={`Search icons in ${title}`} className={searchClassName} />
            </label>
            <button type="button" onClick={clear} disabled={!query} className={controlClassName}>
              Clear search
            </button>
            <button type="button" onClick={session.reset} className={controlClassName}>
              Reset example
            </button>
            {shareUrl ? <CopyButton text={shareUrl} label="Share example" /> : null}
          </div>
          {shareUrl ? (
            <details className="font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm">
              <summary className={`${controlClassName} w:fit-content`}>Current example link</summary>
              <p className="m:0 overflow-wrap:anywhere user-select:text">{shareUrl}</p>
            </details>
          ) : null}
          <div className="d:flex flex-wrap:wrap ali:center juc:space-between gap:2x">
            <p className={summaryClassName}>Select an icon to inspect its class, effect and usage code.</p>
            <p className="m:0 label-1x font-variant-numeric:tabular-nums text-color:neutral-950" aria-live="polite" aria-atomic="true">
              {visible.length === entries.length ? `${entries.length} icons` : `${visible.length} of ${entries.length} icons`}
            </p>
          </div>
          <a href="#selected-icon" className="font-size:1x line-height:2x decoration-line:underline">
            View selected icon
          </a>
        </section>
        {session.notice ? (
          <p role="status" className={summaryClassName}>
            {session.notice}
          </p>
        ) : null}
        <p role="status" className={summaryClassName}>
          Selected {prefix}-{selected.name}
          {!visible.includes(selected) ? " · outside the current search results" : ""}
        </p>
        <IconDetails key={selected.name} collection={prefix.slice("icon:".length)} entry={selected} />
        {visible.length === 0 ? (
          <div className="d:grid jui:center gap:3x p-block:10x p-inline:4x border-width:1 border-style:dashed border-color:neutral-500 rd:4x text-align:center">
            <p className="m:0 font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x text-color:neutral-950">No matching icons</p>
            <p className={summaryClassName}>No icon name contains “{query.trim()}”. Try a shorter name or clear the search.</p>
            <button type="button" onClick={clear} className={controlClassName}>
              Show all icons
            </button>
          </div>
        ) : (
          <ul className="d:grid gap:2x p:0 m:0 list-style-type:none grid-columns:[repeat(auto-fill,minmax(52px,1fr))]" aria-label={`${title} icons`}>
            {visible.map((entry) => (
              <IconCell key={entry.name} entry={entry} token={`${prefix}-${entry.name}`} size={size} selected={selected.name === entry.name} onSelect={() => session.update({ scene: "icon", icon: entry.name })} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function IconCatalog(props: CatalogProps) {
  const definition = iconLearning(props.prefix.slice("icon:".length));
  return (
    <LearningSession definition={definition} args={props.args}>
      <CatalogContents {...props} />
    </LearningSession>
  );
}
