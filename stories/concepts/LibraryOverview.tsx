import { StoryLink, siteSections } from "@teacss/storybooks/site";
import { ArrowUpRight, BookOpen, Braces, Layers, Shapes } from "lucide-react";

const sectionIcons = { concepts: BookOpen, standard: Braces, official: Layers, icons: Shapes };

export function LibraryOverview() {
  return (
    <section aria-label="Explore the library" className="d:grid gap:5 p-y:8">
      <div className="d:flex flex-wrap:wrap align-items:baseline justify-content:space-between gap:3">
        <h2 data-doc-heading="" className="m:0 font-size:5x font-weight:6x letter-spacing:[-0.02em]">
          Explore the library
        </h2>
        <p className="m:0 font-size:2x text-color:neutral-900">Learn. Reference. Compose. Create.</p>
      </div>
      <div className="d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[600px] gap:4">
        {siteSections.map((section) => {
          const Icon = sectionIcons[section.id];
          return (
            <StoryLink
              key={section.id}
              storyId={section.id === "concepts" ? "concepts-syntax--syntax" : section.storyId}
              className="d:grid gap:5 p:6 min-w:0 rd:3x border-width:1 border-color:neutral-400 bg-color:neutral-100 text-color:neutral-950 decoration-line:none bg-color:neutral-150@hover border-color:neutral-700@hover outline-offset:4"
            >
              <div className="d:flex align-items:center justify-content:space-between gap:3">
                <span className="d:grid place-items:center w:10 h:10 rd:3x bg-color:primary-150 text-color:primary-950">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <ArrowUpRight size={17} aria-hidden="true" className="text-color:neutral-900" />
              </div>
              <div className="d:grid gap:2">
                <h3 className="m:0 font-size:5x font-weight:6x letter-spacing:[-0.02em]">{section.title}</h3>
                <p className="m:0 font-size:2x line-height:[1.65] text-color:neutral-900">{section.description}</p>
              </div>
              <span className="font-size:1x font-weight:6x text-color:primary-950">{section.purpose} →</span>
            </StoryLink>
          );
        })}
      </div>
    </section>
  );
}
