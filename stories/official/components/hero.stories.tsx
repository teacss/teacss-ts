import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

/** Hero siblings share one grid cell; content remains in normal flow. */
const BAND = "border-width:1 border-color:$color-border rd:6x overflow:hidden bg-color:$color-neutral-background text-color:$color-foreground";
const ACTION = "btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm p-x:2@!sm";
const CTA = `${ACTION} bg-color:$color-primary-solid text-color:$color-primary-solid-foreground border-color:transparent`;

const rows = [
  specimenRow("hero · hero-content", [
    {
      caption: "hero · hero-content · hero-actions — responsive content band",
      node: (
        <section aria-labelledby="hero-title" className={`hero ${BAND} w:[36rem] max-w:100%`}>
          <div className="hero-content p:2@!sm flex-direction:column text-align:center">
            <span aria-hidden="true" className="hero-decoration w:[12rem] h:[12rem] rd:50% bg-color:$color-general/16" />
            <h3 className="m:0 font-size:5x line-height:5x font-weight:7x" id="hero-title">
              Structural hero
            </h3>
            <p className="text-description max-w:[28rem]">The shortcuts own layout; consumer utilities provide the palette.</p>
            <div className="hero-actions max-w:100%">
              <a className={CTA} href="#hero-layout">
                Read layout details
              </a>
              <a className={`${ACTION} ${tone.outline}`} href="#hero-directions">
                Compare directions
              </a>
            </div>
          </div>
        </section>
      ),
    },
  ]),
  specimenRow("the single grid cell", [
    {
      caption: "background, tint, and content share one grid cell",
      node: (
        <section aria-labelledby="hero-layout-title" className="hero w:[36rem] max-w:100% min-h:[14rem] border-width:1 border-color:$color-border rd:6x overflow:hidden" id="hero-layout">
          <div className="w:100% h:100% bg-color:$color-general" />
          <div className="w:100% h:100% bg-color:$color-foreground/50" />
          <div className="hero-content p:2@!sm flex-direction:column text-align:center text-color:$color-background">
            <h3 className="m:0 font-size:4x line-height:4x font-weight:7x" id="hero-layout-title">
              Layered hero
            </h3>
            <p className="text-description max-w:[26rem]">In-flow content sizes the band while its background layers stretch with it.</p>
          </div>
        </section>
      ),
    },
  ]),
  specimenRow("no baked-in direction", [
    {
      caption: "hero-content direction remains consumer-owned",
      node: (
        <>
          <div className={`hero ${BAND} w:[17rem] max-w:100% min-h:[13rem]`} id="hero-directions">
            <div className="hero-content p:2@!sm flex-direction:column text-align:center">
              <span className="centered w:16 max-w:100% h:16 rd:6x bg-color:$color-primary-background text-caption">art</span>
              <p className="text-description">flex-direction:column</p>
            </div>
          </div>
          <div className={`hero ${BAND} w:[17rem] max-w:100% min-h:[13rem]`}>
            <div className="hero-content flex-wrap:wrap p:2@!sm">
              <span className="centered flex-shrink:0 w:16 max-w:100% h:16 rd:6x bg-color:$color-primary-background text-caption">art</span>
              <p className="text-description">a wrapping row</p>
            </div>
          </div>
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  component: VariantGrid,
  args: { rows },
});

export const Hero = meta.story({ name: "hero" });
