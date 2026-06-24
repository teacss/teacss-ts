import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Per-property demos: each renders above its property's reference table.

export function DisplayDemo() {
  return (
    <DemoCanvas title="display" intro="Switches the box's outer/inner display mode — flex, grid, and inline-block.">
      <DemoSection label="display:flex" note="Sets display: flex.">
        <div className="display:flex" style={{ ...frame, gap: 8 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>

      <DemoSection label="display:grid" note="Sets display: grid.">
        <div className="display:grid" style={{ ...frame, gap: 8, gridTemplateColumns: "repeat(3, 1fr)" }}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
        </div>
      </DemoSection>

      <DemoSection label="display:inline-block" note="Flows inline but accepts width/height like a block.">
        <div style={frame}>
          text{" "}
          <span className="display:inline-block" style={{ ...box, width: 80 }}>
            inline-block
          </span>{" "}
          text
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PositionDemo() {
  return (
    <DemoCanvas title="position" intro="A positioned child pinned to a corner of its relative ancestor and layered with z-index.">
      <DemoSection label="relative + absolute top:2 right:2 z:10" note="A positioned child pinned to a corner and layered with z-index.">
        <div className="relative" style={{ ...frame, height: 64 }}>
          <span className="absolute top:2 right:2 z:10" style={box}>
            pinned
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VisibilityDemo() {
  return (
    <DemoCanvas title="visibility" intro="Hides the element while keeping its layout space reserved.">
      <DemoSection label="vis:hidden" note="Hides the element but keeps its layout space reserved.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span style={box}>visible</span>
          <span className="vis:hidden" style={box}>
            hidden
          </span>
          <span style={box}>visible</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FloatDemo() {
  return (
    <DemoCanvas title="float" intro="Floats the element so surrounding text wraps around it.">
      <DemoSection label="float:left" note="Floats the element; surrounding text wraps around it.">
        <div style={frame}>
          <span className="float:left" style={{ ...box, marginRight: 8 }}>
            float
          </span>
          Surrounding text flows around the floated element on the right side, wrapping below once it clears.
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BoxDecorationBreakDemo() {
  return (
    <DemoCanvas title="box-decoration-break" intro="Controls how borders/backgrounds render when an inline box wraps lines.">
      <DemoSection label="box-decoration:clone" note="Each wrapped line fragment gets its own full border/background instead of one continuous box.">
        <div style={{ ...frame, width: 180 }}>
          <span className="box-decoration:clone" style={{ ...box, lineHeight: 2.2 }}>
            this highlighted phrase wraps onto two lines
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BoxSizingDemo() {
  return (
    <DemoCanvas title="box-sizing" intro="Decides whether width/height include padding and border. `border-box` and `content-box` are also available as bare values (no prefix).">
      <DemoSection label="box-sizing:border" note="Width includes padding and border, so the box stays the declared 160px.">
        <div style={frame}>
          <div className="box-sizing:border" style={{ ...box, width: 160, padding: 16, border: "4px solid #4c1d95" }}>
            declared 160px
          </div>
        </div>
      </DemoSection>

      <DemoSection label="border-box" note="The bare value — same effect as box-sizing:border. The box stays 160px wide.">
        <div style={frame}>
          <div className="border-box" style={{ ...box, width: 160, padding: 16, border: "4px solid #4c1d95" }}>
            declared 160px
          </div>
        </div>
      </DemoSection>

      <DemoSection label="content-box" note="The bare default — padding and border add onto the width, so this box renders wider than 160px.">
        <div style={frame}>
          <div className="content-box" style={{ ...box, width: 160, padding: 16, border: "4px solid #4c1d95" }}>
            declared 160px → wider
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ClearDemo() {
  return (
    <DemoCanvas title="clear" intro="Pushes the element below any preceding floated siblings.">
      <DemoSection label="clear:both" note="Drops below the float instead of wrapping beside it.">
        <div style={frame}>
          <span className="float:left" style={{ ...box, marginRight: 8 }}>
            float
          </span>
          <span style={box}>beside</span>
          <p className="clear:both" style={{ margin: "8px 0 0" }}>
            This line clears both sides and sits below the float.
          </p>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ZIndexDemo() {
  return (
    <DemoCanvas title="z-index" intro="Controls stacking order of positioned, overlapping boxes.">
      <DemoSection label="z:10 over z:1" note="The higher z-index box stacks on top of the overlapping one.">
        <div className="relative" style={{ ...frame, height: 72 }}>
          <span className="absolute z:1" style={{ ...box, top: 8, left: 8, background: "#a78bfa" }}>
            z:1
          </span>
          <span className="absolute z:10" style={{ ...box, top: 24, left: 36 }}>
            z:10
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetDemo() {
  return (
    <DemoCanvas title="inset" intro="Pins all four edges of an absolutely positioned child at once.">
      <DemoSection label="inset:4x" note="Insets the child equally from every edge of its relative parent.">
        <div className="relative" style={{ ...frame, height: 96 }}>
          <span className="absolute inset:4x" style={{ ...box, display: "grid", placeItems: "center" }}>
            inset:4x
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnchorNameDemo() {
  return (
    <DemoCanvas title="anchor-name" intro="Names an element as a CSS anchor that other elements can be positioned against.">
      <DemoSection label="anchor-name:--anchor" note="Registers this box as anchor '--anchor' for anchor positioning. No visible change on its own.">
        <div className="anchor-name:--anchor" style={box}>
          anchor
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PositionAnchorDemo() {
  return (
    <DemoCanvas title="position-anchor" intro="Binds a positioned element to a named anchor for anchor positioning.">
      <DemoSection label="position-anchor:--anchor" note="Ties this element to the anchor named '--anchor'. No visible change on its own.">
        <div className="position-anchor:--anchor" style={box}>
          positioned to anchor
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PositionAreaDemo() {
  return (
    <DemoCanvas title="position-area" intro="Places an anchor-positioned element on a region of the anchor's grid.">
      <DemoSection label="position-area:top" note="Requests the 'top' region of the anchor's position grid. No visible change without an anchor.">
        <div className="position-area:top" style={box}>
          top region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
