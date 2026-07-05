import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const muted = "color-mix(in oklab, currentColor 58%, transparent)";
const accent = "#0f766e";
const accentSoft = "color-mix(in oklab, #0f766e 16%, transparent)";
const pathLine = "1px dashed color-mix(in oklab, #0f766e 45%, transparent)";
const navigationSourceHint = "nav-up:auto nav-up:[#next_current] nav-right:auto nav-right:[#next_current] nav-down:auto nav-down:[#next_current] nav-left:auto nav-left:[#next_current]";
const navigationsTable = tables.navigations as GeneratedVocabTable;

type NavigationExampleGroup = CoreExampleGroup<ReactNode>;

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly GeneratedGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

function isGlobalKeywordValue(value: string) {
  return (globalKeywords as readonly string[]).includes(value);
}

function navigationGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "reading-flow") {
    if (value === "normal") return "Uses the browser's normal sequential reading and focus order.";
    if (value === "source-order") return "Keeps speech and sequential focus aligned with the source markup.";
    if (value === "flex-visual") return "Uses visual flex order as the reading path when reordered cards carry meaning.";
    if (value === "flex-flow") return "Uses the flex flow direction to choose the reading path.";
    if (value === "grid-rows") return "Reads a grid row by row, matching horizontal scanning.";
    if (value === "grid-columns") return "Reads a grid column by column when vertical grouping carries the structure.";
    if (value === "grid-order") return "Uses grid placement order for the reading path.";
  }

  if (property === "reading-order") {
    if (value.startsWith("$")) return "Reads the reading order from a value-side CSS variable.";
    return `Places this item in reading order group ${value}.`;
  }

  if (property.startsWith("nav-")) {
    if (value === "auto") return "Lets the browser choose the next focusable element from geometry and source order.";
    if (value.startsWith("[")) return "Uses bracket syntax for an explicit directional focus target selector.";
  }

  if (property === "spatial-navigation-contain") {
    if (value === "auto") return "Uses default container discovery for directional focus search.";
    if (value === "contain") return "Keeps directional search inside this menu, grid, or remote-control surface first.";
  }

  if (property === "spatial-navigation-action") {
    if (value === "auto") return "Lets the browser decide between focus movement and scrolling.";
    if (value === "focus") return "Prioritizes moving focus to the next control in the requested direction.";
    if (value === "scroll") return "Keeps a scroll container moving before focus leaves for another target.";
  }

  if (property === "spatial-navigation-function") {
    if (value === "normal") return "Uses distance-based selection, so the nearest directional candidate wins.";
    if (value === "grid") return "Favors aligned rows and columns for grid-oriented movement.";
  }

  return `Sets ${property} to ${value}.`;
}

function rowsForNavigation(property: string) {
  return rowsForGeneratedGuidance(navigationsTable, property, (value) => navigationGuidance(property, value));
}

function NavigationTokenReference({ cssKeywordValues = [], property }: { cssKeywordValues?: readonly string[]; property: string }) {
  const rows = rowsForNavigation(property);
  const globalKeywordRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const supportedFormRows = rows.filter((row) => !isGlobalKeywordValue(row.value) && !cssKeywordValues.includes(row.value));
  const groups: RuleReferenceGroup[] = [
    ...(cssKeywordRows.length
      ? [
          {
            title: tokenReferenceTitles.cssKeywords,
            dataValue: "css-keywords",
            rows: referenceRows(cssKeywordRows),
          },
        ]
      : []),
    ...(supportedFormRows.length
      ? [
          {
            title: tokenReferenceTitles.supportedForms,
            dataValue: "supported-forms",
            rows: referenceRows(supportedFormRows),
          },
        ]
      : []),
    ...(globalKeywordRows.length
      ? [
          {
            title: tokenReferenceTitles.globalKeywords,
            dataValue: "global-keywords",
            rows: referenceRows(globalKeywordRows),
          },
        ]
      : []),
  ];

  return <TokenReferenceGroups anchorPrefix={property} groups={groups} />;
}

function NavigationCoreExamples({ groups, sourceHint }: { groups: readonly NavigationExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-navigation-example-list" renderSamples={(group) => <div style={demoSampleGrid}>{group.samples}</div>} rowAttribute="data-navigation-example-row" sourceHint={sourceHint} />;
}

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
  const groups: NavigationExampleGroup[] = [
    {
      title: "Source and visual order",
      note: "Choose whether the reading path follows source markup or meaningful visual flex order.",
      samples: [
        <ReadingFlowBoard key="source-order" className="reading-flow:source-order" mode="source order">
          <ReadingCard label="A" detail="read first" />
          <ReadingCard label="B" detail="read second" />
          <ReadingCard label="C" detail="read third" />
        </ReadingFlowBoard>,
        <ReadingFlowBoard key="flex-visual" className="reading-flow:flex-visual" mode="visual flex order">
          <ReadingCard label="A" detail="source first" order={2} />
          <ReadingCard label="B" detail="visual first" order={1} />
          <ReadingCard label="C" detail="visual third" order={3} />
        </ReadingFlowBoard>,
      ],
    },
    {
      title: "Grid paths",
      note: "Use row or column reading paths when a grid's visual grouping carries the structure.",
      samples: [
        <ReadingFlowBoard key="grid-rows" className="reading-flow:grid-rows" mode="row path" grid>
          <ReadingCard label="1" detail="row 1" />
          <ReadingCard label="2" detail="row 1" />
          <ReadingCard label="3" detail="row 1" />
          <ReadingCard label="4" detail="row 2" />
          <ReadingCard label="5" detail="row 2" />
          <ReadingCard label="6" detail="row 2" />
        </ReadingFlowBoard>,
        <ReadingFlowBoard key="grid-columns" className="reading-flow:grid-columns" mode="column path" grid>
          <ReadingCard label="1" detail="col 1" />
          <ReadingCard label="3" detail="col 2" />
          <ReadingCard label="5" detail="col 3" />
          <ReadingCard label="2" detail="col 1" />
          <ReadingCard label="4" detail="col 2" />
          <ReadingCard label="6" detail="col 3" />
        </ReadingFlowBoard>,
      ],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="reading-flow"
      intro="Controls the reading and sequential navigation order inside a layout container."
      examplesNote="Core reading-flow forms: source order, visual flex order, and grid row or column paths."
      reference={<NavigationTokenReference property="reading-flow" cssKeywordValues={["normal", "source-order", "flex-visual", "flex-flow", "grid-rows", "grid-columns", "grid-order"]} />}
      referenceNote="CSS keywords and global keywords for reading-flow."
    >
      <NavigationCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

export function ReadingOrderDemo() {
  const groups: NavigationExampleGroup[] = [
    {
      title: "Supported forms",
      note: "Use numeric reading order groups or a value-side CSS variable while the visual layout stays stable.",
      samples: [
        <ReadingOrderBoard key="-1" className="reading-order:-1" highlight="priority item" />,
        <ReadingOrderBoard key="1" className="reading-order:1" highlight="follow-up item" />,
        <ReadingOrderBoard key="$order" className="reading-order:$order" highlight="variable order" style={{ "--order": 2 } as CSSProperties} />,
      ],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="reading-order"
      intro="Moves an item within its parent's reading flow without changing the visual layout."
      examplesNote="Core reading-order forms: signed numeric groups and variable-backed order."
      reference={<NavigationTokenReference property="reading-order" />}
      referenceNote="TeaCSS-supported numeric and variable forms for reading-order."
    >
      <NavigationCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function DirectionalNavigationDemo({ direction }: { direction: Direction }) {
  const copy = directionCopy[direction];
  const property = copy.property;
  const explicitToken = `${property}:[#next_current]`;

  return (
    <DemoCanvasWithReference
      title={property}
      intro={`Declares the focus target when keyboard navigation moves ${direction}.`}
      examplesNote="Core directional navigation forms: automatic browser target selection and explicit selector targets."
      reference={<NavigationTokenReference property={property} cssKeywordValues={["auto"]} />}
      referenceNote={`CSS keywords and supported selector forms for ${property}.`}
    >
      <NavigationCoreExamples
        sourceHint={navigationSourceHint}
        groups={[
          {
            title: "CSS keyword and selector target",
            note: `Let the browser choose a ${direction} target automatically, or point movement at an explicit selector target.`,
            samples: [<DirectionPad key="auto" className={`${property}:auto`} direction={direction} />, <DirectionPad key="explicit" className={explicitToken} direction={direction} explicit />],
          },
        ]}
      />
    </DemoCanvasWithReference>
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
    <DemoCanvasWithReference
      title="spatial-navigation-contain"
      intro="Creates a boundary for directional focus navigation."
      examplesNote="Core containment keywords: default focus search and local spatial-navigation boundaries."
      reference={<NavigationTokenReference property="spatial-navigation-contain" cssKeywordValues={["auto", "contain"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-contain."
    >
      <NavigationCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use default container discovery, or keep directional focus search inside the local surface first.",
            samples: [
              <SpatialGrid key="auto" className="spatial-navigation-contain:auto" title="default search" caption="outer controls can be candidates" />,
              <div key="contain" style={{ display: "grid", gap: 8 }}>
                <SpatialGrid className="spatial-navigation-contain:contain" title="local focus boundary" caption="search local controls first" contained />
                <BrowserGatedCssNote property="spatial-navigation-contain" value="contain" effect="guaranteed live directional focus containment" />
              </div>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function SpatialNavigationActionDemo() {
  return (
    <DemoCanvasWithReference
      title="spatial-navigation-action"
      intro="Chooses whether directional navigation should move focus or scroll a container."
      examplesNote="Core action keywords: automatic behavior, focus movement, and scroll-first behavior."
      reference={<NavigationTokenReference property="spatial-navigation-action" cssKeywordValues={["auto", "focus", "scroll"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-action."
    >
      <NavigationCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Let the browser decide, explicitly move focus, or keep a scroll container moving first.",
            samples: [
              <SpatialActionPanel key="auto" className="spatial-navigation-action:auto" title="automatic action" caption="browser chooses" />,
              <SpatialActionPanel key="focus" className="spatial-navigation-action:focus" title="focus action" caption="move to neighbor" />,
              <div key="scroll" style={{ display: "grid", gap: 8 }}>
                <SpatialActionPanel className="spatial-navigation-action:scroll" title="scroll container" caption="scroll before leaving" scroll />
                <BrowserGatedCssNote property="spatial-navigation-action" value="scroll" effect="guaranteed live keyboard scroll behavior" />
              </div>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function SpatialNavigationFunctionDemo() {
  return (
    <DemoCanvasWithReference
      title="spatial-navigation-function"
      intro="Chooses the algorithm used to select the next directional focus target."
      examplesNote="Core function keywords: nearest-candidate search and grid-oriented movement."
      reference={<NavigationTokenReference property="spatial-navigation-function" cssKeywordValues={["normal", "grid"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-function."
    >
      <NavigationCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use distance-based selection, or favor aligned rows and columns for grid-like controls.",
            samples: [
              <SpatialFunctionMap key="normal" className="spatial-navigation-function:normal" title="normal search" caption="nearest candidate" />,
              <div key="grid" style={{ display: "grid", gap: 8 }}>
                <SpatialFunctionMap className="spatial-navigation-function:grid" title="grid-oriented movement" caption="aligned candidate" aligned />
                <BrowserGatedCssNote property="spatial-navigation-function" value="grid" effect="guaranteed live spatial-navigation algorithm changes" />
              </div>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
