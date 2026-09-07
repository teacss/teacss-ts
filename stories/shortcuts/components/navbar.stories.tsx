import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BAR = "border-width:1 border-color:$color-border rd:6x bg-color:$color-card text-color:$color-card-foreground";
const LINK = "text-color:$color-muted-foreground text-control";
const CURRENT = "text-color:$color-card-foreground text-label";
const BRAND = "navbar-brand text-color:$color-card-foreground";
const BRAND_TEXT = "font-weight:6x text-color:$color-card-foreground";
const CLIP = "min-w:0 truncate";
const NAVBAR = "navbar flex-direction:column flex-direction:row@container-min-[30rem]";
const START = "navbar-start w:100% w:50%@container-min-[30rem]";
const END = "navbar-end w:100% w:50%@container-min-[30rem]";
const CENTER = "navbar-center max-w:100% flex-wrap:wrap";
const ACTION = "btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm";
const rows = [
  specimenRow("composition", [
    {
      caption: "Named primary navigation: regions stack below a 30rem container and balance horizontally above it.",
      node: (
        <div className="w:[40rem] max-w:100% container-type:inline-size">
          <nav aria-label="Primary" className={`${NAVBAR} ${BAR}`}>
            <div className={START}>
              <a className={BRAND} href="#navbar-home">
                Teasim
              </a>
            </div>
            <div className={CENTER}>
              <a aria-current="page" className={`${CURRENT} p-x:1 p-x:3@container-min-[30rem]`} href="#navbar-docs">
                Docs
              </a>
              <a className={`${LINK} p-x:1 p-x:3@container-min-[30rem]`} href="#navbar-pricing">
                Pricing
              </a>
            </div>
            <div className={END}>
              <a className={`${ACTION} bg-color:$color-primary text-color:$color-primary-foreground border-color:transparent`} href="#navbar-sign-in">
                Sign in
              </a>
            </div>
          </nav>
        </div>
      ),
    },
  ]),
  specimenRow("why the ends are 50%", [
    {
      caption: "In wide containers, equal end regions keep the centre stable when their content differs.",
      node: (
        <>
          <div className="w:[34rem] max-w:100% container-type:inline-size">
            <div className={`${NAVBAR} ${BAR}`}>
              <div className={START}>
                <span className={BRAND_TEXT}>A</span>
              </div>
              <span className={`${CENTER} ${BRAND_TEXT}`}>Centred</span>
              <div className={END}>
                <span className={LINK}>A much longer end section</span>
              </div>
            </div>
          </div>
          <div className="w:[34rem] max-w:100% container-type:inline-size">
            <div className={`${NAVBAR} ${BAR}`}>
              <div className={START}>
                <span className={LINK}>A much longer start section</span>
              </div>
              <span className={`${CENTER} ${BRAND_TEXT}`}>Centred</span>
              <div className={END}>
                <span className={BRAND_TEXT}>A</span>
              </div>
            </div>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("min-inline-size:0", [
    {
      caption: "A long brand truncates without displacing the centre.",
      node: (
        <div className="w:[34rem] max-w:100% container-type:inline-size">
          <div className={`${NAVBAR} ${BAR}`}>
            <div className={START}>
              <span className={`${BRAND_TEXT} ${CLIP}`}>An unreasonably long product name that will not fit</span>
            </div>
            <span className={`${CENTER} ${BRAND_TEXT}`}>Centre</span>
            <div className={END}>
              <a className={`${ACTION} border-color:$color-border`} href="#navbar-sign-in">
                Sign in
              </a>
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("two sections only", [
    {
      caption: "Two regions split a wide bar when no centre region is present; narrow containers stack them.",
      node: (
        <div className="w:[34rem] max-w:100% container-type:inline-size">
          <nav aria-label="Account" className={`${NAVBAR} ${BAR}`}>
            <div className={START}>
              <a className={BRAND} href="#navbar-brand-home">
                Teasim
              </a>
            </div>
            <div className={END}>
              <a className={`${LINK} p-x:1 p-x:3@container-min-[30rem]`} href="#navbar-account">
                Account
              </a>
            </div>
          </nav>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Navbar = meta.story({ name: "navbar" });
