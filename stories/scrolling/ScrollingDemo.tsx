import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";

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

export function ScrollSnapTypeDemo() {
  return (
    <DemoCanvas title="scroll-snap-type" intro="Turns a scroll container into a snap container and sets the snap axis/strictness.">
      <DemoSection label="snap-type:x-mandatory + snap-align:start" note="Horizontal scroller that snaps each card's start edge to the viewport. Scroll sideways.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="snap-align:start" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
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
      <DemoSection label="scroll-p:8x (scroll-padding on the container)" note="Reserves padding inside the snap viewport so snapped cards stop short of the edge.">
        <div className="snap-type:x-mandatory scroll-p:8x" style={scroller}>
          {["1", "2", "3", "4", "5"].map((t) => (
            <div key={t} className="snap-align:start" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScrollMarginDemo() {
  return (
    <DemoCanvas title="scroll-margin" intro="Offsets a snap child's snap area from the container start.">
      <DemoSection label="scroll-ml:8x (scroll-margin on a snap child)" note="Adds margin to a child's snap area so it snaps with an offset from the container start.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["w", "x", "y", "z"].map((t, i) => (
            <div key={t} className={i === 1 ? "snap-align:start scroll-ml:8x" : "snap-align:start"} style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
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
      <DemoSection label="overscroll-behavior:contain" note="Stops scroll chaining to the page when this area reaches its edge.">
        <div className="overscroll-behavior:contain" style={{ ...box, height: 100, overflowY: "auto" }}>
          <div style={{ height: 260 }}>scroll inside me — the page won't scroll when this reaches its end</div>
        </div>
      </DemoSection>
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
      <DemoSection label="scrollbar-gutter:stable" note="Reserves space for the scrollbar so content doesn't shift when it appears.">
        <div className="scrollbar-gutter:stable" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>stable gutter — layout stays put</div>
        </div>
      </DemoSection>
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
