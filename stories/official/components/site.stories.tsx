import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-site.json";

const LINES = "border-color:neutral-500 border-color:neutral-500@::before border-color:neutral-500@::after";
const SURFACE = "bg-color:neutral-100 text-color:neutral-950";
const COPY = "prose-2x m:0 text-color:neutral-950 overflow-wrap:anywhere";
const TITLE = "m:0 font-size:4x line-height:4x font-size:3x@container-max-[10rem] font-weight:6x overflow-wrap:anywhere";

const rows = [
  specimenRow("site-cross", [
    {
      caption: "Decorative 9px crosses sit at grid intersections and inherit the line color. Use site frames on marketing and documentation landing pages.",
      node: (
        <div className="site-grid grid-columns:2 w:80 max-w:100% border-color:neutral-500">
          <div className="site-cell">First</div>
          <div className="site-cell">Second</div>
          <span className="site-cross i-t:0 i-s:50%" aria-hidden="true" />
        </div>
      ),
    },
  ]),
  specimenRow("site composition", [
    {
      caption: "site · site-main · site-section · site-content — One shared frame for navigation, sections and footer.",
      node: (
        <div className={`site min-h:[36rem] w:100% container-type:inline-size $site-gutter:[min(1rem,4cqi)] ${SURFACE}`}>
          <header className={`site-section ${LINES}`}>
            <div className={`site-content ${LINES}`}>
              <nav aria-label="Site example" className="navbar flex-wrap:wrap gap:3 p-x:6 p-x:1@container-max-[18rem] overflow-wrap:anywhere">
                <span className="font-weight:6x">Fieldnotes</span>
                <a className="m-s:auto label-2x" href="#site-principles">
                  Our approach
                </a>
              </nav>
            </div>
          </header>
          <div className="site-main">
            <section aria-labelledby="site-welcome" className={`site-section ${LINES}`}>
              <div className={`site-content ${LINES}`}>
                <div className="hero p:6 p-x:1@container-max-[18rem]">
                  <div className="stack-column ali:center gap:5 text-align:center w:100% max-w:[32rem] min-inline-size:0">
                    <p className="m:0 label-1x text-color:neutral-900">A shared foundation</p>
                    <h2 className="m:0 font-size:3x line-height:1.5 font-size:4x@container-min-[10rem] font-size:6x@container-min-[18rem] font-weight:6x overflow-wrap:anywhere" id="site-welcome">
                      Space to build something lasting.
                    </h2>
                    <p className={COPY}>A quiet structure for considered work. Aligned edges, generous space, and a rhythm that continues through the page.</p>
                    <a className="btn h:auto min-h:9 p-y:2 p-x:1@container-max-[18rem] overflow-wrap:anywhere max-w:100% white-space:normal text-align:center border-color:neutral-500" href="#site-principles">
                      Explore the principles
                    </a>
                  </div>
                </div>
              </div>
            </section>
            <div aria-hidden="true" className="site-rule border-color:neutral-500" />
            <section aria-labelledby="site-principles" className={`site-section ${LINES}`}>
              <div className={`site-content ${LINES}`}>
                <div className="site-intro p-x:1@container-max-[18rem]">
                  <h3 className={TITLE} id="site-principles">
                    Room for the essentials.
                  </h3>
                  <p className={COPY}>One content boundary. A flexible grid. Details that belong together.</p>
                </div>
                <div className="site-grid grid-columns:[repeat(2,minmax(0,1fr))]@container-min-[18rem] border-color:neutral-500">
                  <div className="site-cell p-x:1@container-max-[18rem] overflow-wrap:anywhere border-color:neutral-500">
                    <h4 className="m:0 prose-2x font-weight:6x">Shared edges</h4>
                    <p className={COPY}>The header, introduction and footer follow the same content width.</p>
                  </div>
                  <div className="site-cell p-x:1@container-max-[18rem] overflow-wrap:anywhere border-color:neutral-500">
                    <h4 className="m:0 prose-2x font-weight:6x">Natural height</h4>
                    <p className={COPY}>Minimum heights set the rhythm. More content simply makes more room.</p>
                  </div>
                  <div className="site-cell p-x:1@container-max-[18rem] overflow-wrap:anywhere border-color:neutral-500">
                    <h4 className="m:0 prose-2x font-weight:6x">Your composition</h4>
                    <p className={COPY}>Choose columns, type and colour with standard utilities. An incomplete row keeps its own edges.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <footer className={`site-section ${LINES}`}>
            <div className={`site-content ${LINES}`}>
              <div className="footer p:6 p-x:1@container-max-[18rem]">
                <p className={COPY}>Fieldnotes — made with intention.</p>
              </div>
            </div>
          </footer>
        </div>
      ),
    },
  ]),
  specimenRow("content width and gutter", [
    {
      caption: "--site-content-width · --site-gutter — Local overrides keep every section aligned, including in RTL.",
      node: (
        <div className={`w:100% container-type:inline-size $site-content-width:[24rem] $site-gutter:1rem ${SURFACE}`} dir="rtl">
          <div className={`site-section ${LINES}`}>
            <div className={`site-content ${LINES}`}>
              <div className="site-intro p-x:1@container-max-[18rem]">
                <h3 className={TITLE}>A narrower frame</h3>
                <p className={COPY}>This example uses a 24rem content maximum and 1rem edge gutters.</p>
              </div>
            </div>
          </div>
          <div className={`site-section ${LINES}`}>
            <div className={`site-content ${LINES}`}>
              <div className="site-grid grid-columns:[repeat(2,minmax(0,1fr))]@container-min-[18rem] border-color:neutral-500">
                <div className="site-cell p:4 p-x:1@container-max-[18rem] overflow-wrap:anywhere border-color:neutral-500">Start</div>
                <div className="site-cell p:4 p-x:1@container-max-[18rem] overflow-wrap:anywhere border-color:neutral-500">End</div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("minimum height", [
    {
      caption: "site-intro · site-rule — Introductions can grow; an empty separator band has an overridable minimum height.",
      node: (
        <div className={`w:100% max-w:[24rem] container-type:inline-size $site-gutter:[min(1rem,4cqi)] ${SURFACE}`}>
          <section className={`site-section ${LINES}`}>
            <div className={`site-content ${LINES}`}>
              <div className="site-intro p:6 p-x:1@container-max-[18rem]">
                <h3 className={TITLE}>Content sets the final height.</h3>
                <p className={COPY}>The 192px minimum is a starting point, not a clipping boundary. Longer descriptions, translated headings and larger text can grow naturally without crossing the next section.</p>
              </div>
            </div>
          </section>
          <div aria-hidden="true" className="site-rule min-h:8 border-color:neutral-500" />
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--site", rows, ["site-cross", "site-site-main-site-section-site-content", "site-content-width-site-gutter", "site-intro-site-rule"], learningRules, "site"),
});

export const Site = meta.story({ name: "site" });
