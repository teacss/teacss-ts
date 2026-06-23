import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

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
