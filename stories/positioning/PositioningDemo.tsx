import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values side by side.

const displayRows = [
  ["display:block", "display:block;"],
  ["display:inline", "display:inline;"],
  ["display:inline-block", "display:inline-block;"],
  ["display:inline-flex", "display:inline-flex;"],
  ["display:inline-grid", "display:inline-grid;"],
  ["display:inline-table", "display:inline-table;"],
  ["display:flex", "display:flex;"],
  ["display:grid", "display:grid;"],
  ["display:table", "display:table;"],
  ["display:table-caption", "display:table-caption;"],
  ["display:table-cell", "display:table-cell;"],
  ["display:table-column", "display:table-column;"],
  ["display:table-column-group", "display:table-column-group;"],
  ["display:table-footer-group", "display:table-footer-group;"],
  ["display:table-header-group", "display:table-header-group;"],
  ["display:table-row", "display:table-row;"],
  ["display:table-row-group", "display:table-row-group;"],
  ["display:flow", "display:flow;"],
  ["display:flow-root", "display:flow-root;"],
  ["display:ruby", "display:ruby;"],
  ["display:ruby-base", "display:ruby-base;"],
  ["display:ruby-text", "display:ruby-text;"],
  ["display:ruby-base-container", "display:ruby-base-container;"],
  ["display:ruby-text-container", "display:ruby-text-container;"],
  ["display:list-item", "display:list-item;"],
  ["display:contents", "display:contents;"],
  ["display:none", "display:none;"],
  ["display:hidden", "display:none;"],
] as const;

const displayAliasRows = [
  ["block", "display:block;"],
  ["inline", "display:inline;"],
  ["inline-block", "display:inline-block;"],
  ["inline-flex", "display:inline-flex;"],
  ["inline-grid", "display:inline-grid;"],
  ["inline-table", "display:inline-table;"],
  ["flex", "display:flex;"],
  ["grid", "display:grid;"],
  ["table", "display:table;"],
  ["table-caption", "display:table-caption;"],
  ["table-cell", "display:table-cell;"],
  ["table-column", "display:table-column;"],
  ["table-column-group", "display:table-column-group;"],
  ["table-footer-group", "display:table-footer-group;"],
  ["table-header-group", "display:table-header-group;"],
  ["table-row", "display:table-row;"],
  ["table-row-group", "display:table-row-group;"],
  ["flow", "display:flow;"],
  ["flow-root", "display:flow-root;"],
  ["ruby", "display:ruby;"],
  ["ruby-base", "display:ruby-base;"],
  ["ruby-text", "display:ruby-text;"],
  ["ruby-base-container", "display:ruby-base-container;"],
  ["ruby-text-container", "display:ruby-text-container;"],
  ["list-item", "display:list-item;"],
  ["contents", "display:contents;"],
  ["hidden", "display:none;"],
] as const;

const displayGroups: RuleTokenGroup[] = [
  {
    title: "display",
    rows: displayRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
  {
    title: "display",
    rows: displayAliasRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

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
] as const;

const boxSizingBareRows = [
  ["border-box", "box-sizing:border-box;"],
  ["content-box", "box-sizing:content-box;"],
] as const;

const boxSizingGroups: RuleTokenGroup[] = [
  {
    title: "box-sizing",
    rows: boxSizingRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
  {
    title: "bare values",
    rows: boxSizingBareRows.map(([className, css]): RuleTokenRow => ({ className, css })),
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

const visibilityRows = [
  ["vis:visible", "visibility:visible;"],
  ["vis:hidden", "visibility:hidden;"],
  ["vis:collapse", "visibility:collapse;"],
  ["vis:inherit", "visibility:inherit;"],
  ["vis:initial", "visibility:initial;"],
  ["vis:revert", "visibility:revert;"],
  ["vis:revert-layer", "visibility:revert-layer;"],
  ["vis:unset", "visibility:unset;"],
  ["visible", "visibility:visible;"],
  ["invisible", "visibility:hidden;"],
  ["collapse", "visibility:collapse;"],
] as const;

const visibilityGroups: RuleTokenGroup[] = [
  {
    title: "visibility",
    rows: visibilityRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const zIndexRows = [
  ["z:auto", "z-index:auto;"],
  ["z:1", "z-index:1;"],
  ["z:10", "z-index:10;"],
  ["z:100", "z-index:100;"],
  ["z:-1", "z-index:-1;"],
] as const;

const zIndexGroups: RuleTokenGroup[] = [
  {
    title: "z-index",
    rows: zIndexRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const floatRows = [
  ["float:left", "float:left;"],
  ["float:right", "float:right;"],
  ["float:start", "float:inline-start;"],
  ["float:end", "float:inline-end;"],
  ["float:inline-start", "float:inline-start;"],
  ["float:inline-end", "float:inline-end;"],
  ["float:none", "float:none;"],
  ["float:inherit", "float:inherit;"],
  ["float:initial", "float:initial;"],
  ["float:revert", "float:revert;"],
  ["float:revert-layer", "float:revert-layer;"],
  ["float:unset", "float:unset;"],
] as const;

const floatGroups: RuleTokenGroup[] = [
  {
    title: "float",
    rows: floatRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const clearRows = [
  ["clear:left", "clear:left;"],
  ["clear:right", "clear:right;"],
  ["clear:both", "clear:both;"],
  ["clear:start", "clear:inline-start;"],
  ["clear:end", "clear:inline-end;"],
  ["clear:inline-start", "clear:inline-start;"],
  ["clear:inline-end", "clear:inline-end;"],
  ["clear:none", "clear:none;"],
  ["clear:inherit", "clear:inherit;"],
  ["clear:initial", "clear:initial;"],
  ["clear:revert", "clear:revert;"],
  ["clear:revert-layer", "clear:revert-layer;"],
  ["clear:unset", "clear:unset;"],
] as const;

const clearGroups: RuleTokenGroup[] = [
  {
    title: "clear",
    rows: clearRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

const positionAreaRows = [
  ["position-area:top", "position-area:top;"],
  ["position-area:bottom", "position-area:bottom;"],
  ["position-area:left", "position-area:left;"],
  ["position-area:right", "position-area:right;"],
  ["position-area:center", "position-area:center;"],
  ["position-area:start", "position-area:start;"],
  ["position-area:end", "position-area:end;"],
  ["position-area:span-all", "position-area:span-all;"],
  ["position-area:block-start", "position-area:block-start;"],
  ["position-area:inline-end", "position-area:inline-end;"],
  ["position-area:none", "position-area:none;"],
  ["position-area:[top_left]", "position-area:top left;"],
  ["position-area:[bottom_right]", "position-area:bottom right;"],
] as const;

const positionAreaGroups: RuleTokenGroup[] = [
  {
    title: "position-area",
    rows: positionAreaRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

export function DisplayDemo() {
  return (
    <DemoCanvas title="display" intro="Switches the box's outer/inner display mode — flex, grid, inline-block, inline, and none.">
      <RuleExample label="display: / display" note="Available display classes. Hover a token to inspect the emitted CSS.">
        <RuleTokenGroups groups={displayGroups} anchorPrefix="display" />
      </RuleExample>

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
      <RuleExample label="vis:" note="Available visibility classes and bare aliases. Hover a token to inspect the emitted CSS.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={visibilityGroups} anchorPrefix="visibility" />

          <div style={{ ...frame, display: "flex", gap: 8 }}>
            <span style={box}>visible</span>
            <span className="vis:hidden" style={box}>
              hidden
            </span>
            <span style={box}>visible</span>
          </div>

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
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}

export function FloatDemo() {
  return (
    <DemoCanvas title="float" intro="Floats the element so surrounding text wraps around it.">
      <RuleExample label="float:" note="Available float classes. Hover a token to inspect the emitted CSS.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={floatGroups} anchorPrefix="float" />

          <div style={frame}>
            <span className="float:left" style={{ ...box, marginRight: 8 }}>
              left
            </span>
            Surrounding text flows around the floated element, wrapping below once it clears the box.
          </div>

          <div style={frame}>
            <span className="float:right" style={{ ...box, marginLeft: 8 }}>
              right
            </span>
            Surrounding text flows around the floated element, wrapping below once it clears the box.
          </div>
        </div>
      </RuleExample>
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
        <RuleExample label="box-sizing:" note="Box sizing utilities choose whether width and height include padding and border. Bare `border-box` and `content-box` are grouped separately below.">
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
      <RuleExample label="clear:" note="Available clear classes. Hover a token to inspect the emitted CSS.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={clearGroups} anchorPrefix="clear" />
          <div style={frame}>
            <span className="float:left" style={{ ...box, marginRight: 8 }}>
              float
            </span>
            <span style={box}>beside</span>
            <p className="clear:both" style={{ margin: "8px 0 0" }}>
              This line clears both sides and sits below the float.
            </p>
          </div>
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}

export function ZIndexDemo() {
  return (
    <DemoCanvas title="z-index" intro="Controls stacking order of positioned, overlapping boxes.">
      <RuleExample label="z:" note="Available z-index classes. Hover a token to inspect the emitted CSS.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={zIndexGroups} anchorPrefix="z-index" />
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
        </div>
      </RuleExample>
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
      <RuleExample label="position-area:" note="Available position-area classes. Hover a token to inspect the emitted CSS.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={positionAreaGroups} anchorPrefix="position-area" />
          <div className="position-area:top" style={box}>
            top region
          </div>
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}
