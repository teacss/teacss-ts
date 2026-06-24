import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;
const photo = "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=240&q=60";
const thumb = { width: 96, height: 64, borderRadius: 4, display: "block", background: "color-mix(in oklab, currentColor 6%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating representative values side by side.

export function OverflowDemo() {
  return (
    <DemoCanvas title="overflow" intro="Controls how content past the box edge is clipped, scrolled, or shown.">
      <DemoSection label="overflow:visible" note="Content spills past the box edge instead of being clipped.">
        <div className="overflow:visible" style={{ ...frame, width: 120, height: 32, whiteSpace: "nowrap" }}>
          this text overflows the box visibly
        </div>
      </DemoSection>

      <DemoSection label="overflow:hidden" note="Clips content past the box edge with no scrollbar.">
        <div className="overflow:hidden" style={{ ...frame, width: 120, height: 32, whiteSpace: "nowrap" }}>
          this text is clipped at the edge
        </div>
      </DemoSection>

      <DemoSection label="overflow:scroll" note="Always shows scrollbars so overflowing content can be scrolled.">
        <div className="overflow:scroll" style={{ ...frame, width: 120, height: 48, whiteSpace: "nowrap" }}>
          this text can be scrolled horizontally and vertically
        </div>
      </DemoSection>

      <DemoSection label="overflow:auto" note="Adds scrollbars only when content actually overflows.">
        <div className="overflow:auto" style={{ ...frame, width: 120, height: 48, whiteSpace: "nowrap" }}>
          this text scrolls only when it overflows
        </div>
      </DemoSection>

      <DemoSection label="overflow:clip" note="Clips content like hidden but disallows all scrolling (even programmatic).">
        <div className="overflow:clip" style={{ ...frame, width: 120, height: 32, whiteSpace: "nowrap" }}>
          this text is clipped and cannot scroll
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ColumnsDemo() {
  return (
    <DemoCanvas title="columns" intro="Flows content into a multi-column layout.">
      <DemoSection label="columns:2 vs columns:3" note="The same text reflowed into two versus three CSS columns.">
        <div style={{ display: "grid", gap: 8 }}>
          <div className="columns:2" style={{ ...frame, columnGap: 12 }}>
            one two three four five six seven eight nine ten eleven twelve thirteen fourteen
          </div>
          <div className="columns:3" style={{ ...frame, columnGap: 12 }}>
            one two three four five six seven eight nine ten eleven twelve thirteen fourteen
          </div>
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

// Fragmentation properties (break-before / break-after / break-inside) only
// take visible effect in multi-column or paged contexts, so each shows one
// clear example rather than a value sweep.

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

export function ObjectFitDemo() {
  return (
    <DemoCanvas title="object-fit" intro="Sizes replaced content (an image) within a fixed box.">
      <DemoSection label="cover / contain / fill / none / scale-down" note="Same image in identical boxes — each fit rule sizes and crops it differently.">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:cover" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>cover</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:contain" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>contain</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:fill" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>fill</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:none" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>none</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:scale-down" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>scale-down</figcaption>
          </figure>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ObjectPositionDemo() {
  return (
    <DemoCanvas title="object-position" intro="Positions replaced content (an image) within its box.">
      <DemoSection label="top / center / bottom-right" note="A cover-cropped image anchored to different regions of its box.">
        <div style={{ display: "flex", gap: 8 }}>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:cover object-position:top" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>top</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:cover object-position:center" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>center</figcaption>
          </figure>
          <figure style={{ margin: 0, textAlign: "center" }}>
            <img className="object-fit:cover object-position:bottom-right" src={photo} alt="cat" style={thumb} />
            <figcaption style={{ fontSize: 11, marginTop: 2 }}>bottom-right</figcaption>
          </figure>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AspectRatioDemo() {
  return (
    <DemoCanvas title="aspect-ratio" intro="Forces a fixed width-to-height ratio regardless of content.">
      <DemoSection label="square / video / [4/3]" note="Each box has the same width but a different locked ratio.">
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div className="aspect-ratio:square" style={{ ...box, width: 80, display: "grid", placeItems: "center" }}>
            1:1
          </div>
          <div className="aspect-ratio:video" style={{ ...box, width: 120, display: "grid", placeItems: "center" }}>
            16:9
          </div>
          <div className="aspect-ratio:[4/3]" style={{ ...box, width: 100, display: "grid", placeItems: "center" }}>
            4:3
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

// No-visible-effect properties below: each keeps a single clear example, since
// they have no on-screen change without scroll anchoring / clip contexts.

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

export function ShapeOutsideDemo() {
  return (
    <DemoCanvas title="shape-outside" intro="Wraps inline content around the geometry of a floated element — a basic-shape, image, or shape-box. Basic shapes go through [ ], e.g. [circle(50%)].">
      <DemoSection label="shape-outside:[circle(50%)]  (floated)" note="Text hugs the circular float instead of its square box.">
        <div style={{ ...frame }}>
          <div className="shape-outside:[circle(50%)]" style={{ float: "left", width: 96, height: 96, borderRadius: "50%", background: "#7c3aed", marginRight: 12, shapeMargin: 8 }} />
          <p style={{ margin: 0 }}>This paragraph flows around the floated circle. With shape-outside the text follows the circle's edge rather than the bounding box, so the line lengths curve in toward the middle and back out — a magazine-style wrap.</p>
        </div>
      </DemoSection>
      <DemoSection label="shape-outside:border-box" note="A shape-box keyword wraps around the float's border edge.">
        <div style={{ ...frame }}>
          <div className="shape-outside:border-box" style={{ float: "left", width: 80, height: 60, background: "#7c3aed", marginRight: 12 }} />
          <p style={{ margin: 0 }}>With a shape-box keyword the wrap follows the named box edge.</p>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ShapeMarginDemo() {
  return (
    <DemoCanvas title="shape-margin" intro="Adds a margin around a shape-outside contour, pushing wrapped text further from the float.">
      <DemoSection label="shape-margin:4  vs  shape-margin:16" note="A larger shape-margin opens more breathing room around the circular float.">
        <div style={{ ...frame }}>
          <div className="shape-outside:[circle(50%)] shape-margin:16" style={{ float: "left", width: 96, height: 96, borderRadius: "50%", background: "#7c3aed", marginRight: 8 }} />
          <p style={{ margin: 0 }}>The wrapped text keeps a 16px gap from the circle's contour all the way around, so it never crowds the floated shape even where the curve bulges out.</p>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ShapeImageThresholdDemo() {
  return (
    <DemoCanvas title="shape-image-threshold" intro="When shape-outside is an image, sets the alpha cutoff (0..1 or %) above which pixels count as part of the shape.">
      <DemoSection label="shape-image-threshold:0.5" note="Only pixels with alpha ≥ 0.5 form the wrap contour (needs an image shape-outside).">
        <div className="shape-image-threshold:0.5" style={{ ...frame, display: "inline-block" }}>
          alpha cutoff 0.5
        </div>
      </DemoSection>
      <DemoSection label="shape-image-threshold:50%" note="A percentage form of the same cutoff.">
        <div className="shape-image-threshold:50%" style={{ ...frame, display: "inline-block" }}>
          alpha cutoff 50%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
