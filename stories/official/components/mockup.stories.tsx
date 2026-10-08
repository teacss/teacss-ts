import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-mockup.json";

const CODE = "border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const HEADER = "border-color:neutral-500 bg-color:neutral-150 text-color:neutral-950";
const LANGUAGE = "bg-color:neutral-150 text-color:neutral-950";
const GUTTER = "text-color:neutral-900@::before";
const BEZEL = "border-color:neutral-950 bg-color:neutral-950";
const SCREEN = "bg-color:neutral-100 text-color:neutral-950";
const CAMERA = "bg-color:neutral-100";

const rows = [
  specimenRow("mockup-code", [
    {
      caption: "A compact file header with line numbers kept in a shared, aligned gutter.",
      node: (
        <div className={`mockup-code ${CODE} w:[28rem] max-w:100%`}>
          <div className={`mockup-code-header ${HEADER}`}>
            <span className="mockup-code-title" id="mockup-install-title">
              install.sh
            </span>
            <span className={`mockup-code-language ${LANGUAGE}`}>bash</span>
            <span className="mockup-code-actions">
              <a className="btn font-size:1x max-w:100% white-space:normal h:auto h:auto@sm min-h:7 p-y:1 border-color:neutral-500 bg-color:neutral-100 border-color:primary-900@hover" href="#mockup-install-command">
                Jump to command
              </a>
            </span>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: The named overflow region must support keyboard scrolling. */}
          <section className="mockup-code-body" aria-labelledby="mockup-install-title" tabIndex={0}>
            <pre className={GUTTER} data-prefix="1" id="mockup-install-command" tabIndex={-1}>
              <code>bun add @teacss/preset-official</code>
            </pre>
            <pre className={GUTTER} data-prefix="2">
              <code>bun add -d teacss</code>
            </pre>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("prefix alignment", [
    {
      caption: "Prompts and plain output share one gutter. The header is optional; focus the region to scroll.",
      node: (
        <div className={`mockup-code ${CODE} w:[28rem] max-w:100%`}>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: The named overflow region must support keyboard scrolling. */}
          <section className="mockup-code-body" aria-label="Installation output" tabIndex={0}>
            <pre className={GUTTER} data-prefix="$">
              <code>bun add @teacss/preset-official</code>
            </pre>
            <pre className={GUTTER} data-prefix=">">
              <code>Installed @teacss/preset-official</code>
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
          <div className={`mockup-code-header ${HEADER}`}>
            <span className="mockup-code-title" id="mockup-build-title">
              Build output for the shared structural catalogue
            </span>
            <span className={`mockup-code-language ${LANGUAGE}`}>text</span>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: The named overflow region must support keyboard scrolling. */}
          <section className="mockup-code-body" aria-labelledby="mockup-build-title" tabIndex={0}>
            <pre className={GUTTER} data-prefix="1">
              <code>Reading entry.css</code>
            </pre>
            <pre className={GUTTER} data-prefix="2">
              <code>Generating utilities for the application, documentation, and component previews…</code>
            </pre>
            <pre className="bg-color:failure-100 text-color:failure-950" data-prefix="3">
              <code>Error: entry.css was not found.</code>
            </pre>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("mockup-phone", [
    {
      caption: "The camera and display share one grid cell. Focus the screen and use arrow keys if its content overflows.",
      node: (
        <div className={`mockup-phone ${BEZEL} max-w:[14rem]`}>
          <div className={`mockup-phone-camera ${CAMERA}`} />
          <div className={`mockup-phone-display ${SCREEN}`}>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the named phone screen must keep enlarged content keyboard-scrollable. */}
            <section aria-label="Phone display content" className="stack-column align-items:center justify-content:safe-center w:100% h:100% gap:2 p:5 scroll-y focus-ring focus-ring--inset rd:inherit" tabIndex={0}>
              <p className="text-description font-weight:6x">Docked view</p>
              <p className="m:0 text-caption text-align:center text-color:neutral-900">The display clips to a 54px radius, concentric inside the 65px bezel.</p>
            </section>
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
  title: "official/components",
  ...officialStory(
    "official-components--mockup",
    rows,
    [
      "a-compact-file-header-with-line-numbers-kept-in-a-shared-aligned-gutter",
      "prompts-and-plain-output-share-one-gutter-the-header-is-optional-focus-the-regio",
      "long-lines-scroll-horizontally-while-highlights-remain-full-width",
      "the-camera-and-display-share-one-grid-cell-focus-the-screen-and-use-arrow-keys-i",
      "without-a-camera-fill-the-notch-remains-transparent",
    ],
    learningRules,
    "mockup",
  ),
});

export const Mockup = meta.story({ name: "mockup" });
