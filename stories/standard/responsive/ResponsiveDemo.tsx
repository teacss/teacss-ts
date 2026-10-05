import { HighlightedCode } from "@teacss/storybooks/standard/CodeHighlight";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoFrameClassName, demoLabeledSampleClassName, demoSampleGridClassName, demoSampleLabelClassName } from "@teacss/storybooks/standard/DemoPrimitives";
import { type CoreExampleGroup, CoreExampleGroups } from "@teacss/storybooks/standard/StandardStorySections";
import { Fragment, type ReactNode, useState } from "react";

// How to do responsive design in TeaCSS (mirrors tailwindcss.com/docs/responsive-design,
// TeaCSS syntax). The demos use real TeaCSS classes — the PostCSS plugin scans this
// file and emits their CSS — so they actually respond as you resize the window.
// `@breakpoint` is just the condition axis: append it to any utility.

const STORY_BREAKPOINTS = {
  xs: "520px",
  sm: "768px",
  md: "1024px",
  lg: "1280px",
  xl: "1440px",
} as const;

const chipClassName = "font-family:mono font-size:[12px] text-color:primary-900 bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] p-y:[2px] p-x:[7px] white-space:nowrap";
const sectionClassName = "d:grid gap:[14px]";
const sectionHeaderClassName = "d:grid gap:[3px] p-b:2x border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const sectionTitleClassName = "m:0 font-size:[15px] font-weight:6x";
const sectionIntroClassName = "m:0 max-w:[66ch] font-size:[13px] line-height:[1.6] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const pillClassName = "font-family:mono font-size:[12px] font-weight:6x text-color:primary-100 bg-color:primary-900 p-y:1x p-x:[10px]";
const responsiveSampleClassName = `${demoLabeledSampleClassName} flex-grow:1 flex-shrink:1 flex-basis:[340px] min-w:0 max-w:100%`;
const responsiveSampleLabelClassName = `${demoSampleLabelClassName} overflow-wrap:anywhere`;
const responsiveSurfaceClassName = `${demoFrameClassName} box-sizing:border-box min-w:0 max-w:100% p:4x`;
const responsiveCodeBlockClassName = "box-sizing:border-box w:100% max-w:100% m:0 p:[14px] overflow-x:auto font-family:mono font-size:[12.5px] line-height:[1.6] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)]";
const breakpointGridClassName = "d:grid grid-columns:[auto_auto_minmax(0,1fr)] gap:[4px_16px] align-items:baseline min-w:0 font-family:mono font-size:[12.5px]";
const breakpointTokenClassName = "text-color:primary-900";
const breakpointValueClassName = "min-w:0 text-color:[color-mix(in_oklab,currentColor_56%,transparent)] overflow-wrap:anywhere";
const activePillsClassName = "d:flex align-items:center flex-wrap:wrap gap:2x";
const mutedSmallClassName = "font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const mutedParagraphClassName = `m-t:2x m-x:0 m-b:0 ${mutedSmallClassName}`;
const responsiveCardClassName = "d:flex flex-direction:column flex-direction:row@md gap:[14px] overflow:hidden border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const responsiveMediaClassName = "flex-shrink:0 d:grid place-items:center w:24 h:24 w:32@md h:32@md bg-color:primary-900 text-color:primary-100 font-family:mono font-size:[12px]";
const responsiveCardCopyClassName = "d:grid align-content:center gap:1x p:5x";
const rangeBannerClassName = "d:none d:flex@md@max-lg p-y:2x p-x:3x bg-color:primary-900 text-color:primary-100 font-family:mono font-size:[12px]";
const arbitraryBannerClassName = "bg-color:neutral-200 bg-color:primary-900@min-[600px] text-color:primary-100@min-[600px] p-y:[10px] p-x:3x font-family:mono font-size:[12px]";
const containerControlsClassName = "d:flex flex-wrap:wrap align-items:center gap:2x m-b:3x";
const containerButtonClassName =
  "appearance:none min-h:[38px] p-y:[7px] p-x:[11px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:primary-900@hover rd:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,var(--color-primary-900)_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const queryContainerClassName = "container-type:inline-size box-sizing:border-box max-w:100% overflow:auto p:3x border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const responsiveReferenceClassName = "d:grid gap:6x max-w:[860px] font-family:sans font-size:[14px] line-height:[1.5]";
const responsiveReferenceStackClassName = "d:grid gap:1x min-w:0";
const chipRowClassName = "d:flex flex-wrap:wrap gap:2x";
const introCodeClassName = "font-family:mono";
const introLinkClassName = "text-color:primary-900";

function Chip({ children }: { children: ReactNode }) {
  return <code className={chipClassName}>{children}</code>;
}

function Section({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className={sectionClassName}>
      <div className={sectionHeaderClassName}>
        <h3 className={sectionTitleClassName}>{title}</h3>
        {intro ? <p className={sectionIntroClassName}>{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}

function BreakpointGrid() {
  return (
    <div className={breakpointGridClassName}>
      {Object.entries(STORY_BREAKPOINTS).map(([k, v]) => (
        <div key={k} className="d:contents">
          <span className={breakpointTokenClassName}>@{k}</span>
          <span className={breakpointValueClassName}>{v}</span>
          <span className={breakpointValueClassName}>@media (min-width: {v})</span>
        </div>
      ))}
    </div>
  );
}

function ActiveBreakpointPills() {
  return (
    <div className={activePillsClassName}>
      <span className="font-size:[13px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]">Active now:</span>
      <span className={`d:inline-block d:none@xs ${pillClassName}`}>base &lt; xs</span>
      <span className={`d:none d:inline-block@xs d:none@sm ${pillClassName}`}>@xs</span>
      <span className={`d:none d:inline-block@sm d:none@md ${pillClassName}`}>@sm</span>
      <span className={`d:none d:inline-block@md d:none@lg ${pillClassName}`}>@md</span>
      <span className={`d:none d:inline-block@lg d:none@xl ${pillClassName}`}>@lg</span>
      <span className={`d:none d:inline-block@xl ${pillClassName}`}>@xl</span>
    </div>
  );
}

function ResponsiveLabeledSample({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className={responsiveSampleClassName}>
      <p className={responsiveSampleLabelClassName}>{label}</p>
      {children}
    </div>
  );
}

function ContainerConditionSample() {
  const [wide, setWide] = useState(false);

  return (
    <ResponsiveLabeledSample label="container-type:inline-size + flex-direction:row@container-sm">
      <div className={responsiveSurfaceClassName}>
        <div className={containerControlsClassName}>
          <button type="button" className={containerButtonClassName} data-responsive-container-trigger="" aria-pressed={wide} onClick={() => setWide((current) => !current)}>
            {wide ? "Use 320px container" : "Use 440px container"}
          </button>
          <span className={mutedSmallClassName} aria-live="polite">
            {wide ? "440px: above @container-sm (24rem) on a wide viewport" : "320px: below @container-sm (24rem)"}
          </span>
        </div>
        <div data-responsive-container={wide ? "wide" : "compact"} data-responsive-container-wide-class="w:[440px]" className={`${queryContainerClassName} ${wide ? "w:[440px]" : "w:[320px]"}`}>
          <div data-responsive-container-content="" className="d:flex flex-direction:column flex-direction:row@container-sm gap:[10px]">
            <div className="flex-shrink:0 w:14 h:14 bg-color:primary-900" />
            <div className={mutedSmallClassName}>The content stacks below 24rem and becomes a row when this query container reaches 24rem. On a narrow viewport, max-w:100% safely keeps the wide state below the threshold.</div>
          </div>
        </div>
      </div>
    </ResponsiveLabeledSample>
  );
}

const responsiveExampleGroups = [
  {
    title: "Viewport breakpoints",
    note: "Named breakpoints are min-width conditions. An unconditioned utility applies first; the @breakpoint suffix layers changes from that width up.",
    samples: [
      <>
        <ResponsiveLabeledSample label="@xs / @sm / @md / @lg / @xl">
          <div className={responsiveSurfaceClassName}>
            <BreakpointGrid />
          </div>
        </ResponsiveLabeledSample>
        <ResponsiveLabeledSample label="display toggles">
          <div className={responsiveSurfaceClassName}>
            <ActiveBreakpointPills />
          </div>
        </ResponsiveLabeledSample>
      </>,
    ],
  },
  {
    title: "Mobile-first overrides",
    note: "Start with the smallest-size utility, then add larger breakpoint variants that override from that viewport upward.",
    samples: [
      <ResponsiveLabeledSample key="mobile-first-size" label="w:16 h:16 w:32@md h:32@md w:48@lg h:48@lg">
        <div className={responsiveSurfaceClassName}>
          <div className="w:16 h:16 w:32@md h:32@md w:48@lg h:48@lg bg-color:primary-900" />
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "@sm is not small screens",
    note: "A breakpoint means at this width and up. To style mobile, use the unconditioned utility and override upward.",
    samples: [
      <ResponsiveLabeledSample key="small-screen-copy" label="text-align:center text-align:left@sm">
        <div className={responsiveSurfaceClassName}>
          <p className="text-align:center text-align:left@sm m:0">This text is center-flex by default and left-aligns from @sm.</p>
          <p className={mutedParagraphClassName}>
            <Chip>text-align:center@sm</Chip> would only center at @sm and up, leaving mobile at the default.
          </p>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Responsive layout",
    note: "Classic component layout: stacked on small screens, side-by-side from @md by changing flex-direction.",
    samples: [
      <ResponsiveLabeledSample key="responsive-layout" label="d:flex flex-direction:column flex-direction:row@md">
        <div className={responsiveSurfaceClassName}>
          <div className={responsiveCardClassName}>
            <div className={responsiveMediaClassName}>media</div>
            <div className={responsiveCardCopyClassName}>
              <strong>Responsive card</strong>
              <span className={mutedSmallClassName}>Column on mobile, row at @md, with the media block fixed-width.</span>
            </div>
          </div>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Responsive ranges",
    note: "Stack a min and max condition to target a band. @md@max-lg includes the exact @lg boundary because the emitted max-width query is inclusive.",
    samples: [
      <ResponsiveLabeledSample key="responsive-range" label="d:none d:flex@md@max-lg">
        <div className={responsiveSurfaceClassName}>
          <div className={rangeBannerClassName}>visible from @md through the @lg boundary</div>
          <p className={mutedParagraphClassName}>Hidden below @md and above @lg.</p>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Arbitrary breakpoints",
    note: "Use @min-[...] and @max-[...] for one-off widths without changing the standard breakpoint map.",
    samples: [
      <ResponsiveLabeledSample key="arbitrary-breakpoint" label="bg-color:neutral-200 bg-color:primary-900@min-[600px] text-color:primary-100@min-[600px]">
        <div className={responsiveSurfaceClassName}>
          <div className={arbitraryBannerClassName}>neutral-200 below 600px, primary-900 at &gt;= 600px</div>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "CSS entry configuration",
    note: "The standard preset owns the named viewport breakpoints. Application setup stays in the CSS entry; do not add teacss.config.* just to change these names.",
    samples: [
      <ResponsiveLabeledSample key="css-entry" label="index.css">
        <pre className={responsiveCodeBlockClassName}>
          <code>
            <HighlightedCode
              language="css"
              code={`/* index.css */
@presets "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;

/* Use the preset names: @xs @sm @md @lg @xl.
   Use @min-[600px] / @max-[600px] for one-off widths. */`}
            />
          </code>
        </pre>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Container conditions",
    note: "Use @container-* when the condition should resolve against the nearest query container instead of the viewport. The button provides a deterministic keyboard-operable width change.",
    samples: [<ContainerConditionSample key="container-conditions" />],
  },
] as const satisfies readonly CoreExampleGroup<ReactNode>[];

function ResponsiveExamplesSection() {
  return (
    <CoreExampleGroups
      groups={responsiveExampleGroups}
      listAttribute="data-responsive-example-list"
      renderSamples={(group) => (
        <div className={demoSampleGridClassName}>
          {group.samples.map((sample, index) => (
            <Fragment key={index}>{sample}</Fragment>
          ))}
        </div>
      )}
      rowAttribute="data-responsive-example-row"
    />
  );
}

function ResponsiveReference() {
  return (
    <section className={responsiveReferenceClassName}>
      <Section title="Viewport breakpoints" intro="Each named breakpoint is a min-width condition. Use max-* or arbitrary min/max forms when a range needs an upper bound or a one-off value.">
        <div className={responsiveReferenceStackClassName}>
          <BreakpointGrid />
          <div className={breakpointGridClassName}>
            <span className={breakpointTokenClassName}>@max-sm</span>
            <span className={breakpointValueClassName}>768px</span>
            <span className={breakpointValueClassName}>@media (max-width: 768px)</span>
            <span className={breakpointTokenClassName}>@min-[600px]</span>
            <span className={breakpointValueClassName}>arbitrary</span>
            <span className={breakpointValueClassName}>@media (min-width: 600px)</span>
            <span className={breakpointTokenClassName}>@max-[600px]</span>
            <span className={breakpointValueClassName}>arbitrary</span>
            <span className={breakpointValueClassName}>@media (max-width: 600px)</span>
          </div>
        </div>
      </Section>
      <Section title="Container conditions" intro="Container conditions follow the same suffix model, but resolve against the nearest query container instead of the viewport.">
        <div className={chipRowClassName}>
          {["@container-sm", "@container-max-sm", "@container-sm/sidebar", "@container-min-[475px]"].map((token) => (
            <Chip key={token}>{token}</Chip>
          ))}
        </div>
      </Section>
    </section>
  );
}

export function ResponsiveDemo(): ReactNode {
  return (
    <DemoCanvasWithReference
      title="responsive"
      intro={
        <>
          TeaCSS is <strong>mobile-first</strong>. An unconditioned utility applies at every size; append a breakpoint condition — <Chip>@xs</Chip> <Chip>@sm</Chip> <Chip>@md</Chip> <Chip>@lg</Chip> <Chip>@xl</Chip> — and it takes effect at that width <em>and up</em>. It's just the{" "}
          <code className={introCodeClassName}>@</code> condition axis: <Chip>w:16 h:16 w:32@md h:32@md</Chip>. Resize the window to watch the demos change. Breakpoint conditions follow the width-query model in{" "}
          <a href="https://www.w3.org/TR/mediaqueries-5/" target="_blank" rel="noreferrer" className={introLinkClassName}>
            W3C Media Queries Level 5
          </a>
          .
        </>
      }
      examplesNote="Each example focuses on one responsive authoring form: viewport breakpoints, mobile-first overrides, ranges, arbitrary widths, CSS entry configuration, and container conditions."
      reference={<ResponsiveReference />}
      referenceNote="Named viewport breakpoints and container condition suffixes. Open when you need the generated condition surface."
    >
      <ResponsiveExamplesSection />
    </DemoCanvasWithReference>
  );
}
