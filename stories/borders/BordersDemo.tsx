import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", background: "color-mix(in oklab, currentColor 3%, transparent)", display: "inline-block" } as const;
const surface = { background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Three stacked rows, used by the divide-* demos to show borders inserted
// between children.
function Rows() {
  return (
    <>
      <div style={{ padding: 8 }}>row one</div>
      <div style={{ padding: 8 }}>row two</div>
      <div style={{ padding: 8 }}>row three</div>
    </>
  );
}

// A solid gradient source shared by the border-image demos.
const imgSource = "linear-gradient(45deg,#7c3aed,#ec4899)";

// Per-property demos: each renders above its property's reference table,
// illustrating its representative values.

export function BorderWidthDemo() {
  return (
    <DemoCanvas title="border-width" intro="Uniform, per-edge, and per-axis border width (paired with a color so it is visible).">
      <DemoSection label="border-width:1 border-color:violet-500" note="A thin hairline border on all edges.">
        <div className="border-width:1 border-color:violet-500" style={box}>
          width 1
        </div>
      </DemoSection>

      <DemoSection label="border-width:4 border-color:violet-500" note="A thicker uniform border from the scale.">
        <div className="border-width:4 border-color:violet-500" style={box}>
          width 4
        </div>
      </DemoSection>

      <DemoSection label="border-t-width:3 border-t-color:blue-500" note="A single edge — only the top is drawn.">
        <div className="border-t-width:3 border-t-color:blue-500" style={box}>
          top only
        </div>
      </DemoSection>

      <DemoSection label="border-x-width:3 border-color:pink-500" note="An axis pair — left and right edges together.">
        <div className="border-x-width:3 border-color:pink-500" style={box}>
          left + right
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderColorDemo() {
  return (
    <DemoCanvas title="border-color" intro="Sets the border line color from the palette (paired with a width so it is visible).">
      <DemoSection label="border-color:violet-500 border-width:2" note="Colors every edge.">
        <div className="border-color:violet-500 border-width:2" style={box}>
          violet
        </div>
      </DemoSection>

      <DemoSection label="border-color:blue-500 border-width:2" note="A different hue from the same scale.">
        <div className="border-color:blue-500 border-width:2" style={box}>
          blue
        </div>
      </DemoSection>

      <DemoSection label="border-t-color:pink-500 border-width:2 border-color:violet-500" note="A per-edge color overrides one side of a uniform border.">
        <div className="border-t-color:pink-500 border-width:2 border-color:violet-500" style={box}>
          pink top edge
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderStyleDemo() {
  return (
    <DemoCanvas title="border-style" intro="Switches the border line style.">
      <DemoSection label="border-style:solid" note="A continuous line (the common default).">
        <div className="border-width:2 border-color:violet-500 border-style:solid" style={box}>
          solid
        </div>
      </DemoSection>

      <DemoSection label="border-style:dashed" note="A line of short dashes.">
        <div className="border-width:2 border-color:violet-500 border-style:dashed" style={box}>
          dashed
        </div>
      </DemoSection>

      <DemoSection label="border-style:dotted" note="A line of round dots.">
        <div className="border-width:2 border-color:violet-500 border-style:dotted" style={box}>
          dotted
        </div>
      </DemoSection>

      <DemoSection label="border-style:double" note="Two parallel lines (needs a width of at least 3).">
        <div className="border-width:4 border-color:violet-500 border-style:double" style={box}>
          double
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderRadiusDemo() {
  return (
    <DemoCanvas title="border-radius" intro="Corner rounding from the scale, per-corner, and the full pill / circle.">
      <DemoSection label="rounded:none" note="Square corners — no rounding.">
        <div className="rounded:none border-width:2 border-color:violet-500" style={box}>
          none
        </div>
      </DemoSection>

      <DemoSection label="rounded:1x" note="A small radius from the scale.">
        <div className="rounded:1x border-width:2 border-color:violet-500" style={box}>
          1x
        </div>
      </DemoSection>

      <DemoSection label="rounded:3x" note="A larger radius from the scale.">
        <div className="rounded:3x border-width:2 border-color:violet-500" style={box}>
          3x
        </div>
      </DemoSection>

      <DemoSection label="rounded-t:3x" note="Rounds only the top two corners.">
        <div className="rounded-t:3x border-width:2 border-color:violet-500" style={box}>
          top corners
        </div>
      </DemoSection>

      <DemoSection label="rounded-tl:4x rounded-br:4x" note="Per-corner radii on opposite corners.">
        <div className="rounded-tl:4x rounded-br:4x border-width:2 border-color:violet-500" style={box}>
          diagonal corners
        </div>
      </DemoSection>

      <DemoSection label="rounded:full" note="A full radius rounds the ends into a pill (or a circle when square).">
        <div className="rounded:full border-width:2 border-color:violet-500" style={box}>
          pill
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineWidthDemo() {
  return (
    <DemoCanvas title="outline-width" intro="Outline thickness — sits outside the box, off the layout.">
      <DemoSection label="outline-width:1 outline-color:pink-500" note="A thin outline.">
        <div className="outline-width:1 outline-color:pink-500" style={{ ...box, margin: 4 }}>
          width 1
        </div>
      </DemoSection>

      <DemoSection label="outline-width:4 outline-color:pink-500" note="A thicker outline; it never shifts the surrounding layout.">
        <div className="outline-width:4 outline-color:pink-500" style={{ ...box, margin: 6 }}>
          width 4
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineStyleDemo() {
  return (
    <DemoCanvas title="outline-style" intro="Switches the outline line style (sits outside the box, off the layout).">
      <DemoSection label="outline-style:solid outline-color:pink-500 outline-width:2" note="A continuous outline.">
        <div className="outline-style:solid outline-color:pink-500 outline-width:2" style={{ ...box, margin: 4 }}>
          solid
        </div>
      </DemoSection>

      <DemoSection label="outline-style:dashed outline-color:pink-500 outline-width:2" note="A dashed outline.">
        <div className="outline-style:dashed outline-color:pink-500 outline-width:2" style={{ ...box, margin: 4 }}>
          dashed
        </div>
      </DemoSection>

      <DemoSection label="outline-style:dotted outline-color:pink-500 outline-width:2" note="A dotted outline.">
        <div className="outline-style:dotted outline-color:pink-500 outline-width:2" style={{ ...box, margin: 4 }}>
          dotted
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineColorDemo() {
  return (
    <DemoCanvas title="outline-color" intro="Sets the outline line color (sits outside the box, off the layout).">
      <DemoSection label="outline-color:pink-500 outline-width:2" note="Colors the outline line.">
        <div className="outline-color:pink-500 outline-width:2" style={{ ...box, margin: 4 }}>
          pink
        </div>
      </DemoSection>

      <DemoSection label="outline-color:violet-500 outline-width:2" note="A different hue from the same scale.">
        <div className="outline-color:violet-500 outline-width:2" style={{ ...box, margin: 4 }}>
          violet
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineOffsetDemo() {
  return (
    <DemoCanvas title="outline-offset" intro="Distances the outline from the border edge.">
      <DemoSection label="outline-offset:0 outline-width:2 outline-color:pink-500" note="The outline hugs the border edge.">
        <div className="outline-offset:0 outline-width:2 outline-color:pink-500" style={{ ...box, margin: 6 }}>
          offset 0
        </div>
      </DemoSection>

      <DemoSection label="outline-offset:2 outline-width:2 outline-color:pink-500" note="A small gap opens between the box and the outline.">
        <div className="outline-offset:2 outline-width:2 outline-color:pink-500" style={{ ...box, margin: 6 }}>
          offset 2
        </div>
      </DemoSection>

      <DemoSection label="outline-offset:4 outline-width:2 outline-color:pink-500" note="A wider gap pushes the outline further out.">
        <div className="outline-offset:4 outline-width:2 outline-color:pink-500" style={{ ...box, margin: 8 }}>
          offset 4
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideWidthDemo() {
  return (
    <DemoCanvas title="divide-width" intro="Borders inserted between stacked children, along an axis.">
      <DemoSection label="divide-y-width:2 divide-color:violet-500" note="Horizontal dividers between vertically stacked children.">
        <div className="divide-y-width:2 divide-color:violet-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-x-width:2 divide-color:violet-500 flex" note="Vertical dividers between children laid out in a row.">
        <div className="divide-x-width:2 divide-color:violet-500 flex" style={surface}>
          <div style={{ padding: 8 }}>col one</div>
          <div style={{ padding: 8 }}>col two</div>
          <div style={{ padding: 8 }}>col three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideStyleDemo() {
  return (
    <DemoCanvas title="divide-style" intro="Switches the line style of borders inserted between stacked children.">
      <DemoSection label="divide-style:solid divide-y-width:2 divide-color:violet-500" note="Solid divider lines.">
        <div className="divide-style:solid divide-y-width:2 divide-color:violet-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dashed divide-y-width:2 divide-color:violet-500" note="Dashed divider lines.">
        <div className="divide-style:dashed divide-y-width:2 divide-color:violet-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dotted divide-y-width:2 divide-color:violet-500" note="Dotted divider lines.">
        <div className="divide-style:dotted divide-y-width:2 divide-color:violet-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideColorDemo() {
  return (
    <DemoCanvas title="divide-color" intro="Colors the borders inserted between stacked children.">
      <DemoSection label="divide-color:violet-500 divide-y-width:2" note="Colors the divider lines between children.">
        <div className="divide-color:violet-500 divide-y-width:2" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-color:pink-500 divide-y-width:2" note="A different hue from the same scale.">
        <div className="divide-color:pink-500 divide-y-width:2" style={surface}>
          <Rows />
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

      <DemoSection label="border-image-source:none" note="Clears the source, falling back to the plain border color.">
        <div className="border-image-source:none" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderColor: "#7c3aed" }}>
          no image
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageSliceDemo() {
  return (
    <DemoCanvas title="border-image-slice" intro="Slices the source image into the nine border regions.">
      <DemoSection label="border-image-slice:1" note="Slices the source at the edges into corner and edge regions.">
        <div className="border-image-slice:1" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: imgSource }}>
          slice 1
        </div>
      </DemoSection>

      <DemoSection label="border-image-slice:[30_fill]" note="Slices 30 units in on every edge; fill also paints the center region.">
        <div className="border-image-slice:[30_fill]" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: imgSource }}>
          30 fill
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageWidthDemo() {
  return (
    <DemoCanvas title="border-image-width" intro="Sets the width of the painted border-image band.">
      <DemoSection label="border-image-width:1" note="A scale-based band width.">
        <div className="border-image-width:1" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: imgSource, borderImageSlice: 1 }}>
          width 1
        </div>
      </DemoSection>

      <DemoSection label="border-image-width:[10px]" note="An explicit pixel band, wider than the border itself.">
        <div className="border-image-width:[10px]" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: imgSource, borderImageSlice: 1 }}>
          10px band
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderImageOutsetDemo() {
  return (
    <DemoCanvas title="border-image-outset" intro="Pushes the border-image outward past the border box.">
      <DemoSection label="border-image-outset:[7px]" note="Extends the border-image beyond the border edge.">
        <div className="border-image-outset:[7px]" style={{ ...box, margin: 8, borderWidth: 8, borderStyle: "solid", borderImageSource: imgSource, borderImageSlice: 1 }}>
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

export function BorderRepeatDemo() {
  const base = { ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "repeating-linear-gradient(45deg,#7c3aed 0 8px,#ec4899 8px 16px)", borderImageSlice: 8 } as const;
  return (
    <DemoCanvas title="border-repeat" intro="Controls how a border-image tiles along the edges.">
      <DemoSection label="border-repeat:stretch" note="Stretches the edge slices to fill (the default).">
        <div className="border-repeat:stretch" style={base}>
          stretch
        </div>
      </DemoSection>

      <DemoSection label="border-repeat:repeat" note="Tiles the edge slices, cropping any partial tile.">
        <div className="border-repeat:repeat" style={base}>
          repeat
        </div>
      </DemoSection>

      <DemoSection label="border-repeat:round" note="Tiles whole slices, rescaling them so they fit the edge exactly.">
        <div className="border-repeat:round" style={base}>
          round
        </div>
      </DemoSection>

      <DemoSection label="border-repeat:space" note="Tiles whole slices, spreading leftover space between them.">
        <div className="border-repeat:space" style={base}>
          space
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
