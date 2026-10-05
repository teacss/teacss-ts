import { type ReactNode, useEffect, useRef, useState } from "react";
import { SiteContext, type SiteGlobals } from "./context";
import { conceptReadingOrder, sectionForTitle, siteSections } from "./navigation";
import { StoryLink } from "./StoryLink";

type OutlineEntry = { id: string; title: string };

const quietLink = "text-color:neutral-900 text-color:primary-900@hover decoration-line:none outline-offset:4";
const readingLink = "d:grid gap:1 min-w:0 p:4 border-width:1 border-color:neutral-400 rd:3x decoration-line:none text-color:neutral-950 bg-color:neutral-100 bg-color:neutral-150@hover border-color:neutral-600@hover outline-offset:4";

export function SiteFrame({ id, title, name, navigate, globals, children }: { id: string; title: string; name: string; navigate?: (storyId: string) => void; globals?: SiteGlobals; children: ReactNode }) {
  const section = sectionForTitle(title);
  const content = useRef<HTMLDivElement>(null);
  const [outline, setOutline] = useState<OutlineEntry[]>([]);
  const readingIndex = conceptReadingOrder.findIndex((page) => page.id === id);
  const previous = readingIndex > 0 ? conceptReadingOrder[readingIndex - 1] : undefined;
  const next = readingIndex >= 0 ? conceptReadingOrder[readingIndex + 1] : undefined;
  const category = title.split("/")[1];

  useEffect(() => {
    const root = content.current;
    if (!root) return;

    const collectHeadings = () => {
      const headings = Array.from(root.querySelectorAll<HTMLElement>("[data-doc-heading]"));
      const entries = headings
        .map((heading, index) => {
          if (!heading.id) heading.id = `doc-${id}-${index + 1}`;
          return { id: heading.id, title: heading.textContent?.trim() ?? "" };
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
      <div className="box-sizing:border-box max-w:[1320px] m-x:auto p-x:5 p-x:8@sm p-x:10@lg p-t:6 p-b:10 text-color:neutral-950 font-family:sans" data-site-section={section.id}>
        <nav aria-label="Breadcrumb" className="d:flex flex-wrap:wrap align-items:center gap:2 m-b:8 font-size:1x line-height:[1.5]">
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

        <div className={`d:grid gap:10 align-items:start ${outline.length > 1 ? "grid-columns:[minmax(0,1fr)_168px]@min-[1100px]" : ""}`}>
          <main className="min-w:0" ref={content}>
            {children}
            {previous || next ? (
              <nav aria-label="Continue learning" className="d:grid grid-columns:[repeat(2,minmax(0,1fr))] gap:3 m-t:10 p-t:6 border-t-width:1 border-color:neutral-400">
                {previous ? (
                  <StoryLink storyId={previous.id} className={readingLink}>
                    <span className="font-size:1x text-color:neutral-900">Previous</span>
                    <span className="font-size:3x font-weight:6x">← {previous.title}</span>
                  </StoryLink>
                ) : (
                  <span />
                )}
                {next ? (
                  <StoryLink storyId={next.id} className={`${readingLink} text-align:end`}>
                    <span className="font-size:1x text-color:neutral-900">Next</span>
                    <span className="font-size:3x font-weight:6x">{next.title} →</span>
                  </StoryLink>
                ) : null}
              </nav>
            ) : null}
          </main>

          {outline.length > 1 ? (
            <aside aria-label="On this page" className="d:none d:block@min-[1100px] pos:sticky i-t:6 max-h:[calc(100vh-3rem)] overflow-y:auto border-s-width:1 border-color:neutral-400 p-s:4">
              <p className="m:0 m-b:3 font-size:1x font-weight:6x text-color:neutral-950">On this page</p>
              <nav aria-label="Page sections" className="d:grid gap:3 font-size:1x line-height:[1.5]">
                {outline.map((entry) => (
                  <a key={entry.id} href={`#${entry.id}`} target="_self" className={quietLink}>
                    {entry.title}
                  </a>
                ))}
              </nav>
            </aside>
          ) : null}
        </div>

        <footer className="d:flex flex-wrap:wrap align-items:center justify-content:space-between gap:3 m-t:12 p-t:5 border-t-width:1 border-color:neutral-400 text-color:neutral-900 font-size:1x line-height:[1.5]">
          <span>TeaCSS · A predictable language for styles.</span>
          <a href="https://github.com/teacss/teacss-ts" target="_blank" rel="noreferrer" className={quietLink}>
            Source on GitHub ↗
          </a>
        </footer>
      </div>
    </SiteContext.Provider>
  );
}
