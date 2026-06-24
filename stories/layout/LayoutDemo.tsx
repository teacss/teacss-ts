import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;
const photo = "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=240&q=60";

// Per-property demos: each renders above its property's reference table.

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
    <DemoCanvas title="object-fit" intro="Sizes replaced content (images) within its box.">
      <DemoSection label="object-fit:cover" note="Scales an image to fill its box, cropping the overflow.">
        <img className="object-fit:cover" src={photo} alt="cat" style={{ width: 120, height: 80, borderRadius: 4, display: "block" }} />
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
