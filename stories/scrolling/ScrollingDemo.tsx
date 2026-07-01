import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleGuidanceRow, RuleGuidanceSection, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const scroller = { display: "flex", gap: 12, overflowX: "auto", padding: 8, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)" } as const;
const card = { minWidth: 120, height: 80, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const box = { padding: 8, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)" } as const;

// Per-property demos: each renders above its property's reference list.

const scrollbarWidthRows = [
  ["scrollbar-width:auto", "scrollbar-width:auto;"],
  ["scrollbar-width:thin", "scrollbar-width:thin;"],
  ["scrollbar-width:none", "scrollbar-width:none;"],
] as const;

const scrollbarWidthGroups: RuleTokenGroup[] = [
  {
    title: "scrollbar-width",
    rows: scrollbarWidthRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const snapTypeRows = [
  { className: "snap-type:none", guidance: "Turn snapping off when normal free scrolling is more predictable.", css: "scroll-snap-type:none;" },
  { className: "snap-type:x", guidance: "Snap only along the physical horizontal axis.", css: "scroll-snap-type:x;" },
  { className: "snap-type:y", guidance: "Snap only along the physical vertical axis.", css: "scroll-snap-type:y;" },
  { className: "snap-type:both", guidance: "Allow snapping on both physical axes.", css: "scroll-snap-type:both;" },
  { className: "snap-type:block", guidance: "Snap along the block axis, following the writing mode.", css: "scroll-snap-type:block;" },
  { className: "snap-type:inline", guidance: "Snap along the inline axis, following the writing mode.", css: "scroll-snap-type:inline;" },
  { className: "snap-type:x-mandatory", guidance: "Horizontal snapping must finish on a snap point.", css: "scroll-snap-type:x mandatory;" },
  { className: "snap-type:y-mandatory", guidance: "Vertical snapping must finish on a snap point.", css: "scroll-snap-type:y mandatory;" },
  { className: "snap-type:x-proximity", guidance: "Horizontal snapping happens only when the scroll lands near a snap point.", css: "scroll-snap-type:x proximity;" },
  { className: "snap-type:both-proximity", guidance: "Two-axis snapping stays softer by using proximity strictness.", css: "scroll-snap-type:both proximity;" },
] satisfies readonly RuleGuidanceRow[];

const overscrollBehaviorRows = [
  { className: "overscroll-behavior:auto", guidance: "Let scroll gestures chain to a parent scroller when this one reaches an edge.", css: "overscroll-behavior:auto;" },
  { className: "overscroll-behavior:contain", guidance: "Keep the gesture inside this scroller, but preserve local bounce affordances.", css: "overscroll-behavior:contain;" },
  { className: "overscroll-behavior:none", guidance: "Block scroll chaining and browser edge effects.", css: "overscroll-behavior:none;" },
  { className: "overscroll-behavior-x:contain", guidance: "Only lock horizontal scroll chaining.", css: "overscroll-behavior-x:contain;" },
  { className: "overscroll-behavior-y:none", guidance: "Only lock vertical scroll chaining and edge effects.", css: "overscroll-behavior-y:none;" },
] satisfies readonly RuleGuidanceRow[];

const scrollbarGutterRows = [
  { className: "scrollbar-gutter:auto", guidance: "Use the browser default: no extra gutter is reserved until needed.", css: "scrollbar-gutter:auto;" },
  { className: "scrollbar-gutter:stable", guidance: "Reserve gutter space so text does not shift when scrolling appears.", css: "scrollbar-gutter:stable;" },
  { className: "scrollbar-gutter:both-edges", guidance: "Reserve stable gutters on both inline edges for centered layouts.", css: "scrollbar-gutter:stable both-edges;" },
] satisfies readonly RuleGuidanceRow[];

const scrollPaddingRows = [
  { className: "scroll-p:1x", guidance: "Use a tiny snap viewport inset.", css: "scroll-padding:var(--spacing-1x);" },
  { className: "scroll-p:4x", guidance: "Use a comfortable all-sides snap viewport inset.", css: "scroll-padding:var(--spacing-4x);" },
  { className: "scroll-p:8x", guidance: "Use a generous inset when snapped cards need strong breathing room.", css: "scroll-padding:var(--spacing-8x);" },
  { className: "scroll-px:4x", guidance: "Inset the inline axis on both start and end edges.", css: "scroll-padding-inline:var(--spacing-4x);" },
  { className: "scroll-py:4x", guidance: "Inset the block axis on both start and end edges.", css: "scroll-padding-block:var(--spacing-4x);" },
  { className: "scroll-pt:4x", guidance: "Offset snapping from the physical top edge.", css: "scroll-padding-top:var(--spacing-4x);" },
  { className: "scroll-pl:4x", guidance: "Offset snapping from the physical left edge.", css: "scroll-padding-left:var(--spacing-4x);" },
] satisfies readonly RuleGuidanceRow[];

const scrollMarginRows = [
  { className: "scroll-m:1x", guidance: "Use a tiny snap-area offset around each target.", css: "scroll-margin:var(--spacing-1x);" },
  { className: "scroll-m:4x", guidance: "Use a comfortable all-sides snap-area offset.", css: "scroll-margin:var(--spacing-4x);" },
  { className: "scroll-m:8x", guidance: "Use a larger target offset when fixed UI would otherwise cover the snapped item.", css: "scroll-margin:var(--spacing-8x);" },
  { className: "scroll-mx:4x", guidance: "Expand the snap area on both inline edges.", css: "scroll-margin-inline:var(--spacing-4x);" },
  { className: "scroll-my:4x", guidance: "Expand the snap area on both block edges.", css: "scroll-margin-block:var(--spacing-4x);" },
  { className: "scroll-mt:4x", guidance: "Offset the snap area from the physical top edge.", css: "scroll-margin-top:var(--spacing-4x);" },
  { className: "scroll-ml:4x", guidance: "Offset the snap area from the physical left edge.", css: "scroll-margin-left:var(--spacing-4x);" },
] satisfies readonly RuleGuidanceRow[];

export function ScrollSnapTypeDemo() {
  return (
    <DemoCanvas title="scroll-snap-type" intro="Turns a scroll container into a snap container and sets the snap axis and strictness.">
      <RuleGuidanceSection label="snap-type:" note="Choose an axis first, then add mandatory or proximity strictness when the scroll should settle on snap points." rows={snapTypeRows} anchorPrefix="snap-type">
        <div style={rulePreviewRow}>
          <section className="snap-type:x-mandatory" style={scroller} aria-label="snap-type:x-mandatory horizontal scroller">
            {["one", "two", "three", "four", "five"].map((t) => (
              <div key={t} className="snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
          <section className="snap-type:y-mandatory" style={{ ...scroller, display: "grid", height: 120, overflowX: "hidden", overflowY: "auto" }} aria-label="snap-type:y-mandatory vertical scroller">
            {["top", "mid", "end"].map((t) => (
              <div key={t} className="snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ScrollSnapAlignDemo() {
  return (
    <DemoCanvas title="scroll-snap-align" intro="Sets which edge of a snap child aligns to the snap viewport.">
      <DemoSection label="snap-align:center" note="Same snap container, but each card centers itself in the viewport when scrolling stops.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["a", "b", "c", "d", "e"].map((t) => (
            <div key={t} className="snap-align:center" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollPaddingDemo() {
  return (
    <DemoCanvas title="scroll-padding" intro="Insets the snap viewport so snapped items stop short of the container edge.">
      <RuleGuidanceSection label="scroll-p:" note="Scroll padding is directional padding for the snap viewport; it belongs on the scroll container." rows={scrollPaddingRows} anchorPrefix="scroll-padding">
        <div className="snap-type:x-mandatory scroll-p:8x" style={scroller}>
          {["1", "2", "3", "4", "5"].map((t) => (
            <div key={t} className="snap-align:start" style={card}>
              {t}
            </div>
          ))}
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ScrollMarginDemo() {
  return (
    <DemoCanvas title="scroll-margin" intro="Offsets a snap child's snap area from the container start.">
      <RuleGuidanceSection label="scroll-m:" note="Scroll margin is directional margin for the target's snap area; it belongs on the snapped child." rows={scrollMarginRows} anchorPrefix="scroll-margin">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["w", "x", "y", "z"].map((t, i) => (
            <div key={t} className={i === 1 ? "snap-align:start scroll-ml:8x" : "snap-align:start"} style={card}>
              {t}
            </div>
          ))}
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ScrollBehaviorDemo() {
  return (
    <DemoCanvas title="scroll-behavior" intro="Makes programmatic and anchor scrolling animate smoothly instead of jumping.">
      <DemoSection label="scroll-behavior:smooth" note="Anchor jumps inside this box animate smoothly instead of snapping instantly.">
        <div className="scroll-behavior:smooth" style={{ ...box, height: 100, overflowY: "auto" }}>
          <a href="#scroll-bottom" style={{ color: "#7c3aed" }}>
            jump to bottom ↓
          </a>
          <div style={{ height: 220 }} />
          <div id="scroll-bottom">↑ smoothly scrolled here</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OverscrollBehaviorDemo() {
  return (
    <DemoCanvas title="overscroll-behavior" intro="Controls scroll chaining when a scrollable area reaches its edge.">
      <RuleGuidanceSection label="overscroll-behavior:" note="Use the shorthand for both axes, or axis-specific x/y utilities when only one scroll direction should stop chaining." rows={overscrollBehaviorRows} anchorPrefix="overscroll-behavior">
        <div style={rulePreviewRow}>
          <div className="overscroll-behavior:contain" style={{ ...box, height: 100, overflowY: "auto", width: 220 }}>
            <div style={{ height: 260 }}>vertical chaining is contained at this edge</div>
          </div>
          <div className="overscroll-behavior-x:contain" style={{ ...box, height: 100, overflowX: "auto", width: 220, whiteSpace: "nowrap" }}>
            <div style={{ width: 520 }}>axis-specific horizontal chaining is contained</div>
          </div>
          <div className="overscroll-behavior-y:none" style={{ ...box, height: 100, overflowY: "auto", width: 220 }}>
            <div style={{ height: 260 }}>vertical edge effects and chaining are both blocked</div>
          </div>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ScrollbarWidthDemo() {
  return (
    <DemoCanvas title="scrollbar-width" intro="Selects a thin scrollbar, hides it, or keeps the default width.">
      <div style={ruleStack}>
        <RuleExample label="scrollbar-width:" note="Scrollbar width utilities choose the default width, a thinner scrollbar, or a hidden scrollbar while preserving scrolling.">
          <RuleTokenGroups groups={scrollbarWidthGroups} anchorPrefix="scrollbar-width" />
        </RuleExample>

        <DemoSection label="scrollbar-width:thin" note="Renders a thinner scrollbar where supported (Firefox / Chromium).">
          <div className="scrollbar-width:thin" style={{ ...box, height: 80, overflowY: "auto" }}>
            <div style={{ height: 200 }}>thin scrollbar</div>
          </div>
        </DemoSection>

        <DemoSection label="scrollbar-width:none" note="Hides the scrollbar entirely while keeping the area scrollable.">
          <div className="scrollbar-width:none" style={{ ...box, height: 80, overflowY: "auto" }}>
            <div style={{ height: 200 }}>scrollbar hidden — still scrolls</div>
          </div>
        </DemoSection>
      </div>
    </DemoCanvas>
  );
}

export function ScrollbarColorDemo() {
  return (
    <DemoCanvas title="scrollbar-color" intro="Sets the scrollbar thumb (and track) color where supported.">
      <DemoSection label="scrollbar-color:violet-500" note="Sets the scrollbar thumb color (and track) where supported.">
        <div className="scrollbar-color:violet-500" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>colored scrollbar thumb</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollbarThumbDemo() {
  return (
    <DemoCanvas title="scrollbar-thumb" intro="The thumb half of the two-value `scrollbar-color`. Composable: pair with `scrollbar-track:` to set both; the unused half stays transparent. Firefox / Chromium.">
      <DemoSection label="scrollbar-thumb:violet-500" note="Thumb color only — the track falls back to transparent.">
        <div className="scrollbar-thumb:violet-500" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>violet thumb, transparent track</div>
        </div>
      </DemoSection>
      <DemoSection label="scrollbar-thumb:violet-500  scrollbar-track:violet-100" note="Thumb + track compose into a single scrollbar-color.">
        <div className="scrollbar-thumb:violet-500 scrollbar-track:violet-100" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>thumb + track together</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollbarTrackDemo() {
  return (
    <DemoCanvas title="scrollbar-track" intro="The track half of the two-value `scrollbar-color`. Composable with `scrollbar-thumb:`; the unused half stays transparent. Firefox / Chromium.">
      <DemoSection label="scrollbar-thumb:jade-600  scrollbar-track:jade-100" note="The track tints the scrollbar groove behind the thumb.">
        <div className="scrollbar-thumb:jade-600 scrollbar-track:jade-100" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>jade thumb on a pale track</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollbarGutterDemo() {
  return (
    <DemoCanvas title="scrollbar-gutter" intro="Reserves space for the scrollbar so content doesn't shift when it appears.">
      <RuleGuidanceSection label="scrollbar-gutter:" note="Use stable gutters when layout shift from appearing scrollbars would be distracting; both-edges emits stable both-edges." rows={scrollbarGutterRows} anchorPrefix="scrollbar-gutter">
        <div style={rulePreviewRow}>
          <div className="scrollbar-gutter:auto" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
            <div style={{ height: 200 }}>auto gutter</div>
          </div>
          <div className="scrollbar-gutter:stable" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
            <div style={{ height: 200 }}>stable gutter</div>
          </div>
          <div className="scrollbar-gutter:both-edges" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
            <div style={{ height: 200 }}>stable both-edges</div>
          </div>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

// Scroll/view-timeline properties and snap-stop wire up scroll-driven
// animations. They have no static visual effect on their own — the class just
// sets the property; the note explains what it does.

export function ScrollSnapStopDemo() {
  return (
    <DemoCanvas title="scroll-snap-stop" intro="Forces the scroll to stop at every snap point instead of skipping past them.">
      <DemoSection label="snap-stop:always" note="With snap-stop:always a fast fling can't skip a snap point — scrolling stops at each one.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="snap-align:start snap-stop:always" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollTimelineAxisDemo() {
  return (
    <DemoCanvas title="scroll-timeline-axis" intro="Picks which scroll axis a named scroll-timeline tracks.">
      <DemoSection label="scroll-timeline-axis:inline" note="Sets the axis (inline = horizontal) for a scroll-timeline on this scroll container. No static visual change.">
        <div className="scroll-timeline-axis:inline" style={{ ...box, height: 60, overflowX: "auto" }}>
          <div style={{ width: 600 }}>scroll-timeline tracks the inline axis</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ViewTimelineAxisDemo() {
  return (
    <DemoCanvas title="view-timeline-axis" intro="Picks which scroll axis a named view-timeline tracks as the element enters the viewport.">
      <DemoSection label="view-timeline-axis:block" note="Sets the axis (block = vertical) for a view-timeline on this element. No static visual change.">
        <div className="view-timeline-axis:block" style={box}>
          view-timeline tracks the block axis
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollTimelineNameDemo() {
  return (
    <DemoCanvas title="scroll-timeline-name" intro="Names a scroll-progress timeline that animations can reference by name.">
      <DemoSection label="scroll-timeline-name:--reveal" note="Declares a named scroll-timeline (--reveal) other elements can drive animations from. No static visual change.">
        <div className="scroll-timeline-name:--reveal" style={{ ...box, height: 60, overflowY: "auto" }}>
          <div style={{ height: 200 }}>names a --reveal scroll-timeline</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollTimelineDemo() {
  return (
    <DemoCanvas title="scroll-timeline" intro="Shorthand that names a scroll-timeline and sets its axis at once.">
      <DemoSection label="scroll-timeline:--reveal" note="Shorthand: names the --reveal timeline. Pair with scroll-timeline-axis when the axis must be explicit. No static visual change.">
        <div className="scroll-timeline:--reveal" style={{ ...box, height: 60, overflowX: "auto" }}>
          <div style={{ width: 600 }}>scroll-timeline shorthand</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ViewTimelineNameDemo() {
  return (
    <DemoCanvas title="view-timeline-name" intro="Names a view-progress timeline driven by the element crossing the viewport.">
      <DemoSection label="view-timeline-name:--reveal" note="Declares a named view-timeline (--reveal) animations can reference. No static visual change.">
        <div className="view-timeline-name:--reveal" style={box}>
          names a --reveal view-timeline
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ViewTimelineDemo() {
  return (
    <DemoCanvas title="view-timeline" intro="Shorthand that names a view-timeline and sets its axis at once.">
      <DemoSection label="view-timeline:--reveal" note="Shorthand: names the --reveal view-timeline. Pair with view-timeline-axis when the axis must be explicit. No static visual change.">
        <div className="view-timeline:--reveal" style={box}>
          view-timeline shorthand
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ViewTimelineInsetDemo() {
  return (
    <DemoCanvas title="view-timeline-inset" intro="Insets the view-timeline's scrollport so the element's range starts/ends short of the edges.">
      <DemoSection label="view-timeline-inset:[10%]" note="Insets the view-timeline's active range by 10% from each edge. No static visual change.">
        <div className="view-timeline-name:--reveal view-timeline-inset:[10%]" style={box}>
          view-timeline inset by 10%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
