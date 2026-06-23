import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const scroller = { display: "flex", gap: 12, overflowX: "auto", padding: 8, outline: "1px dashed #a1a1aa" } as const;
const card = { minWidth: 120, height: 80, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const box = { padding: 8, outline: "1px dashed #a1a1aa" } as const;

export function ScrollDemo() {
  return (
    <DemoCanvas
      title="Scroll"
      intro="scroll-behavior, overscroll-behavior, scroll-snap (type + align), scroll-margin / scroll-padding, and scrollbar (width, color, gutter) utilities."
    >
      <DemoSection label="snap-type:x-mandatory + snap-align:start" note="Horizontal scroller that snaps each card's start edge to the viewport. Scroll sideways.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="snap-align:start" style={card}>{t}</div>
          ))}
        </div>
      </DemoSection>

      <DemoSection label="snap-align:center" note="Same snap container, but each card centers itself in the viewport when scrolling stops.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["a", "b", "c", "d", "e"].map((t) => (
            <div key={t} className="snap-align:center" style={card}>{t}</div>
          ))}
        </div>
      </DemoSection>

      <DemoSection label="scroll-p:8 (scroll-padding on the container)" note="Reserves padding inside the snap viewport so snapped cards stop short of the edge.">
        <div className="snap-type:x-mandatory scroll-p:8" style={scroller}>
          {["1", "2", "3", "4", "5"].map((t) => (
            <div key={t} className="snap-align:start" style={card}>{t}</div>
          ))}
        </div>
      </DemoSection>

      <DemoSection label="scroll-ml:8 (scroll-margin on a snap child)" note="Adds margin to a child's snap area so it snaps with an offset from the container start.">
        <div className="snap-type:x-mandatory" style={scroller}>
          {["w", "x", "y", "z"].map((t, i) => (
            <div key={t} className={i === 1 ? "snap-align:start scroll-ml:8" : "snap-align:start"} style={card}>{t}</div>
          ))}
        </div>
      </DemoSection>

      <DemoSection label="scroll-behavior:smooth" note="Anchor jumps inside this box animate smoothly instead of snapping instantly.">
        <div className="scroll-behavior:smooth" style={{ ...box, height: 100, overflowY: "auto" }}>
          <a href="#scroll-bottom" style={{ color: "#7c3aed" }}>jump to bottom ↓</a>
          <div style={{ height: 220 }} />
          <div id="scroll-bottom">↑ smoothly scrolled here</div>
        </div>
      </DemoSection>

      <DemoSection label="overscroll-behavior:contain" note="Stops scroll chaining to the page when this area reaches its edge.">
        <div className="overscroll-behavior:contain" style={{ ...box, height: 100, overflowY: "auto" }}>
          <div style={{ height: 260 }}>scroll inside me — the page won't scroll when this reaches its end</div>
        </div>
      </DemoSection>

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

      <DemoSection label="scrollbar-color:violet-06" note="Sets the scrollbar thumb color (and track) where supported.">
        <div className="scrollbar-color:violet-06" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>colored scrollbar thumb</div>
        </div>
      </DemoSection>

      <DemoSection label="scrollbar-gutter:stable" note="Reserves space for the scrollbar so content doesn't shift when it appears.">
        <div className="scrollbar-gutter:stable" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>stable gutter — layout stays put</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
