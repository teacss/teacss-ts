import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Per-property demos: each renders above its property's reference table.

export function GapDemo() {
  return (
    <DemoCanvas title="gap" intro="Space between flex/grid items — uniform gap and independent column/row gaps.">
      <DemoSection label="flex gap:3" note="A flex row with gap between items.">
        <div className="flex gap:3" style={frame}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
        </div>
      </DemoSection>

      <DemoSection label="grid grid-columns:3 gap-x:4 gap-y:1" note="Independent column and row gaps on a grid.">
        <div className="grid grid-columns:3 gap-x:4 gap-y:1" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
          <span style={box}>e</span>
          <span style={box}>f</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexDirectionDemo() {
  return (
    <DemoCanvas title="flex-direction" intro="Sets the main axis — row or column.">
      <DemoSection label="flex flex-column gap:2" note="Stacks items on the block axis.">
        <div className="flex flex-column gap:2" style={frame}>
          <span style={box}>top</span>
          <span style={box}>bottom</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifyContentDemo() {
  return (
    <DemoCanvas title="justify-content" intro="Distributes free space along the main axis.">
      <DemoSection label="flex justify-content:between" note="Distributes free space between items.">
        <div className="flex justify-content:between" style={frame}>
          <span style={box}>start</span>
          <span style={box}>end</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignItemsDemo() {
  return (
    <DemoCanvas title="align-items" intro="Aligns items along the cross axis.">
      <DemoSection label="flex align-items:center" note="Centers items on the cross axis.">
        <div className="flex align-items:center gap:2" style={{ ...frame, height: 64 }}>
          <span style={{ ...box, alignSelf: "stretch" }}>tall</span>
          <span style={box}>centered</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexWrapDemo() {
  return (
    <DemoCanvas title="flex-wrap" intro="Lets flex items wrap onto new lines.">
      <DemoSection label="flex flex-wrap gap:2" note="Lets items wrap onto a new line when they run out of room.">
        <div className="flex flex-wrap gap:2" style={{ ...frame, width: 200 }}>
          <span style={box}>alpha</span>
          <span style={box}>beta</span>
          <span style={box}>gamma</span>
          <span style={box}>delta</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OrderDemo() {
  return (
    <DemoCanvas title="order" intro="Reorders a flex item independent of its DOM position.">
      <DemoSection label="order:-1" note="Reorders a flex item ahead of its siblings.">
        <div className="flex gap:2" style={frame}>
          <span style={box}>first in DOM</span>
          <span className="order:-1" style={box}>order:-1</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexGrowDemo() {
  return (
    <DemoCanvas title="flex-grow" intro="Lets an item absorb remaining free space.">
      <DemoSection label="flex-grow:1" note="One item grows to absorb all remaining free space.">
        <div className="flex gap:2" style={frame}>
          <span style={box}>fixed</span>
          <span className="flex-grow:1" style={box}>grows</span>
          <span style={box}>fixed</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnsDemo() {
  return (
    <DemoCanvas title="grid-columns" intro="Defines the grid's column tracks.">
      <DemoSection label="grid grid-columns:3 gap:2" note="A three-column grid with equal tracks.">
        <div className="grid grid-columns:3 gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
          <span style={box}>e</span>
          <span style={box}>f</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceItemsDemo() {
  return (
    <DemoCanvas title="place-items" intro="Aligns items within their cell on both axes at once.">
      <DemoSection label="grid place-items:center" note="Centers every grid item within its cell on both axes.">
        <div className="grid grid-columns:2 gap:2 place-items:center" style={{ ...frame, height: 96 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexDemo() {
  return (
    <DemoCanvas title="flex" intro="The flex shorthand — sets grow, shrink, and basis at once.">
      <DemoSection label="flex:auto" note="Items size to content, then share leftover space.">
        <div className="flex gap:2" style={frame}>
          <span className="flex:auto" style={box}>auto</span>
          <span className="flex:auto" style={box}>auto</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexBasisDemo() {
  return (
    <DemoCanvas title="flex-basis" intro="Sets a flex item's initial main-size before grow/shrink.">
      <DemoSection label="flex-basis:full" note="The first item claims the full main-axis size.">
        <div className="flex gap:2" style={frame}>
          <span className="flex-basis:full" style={box}>basis:full</span>
          <span style={box}>rest</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexShrinkDemo() {
  return (
    <DemoCanvas title="flex-shrink" intro="Controls how much an item shrinks when space runs short.">
      <DemoSection label="flex-shrink:0" note="A wide item refuses to shrink and keeps its width.">
        <div className="flex gap:2" style={{ ...frame, width: 220 }}>
          <span className="flex-shrink:0" style={{ ...box, width: 160 }}>shrink:0</span>
          <span style={box}>other</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowsDemo() {
  return (
    <DemoCanvas title="grid-rows" intro="Defines the grid's row tracks.">
      <DemoSection label="grid grid-rows:2" note="A two-row grid; items flow down its columns.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoFlowDemo() {
  return (
    <DemoCanvas title="grid-auto-flow" intro="Controls how auto-placed items fill the grid.">
      <DemoSection label="grid grid-auto-flow:column" note="Auto-placed items fill down columns instead of across rows.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2" style={frame}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
          <span style={box}>4</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoColumnsDemo() {
  return (
    <DemoCanvas title="grid-auto-columns" intro="Sizes implicitly-created column tracks.">
      <DemoSection label="grid grid-auto-columns:fr" note="Implicit columns each take one fraction of free space.">
        <div className="grid grid-auto-flow:column grid-auto-columns:fr gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoRowsDemo() {
  return (
    <DemoCanvas title="grid-auto-rows" intro="Sizes implicitly-created row tracks.">
      <DemoSection label="grid grid-auto-rows:max" note="Implicit rows grow to fit their tallest content.">
        <div className="grid grid-columns:2 grid-auto-rows:max gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAreaDemo() {
  return (
    <DemoCanvas title="grid-area" intro="Places an item by its row/column start and end lines.">
      <DemoSection label="grid-area:[1/1/2/3]" note="The first item spans both columns of the top row.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
          <span className="grid-area:[1/1/2/3]" style={box}>area</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnDemo() {
  return (
    <DemoCanvas title="grid-column" intro="Sets which column lines an item spans.">
      <DemoSection label="grid-column:[1/3]" note="The first item stretches from column line 1 to 3.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
          <span className="grid-column:[1/3]" style={box}>1 / 3</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowDemo() {
  return (
    <DemoCanvas title="grid-row" intro="Sets which row lines an item spans.">
      <DemoSection label="grid-row:[1/3]" note="The first item stretches down from row line 1 to 3.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2" style={frame}>
          <span className="grid-row:[1/3]" style={{ ...box, height: "100%" }}>1 / 3</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnSpanDemo() {
  return (
    <DemoCanvas title="grid-column-span" intro="Spans an item across a number of column tracks.">
      <DemoSection label="grid-column-span:2" note="The first item spans two columns.">
        <div className="grid grid-columns:3 gap:2" style={frame}>
          <span className="grid-column-span:2" style={box}>span 2</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowSpanDemo() {
  return (
    <DemoCanvas title="grid-row-span" intro="Spans an item across a number of row tracks.">
      <DemoSection label="grid-row-span:2" note="The first item spans two rows.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2" style={frame}>
          <span className="grid-row-span:2" style={{ ...box, height: "100%" }}>span 2</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifyItemsDemo() {
  return (
    <DemoCanvas title="justify-items" intro="Aligns grid items within their cell on the inline axis.">
      <DemoSection label="grid justify-items:end" note="Every item sits at the inline end of its cell.">
        <div className="grid grid-columns:2 gap:2 justify-items:end" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifySelfDemo() {
  return (
    <DemoCanvas title="justify-self" intro="Aligns a single grid item within its cell on the inline axis.">
      <DemoSection label="justify-self:end" note="One item overrides the row and sits at the inline end.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
          <span className="justify-self:end" style={box}>self:end</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignContentDemo() {
  return (
    <DemoCanvas title="align-content" intro="Distributes free space between rows on the block axis.">
      <DemoSection label="grid align-content:between" note="Pushes the two rows to opposite ends of the block axis.">
        <div className="grid grid-columns:2 gap:2 align-content:between" style={{ ...frame, height: 160 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignSelfDemo() {
  return (
    <DemoCanvas title="align-self" intro="Aligns a single item on the cross axis, overriding align-items.">
      <DemoSection label="align-self:end" note="One item drops to the cross-axis end of the row.">
        <div className="flex gap:2" style={{ ...frame, height: 96 }}>
          <span style={box}>top</span>
          <span className="align-self:end" style={box}>self:end</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceContentDemo() {
  return (
    <DemoCanvas title="place-content" intro="Aligns content tracks on both axes at once.">
      <DemoSection label="grid place-content:center" note="Centers the whole grid of items on both axes.">
        <div className="grid grid-columns:2 gap:2 place-content:center" style={{ ...frame, height: 160 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceSelfDemo() {
  return (
    <DemoCanvas title="place-self" intro="Aligns a single item within its cell on both axes at once.">
      <DemoSection label="place-self:center" note="One item centers itself on both axes of its cell.">
        <div className="grid grid-columns:2 gap:2" style={{ ...frame, height: 96 }}>
          <span className="place-self:center" style={box}>self</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
