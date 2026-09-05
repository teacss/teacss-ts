import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BAR = "border-width:1 border-color:$color-border rd:6x bg-color:$color-card text-color:$color-card-foreground";
const LINK = "text-color:$color-muted-foreground text-control";
const CURRENT = "text-color:$color-card-foreground text-label";
const BRAND = "navbar-brand text-color:$color-card-foreground";
const BRAND_TEXT = "font-weight:6x text-color:$color-card-foreground";
const CLIP = "min-w:0 truncate";
const rows = [
  specimenRow("composition", [
    {
      caption: "A named primary navigation with balanced start, centre and end regions.",
      node: (
        <nav aria-label="Primary" className={`navbar ${BAR} w:[40rem] max-w:100%`}>
          <div className="navbar-start">
            <a className={BRAND} href="#navbar-home">
              Teasim
            </a>
          </div>
          <div className="navbar-center">
            <a aria-current="page" className={`${CURRENT} p-x:3`} href="#navbar-docs">
              Docs
            </a>
            <a className={`${LINK} p-x:3`} href="#navbar-pricing">
              Pricing
            </a>
          </div>
          <div className="navbar-end">
            <a className={`btn bg-color:$color-primary text-color:$color-primary-foreground border-color:transparent`} href="#navbar-sign-in">
              Sign in
            </a>
          </div>
        </nav>
      ),
    },
  ]),
  specimenRow("why the ends are 50%", [
    {
      caption: "Equal end regions keep the centre stable when their content differs.",
      node: (
        <>
          <div className={`navbar ${BAR} w:[34rem] max-w:100%`}>
            <div className="navbar-start">
              <span className={BRAND_TEXT}>A</span>
            </div>
            <span className={`navbar-center ${BRAND_TEXT}`}>Centred</span>
            <div className="navbar-end">
              <span className={LINK}>A much longer end section</span>
            </div>
          </div>
          <div className={`navbar ${BAR} w:[34rem] max-w:100%`}>
            <div className="navbar-start">
              <span className={LINK}>A much longer start section</span>
            </div>
            <span className={`navbar-center ${BRAND_TEXT}`}>Centred</span>
            <div className="navbar-end">
              <span className={BRAND_TEXT}>A</span>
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
        <div className={`navbar ${BAR} w:[26rem] max-w:100%`}>
          <div className="navbar-start">
            <span className={`${BRAND_TEXT} ${CLIP}`}>An unreasonably long product name that will not fit</span>
          </div>
          <span className={`navbar-center ${BRAND_TEXT}`}>Centre</span>
          <div className="navbar-end">
            <a className={`btn border-color:$color-border`} href="#navbar-sign-in">
              Sign in
            </a>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("two sections only", [
    {
      caption: "Two regions split the bar when no centre region is present.",
      node: (
        <nav aria-label="Account" className={`navbar ${BAR} w:[34rem] max-w:100%`}>
          <div className="navbar-start">
            <a className={BRAND} href="#navbar-brand-home">
              Teasim
            </a>
          </div>
          <div className="navbar-end">
            <a className={`${LINK} p-x:3`} href="#navbar-account">
              Account
            </a>
          </div>
        </nav>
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
