import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Flexbox demos (flex-* / order / gap): each renders above its property's reference table.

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

export function FlexDemo() {
  return (
    <DemoCanvas title="flex" intro="The flex shorthand — sets grow, shrink, and basis at once.">
      <DemoSection label="flex:auto" note="Items size to content, then share leftover space.">
        <div className="flex gap:2" style={frame}>
          <span className="flex:auto" style={box}>
            auto
          </span>
          <span className="flex:auto" style={box}>
            auto
          </span>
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
          <span className="flex-basis:full" style={box}>
            basis:full
          </span>
          <span style={box}>rest</span>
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
          <span className="flex-grow:1" style={box}>
            grows
          </span>
          <span style={box}>fixed</span>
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
          <span className="flex-shrink:0" style={{ ...box, width: 160 }}>
            shrink:0
          </span>
          <span style={box}>other</span>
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
          <span className="order:-1" style={box}>
            order:-1
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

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
