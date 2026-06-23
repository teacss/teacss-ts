import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const item = { minWidth: 120, height: 80, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed", scrollSnapAlign: "start" } as const;

export function ScrollDemo() {
  return (
    <DemoCanvas title="Scroll" intro="scroll-snap, overscroll, and scrollbar utilities.">
      <DemoSection label="snap-type:x snap-align:start" note="Horizontal scroll that snaps each card to the start. Scroll sideways.">
        <div className="snap-type:x" style={{ display: "flex", gap: 12, overflowX: "auto", padding: 8, outline: "1px dashed #a1a1aa" }}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="snap-align:start" style={item}>{t}</div>
          ))}
        </div>
      </DemoSection>

      <DemoSection label="overscroll-behavior:contain" note="Stops scroll chaining to the page when this area hits its edge.">
        <div className="overscroll-behavior:contain" style={{ height: 100, overflowY: "auto", padding: 8, outline: "1px dashed #a1a1aa" }}>
          <div style={{ height: 260 }}>scroll inside me — the page won't scroll when this reaches its end</div>
        </div>
      </DemoSection>

      <DemoSection label="scrollbar-width:thin" note="Thinner scrollbar where supported.">
        <div className="scrollbar-width:thin" style={{ height: 80, overflowY: "auto", padding: 8, outline: "1px dashed #a1a1aa" }}>
          <div style={{ height: 200 }}>thin scrollbar</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
