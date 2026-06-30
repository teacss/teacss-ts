import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values side by side.

const boxSizingRows = [
  ["box-sizing:border", "box-sizing:border-box;"],
  ["box-sizing:content", "box-sizing:content-box;"],
  ["box-sizing:border-box", "box-sizing:border-box;"],
  ["box-sizing:content-box", "box-sizing:content-box;"],
  ["box-sizing:inherit", "box-sizing:inherit;"],
  ["box-sizing:initial", "box-sizing:initial;"],
  ["box-sizing:revert", "box-sizing:revert;"],
  ["box-sizing:revert-layer", "box-sizing:revert-layer;"],
  ["box-sizing:unset", "box-sizing:unset;"],
  ["border-box", "box-sizing:border-box;"],
  ["content-box", "box-sizing:content-box;"],
] as const;

const boxSizingGroups: RuleTokenGroup[] = [
  {
    title: "box-sizing",
    rows: boxSizingRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const boxDecorationBreakRows = [
  ["box-decoration:slice", "box-decoration-break:slice;"],
  ["box-decoration:clone", "box-decoration-break:clone;"],
  ["box-decoration:inherit", "box-decoration-break:inherit;"],
  ["box-decoration:initial", "box-decoration-break:initial;"],
  ["box-decoration:revert", "box-decoration-break:revert;"],
  ["box-decoration:revert-layer", "box-decoration-break:revert-layer;"],
  ["box-decoration:unset", "box-decoration-break:unset;"],
] as const;

const boxDecorationBreakGroups: RuleTokenGroup[] = [
  {
    title: "box-decoration-break",
    rows: boxDecorationBreakRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

export function DisplayDemo() {
  return (
    <DemoCanvas title="display" intro="Switches the box's outer/inner display mode — flex, grid, inline-block, inline, and none.">
      <DemoSection label="display:flex" note="Lays children out in a row on the main axis.">
        <div className="display:flex" style={{ ...frame, gap: 8 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>

      <DemoSection label="display:grid" note="Lays children out on a grid of columns.">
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

      <DemoSection label="display:inline" note="Flows with surrounding text and ignores width/height.">
        <div style={frame}>
          text{" "}
          <span className="display:inline" style={{ ...box, width: 80 }}>
            inline
          </span>{" "}
          text wraps right alongside it
        </div>
      </DemoSection>

      <DemoSection label="display:none" note="Removes the box entirely — it takes up no layout space.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span style={box}>before</span>
          <span className="display:none" style={box}>
            gone
          </span>
          <span style={box}>after</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PositionDemo() {
  return (
    <DemoCanvas title="position" intro="Pins a positioned child to its containing block, and keeps a sticky element in view while scrolling.">
      <DemoSection label="relative + absolute (corner pinning)" note="An absolutely positioned child pinned to a corner of its relative ancestor, layered with z-index.">
        <div className="relative" style={{ ...frame, height: 64 }}>
          <span className="absolute top:2x right:2x z:10" style={box}>
            top-right
          </span>
          <span className="absolute bottom:2x left:2x z:10" style={box}>
            bottom-left
          </span>
        </div>
      </DemoSection>

      <DemoSection label="sticky" note="The header sticks to the top of the scroll container as the list scrolls under it.">
        <div style={{ ...frame, height: 120, overflow: "auto", padding: 0 }}>
          <div className="sticky top:0" style={{ ...box, position: "sticky" }}>
            sticky header
          </div>
          <div style={{ padding: 8, display: "grid", gap: 6 }}>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} style={{ ...box, background: "#a78bfa" }}>
                row {i + 1}
              </div>
            ))}
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VisibilityDemo() {
  return (
    <DemoCanvas title="visibility" intro="Hides an element while keeping (or collapsing) its layout space.">
      <DemoSection label="vis:hidden" note="Hides the element but keeps its layout space reserved — note the gap left behind.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span style={box}>visible</span>
          <span className="vis:hidden" style={box}>
            hidden
          </span>
          <span style={box}>visible</span>
        </div>
      </DemoSection>

      <DemoSection label="visible / invisible (bare)" note="Bare values: `visible` shows, `invisible` hides (→ visibility:hidden) while keeping its space. Bare `hidden` is `display:none`, so the hide alias is `invisible`.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span className="visible" style={box}>
            visible
          </span>
          <span className="invisible" style={box}>
            invisible
          </span>
          <span className="visible" style={box}>
            visible
          </span>
        </div>
      </DemoSection>

      <DemoSection label="vis:collapse" note="Like hidden for most boxes, but collapses table rows/columns out of the layout.">
        <table style={{ ...frame, borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td style={{ ...box }}>row 1</td>
            </tr>
            <tr className="vis:collapse">
              <td style={{ ...box }}>row 2 (collapsed)</td>
            </tr>
            <tr>
              <td style={{ ...box }}>row 3</td>
            </tr>
          </tbody>
        </table>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FloatDemo() {
  return (
    <DemoCanvas title="float" intro="Floats the element so surrounding text wraps around it.">
      <DemoSection label="float:left" note="Floats to the left; text wraps around its right side.">
        <div style={frame}>
          <span className="float:left" style={{ ...box, marginRight: 8 }}>
            left
          </span>
          Surrounding text flows around the floated element, wrapping below once it clears the box.
        </div>
      </DemoSection>

      <DemoSection label="float:right" note="Floats to the right; text wraps around its left side.">
        <div style={frame}>
          <span className="float:right" style={{ ...box, marginLeft: 8 }}>
            right
          </span>
          Surrounding text flows around the floated element, wrapping below once it clears the box.
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BoxDecorationBreakDemo() {
  return (
    <DemoCanvas title="box-decoration-break" intro="Controls how borders/backgrounds render when an inline box wraps lines.">
      <div style={ruleStack}>
        <RuleExample label="box-decoration:" note="Controls whether borders and backgrounds slice across wrapped inline fragments or clone onto each fragment.">
          <RuleTokenGroups groups={boxDecorationBreakGroups} anchorPrefix="box-decoration-break" />
        </RuleExample>

        <DemoSection label="box-decoration:clone" note="Each wrapped line fragment gets its own full border/background instead of one continuous box.">
          <div style={{ ...frame, width: 180 }}>
            <span className="box-decoration:clone" style={{ ...box, lineHeight: 2.2 }}>
              this highlighted phrase wraps onto two lines
            </span>
          </div>
        </DemoSection>
      </div>
    </DemoCanvas>
  );
}

export function BoxSizingDemo() {
  return (
    <DemoCanvas title="box-sizing" intro="Decides whether width/height include padding and border. `border-box` and `content-box` are also available as bare values (no prefix).">
      <div style={ruleStack}>
        <RuleExample label="box-sizing:" note="Box sizing utilities choose whether width and height include padding and border. Bare `border-box` and `content-box` are included below.">
          <RuleTokenGroups groups={boxSizingGroups} anchorPrefix="box-sizing" />
        </RuleExample>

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
      </div>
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

export function ZIndexDemo() {
  return (
    <DemoCanvas title="z-index" intro="Controls stacking order of positioned, overlapping boxes.">
      <DemoSection label="z:1 / z:10 / z:100 stacked" note="Higher z-index boxes paint on top of lower ones where they overlap.">
        <div className="relative" style={{ ...frame, height: 84 }}>
          <span className="absolute z:1" style={{ ...box, top: 8, left: 8, background: "#c4b5fd" }}>
            z:1
          </span>
          <span className="absolute z:10" style={{ ...box, top: 24, left: 40, background: "#a78bfa" }}>
            z:10
          </span>
          <span className="absolute z:100" style={{ ...box, top: 40, left: 72 }}>
            z:100
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetDemo() {
  return (
    <DemoCanvas title="inset" intro="Pins the edges of an absolutely positioned child — all four at once, or per axis.">
      <DemoSection label="inset:4x" note="Insets the child equally from every edge of its relative parent.">
        <div className="relative" style={{ ...frame, height: 96 }}>
          <span className="absolute inset:4x" style={{ ...box, display: "grid", placeItems: "center" }}>
            inset:4x
          </span>
        </div>
      </DemoSection>

      <DemoSection label="inset-x:4x" note="Pins only the inline (left/right) edges; the block axis stays auto.">
        <div className="relative" style={{ ...frame, height: 64 }}>
          <span className="absolute inset-x:4x top:2x" style={{ ...box, display: "grid", placeItems: "center" }}>
            inset-x:4x
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

// No-visible-effect anchor-positioning properties below: each keeps a single
// clear example, since they need a paired anchor/positioned element to show
// any on-screen change.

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
