import type { CSSProperties, ReactNode } from "react";
import { HighlightedCode } from "../_shared/CodeHighlight";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";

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

/** A worked example: a mono class string above the live element it's applied to. */
function Example({ code, children, note }: { code: ReactNode; children: ReactNode; note?: ReactNode }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <code style={{ fontFamily: mono, fontSize: 12.5, color: accent, background: chipBg, padding: "6px 9px", justifySelf: "start" }}>{code}</code>
      <div style={{ border: `1px solid ${hairline}`, padding: 16, background: "color-mix(in oklab, currentColor 2.5%, transparent)" }}>{children}</div>
      {note ? <p style={{ margin: 0, fontSize: 12.5, color: muted, lineHeight: 1.5 }}>{note}</p> : null}
    </div>
  );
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

function ResponsiveReference() {
  return (
    <section style={{ display: "grid", gap: 24, fontFamily: sans, fontSize: 14, lineHeight: 1.5, maxWidth: 860 }}>
      <Section title="Viewport breakpoints" intro="Each named breakpoint is a min-width condition. Use max-* or arbitrary min/max forms when a range needs an upper bound or a one-off value.">
        <div style={{ display: "grid", gridTemplateColumns: "auto auto 1fr", gap: "4px 16px", fontFamily: mono, fontSize: 12.5, alignItems: "baseline" }}>
          {Object.entries(STORY_BREAKPOINTS).map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <span style={{ color: accent }}>@{k}</span>
              <span style={{ color: muted }}>{v}</span>
              <span style={{ color: muted }}>@media (min-width: {v})</span>
            </div>
          ))}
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
          condition axis: <Chip>square:16 square:32@md</Chip>. Resize the window to watch the demos change.
        </>
      }
      reference={<ResponsiveReference />}
    >
      <Section title="Breakpoints" intro="Each breakpoint is a min-width media query. Bare @sm targets the viewport; component-level sizing uses @container-* (last section).">
        <div style={{ display: "grid", gridTemplateColumns: "auto auto 1fr", gap: "4px 16px", fontFamily: mono, fontSize: 12.5, alignItems: "baseline" }}>
          {Object.entries(STORY_BREAKPOINTS).map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <span style={{ color: accent }}>@{k}</span>
              <span style={{ color: muted }}>{v}</span>
              <span style={{ color: muted }}>@media (min-width: {v})</span>
            </div>
          ))}
        </div>
        {/* Live "current breakpoint": exactly one pill is shown via display toggles. */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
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
      </Section>

      <Section title="Mobile-first" intro="Start with the base (smallest) style, then layer enhancements upward. The bare utility is the foundation; each @breakpoint overrides from that width up.">
        <Example code="square:16 square:32@md square:48@lg" note="16 (4rem) by default, 32 at @md, 48 at @lg. Grows as the viewport widens.">
          <div className="square:16 square:32@md square:48@lg" style={{ background: accent }} />
        </Example>
      </Section>

      <Section title="The gotcha: @sm is not “small screens”" intro="A breakpoint means “at this width and up”, not “only on small screens”. To style mobile, use the bare utility; override upward.">
        <Example code="text-align:center text-align:left@sm" note="✓ Centered on mobile, left-aligned at @sm and up.">
          <p className="text-align:center text-align:left@sm" style={{ margin: 0 }}>
            This text is centered by default and left-aligns from @sm.
          </p>
        </Example>
        <p style={{ margin: 0, fontSize: 12.5, color: muted }}>
          ✗ <Chip>text-align:center@sm</Chip> would only center at @sm and up — leaving mobile at the default. Don't reach for a breakpoint to target mobile.
        </p>
      </Section>

      <Section title="A responsive component" intro="Stacked on small screens, side-by-side from @md — the classic card. Flip flex-direction at the breakpoint.">
        <Example code="flex flex-column flex-row@md" note="Resize across @md (1024px) to see the layout switch.">
          <div className="flex flex-column flex-row@md" style={{ gap: 14, border: `1px solid ${hairline}`, overflow: "hidden" }}>
            <div className="square:24 square:full@md" style={{ background: accent, flexShrink: 0, minHeight: 96, display: "grid", placeItems: "center", color: "#fff", fontFamily: mono, fontSize: 12 }}>
              media
            </div>
            <div className="p:5x" style={{ display: "grid", gap: 4, alignContent: "center" }}>
              <strong>Responsive card</strong>
              <span style={{ fontSize: 12.5, color: muted }}>Column on mobile → row at @md, with the media block fixed-width.</span>
            </div>
          </div>
        </Example>
      </Section>

      <Section title="Ranges & a single breakpoint" intro="Conditions stack with AND — write a min and a max together to target a band. @md@max-lg = from md up to lg only.">
        <Example code="display:none flex@md@max-lg" note="This bar appears only between @md and @lg. Two stacked media conditions nest.">
          <div className="display:none flex@md@max-lg" style={{ background: "color-mix(in oklab, #16a34a 85%, transparent)", color: "#fff", padding: "8px 12px", fontFamily: mono, fontSize: 12 }}>
            visible only @md–@lg
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 12.5, color: muted }}>(Hidden below @md and at @lg and up.)</p>
        </Example>
      </Section>

      <Section title="Arbitrary breakpoints" intro="One-off widths without changing the preset theme: @min-[…] / @max-[…].">
        <Example code="bg-color:slate-200 bg-color:sky-500@min-[600px]" note="Swaps colour at exactly 600px.">
          <div className="bg-color:slate-200 bg-color:sky-500@min-[600px]" style={{ padding: "10px 12px", fontFamily: mono, fontSize: 12 }}>
            slate-200 below 600px · sky-500 at ≥ 600px
          </div>
        </Example>
      </Section>

      <Section title="Where breakpoint names come from" intro="The named viewport breakpoints on this page come from the standard preset. Application configuration stays in the CSS entry; do not add teacss.config.* just to change these names.">
        <pre style={{ margin: 0, fontFamily: mono, fontSize: 12.5, background: chipBg, padding: 14, overflowX: "auto", lineHeight: 1.6 }}>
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
      </Section>

      <Section title="Container queries" intro="Respond to a parent's size instead of the viewport — component-level responsiveness. Mark a container with container-type, then use @container-* inside (sizes: sm 24rem … 2xl 42rem).">
        <Example code="container-type:inline-size  +  flex-column flex-row@container-sm" note="Drag the bottom-right corner to resize the container — the inner card flips at @container-sm (24rem), independent of the viewport.">
          <div className="container-type:inline-size" style={{ resize: "horizontal", overflow: "auto", border: `1px dashed ${hairline}`, padding: 12, minWidth: 180, maxWidth: "100%", width: 320 }}>
            <div className="flex flex-column flex-row@container-sm" style={{ gap: 10 }}>
              <div className="square:14" style={{ background: accent, flexShrink: 0 }} />
              <div style={{ fontSize: 12.5, color: muted }}>Stacks while the container is narrow; rows once it passes @container-sm.</div>
            </div>
          </div>
        </Example>
      </Section>
    </DemoCanvasWithReference>
  );
}
