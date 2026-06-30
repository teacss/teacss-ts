import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Flexbox demos (flex-* / order / gap): each renders above its property's
// reference table, illustrating its representative values.

// A run of numbered boxes — the items being laid out.
function Boxes({ n = 3 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={box}>
          {i + 1}
        </span>
      ))}
    </>
  );
}

export function FlexDirectionDemo() {
  return (
    <DemoCanvas title="flex-direction" intro="Sets the main axis and the direction items flow along it.">
      <DemoSection label="flex-direction:row" note="Items run left-to-right along the inline axis (the default).">
        <div className="flex flex-direction:row gap:2x" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="flex-direction:row-reverse" note="Same axis, reversed order — item 1 ends up on the right.">
        <div className="flex flex-direction:row-reverse gap:2x" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="flex-direction:column" note="Stacks items top-to-bottom along the block axis.">
        <div className="flex flex-direction:column gap:2x" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="flex-direction:column-reverse" note="Stacks items bottom-to-top — item 1 ends up at the bottom.">
        <div className="flex flex-direction:column-reverse gap:2x" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexWrapDemo() {
  return (
    <DemoCanvas title="flex-wrap" intro="Controls whether items stay on one line or wrap onto new ones.">
      <DemoSection label="flex-wrap:nowrap" note="Items stay on a single line and shrink to fit (the default).">
        <div className="flex flex-wrap:nowrap gap:2x" style={{ ...frame, width: 200 }}>
          <Boxes n={5} />
        </div>
      </DemoSection>
      <DemoSection label="flex-wrap:wrap" note="Items wrap onto a new line when they run out of room.">
        <div className="flex flex-wrap:wrap gap:2x" style={{ ...frame, width: 200 }}>
          <Boxes n={5} />
        </div>
      </DemoSection>
      <DemoSection label="flex-wrap:wrap-reverse" note="Wraps onto new lines stacked upward — the first line sits at the bottom.">
        <div className="flex flex-wrap:wrap-reverse gap:2x" style={{ ...frame, width: 200 }}>
          <Boxes n={5} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexDemo() {
  return (
    <DemoCanvas title="flex" intro="The flex shorthand — sets grow, shrink, and basis at once.">
      <DemoSection label="flex:none" note="Items keep their content size and never grow or shrink.">
        <div className="flex gap:2x" style={frame}>
          <span className="flex:none" style={box}>
            none
          </span>
          <span className="flex:none" style={box}>
            none
          </span>
        </div>
      </DemoSection>
      <DemoSection label="flex:initial" note="Items size to content and may shrink, but won't grow into free space.">
        <div className="flex gap:2x" style={frame}>
          <span className="flex:initial" style={box}>
            initial
          </span>
          <span className="flex:initial" style={box}>
            initial
          </span>
        </div>
      </DemoSection>
      <DemoSection label="flex:auto" note="Items size to content, then grow to share all leftover space.">
        <div className="flex gap:2x" style={frame}>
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
    <DemoCanvas title="flex-basis" intro="Sets a flex item's initial main-size before grow/shrink apply.">
      <DemoSection label="flex-basis:auto" note="The item's basis comes from its own content size (the default).">
        <div className="flex gap:2x" style={frame}>
          <span className="flex-basis:auto" style={box}>
            basis:auto
          </span>
          <span style={box}>rest</span>
        </div>
      </DemoSection>
      <DemoSection label="flex-basis:full" note="The first item claims the full main-axis size, pushing the rest below.">
        <div className="flex flex-wrap:wrap gap:2x" style={frame}>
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
    <DemoCanvas title="flex-grow" intro="Controls the share of free space an item absorbs.">
      <DemoSection label="flex-grow:0" note="Items keep their content size and leave free space unused (the default).">
        <div className="flex gap:2x" style={frame}>
          <span className="flex-grow:0" style={box}>
            grow:0
          </span>
          <span className="flex-grow:0" style={box}>
            grow:0
          </span>
        </div>
      </DemoSection>
      <DemoSection label="flex-grow:1" note="One item grows to swallow all remaining free space.">
        <div className="flex gap:2x" style={frame}>
          <span style={box}>fixed</span>
          <span className="flex-grow:1" style={box}>
            grow:1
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
      <DemoSection label="flex-shrink:1" note="Items shrink proportionally to fit the line (the default).">
        <div className="flex gap:2x" style={{ ...frame, width: 220 }}>
          <span className="flex-shrink:1" style={{ ...box, width: 160 }}>
            shrink:1
          </span>
          <span style={box}>other</span>
        </div>
      </DemoSection>
      <DemoSection label="flex-shrink:0" note="A wide item refuses to shrink and keeps its full width.">
        <div className="flex gap:2x" style={{ ...frame, width: 220 }}>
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
      <DemoSection label="order:first" note="Pulls an item ahead of all its siblings, regardless of DOM order.">
        <div className="flex gap:2x" style={frame}>
          <span style={box}>1st in DOM</span>
          <span style={box}>2nd in DOM</span>
          <span className="order:first" style={box}>
            order:first
          </span>
        </div>
      </DemoSection>
      <DemoSection label="order:last" note="Pushes an item behind all its siblings.">
        <div className="flex gap:2x" style={frame}>
          <span className="order:last" style={box}>
            order:last
          </span>
          <span style={box}>2nd in DOM</span>
          <span style={box}>3rd in DOM</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GapDemo() {
  return (
    <DemoCanvas title="gap" intro="Space between flex/grid items — uniform gap and independent column/row gaps.">
      <DemoSection label="gap:2x" note="A small uniform gap between items.">
        <div className="flex gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="gap:6x" note="A larger uniform gap, same property, bigger spacing step.">
        <div className="flex gap:6x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="gap-x:4x gap-y:1x" note="Independent column and row gaps on a wrapping grid.">
        <div className="grid grid-columns:3 gap-x:4x gap-y:1x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
