import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrame as frame } from "../_shared/DemoPrimitives";
import { FlexboxGuidance } from "./flexboxGuidance";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const softBox = { ...box, background: "color-mix(in oklab, #7c3aed 78%, white)" } as const;
const rowLabel = { minWidth: 92, color: "#7c3aed", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12 } as const;

// Flexbox demos (flex-* / order / gap): each renders above its property's
// reference list, illustrating its representative values.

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

function DemoBox({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={className} style={{ ...box, ...style }}>
      {children}
    </span>
  );
}

function FlowRow({ label, className, children }: { label: string; className: string; children?: ReactNode }) {
  return (
    <div className={className} style={frame}>
      <span style={rowLabel}>{label}</span>
      {children ?? <Boxes />}
    </div>
  );
}

export function FlexDirectionDemo() {
  return (
    <DemoCanvas title="flex-direction" intro="Sets the main axis and the direction items flow along it.">
      <FlexboxGuidance property="flex-direction" note="Use flex-direction on the flex container to choose the main axis. Bare flex-row and flex-column utilities are readable aliases for the common longhand values." />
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
      <DemoSection label="flex-row / flex-column" note="TeaCSS also provides bare shorthands for the common axis choices. They emit the same flex-direction CSS as the longhand tokens.">
        <div style={{ display: "grid", gap: 8 }}>
          <FlowRow label="flex-row" className="flex flex-row gap:2x" />
          <FlowRow label="flex-row-reverse" className="flex flex-row-reverse gap:2x" />
          <FlowRow label="flex-column" className="flex flex-column gap:2x" />
          <FlowRow label="flex-column-reverse" className="flex flex-column-reverse gap:2x" />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexWrapDemo() {
  return (
    <DemoCanvas title="flex-wrap" intro="Controls whether items stay on one line or wrap onto new ones.">
      <FlexboxGuidance property="flex-wrap" note="Use flex-wrap on the flex container when the line should either stay single-line or create additional flex lines." />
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
      <DemoSection label="flex-wrap / flex-nowrap" note="Bare wrap shorthands are easier to scan in markup and emit the same CSS as their longhand flex-wrap:* tokens.">
        <div style={{ display: "grid", gap: 8 }}>
          <FlowRow label="flex-nowrap" className="flex flex-nowrap gap:2x" />
          <FlowRow label="flex-wrap" className="flex flex-wrap gap:2x" />
          <FlowRow label="flex-wrap-reverse" className="flex flex-wrap-reverse gap:2x" />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexDemo() {
  return (
    <DemoCanvas title="flex" intro="The flex shorthand sets grow / shrink / basis at once.">
      <FlexboxGuidance property="flex" note="The flex shorthand belongs on flex items and sets grow, shrink, and basis together." />
      <DemoSection label="flex:none" note="Items keep their content size and never grow or shrink.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex:none">none</DemoBox>
          <DemoBox className="flex:none">none</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex:initial" note="Items size to content and may shrink, but won't grow into free space.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex:initial">initial</DemoBox>
          <DemoBox className="flex:initial">initial</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex:auto" note="Items size to content, then grow to share all leftover space.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex:auto">auto</DemoBox>
          <DemoBox className="flex:auto">auto</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex:1 / flex:2" note="Numeric flex values are growth ratios: flex:2 takes twice the free-space share of flex:1.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex:1">flex:1</DemoBox>
          <DemoBox className="flex:2">flex:2</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex:[2_2_0%] / flex:$x" note="Use arbitrary values for exact CSS shorthand syntax, or a CSS variable when the grow / shrink / basis triple comes from runtime state.">
        <div className="flex gap:2x" style={{ ...frame, "--x": "0 0 9rem" } as CSSProperties}>
          <DemoBox className="flex:[2_2_0%]">flex:[2_2_0%]</DemoBox>
          <DemoBox className="flex:$x">flex:$x</DemoBox>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexBasisDemo() {
  return (
    <DemoCanvas title="flex-basis" intro="Sets a flex item's initial main-size before grow or shrink is applied.">
      <FlexboxGuidance property="flex-basis" note="flex-basis belongs on flex items and defines the starting main-axis size before free space is distributed." />
      <DemoSection label="flex-basis:auto" note="The item's basis comes from its own content size (the default).">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex-basis:auto">basis:auto</DemoBox>
          <DemoBox>rest</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-basis:full" note="The first item claims the full main-axis size, pushing the rest below.">
        <div className="flex flex-wrap:wrap gap:2x" style={frame}>
          <DemoBox className="flex-basis:full">basis:full</DemoBox>
          <DemoBox>rest</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-basis:content / min / max / fit / stretch" note="Intrinsic keywords let the item size from its content rules before flexing: content uses content size, min/max map to min-content/max-content, fit maps to fit-content, and stretch fills available space where supported.">
        <div className="flex flex-wrap:wrap gap:2x" style={frame}>
          <DemoBox className="flex-basis:content">content</DemoBox>
          <DemoBox className="flex-basis:min">min</DemoBox>
          <DemoBox className="flex-basis:max">max-content label</DemoBox>
          <DemoBox className="flex-basis:fit">fit</DemoBox>
          <DemoBox className="flex-basis:stretch">stretch</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-basis:1c ... flex-basis:9c" note="Container scale values make basis choices predictable across components that share the same container sizing scale.">
        <div className="flex flex-wrap:wrap gap:2x" style={frame}>
          <DemoBox className="flex-basis:1c" style={{ flexShrink: 0 }}>
            1c
          </DemoBox>
          <DemoBox className="flex-basis:2c" style={{ flexShrink: 0 }}>
            2c
          </DemoBox>
          <DemoBox className="flex-basis:3c" style={{ flexShrink: 0 }}>
            3c
          </DemoBox>
          <DemoBox className="flex-basis:4c" style={{ flexShrink: 0 }}>
            4c
          </DemoBox>
          <DemoBox className="flex-basis:5c" style={{ flexShrink: 0 }}>
            5c
          </DemoBox>
          <DemoBox className="flex-basis:6c" style={{ flexShrink: 0 }}>
            6c
          </DemoBox>
          <DemoBox className="flex-basis:7c" style={{ flexShrink: 0 }}>
            7c
          </DemoBox>
          <DemoBox className="flex-basis:8c" style={{ flexShrink: 0 }}>
            8c
          </DemoBox>
          <DemoBox className="flex-basis:9c" style={{ flexShrink: 0 }}>
            9c
          </DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-basis:[10rem] / flex-basis:$x" note="Arbitrary and CSS variable values keep rare layout measurements explicit instead of inventing one-off tokens.">
        <div className="flex gap:2x" style={{ ...frame, "--x": "7rem" } as CSSProperties}>
          <DemoBox className="flex-basis:[10rem]">[10rem]</DemoBox>
          <DemoBox className="flex-basis:$x">var(--x)</DemoBox>
          <DemoBox>rest</DemoBox>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexGrowDemo() {
  return (
    <DemoCanvas title="flex-grow" intro="Controls the share of free space an item absorbs.">
      <FlexboxGuidance property="flex-grow" note="flex-grow belongs on flex items. The number is a share of leftover space, not a fixed width." />
      <DemoSection label="flex-grow:0" note="Items keep their content size and leave free space unused (the default).">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex-grow:0">grow:0</DemoBox>
          <DemoBox className="flex-grow:0">grow:0</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-grow:1" note="One item grows to swallow all remaining free space.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox>fixed</DemoBox>
          <DemoBox className="flex-grow:1">grow:1</DemoBox>
          <DemoBox>fixed</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-grow:1 / flex-grow:2" note="When multiple items can grow, the number is a ratio: grow:2 receives two shares for every one share given to grow:1.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="flex-grow:1">grow:1</DemoBox>
          <DemoBox className="flex-grow:2">grow:2</DemoBox>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FlexShrinkDemo() {
  return (
    <DemoCanvas title="flex-shrink" intro="Controls how much an item shrinks when space runs short.">
      <FlexboxGuidance property="flex-shrink" note="flex-shrink belongs on flex items and decides whether a tight line may compress an item below its basis." />
      <DemoSection label="flex-shrink:1" note="Items shrink proportionally to fit the line (the default).">
        <div className="flex gap:2x" style={{ ...frame, width: 220 }}>
          <DemoBox className="flex-shrink:1" style={{ width: 160 }}>
            shrink:1
          </DemoBox>
          <DemoBox>other</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-shrink:0" note="A wide item refuses to shrink and keeps its full width.">
        <div className="flex gap:2x" style={{ ...frame, width: 220 }}>
          <DemoBox className="flex-shrink:0" style={{ width: 160 }}>
            shrink:0
          </DemoBox>
          <DemoBox>other</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="flex-shrink:none" note="TeaCSS provides flex-shrink:none as a readable alias; it emits the same as flex-shrink:0.">
        <div className="flex gap:2x" style={{ ...frame, width: 220 }}>
          <DemoBox className="flex-shrink:none" style={{ width: 160 }}>
            shrink:none
          </DemoBox>
          <DemoBox>other</DemoBox>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OrderDemo() {
  return (
    <DemoCanvas title="order" intro="Reorders a flex item independent of its DOM position.">
      <FlexboxGuidance property="order" note="order changes visual layout order only. Keep accessibility in mind because source and reading order do not change." />
      <DemoSection label="order:first" note="Pulls an item ahead of all its siblings, regardless of DOM order.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox>1st in DOM</DemoBox>
          <DemoBox>2nd in DOM</DemoBox>
          <DemoBox className="order:first">order:first</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="order:last" note="Pushes an item behind all its siblings.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="order:last">order:last</DemoBox>
          <DemoBox>2nd in DOM</DemoBox>
          <DemoBox>3rd in DOM</DemoBox>
        </div>
      </DemoSection>
      <DemoSection label="order:none / order:1 / order:2 / order:-2" note="Numeric order changes visual order only. The DOM and reading order stay the same, so use it carefully for accessibility. order:none resets back to 0.">
        <div className="flex gap:2x" style={frame}>
          <DemoBox className="order:2">DOM 1 / order:2</DemoBox>
          <DemoBox className="order:-2">DOM 2 / order:-2</DemoBox>
          <DemoBox className="order:1">DOM 3 / order:1</DemoBox>
          <DemoBox className="order:none">DOM 4 / order:none</DemoBox>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>The visual order changes, but source order remains the order shown in each label.</p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GapDemo() {
  return (
    <DemoCanvas title="gap" intro="Space between flex/grid items: uniform gap, column-gap via gap-x, and row-gap via gap-y.">
      <FlexboxGuidance property="gap" note="gap belongs on the flex or grid container. Use gap for both axes, gap-x for column-gap, and gap-y for row-gap." />
      <DemoSection label="gap:0 / gap:normal" note="gap:0 removes spacing. CSS gap:normal is the browser's normal gap value, which behaves like no extra flex/grid gap in common layouts.">
        <div style={{ display: "grid", gap: 8 }}>
          <div className="flex gap:0" style={frame}>
            <Boxes n={4} />
          </div>
          <div className="flex gap:normal" style={frame}>
            <Boxes n={4} />
          </div>
        </div>
      </DemoSection>
      <DemoSection label="gap:1x ... gap:9x" note="The spacing scale steps are predictable: larger numbers create larger uniform row and column gaps.">
        <div style={{ display: "grid", gap: 8 }}>
          <div className="flex gap:1x" style={frame}>
            <span style={rowLabel}>gap:1x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:2x" style={frame}>
            <span style={rowLabel}>gap:2x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:3x" style={frame}>
            <span style={rowLabel}>gap:3x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:4x" style={frame}>
            <span style={rowLabel}>gap:4x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:5x" style={frame}>
            <span style={rowLabel}>gap:5x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:6x" style={frame}>
            <span style={rowLabel}>gap:6x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:7x" style={frame}>
            <span style={rowLabel}>gap:7x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:8x" style={frame}>
            <span style={rowLabel}>gap:8x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
          <div className="flex gap:9x" style={frame}>
            <span style={rowLabel}>gap:9x</span>
            <DemoBox style={softBox}>a</DemoBox>
            <DemoBox style={softBox}>b</DemoBox>
          </div>
        </div>
      </DemoSection>
      <DemoSection label="gap:2x / gap:6x" note="Compare two common uniform gaps without changing the child layout.">
        <div className="flex gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
        <div className="flex gap:6x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="gap-x:1x / gap-y:4x" note="gap-x writes column-gap and gap-y writes row-gap, so columns and rows can breathe differently.">
        <div className="grid grid-columns:3 gap-x:4x gap-y:1x" style={frame}>
          <Boxes n={6} />
        </div>
        <div className="grid grid-columns:3 gap-x:1x gap-y:4x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
