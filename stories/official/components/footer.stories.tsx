import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-footer.json";

/** Direct-child grid rules exclude non-rendered script, style, and template nodes. */
const BAND = "border-width:1 border-color:neutral-500 rd:6x bg-color:neutral-100 text-color:neutral-950 p:6 p:3@!sm overflow-wrap:anywhere";
const TITLE = "footer-title text-color:neutral-900";
const LINK = "text-control text-color:neutral-950";

const rows = [
  specimenRow("footer", [
    {
      caption: "footer — named navigation groups in a responsive grid",
      node: (
        <footer className={`footer ${BAND} w:[30rem] max-w:100%`}>
          <nav aria-labelledby="footer-services-title">
            <h3 className={TITLE} id="footer-services-title">
              Services
            </h3>
            <a className={LINK} href="#footer-branding">
              Branding
            </a>
            <a className={LINK} href="#footer-design">
              Design
            </a>
          </nav>
          <nav aria-labelledby="footer-company-title">
            <h3 className={TITLE} id="footer-company-title">
              Company
            </h3>
            <a className={LINK} href="#footer-about">
              About us
            </a>
            <a className={LINK} href="#footer-contact">
              Contact
            </a>
          </nav>
          <aside>
            <p className={`m:0 text-caption ${tone.muted}`}>© 2026 Teasim. All rights reserved.</p>
          </aside>
        </footer>
      ),
    },
  ]),
  specimenRow("switching axis", [
    {
      caption: "grid-auto-flow:column — consumer-owned horizontal layout from a 26rem container; narrower groups stack",
      node: (
        <div className="w:[30rem] max-w:100% container-type:inline-size">
          <footer className={`footer grid-auto-flow:column@container-min-[26rem] ${BAND}`}>
            <nav aria-labelledby="footer-horizontal-services-title">
              <h3 className={TITLE} id="footer-horizontal-services-title">
                Services
              </h3>
              <a className={LINK} href="#footer-h-branding">
                Branding
              </a>
              <a className={LINK} href="#footer-h-design">
                Design
              </a>
            </nav>
            <nav aria-labelledby="footer-horizontal-company-title">
              <h3 className={TITLE} id="footer-horizontal-company-title">
                Company
              </h3>
              <a className={LINK} href="#footer-h-about">
                About us
              </a>
              <a className={LINK} href="#footer-h-contact">
                Contact
              </a>
            </nav>
            <nav aria-labelledby="footer-horizontal-legal-title">
              <h3 className={TITLE} id="footer-horizontal-legal-title">
                Legal
              </h3>
              <a className={LINK} href="#footer-h-terms">
                Terms
              </a>
              <a className={LINK} href="#footer-h-privacy">
                Privacy
              </a>
            </nav>
          </footer>
        </div>
      ),
    },
  ]),
  specimenRow("footer--center", [
    {
      caption: "footer--center — centred band and child groups",
      node: (
        <footer className={`footer footer--center ${BAND} w:[30rem] max-w:100%`}>
          <nav aria-label="Company" className="stack-row flex-wrap:wrap justify-content:center max-w:100% gap:4">
            <a className={LINK} href="#footer-c-about">
              About
            </a>
            <a className={LINK} href="#footer-c-jobs">
              Jobs
            </a>
            <a className={LINK} href="#footer-c-press">
              Press
            </a>
          </nav>
          <aside>
            <p className={`m:0 text-caption ${tone.muted}`}>© 2026 Teasim. All rights reserved.</p>
          </aside>
        </footer>
      ),
    },
  ]),
  specimenRow("the exclusion list", [
    {
      caption: "style elements remain hidden between rendered footer groups",
      node: (
        <footer className={`footer ${BAND} w:[30rem] max-w:100%`}>
          <nav aria-labelledby="footer-before-style-title">
            <h3 className={TITLE} id="footer-before-style-title">
              Above the style element
            </h3>
            <a className={LINK} href="#footer-x-one">
              Changelog
            </a>
          </nav>
          <style>{".footer-exclusion-specimen{}"}</style>
          <nav aria-labelledby="footer-after-style-title">
            <h3 className={TITLE} id="footer-after-style-title">
              Below it
            </h3>
            <a className={LINK} href="#footer-x-two">
              Status
            </a>
          </nav>
        </footer>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--footer", rows, ["footer", "grid-auto-flow-column", "footer-center", "style-elements-remain-hidden-between-rendered-footer-groups"], learningRules, "footer"),
});

export const Footer = meta.story({ name: "footer" });
