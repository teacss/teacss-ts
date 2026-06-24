import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", background: "color-mix(in oklab, currentColor 3%, transparent)", display: "inline-block" } as const;

// Per-property demos: each renders above its property's reference table.

export function BorderWidthDemo() {
  return (
    <DemoCanvas title="border-width" intro="Uniform and per-edge border width (paired with a color so it is visible).">
      <DemoSection label="border-width:2 border-color:violet-06" note="Uniform border width and color.">
        <div className="border-width:2 border-color:violet-06" style={box}>
          bordered
        </div>
      </DemoSection>

      <DemoSection label="border-t-width:3 border-t-color:blue-06" note="Targets a single edge.">
        <div className="border-t-width:3 border-t-color:blue-06" style={box}>
          top only
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderColorDemo() {
  return (
    <DemoCanvas title="border-color" intro="Sets the border line color (paired with a width so it is visible).">
      <DemoSection label="border-color:violet-06 border-width:2" note="Colors the border line.">
        <div className="border-color:violet-06 border-width:2" style={box}>
          bordered
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineStyleDemo() {
  return (
    <DemoCanvas title="outline-style" intro="Switches the outline line style (sits outside the box, off the layout).">
      <DemoSection label="outline-style:dashed outline-color:pink-06 outline-width:2" note="Switches the outline line style.">
        <div className="outline-style:dashed outline-color:pink-06 outline-width:2" style={{ ...box, margin: 4 }}>
          dashed outline
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineColorDemo() {
  return (
    <DemoCanvas title="outline-color" intro="Sets the outline line color (sits outside the box, off the layout).">
      <DemoSection label="outline-color:pink-06 outline-width:2" note="Colors the outline line.">
        <div className="outline-color:pink-06 outline-width:2" style={{ ...box, margin: 4 }}>
          outlined
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideStyleDemo() {
  return (
    <DemoCanvas title="divide-style" intro="Switches the line style of borders inserted between stacked children.">
      <DemoSection label="divide-style:dashed divide-y-width:2 divide-color:violet-06" note="Dashes the divider lines between children.">
        <div className="divide-style:dashed divide-y-width:2 divide-color:violet-06" style={{ background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <div style={{ padding: 8 }}>row one</div>
          <div style={{ padding: 8 }}>row two</div>
          <div style={{ padding: 8 }}>row three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideColorDemo() {
  return (
    <DemoCanvas title="divide-color" intro="Colors the borders inserted between stacked children.">
      <DemoSection label="divide-color:violet-06 divide-y-width:2" note="Colors the divider lines between children.">
        <div className="divide-color:violet-06 divide-y-width:2" style={{ background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <div style={{ padding: 8 }}>row one</div>
          <div style={{ padding: 8 }}>row two</div>
          <div style={{ padding: 8 }}>row three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageSourceDemo() {
  return (
    <DemoCanvas title="border-image-source" intro="Picks the image (or gradient) used to paint the border.">
      <DemoSection label="border-image-source:[linear-gradient(red,blue)]" note="A gradient becomes the border-image source; pair with slice/width to paint it.">
        <div className="border-image-source:[linear-gradient(red,blue)]" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSlice: 1 }}>
          gradient border
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageSliceDemo() {
  return (
    <DemoCanvas title="border-image-slice" intro="Slices the source image into the nine border regions.">
      <DemoSection label="border-image-slice:[30_fill]" note="Slices the source 30 units in on every edge; fill keeps the center.">
        <div className="border-image-slice:[30_fill]" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "linear-gradient(45deg,#7c3aed,#ec4899)" }}>
          sliced border
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageWidthDemo() {
  return (
    <DemoCanvas title="border-image-width" intro="Sets the width of the painted border-image band.">
      <DemoSection label="border-image-width:[10px]" note="Widens the band the border-image paints into.">
        <div className="border-image-width:[10px]" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "linear-gradient(45deg,#7c3aed,#ec4899)", borderImageSlice: 1 }}>
          wide image band
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageOutsetDemo() {
  return (
    <DemoCanvas title="border-image-outset" intro="Pushes the border-image outward past the border box.">
      <DemoSection label="border-image-outset:[7px]" note="Extends the border-image beyond the border edge.">
        <div className="border-image-outset:[7px]" style={{ ...box, margin: 8, borderWidth: 8, borderStyle: "solid", borderImageSource: "linear-gradient(45deg,#7c3aed,#ec4899)", borderImageSlice: 1 }}>
          outset image
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageDemo() {
  return (
    <DemoCanvas title="border-image" intro="Shorthand setting source, slice, and repeat in one declaration.">
      <DemoSection label="border-image:[linear-gradient(red,blue)_1]" note="Source plus a slice value in one shorthand; pair with a border width.">
        <div className="border-image:[linear-gradient(red,blue)_1]" style={{ ...box, borderWidth: 8, borderStyle: "solid" }}>
          shorthand border
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderStyleDemo() {
  return (
    <DemoCanvas title="border-style" intro="Switches the border line style.">
      <DemoSection label="border-style:dashed" note="Switches the border line style.">
        <div className="border-width:2 border-color:violet-06 border-style:dashed" style={box}>
          dashed
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderRadiusDemo() {
  return (
    <DemoCanvas title="border-radius" intro="Corner rounding from the scale, per-corner, and full pill/circle.">
      <DemoSection label="rounded:4" note="Border radius from the scale.">
        <div className="rounded:4 border-width:2 border-color:violet-06" style={box}>
          rounded
        </div>
      </DemoSection>

      <DemoSection label="rounded-t:4" note="Rounds only the top corners.">
        <div className="rounded-t:4 border-width:2 border-color:violet-06" style={box}>
          top rounded
        </div>
      </DemoSection>

      <DemoSection label="rounded:full" note="Pill / circle radius.">
        <div className="rounded:full border-width:2 border-color:violet-06" style={box}>
          pill
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineWidthDemo() {
  return (
    <DemoCanvas title="outline-width" intro="Outline thickness — sits outside the box, off the layout.">
      <DemoSection label="outline-width:2 outline-color:pink-06" note="Outline sits outside the box, off the layout.">
        <div className="outline-width:2 outline-color:pink-06" style={{ ...box, margin: 4 }}>
          outlined
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineOffsetDemo() {
  return (
    <DemoCanvas title="outline-offset" intro="Distances the outline from the border edge.">
      <DemoSection label="outline-offset:2" note="Pushes the outline away from the border edge.">
        <div className="outline-width:2 outline-color:pink-06 outline-offset:2" style={{ ...box, margin: 6 }}>
          offset outline
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideWidthDemo() {
  return (
    <DemoCanvas title="divide-width" intro="Borders inserted between stacked children.">
      <DemoSection label="divide-y-width:2 divide-color:violet-06" note="Borders inserted between stacked children.">
        <div className="divide-y-width:2 divide-color:violet-06" style={{ background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <div style={{ padding: 8 }}>row one</div>
          <div style={{ padding: 8 }}>row two</div>
          <div style={{ padding: 8 }}>row three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderRepeatDemo() {
  return (
    <DemoCanvas title="border-repeat" intro="Controls how a border-image tiles along the edges.">
      <DemoSection label="border-repeat:round" note="Controls how a border-image tiles along the edges.">
        <div className="border-repeat:round" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "repeating-linear-gradient(45deg,#7c3aed 0 8px,#ec4899 8px 16px)", borderImageSlice: 8 }}>
          border-image
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
