import { type CSSProperties, Fragment, type ReactNode } from "react";
import { HighlightedCode } from "../_shared/CodeHighlight";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoLabeledSample, demoSampleGrid, demoSampleLabel, demoFrame as frame } from "../_shared/DemoPrimitives";
import { type CoreExampleGroup, CoreExampleGroups } from "../_shared/StandardStorySections";

// How to do responsive design in TeaCSS (mirrors tailwindcss.com/docs/responsive-design,
// TeaCSS syntax). The demos use real TeaCSS classes — the PostCSS plugin scans this
// file and emits their CSS — so they actually respond as you resize the window.
// `@breakpoint` is just the condition axis: append it to any utility.

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const muted = "color-mix(in oklab, currentColor 56%, transparent)";
const hairline = "color-mix(in oklab, currentColor 12%, transparent)";
const chipBg = "color-mix(in oklab, currentColor 7%, transparent)";
const accent = "#0f766e";
const STORY_BREAKPOINTS = {
  xs: "520px",
  sm: "768px",
  md: "1024px",
  lg: "1280px",
  xl: "1640px",
} as const;

function Chip({ children }: { children: ReactNode }) {
  return <code style={{ fontFamily: mono, fontSize: 12, color: accent, background: chipBg, padding: "2px 7px", whiteSpace: "nowrap" }}>{children}</code>;
}

function Section({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 3, paddingBottom: 8, borderBottom: `1px solid ${hairline}` }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{title}</h3>
        {intro ? <p style={{ margin: 0, fontSize: 13, color: muted, lineHeight: 1.6, maxWidth: "66ch" }}>{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}

const pill: CSSProperties = { fontFamily: mono, fontSize: 12, fontWeight: 600, color: "#fff", background: accent, padding: "4px 10px" };
const responsiveWideSample: CSSProperties = { flex: "1 1 340px", minWidth: 0 };
const responsiveSampleLabel: CSSProperties = { ...demoSampleLabel, overflowWrap: "anywhere", wordBreak: "break-word" };
const responsiveSurface: CSSProperties = { ...frame, padding: 16, minWidth: 0, boxSizing: "border-box" };
const responsiveCodeBlock: CSSProperties = { margin: 0, fontFamily: mono, fontSize: 12.5, background: chipBg, padding: 14, overflowX: "auto", lineHeight: 1.6, width: "100%", boxSizing: "border-box" };

function BreakpointGrid() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "auto auto 1fr", gap: "4px 16px", fontFamily: mono, fontSize: 12.5, alignItems: "baseline" }}>
      {Object.entries(STORY_BREAKPOINTS).map(([k, v]) => (
        <div key={k} style={{ display: "contents" }}>
          <span style={{ color: accent }}>@{k}</span>
          <span style={{ color: muted }}>{v}</span>
          <span style={{ color: muted }}>@media (min-width: {v})</span>
        </div>
      ))}
    </div>
  );
}

function ActiveBreakpointPills() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <span style={{ fontSize: 13, color: muted }}>Active now:</span>
      <span className="display:inline-block display:none@xs" style={pill}>
        base &lt; xs
      </span>
      <span className="display:none display:inline-block@xs display:none@sm" style={pill}>
        @xs
      </span>
      <span className="display:none display:inline-block@sm display:none@md" style={pill}>
        @sm
      </span>
      <span className="display:none display:inline-block@md display:none@lg" style={pill}>
        @md
      </span>
      <span className="display:none display:inline-block@lg display:none@xl" style={pill}>
        @lg
      </span>
      <span className="display:none display:inline-block@xl" style={pill}>
        @xl
      </span>
    </div>
  );
}

function ResponsiveLabeledSample({ label, children, style }: { label: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ ...demoLabeledSample, ...responsiveWideSample, ...style }}>
      <p style={responsiveSampleLabel}>{label}</p>
      {children}
    </div>
  );
}

const responsiveExampleGroups = [
  {
    title: "Viewport breakpoints",
    note: "Named breakpoints are min-width conditions. A bare utility applies first; the @breakpoint suffix layers changes from that width up.",
    samples: [
      <>
        <ResponsiveLabeledSample label="@xs / @sm / @md / @lg / @xl">
          <div style={responsiveSurface}>
            <BreakpointGrid />
          </div>
        </ResponsiveLabeledSample>
        <ResponsiveLabeledSample label="display toggles">
          <div style={responsiveSurface}>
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
        <div style={responsiveSurface}>
          <div className="w:16 h:16 w:32@md h:32@md w:48@lg h:48@lg" style={{ background: accent }} />
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "@sm is not small screens",
    note: "A breakpoint means at this width and up. To style mobile, use the bare utility and override upward.",
    samples: [
      <ResponsiveLabeledSample key="small-screen-copy" label="text-align:center text-align:left@sm">
        <div style={responsiveSurface}>
          <p className="text-align:center text-align:left@sm" style={{ margin: 0 }}>
            This text is centered by default and left-aligns from @sm.
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 12.5, color: muted }}>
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
      <ResponsiveLabeledSample key="responsive-layout" label="flex flex-direction:column flex-direction:row@md">
        <div style={responsiveSurface}>
          <div className="flex flex-direction:column flex-direction:row@md" style={{ gap: 14, border: `1px solid ${hairline}`, overflow: "hidden" }}>
            <div className="w:24 h:24 w:32@md h:32@md" style={{ background: accent, flexShrink: 0, display: "grid", placeItems: "center", color: "#fff", fontFamily: mono, fontSize: 12 }}>
              media
            </div>
            <div className="p:5x" style={{ display: "grid", gap: 4, alignContent: "center" }}>
              <strong>Responsive card</strong>
              <span style={{ fontSize: 12.5, color: muted }}>Column on mobile, row at @md, with the media block fixed-width.</span>
            </div>
          </div>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Responsive ranges",
    note: "Stack a min and a max condition to target a band. @md@max-lg means md up to lg only.",
    samples: [
      <ResponsiveLabeledSample key="responsive-range" label="display:none flex@md@max-lg">
        <div style={responsiveSurface}>
          <div className="display:none flex@md@max-lg" style={{ background: "color-mix(in oklab, #16a34a 85%, transparent)", color: "#fff", padding: "8px 12px", fontFamily: mono, fontSize: 12 }}>
            visible only @md-@lg
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 12.5, color: muted }}>Hidden below @md and at @lg and up.</p>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "Arbitrary breakpoints",
    note: "Use @min-[...] and @max-[...] for one-off widths without changing the standard breakpoint map.",
    samples: [
      <ResponsiveLabeledSample key="arbitrary-breakpoint" label="bg-color:slate-200 bg-color:sky-500@min-[600px]">
        <div style={responsiveSurface}>
          <div className="bg-color:slate-200 bg-color:sky-500@min-[600px]" style={{ padding: "10px 12px", fontFamily: mono, fontSize: 12 }}>
            slate-200 below 600px, sky-500 at &gt;= 600px
          </div>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
  {
    title: "CSS entry configuration",
    note: "The standard preset owns the named viewport breakpoints. Application setup stays in the CSS entry; do not add teacss.config.* just to change these names.",
    samples: [
      <ResponsiveLabeledSample key="css-entry" label="index.css">
        <pre style={responsiveCodeBlock}>
          <code>
            <HighlightedCode
              language="css"
              code={`/* index.css */
@preset "@teacss/preset-standard";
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
    note: "Use @container-* when the condition should resolve against the nearest query container instead of the viewport.",
    samples: [
      <ResponsiveLabeledSample key="container-conditions" label="container-type:inline-size + flex-direction:row@container-sm">
        <div style={responsiveSurface}>
          <div className="container-type:inline-size" style={{ resize: "horizontal", overflow: "auto", border: `1px dashed ${hairline}`, padding: 12, minWidth: 180, maxWidth: "100%", width: 320 }}>
            <div className="flex flex-direction:column flex-direction:row@container-sm" style={{ gap: 10 }}>
              <div className="w:14 h:14" style={{ background: accent, flexShrink: 0 }} />
              <div style={{ fontSize: 12.5, color: muted }}>Stacks while the container is narrow; rows once it passes @container-sm.</div>
            </div>
          </div>
        </div>
      </ResponsiveLabeledSample>,
    ],
  },
] as const satisfies readonly CoreExampleGroup<ReactNode>[];

function ResponsiveExamplesSection() {
  return (
    <CoreExampleGroups
      groups={responsiveExampleGroups}
      listAttribute="data-responsive-example-list"
      renderSamples={(group) => (
        <div style={demoSampleGrid}>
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
    <section style={{ display: "grid", gap: 24, fontFamily: sans, fontSize: 14, lineHeight: 1.5, maxWidth: 860 }}>
      <Section title="Viewport breakpoints" intro="Each named breakpoint is a min-width condition. Use max-* or arbitrary min/max forms when a range needs an upper bound or a one-off value.">
        <div style={{ display: "grid", gap: 4 }}>
          <BreakpointGrid />
          <div style={{ display: "grid", gridTemplateColumns: "auto auto 1fr", gap: "4px 16px", fontFamily: mono, fontSize: 12.5, alignItems: "baseline" }}>
            <span style={{ color: accent }}>@max-sm</span>
            <span style={{ color: muted }}>768px</span>
            <span style={{ color: muted }}>@media (max-width: 768px)</span>
            <span style={{ color: accent }}>@min-[600px]</span>
            <span style={{ color: muted }}>arbitrary</span>
            <span style={{ color: muted }}>@media (min-width: 600px)</span>
            <span style={{ color: accent }}>@max-[600px]</span>
            <span style={{ color: muted }}>arbitrary</span>
            <span style={{ color: muted }}>@media (max-width: 600px)</span>
          </div>
        </div>
      </Section>
      <Section title="Container conditions" intro="Container conditions follow the same suffix model, but resolve against the nearest query container instead of the viewport.">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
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
          TeaCSS is <strong>mobile-first</strong>. A bare utility applies at every size; append a breakpoint condition — <Chip>@xs</Chip> <Chip>@sm</Chip> <Chip>@md</Chip> <Chip>@lg</Chip> <Chip>@xl</Chip> — and it takes effect at that width <em>and up</em>. It's just the <code style={{ fontFamily: mono }}>@</code>{" "}
          condition axis: <Chip>w:16 h:16 w:32@md h:32@md</Chip>. Resize the window to watch the demos change. Breakpoint conditions follow the width-query model in{" "}
          <a href="https://www.w3.org/TR/mediaqueries-5/" target="_blank" rel="noreferrer" style={{ color: accent }}>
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
