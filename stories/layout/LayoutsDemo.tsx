import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;
const photo = "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=240&q=60";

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

export function OverflowDemo() {
  return (
    <DemoCanvas title="overflow" intro="Controls how content past the box edge is clipped or scrolled.">
      <DemoSection label="overflow:hidden" note="Clips content past the box edge.">
        <div className="overflow:hidden" style={{ ...frame, width: 120, height: 40, whiteSpace: "nowrap" }}>
          this text is clipped at the edge of the box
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

export function ObjectFitDemo() {
  return (
    <DemoCanvas title="object-fit" intro="Sizes replaced content (images) within its box.">
      <DemoSection label="object-fit:cover" note="Scales an image to fill its box, cropping the overflow.">
        <img className="object-fit:cover" src={photo} alt="cat" style={{ width: 120, height: 80, borderRadius: 4, display: "block" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function IsolationDemo() {
  return (
    <DemoCanvas title="isolation" intro="Creates a new stacking context so blend modes and z-index stay scoped.">
      <DemoSection label="isolation:isolate" note="Creates a new stacking context so blend/z-index stay scoped.">
        <div className="isolation:isolate relative" style={{ ...frame, height: 48 }}>
          <span className="absolute top:2 left:2" style={box}>
            isolated
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ColumnsDemo() {
  return (
    <DemoCanvas title="columns" intro="Flows content into a multi-column layout.">
      <DemoSection label="columns:3" note="Flows content into three CSS columns.">
        <div className="columns:3" style={{ ...frame, columnGap: 12 }}>
          one two three four five six seven eight nine ten eleven twelve thirteen fourteen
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

export function AspectRatioDemo() {
  return (
    <DemoCanvas title="aspect-ratio" intro="Forces a fixed width-to-height ratio regardless of content.">
      <DemoSection label="aspect-ratio:square" note="Forces a 1:1 box regardless of content.">
        <div className="aspect-ratio:square" style={{ ...box, width: 80, display: "grid", placeItems: "center" }}>
          1:1
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ColumnSpanDemo() {
  return (
    <DemoCanvas title="column-span" intro="Lets an element span across all columns of a multi-column layout.">
      <DemoSection label="column-span:all" note="The heading spans every column instead of sitting in one.">
        <div className="columns:3" style={{ ...frame, columnGap: 12 }}>
          <h3 className="column-span:all" style={{ ...box, margin: "0 0 8px" }}>
            spans all columns
          </h3>
          one two three four five six seven eight nine ten eleven twelve thirteen fourteen
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DirectionDemo() {
  return (
    <DemoCanvas title="direction" intro="Sets the base text direction — left-to-right or right-to-left.">
      <DemoSection label="direction:rtl" note="Flows inline content right-to-left.">
        <div className="direction:rtl" style={frame}>
          <span style={box}>1</span> <span style={box}>2</span> <span style={box}>3</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BreakBeforeDemo() {
  return (
    <DemoCanvas title="break-before" intro="Forces or avoids a column/page break before the element.">
      <DemoSection label="break-before:column" note="Forces a new column to start before this item (visible in multi-column / print contexts).">
        <div className="columns:2" style={{ ...frame, columnGap: 12 }}>
          alpha beta gamma{" "}
          <span className="break-before:column" style={box}>
            break-before
          </span>{" "}
          delta epsilon
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BreakAfterDemo() {
  return (
    <DemoCanvas title="break-after" intro="Forces or avoids a column/page break after the element.">
      <DemoSection label="break-after:column" note="Forces a column break right after this item (visible in multi-column / print contexts).">
        <div className="columns:2" style={{ ...frame, columnGap: 12 }}>
          alpha beta{" "}
          <span className="break-after:column" style={box}>
            break-after
          </span>{" "}
          gamma delta epsilon
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BreakInsideDemo() {
  return (
    <DemoCanvas title="break-inside" intro="Prevents the element from being split across columns or pages.">
      <DemoSection label="break-inside:avoid" note="Keeps the box together instead of splitting it across a column boundary.">
        <div className="columns:2" style={{ ...frame, columnGap: 12 }}>
          alpha beta gamma{" "}
          <span className="break-inside:avoid" style={{ ...box, display: "inline-block" }}>
            kept together
          </span>{" "}
          delta epsilon zeta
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

export function ObjectPositionDemo() {
  return (
    <DemoCanvas title="object-position" intro="Positions replaced content (an image) within its box.">
      <DemoSection label="object-position:top" note="Aligns the cropped image to the top of its box.">
        <img className="object-fit:cover object-position:top" src={photo} alt="cat" style={{ width: 120, height: 80, borderRadius: 4, display: "block" }} />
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

export function ContainerTypeDemo() {
  return (
    <DemoCanvas title="container-type" intro="Makes the element a query container so descendants can react to its size.">
      <DemoSection label="container-type:inline-size" note="Establishes an inline-size container; children can use @container queries. No visible change on its own.">
        <div className="container-type:inline-size" style={frame}>
          <div style={box}>query container</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvas title="container-name" intro="Names a query container so @container rules can target it specifically.">
      <DemoSection label="container-name:sidebar" note="Labels this container 'sidebar' for targeted container queries. No visible change on its own.">
        <div className="container-name:sidebar container-type:inline-size" style={frame}>
          <div style={box}>named container</div>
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

export function OverflowAnchorDemo() {
  return (
    <DemoCanvas title="overflow-anchor" intro="Controls scroll anchoring — whether the browser keeps the scroll position stable when content shifts above.">
      <DemoSection label="overflow-anchor:none" note="Opts out of scroll anchoring for this element. No visible change on its own.">
        <div className="overflow-anchor:none" style={box}>
          no scroll anchoring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OverflowClipMarginDemo() {
  return (
    <DemoCanvas title="overflow-clip-margin" intro="Extends the visible region beyond the clip edge when overflow is clipped.">
      <DemoSection label="overflow-clip-margin:4" note="Lets content paint 4px past the clip edge before being clipped. Used with overflow:clip.">
        <div className="overflow:clip overflow-clip-margin:4" style={{ ...frame, width: 120, height: 40, whiteSpace: "nowrap" }}>
          content clipped with a small margin
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
