import { type ReactNode, useEffect, useRef, useState } from "react";
import { SiteContext, type SiteGlobals } from "./context";
import { conceptReadingOrder, sectionForTitle, siteSections } from "./navigation";
import { StoryLink } from "./StoryLink";

type OutlineEntry = { id: string; title: string };

const quietLink = "text-color:neutral-900 text-color:primary-900@hover decoration-line:none outline-offset:4 outline-color:focused-900@focus-visible overflow-wrap:anywhere";
const readingLink = "d:grid gap:1 min-w:0 p:4 rd:4x decoration-line:none text-color:neutral-950 bg-color:neutral-100 bg-color:neutral-300@hover outline-offset:4 outline-color:focused-900@focus-visible";
const sectionLink = `${quietLink} d:block box-sizing:border-box min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x bg-color:neutral-300@hover`;

export function SiteFrame({ id, title, name, navigate, globals, children }: { id: string; title: string; name: string; navigate?: (storyId: string) => void; globals?: SiteGlobals; children: ReactNode }) {
  const section = sectionForTitle(title);
  const content = useRef<HTMLDivElement>(null);
  const [outline, setOutline] = useState<OutlineEntry[]>([]);
  const readingIndex = conceptReadingOrder.findIndex((page) => page.id === id);
  const previous = readingIndex > 0 ? conceptReadingOrder[readingIndex - 1] : undefined;
  const next = readingIndex >= 0 ? conceptReadingOrder[readingIndex + 1] : undefined;
  const category = title.split("/")[1];
  const mainId = `doc-main-${id}`;

  useEffect(() => {
    const root = content.current;
    if (!root) return;

    const collectHeadings = () => {
      const headings = Array.from(root.querySelectorAll<HTMLElement>("[data-doc-heading]"));
      const entries = headings
        .map((heading, index) => {
          const destination = heading.closest<HTMLElement>("summary") ?? heading;
          if (!destination.id) destination.id = `doc-${id}-${index + 1}`;
          if (destination === heading && !destination.hasAttribute("tabindex")) destination.tabIndex = -1;
          return { id: destination.id, title: heading.textContent?.trim() ?? "" };
        })
        .filter((entry) => entry.title);
      setOutline((current) => (current.length === entries.length && current.every((entry, index) => entry.id === entries[index].id && entry.title === entries[index].title) ? current : entries));
    };

    collectHeadings();
    // Generated examples can arrive after their lazy-loaded vocabulary table.
    const observer = new MutationObserver(collectHeadings);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [id]);

  if (!section) return <>{children}</>;

  return (
    <SiteContext.Provider value={{ name, navigate, globals }}>
      <div className={`box-sizing:border-box min-h:[100vh] text-color:neutral-950 font-family:sans ${id === "concepts-report--report" ? "bg-color:neutral-100" : "bg-color:neutral-150"}`} data-site-section={section.id}>
        <div className="max-w:[1320px] m-x:auto p:6">
          <a
            href={`#${mainId}`}
            target="_self"
            onClick={() => content.current?.focus()}
            className="pos:fixed i-u:4 i-s:6 z-index:30 translate-y:[calc(-100%_-_2rem)] translate-y:0@focus p-block:2 p-inline:3 rd:2x bg-color:neutral-100 text-color:neutral-950 font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm outline-offset:4 outline-color:focused-900@focus-visible"
          >
            Skip to content
          </a>
          <div className="d:flex flex-wrap:wrap ali:center juc:space-between gap:2 m-n:4">
            <nav aria-label="Breadcrumb" className="d:flex flex-wrap:wrap flex:1 min-w:0 ali:center gap:2 font-size:1x line-height:2x">
              <StoryLink storyId={siteSections[0].storyId} className={quietLink}>
                Library
              </StoryLink>
              <span aria-hidden="true" className="text-color:neutral-700">
                /
              </span>
              <StoryLink storyId={section.storyId} className={quietLink}>
                {section.title}
              </StoryLink>
              {category && category !== name && (section.id === "standard" || section.id === "official") ? (
                <>
                  <span aria-hidden="true" className="text-color:neutral-700">
                    /
                  </span>
                  <span className="text-color:neutral-950">{category}</span>
                </>
              ) : null}
            </nav>

            {outline.length > 1 ? (
              <details className="min-w:0 max-w:100% m-s:auto w:100%@open p:1@open rd:4x@open bg-color:neutral-100@open">
                <summary className="box-sizing:border-box min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x border-width:1 border-color:neutral-600 bg-color:neutral-200 bg-color:neutral-300@hover cursor:pointer font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm font-weight:6x outline-offset:4 outline-color:focused-900@focus-visible">
                  On this page
                </summary>
                <nav aria-label="Page sections" className="d:grid gap:2 p-u:2 font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm">
                  {outline.map((entry) => (
                    <a
                      key={entry.id}
                      href={`#${entry.id}`}
                      target="_self"
                      className={sectionLink}
                      onClick={() => {
                        const heading = content.current?.ownerDocument.getElementById(entry.id);
                        (heading?.closest("summary") ?? heading)?.focus();
                      }}
                    >
                      {entry.title}
                    </a>
                  ))}
                </nav>
              </details>
            ) : null}
          </div>
          <main id={mainId} tabIndex={-1} className="min-w:0 outline-offset:4 outline-color:focused-900@focus-visible" ref={content}>
            {children}
            {previous || next ? (
              <nav aria-label="Continue learning" className="d:grid grid-columns:[repeat(2,minmax(0,1fr))] gap:4 m-u:4 p-u:4 border-u-width:1 border-color:neutral-500">
                {previous ? (
                  <StoryLink storyId={previous.id} className={readingLink}>
                    <span className="font-size:1x line-height:2x text-color:neutral-900">Previous</span>
                    <span className="font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x">← {previous.title}</span>
                  </StoryLink>
                ) : (
                  <span />
                )}
                {next ? (
                  <StoryLink storyId={next.id} className={`${readingLink} text-align:end`}>
                    <span className="font-size:1x line-height:2x text-color:neutral-900">Next</span>
                    <span className="font-size:3x line-height:[calc(var(--spacing)*5.5)] font-weight:6x">{next.title} →</span>
                  </StoryLink>
                ) : null}
              </nav>
            ) : null}
          </main>

          <footer className="d:flex flex-wrap:wrap ali:center juc:space-between gap:3 m-u:4 p-u:4 border-u-width:1 border-color:neutral-500 text-color:neutral-900 font-size:1x line-height:2x">
            <span>TeaCSS · A predictable language for styles.</span>
            <a href="https://github.com/teacss/teacss-ts" target="_blank" rel="noreferrer" className={quietLink}>
              Source on GitHub ↗
            </a>
          </footer>
        </div>
      </div>
    </SiteContext.Provider>
  );
}
