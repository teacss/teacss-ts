import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const muted = "color-mix(in oklab, currentColor 58%, transparent)";
const accent = "#0f766e";
const accentSoft = "color-mix(in oklab, #0f766e 16%, transparent)";
const pathLine = "1px dashed color-mix(in oklab, #0f766e 45%, transparent)";
const navigationSourceHint = "nav-up:auto nav-up:[#next_current] nav-right:auto nav-right:[#next_current] nav-down:auto nav-down:[#next_current] nav-left:auto nav-left:[#next_current]";

function FocusTile({ children, active = false, target = false, style }: { children: ReactNode; active?: boolean; target?: boolean; style?: CSSProperties }) {
  return (
    <div
      style={{
        minHeight: 42,
        display: "grid",
        placeItems: "center",
        border: target ? `2px solid ${accent}` : "1px solid color-mix(in oklab, currentColor 13%, transparent)",
        background: active ? accent : target ? accentSoft : "color-mix(in oklab, currentColor 5%, transparent)",
        color: active ? "#fff" : undefined,
        fontSize: 12,
        fontWeight: active || target ? 650 : 500,
        textAlign: "center",
        padding: 6,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function ReadingFlowBoard({ className, mode, children, grid = false }: { className: string; mode: string; children: ReactNode; grid?: boolean }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: "min(100%, 420px)", display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, color: muted, fontSize: 12 }}>
          <span>source: A to B to C</span>
          <strong>{mode}</strong>
        </div>
        <div style={{ display: grid ? "grid" : "flex", gridTemplateColumns: grid ? "repeat(3, minmax(70px, 1fr))" : undefined, gap: 8 }}>{children}</div>
      </div>
    </LabeledSample>
  );
}

function ReadingCard({ label, detail, order, style }: { label: string; detail: string; order?: number; style?: CSSProperties }) {
  return (
    <div style={{ ...frame, minWidth: 86, display: "grid", gap: 4, order, borderInlineStart: `4px solid ${accent}`, ...style }}>
      <strong>{label}</strong>
      <span style={{ color: muted, fontSize: 12 }}>{detail}</span>
    </div>
  );
}

function ReadingOrderBoard({ className, highlight, style }: { className: string; highlight: string; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div style={{ ...frame, width: "min(100%, 420px)", display: "grid", gap: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(76px, 1fr))", gap: 8, alignItems: "stretch" }}>
          <ReadingCard label="visual A" detail="normal" />
          <div className={className} style={{ ...frame, display: "grid", gap: 4, background: accentSoft, borderInlineStart: `4px solid ${accent}`, ...style }}>
            <strong>{highlight}</strong>
            <span style={{ color: muted, fontSize: 12 }}>reading group</span>
          </div>
          <ReadingCard label="visual C" detail="normal" />
        </div>
        <div style={{ borderTop: pathLine, paddingTop: 7, color: muted, fontSize: 12 }}>Assistive reading order can change while visual layout stays stable.</div>
      </div>
    </LabeledSample>
  );
}

const directionCopy = {
  up: { property: "nav-up", target: "up target", gridArea: "1 / 2", marker: "move up" },
  right: { property: "nav-right", target: "right target", gridArea: "2 / 3", marker: "move right" },
  down: { property: "nav-down", target: "down target", gridArea: "3 / 2", marker: "move down" },
  left: { property: "nav-left", target: "left target", gridArea: "2 / 1", marker: "move left" },
} as const;

type Direction = keyof typeof directionCopy;

function DirectionPad({ className, direction, explicit = false }: { className: string; direction: Direction; explicit?: boolean }) {
  const copy = directionCopy[direction];

  return (
    <LabeledSample label={className}>
      <div style={{ ...frame, width: "min(100%, 360px)", display: "grid", gridTemplateColumns: "repeat(3, minmax(70px, 1fr))", gridTemplateRows: "repeat(3, 54px)", gap: 7 }}>
        {(["up", "right", "down", "left"] as Direction[]).map((item) => {
          const itemCopy = directionCopy[item];
          return (
            <FocusTile key={item} target={explicit && item === direction} style={{ gridArea: itemCopy.gridArea }}>
              {item === direction ? copy.target : itemCopy.marker}
            </FocusTile>
          );
        })}
        <button className={className} type="button" style={{ gridArea: "2 / 2", border: 0, background: accent, color: "#fff", font: "inherit", fontSize: 12, fontWeight: 700, padding: 8 }}>
          current
        </button>
      </div>
    </LabeledSample>
  );
}

function SpatialGrid({ className, title, caption, activeIndex = 4, contained = false }: { className: string; title: string; caption: string; activeIndex?: number; contained?: boolean }) {
  const cells = ["A", "B", "C", "D", "E", "F"];

  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: "min(100%, 320px)", display: "grid", gap: 9, outlineStyle: contained ? "solid" : "dashed" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <strong>{title}</strong>
          <span style={{ color: muted, fontSize: 12 }}>{caption}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(48px, 1fr))", gap: 7 }}>
          {cells.map((cell, index) => (
            <button
              key={cell}
              type="button"
              style={{ border: `1px solid ${index === activeIndex ? accent : "color-mix(in oklab, currentColor 18%, transparent)"}`, background: index === activeIndex ? accent : "Canvas", color: index === activeIndex ? "#fff" : "CanvasText", minHeight: 38, font: "inherit", fontSize: 12, fontWeight: 650 }}
            >
              {cell}
            </button>
          ))}
        </div>
      </div>
    </LabeledSample>
  );
}

function SpatialActionPanel({ className, title, caption, scroll = false }: { className: string; title: string; caption: string; scroll?: boolean }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: "min(100%, 300px)", maxHeight: 144, overflowY: "auto", display: "grid", gap: 8 }}>
        <strong>{title}</strong>
        <span style={{ color: muted, fontSize: 12 }}>{caption}</span>
        <button type="button" style={{ border: 0, background: accent, color: "#fff", padding: "7px 10px", font: "inherit", fontSize: 12, fontWeight: 650 }}>
          focused control
        </button>
        {scroll ? (
          <div style={{ minHeight: 92, display: "grid", alignContent: "end", borderTop: pathLine, paddingTop: 8 }}>
            <span style={{ color: muted, fontSize: 12 }}>scroll container keeps moving before focus leaves</span>
          </div>
        ) : (
          <button type="button" style={{ border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", background: "Canvas", color: "CanvasText", padding: "7px 10px", font: "inherit", fontSize: 12 }}>
            neighbor control
          </button>
        )}
      </div>
    </LabeledSample>
  );
}

function SpatialFunctionMap({ className, title, caption, aligned = false }: { className: string; title: string; caption: string; aligned?: boolean }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: "min(100%, 340px)", display: "grid", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <strong>{title}</strong>
          <span style={{ color: muted, fontSize: 12 }}>{caption}</span>
        </div>
        <div style={{ position: "relative", minHeight: 138 }}>
          <FocusTile active style={{ position: "absolute", left: 18, top: 46, width: 82 }}>
            current
          </FocusTile>
          <FocusTile target style={{ position: "absolute", right: aligned ? 30 : 80, top: aligned ? 46 : 18, width: 86 }}>
            next focus
          </FocusTile>
          <FocusTile style={{ position: "absolute", right: 18, bottom: 12, width: 82 }}>other</FocusTile>
          <div style={{ position: "absolute", left: 112, right: 108, top: aligned ? 66 : 40, borderTop: pathLine }} />
        </div>
      </div>
    </LabeledSample>
  );
}

export function ReadingFlowDemo() {
  return (
    <DemoCanvas title="reading-flow" intro="Controls the reading and sequential navigation order inside a layout container.">
      <DemoSection label="reading-flow:source-order" note="Keeps speech and sequential focus aligned with the source markup.">
        <ReadingFlowBoard className="reading-flow:source-order" mode="source order">
          <ReadingCard label="A" detail="read first" />
          <ReadingCard label="B" detail="read second" />
          <ReadingCard label="C" detail="read third" />
        </ReadingFlowBoard>
      </DemoSection>
      <DemoSection label="reading-flow:flex-visual" note="Uses visual flex order as the reading path when reordered cards carry meaning.">
        <ReadingFlowBoard className="reading-flow:flex-visual" mode="visual flex order">
          <ReadingCard label="A" detail="source first" order={2} />
          <ReadingCard label="B" detail="visual first" order={1} />
          <ReadingCard label="C" detail="visual third" order={3} />
        </ReadingFlowBoard>
      </DemoSection>
      <DemoSection label="reading-flow:grid-rows" note="Reads a grid row by row, matching horizontal scanning.">
        <ReadingFlowBoard className="reading-flow:grid-rows" mode="row path" grid>
          <ReadingCard label="1" detail="row 1" />
          <ReadingCard label="2" detail="row 1" />
          <ReadingCard label="3" detail="row 1" />
          <ReadingCard label="4" detail="row 2" />
          <ReadingCard label="5" detail="row 2" />
          <ReadingCard label="6" detail="row 2" />
        </ReadingFlowBoard>
      </DemoSection>
      <DemoSection label="reading-flow:grid-columns" note="Reads a grid column by column when vertical grouping carries the structure.">
        <ReadingFlowBoard className="reading-flow:grid-columns" mode="column path" grid>
          <ReadingCard label="1" detail="col 1" />
          <ReadingCard label="3" detail="col 2" />
          <ReadingCard label="5" detail="col 3" />
          <ReadingCard label="2" detail="col 1" />
          <ReadingCard label="4" detail="col 2" />
          <ReadingCard label="6" detail="col 3" />
        </ReadingFlowBoard>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ReadingOrderDemo() {
  return (
    <DemoCanvas title="reading-order" intro="Moves an item within its parent's reading flow without changing the visual layout.">
      <DemoSection label="reading-order:-1" note="Promotes a priority item so it is encountered before neighboring content.">
        <ReadingOrderBoard className="reading-order:-1" highlight="priority item" />
      </DemoSection>
      <DemoSection label="reading-order:1" note="Places a supporting item later in the reading sequence.">
        <ReadingOrderBoard className="reading-order:1" highlight="follow-up item" />
      </DemoSection>
      <DemoSection label="reading-order:$order" note="Lets a parent or state class provide the reading group through a CSS variable.">
        <ReadingOrderBoard className="reading-order:$order" highlight="variable order" style={{ "--order": 2 } as CSSProperties} />
      </DemoSection>
    </DemoCanvas>
  );
}

function DirectionalNavigationDemo({ direction }: { direction: Direction }) {
  const copy = directionCopy[direction];
  const property = copy.property;
  const explicitToken = `${property}:[#next_current]`;

  return (
    <DemoCanvas title={property} intro={`Declares the focus target when keyboard navigation moves ${direction}.`}>
      <span hidden data-source={navigationSourceHint} />
      <DemoSection label={`${property}:auto`} note="Lets the browser choose the next focusable element from geometry and source order.">
        <DirectionPad className={`${property}:auto`} direction={direction} />
      </DemoSection>
      <DemoSection label={explicitToken} note={`Points the ${direction} movement at a specific target, then falls back to the current element if the target cannot be used.`}>
        <DirectionPad className={explicitToken} direction={direction} explicit />
      </DemoSection>
    </DemoCanvas>
  );
}

export function NavUpDemo() {
  return <DirectionalNavigationDemo direction="up" />;
}

export function NavRightDemo() {
  return <DirectionalNavigationDemo direction="right" />;
}

export function NavDownDemo() {
  return <DirectionalNavigationDemo direction="down" />;
}

export function NavLeftDemo() {
  return <DirectionalNavigationDemo direction="left" />;
}

export function SpatialNavigationContainDemo() {
  return (
    <DemoCanvas title="spatial-navigation-contain" intro="Creates a boundary for directional focus navigation.">
      <DemoSection label="spatial-navigation-contain:auto" note="Uses default container discovery for directional focus search.">
        <SpatialGrid className="spatial-navigation-contain:auto" title="default search" caption="outer controls can be candidates" />
      </DemoSection>
      <DemoSection label="spatial-navigation-contain:contain" note="Keeps directional search inside a menu, grid, or remote-control surface first.">
        <SpatialGrid className="spatial-navigation-contain:contain" title="local focus boundary" caption="search local controls first" contained />
        <BrowserGatedCssNote property="spatial-navigation-contain" value="contain" effect="guaranteed live directional focus containment" />
      </DemoSection>
    </DemoCanvas>
  );
}

export function SpatialNavigationActionDemo() {
  return (
    <DemoCanvas title="spatial-navigation-action" intro="Chooses whether directional navigation should move focus or scroll a container.">
      <DemoSection label="spatial-navigation-action:auto" note="Lets the browser decide between focus movement and scrolling.">
        <SpatialActionPanel className="spatial-navigation-action:auto" title="automatic action" caption="browser chooses" />
      </DemoSection>
      <DemoSection label="spatial-navigation-action:focus" note="Prioritizes the next focusable control in the requested direction.">
        <SpatialActionPanel className="spatial-navigation-action:focus" title="focus action" caption="move to neighbor" />
      </DemoSection>
      <DemoSection label="spatial-navigation-action:scroll" note="Keeps a scroll container moving instead of immediately leaving it for another focus target.">
        <SpatialActionPanel className="spatial-navigation-action:scroll" title="scroll container" caption="scroll before leaving" scroll />
        <BrowserGatedCssNote property="spatial-navigation-action" value="scroll" effect="guaranteed live keyboard scroll behavior" />
      </DemoSection>
    </DemoCanvas>
  );
}

export function SpatialNavigationFunctionDemo() {
  return (
    <DemoCanvas title="spatial-navigation-function" intro="Chooses the algorithm used to select the next directional focus target.">
      <DemoSection label="spatial-navigation-function:normal" note="Uses distance-based selection, so the nearest directional candidate wins.">
        <SpatialFunctionMap className="spatial-navigation-function:normal" title="normal search" caption="nearest candidate" />
      </DemoSection>
      <DemoSection label="spatial-navigation-function:grid" note="Favors aligned rows and columns for grid-oriented movement.">
        <SpatialFunctionMap className="spatial-navigation-function:grid" title="grid-oriented movement" caption="aligned candidate" aligned />
        <BrowserGatedCssNote property="spatial-navigation-function" value="grid" effect="guaranteed live spatial-navigation algorithm changes" />
      </DemoSection>
    </DemoCanvas>
  );
}
