import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const CODE = "border-color:$color-border bg-color:$color-foreground text-color:$color-background";
const GUTTER = "text-color:$color-muted";
const BEZEL = "border-color:$color-foreground bg-color:$color-foreground";
const SCREEN = "bg-color:$color-background text-color:$color-foreground";
const CAMERA = "bg-color:$color-card";

const rows = [
  specimenRow("mockup-code", [
    {
      caption: "The title truncates while the language and action keep their width.",
      node: (
        <div className={`mockup-code ${CODE} w:[30rem] max-w:100%`}>
          <div className="mockup-code-header border-color:$color-border bg-color:$color-muted text-color:$color-foreground">
            <span className="mockup-code-title">Install the shared structural catalogue</span>
            <span className="mockup-code-language bg-color:$color-secondary">shell</span>
            <span className="mockup-code-actions">
              <a className="btn border-color:$color-border" href="#mockup-install-command">
                View command
              </a>
            </span>
          </div>
          <pre className={GUTTER} data-prefix="$" id="mockup-install-command">
            <code className="text-color:$color-background">bun add @teacss/preset-shortcuts</code>
          </pre>
          <pre className={GUTTER} data-prefix=">">
            <code className="text-color:$color-background">resolving dependencies</code>
          </pre>
          <pre>
            <code>no prefix at all — still indented by 2ch, and the gutter stays empty</code>
          </pre>
        </div>
      ),
    },
  ]),
  specimenRow("scroll and full-bleed", [
    {
      caption: "Long lines scroll horizontally while highlights remain full width.",
      node: (
        <div className={`mockup-code ${CODE} w:[24rem] max-w:100%`}>
          <pre className={GUTTER} data-prefix="1">
            <code className="text-color:$color-background">const shortcuts = resolve(entry);</code>
          </pre>
          <pre className={GUTTER} data-prefix="2">
            <code className="text-color:$color-background">const generated = await generator.generate(new Set(names), &#123; preflights: false &#125;);</code>
          </pre>
          <pre className={`${GUTTER} bg-color:$color-destructive-foreground`} data-prefix="3">
            <code className="text-color:$color-primary-foreground">Error: one line highlighted right across the scrollable width</code>
          </pre>
        </div>
      ),
    },
  ]),
  specimenRow("mockup-phone", [
    {
      caption: "The camera and display share one grid cell without absolute positioning.",
      node: (
        <div className={`mockup-phone ${BEZEL} max-w:[14rem]`}>
          <div className={`mockup-phone-camera ${CAMERA}`} />
          <div className={`mockup-phone-display ${SCREEN}`}>
            <div className="vstack align-items:center justify-content:center w:100% h:100% gap:2 p:5">
              <p className="text-description font-weight:6x">Docked view</p>
              <p className="m:0 text-caption text-align:center text-color:$color-muted-foreground">The display clips to a 54px radius, concentric inside the 65px bezel.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      caption: "Without a camera fill, the notch remains transparent.",
      node: (
        <div className={`mockup-phone ${BEZEL} max-w:[14rem]`}>
          <div className="mockup-phone-camera" />
          <div className={`mockup-phone-display ${SCREEN}`} />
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

export const Mockup = meta.story({ name: "mockup" });
