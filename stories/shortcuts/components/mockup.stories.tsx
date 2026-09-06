import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const CODE = "border-color:$color-border bg-color:$color-card text-color:$color-card-foreground";
const GUTTER = "text-color:$color-muted-foreground@::before";
const BEZEL = "border-color:$color-foreground bg-color:$color-foreground";
const SCREEN = "bg-color:$color-background text-color:$color-foreground";
const CAMERA = "bg-color:$color-card";

const rows = [
  specimenRow("mockup-code", [
    {
      caption: "The header wraps on narrow screens. Focus the code region to scroll with arrow keys.",
      node: (
        <div className={`mockup-code ${CODE} w:[36rem] max-w:100%`}>
          <div className="mockup-code-header border-color:$color-border bg-color:$color-muted text-color:$color-foreground">
            <span className="mockup-code-title" id="mockup-install-title">
              Install shortcuts
            </span>
            <span className="mockup-code-language bg-color:$color-secondary">Shell</span>
            <span className="mockup-code-actions">
              <a className="btn font-size:2x max-w:100% white-space:normal h:auto h:auto@sm min-h:8 p-y:1 border-color:$color-border" href="#mockup-install-command">
                Jump to command
              </a>
            </span>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: The named overflow region must support keyboard scrolling. */}
          <section className="mockup-code-body" aria-labelledby="mockup-install-title" tabIndex={0}>
            <pre className={GUTTER} data-prefix="$" id="mockup-install-command" tabIndex={-1}>
              <code>bun add @teacss/preset-shortcuts</code>
            </pre>
            <pre className={GUTTER} data-prefix=">">
              <code>Installed @teacss/preset-shortcuts</code>
            </pre>
            <pre>
              <code>Ready to use in your CSS entry.</code>
            </pre>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("scroll and full-bleed", [
    {
      caption: "Long lines scroll horizontally while highlights remain full width.",
      node: (
        <div className={`mockup-code ${CODE} w:[36rem] max-w:100%`}>
          <div className="mockup-code-header border-color:$color-border bg-color:$color-muted">
            <span className="mockup-code-title" id="mockup-build-title">
              Build output for the shared structural catalogue
            </span>
            <span className="mockup-code-language bg-color:$color-secondary">Text</span>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: The named overflow region must support keyboard scrolling. */}
          <section className="mockup-code-body" aria-labelledby="mockup-build-title" tabIndex={0}>
            <pre className={GUTTER} data-prefix="1">
              <code>Reading entry.css</code>
            </pre>
            <pre className={GUTTER} data-prefix="2">
              <code>Generating utilities for the application, documentation, and component previews…</code>
            </pre>
            <pre className="bg-color:red-100 text-color:$color-destructive-foreground" data-prefix="3">
              <code>Error: entry.css was not found.</code>
            </pre>
          </section>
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
