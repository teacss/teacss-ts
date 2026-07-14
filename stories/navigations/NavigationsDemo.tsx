import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { isGlobalKeywordValue, referenceRows, rowsByValue } from "../_shared/tokenReferenceRows";
import navigationsGeneratedTable from "../_vocab/tables.generated/navigations.json";

const frameClassName = "box-sizing:border-box min-w:0 max-w:full outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] p:[10px]";
const mutedTextClassName = "m:0 min-w:0 font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const sampleStackClassName = "d:grid gap:2x min-w:0 max-w:full";
const sampleHeaderClassName = "d:flex flex-wrap:wrap justify-content:space-between align-items:baseline gap:[4px_10px] min-w:0";
const focusableButtonLayoutClassName = "box-sizing:border-box d:grid place-items:center gap:1x min-w:0 min-h:[44px] p:[7px] border-style:solid font-family:sans font-size:[12px] font-weight:[650] text-align:center cursor:pointer outline-offset:2";
const focusableCardClassName = `${focusableButtonLayoutClassName} border-width:1 border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:Canvas text-color:CanvasText`;
const explicitTargetClassName = `${focusableButtonLayoutClassName} border-width:2 border-color:[#0f766e] bg-color:Canvas text-color:CanvasText`;
const currentButtonClassName = `${focusableButtonLayoutClassName} border-width:0 bg-color:[#0f766e] text-color:white`;
const readingCardClassName = `${focusableCardClassName} align-content:center border-l-width:4 border-l-color:[#0f766e] flex-grow:1 flex-shrink:1 flex-basis:[86px]`;
const navigationSourceHint = "nav-up:auto nav-up:[#next_current] nav-right:auto nav-right:[#next_current] nav-down:auto nav-down:[#next_current] nav-left:auto nav-left:[#next_current]";
const navigationsTable = navigationsGeneratedTable as GeneratedVocabTable;

type NavigationExampleGroup = CoreExampleGroup<ReactNode>;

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
    if (value === "auto") return "Lets a supporting browser choose the next focusable element from geometry and source order.";
    if (value.startsWith("[")) return "Uses bracket syntax for an explicit directional focus target and browsing-context keyword.";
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
  return <CoreExampleGroups groups={groups} listAttribute="data-navigation-example-list" renderSamples={(group) => <div className={`${demoSampleGridClassName} min-w:0 max-w:full`}>{group.samples}</div>} rowAttribute="data-navigation-example-row" sourceHint={sourceHint} />;
}

function ReadingStructureNote() {
  return <p className={mutedTextClassName}>The cards are real focusable buttons. The labels describe DOM and visual structure; they do not simulate a changed reading path. Press Tab to observe what this browser actually supports.</p>;
}

function ReadingFlowBoard({ className, mode, children, domOrder = "A → B → C", grid = false }: { className: string; mode: string; children: ReactNode; domOrder?: string; grid?: boolean }) {
  const layoutClassName = grid ? "d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[420px] gap:2x min-w:0" : "d:flex flex-wrap:wrap gap:2x min-w:0";

  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[360px] min-w:0 max-w:full">
      <div data-navigation-structure="reading-flow" className={`${className} ${frameClassName} d:grid gap:[10px] w:full max-w:[420px]`}>
        <div className={sampleHeaderClassName}>
          <span className={mutedTextClassName}>DOM order: {domOrder}</span>
          <strong className="font-size:[12px]">{mode}</strong>
        </div>
        <div className={layoutClassName}>{children}</div>
        <ReadingStructureNote />
      </div>
    </LabeledSample>
  );
}

function ReadingCard({ label, detail, orderClassName }: { label: string; detail: string; orderClassName?: string }) {
  return (
    <button type="button" className={orderClassName ? `${orderClassName} ${readingCardClassName}` : readingCardClassName}>
      <strong>{label}</strong>
      <span className={mutedTextClassName}>{detail}</span>
    </button>
  );
}

function ReadingOrderBoard({ className, highlight }: { className: string; highlight: string }) {
  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[360px] min-w:0 max-w:full">
      <div className={`reading-flow:source-order ${frameClassName} d:grid gap:2x w:full max-w:[420px]`}>
        <div className="d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[420px] gap:2x align-items:stretch min-w:0">
          <ReadingCard label="A" detail="DOM first" />
          <button type="button" className={`${className} ${readingCardClassName}`}>
            <strong>{highlight}</strong>
            <span className={mutedTextClassName}>reading-order target</span>
          </button>
          <ReadingCard label="C" detail="DOM third" />
        </div>
        <p className={mutedTextClassName}>Visual positions stay unchanged. Press Tab from A to observe whether this browser changes the sequential focus order.</p>
      </div>
    </LabeledSample>
  );
}

const directionCopy = {
  up: { property: "nav-up", target: "target #next · up", positionClassName: "grid-area:[1/2]", marker: "up control", arrowKey: "Arrow Up" },
  right: { property: "nav-right", target: "target #next · right", positionClassName: "grid-area:[2/3]", marker: "right control", arrowKey: "Arrow Right" },
  down: { property: "nav-down", target: "target #next · down", positionClassName: "grid-area:[3/2]", marker: "down control", arrowKey: "Arrow Down" },
  left: { property: "nav-left", target: "target #next · left", positionClassName: "grid-area:[2/1]", marker: "left control", arrowKey: "Arrow Left" },
} as const;

type Direction = keyof typeof directionCopy;

function DirectionPad({ className, direction, explicit = false }: { className: string; direction: Direction; explicit?: boolean }) {
  const copy = directionCopy[direction];
  const instructionsId = explicit ? `${copy.property}-instructions` : `${copy.property}-auto-instructions`;

  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[320px] min-w:0 max-w:full">
      <div className={`${frameClassName} d:grid gap:[10px] w:full max-w:[360px]`}>
        <fieldset className="m:0 p:0 border-width:0 d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-rows:[repeat(3,54px)] gap:[7px] min-w:0">
          <legend className="sr:only">{direction} directional focus candidates</legend>
          {(["up", "right", "down", "left"] as Direction[]).map((item) => {
            const itemCopy = directionCopy[item];
            const isExplicitTarget = explicit && item === direction;

            return (
              <button id={isExplicitTarget ? "next" : undefined} key={item} type="button" className={`${itemCopy.positionClassName} ${isExplicitTarget ? explicitTargetClassName : focusableCardClassName}`}>
                {isExplicitTarget ? copy.target : itemCopy.marker}
              </button>
            );
          })}
          <button className={`${className} grid-area:[2/2] ${currentButtonClassName}`} type="button" aria-describedby={instructionsId}>
            current
          </button>
        </fieldset>
        <p id={instructionsId} className={mutedTextClassName}>
          Click the current button, then press {copy.arrowKey}. Use Tab to inspect the same real focusable controls when this browser does not implement {copy.property}. The grid shows positions only; the browser remains responsible for moving focus.
        </p>
      </div>
    </LabeledSample>
  );
}

function StaticStructureNote({ children }: { children: ReactNode }) {
  return (
    <p className={mutedTextClassName}>
      <strong>Static structure only:</strong> {children}
    </p>
  );
}

function SpatialGrid({ className, title, caption }: { className: string; title: string; caption: string }) {
  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[280px] min-w:0 max-w:full">
      <div className={`${className} ${frameClassName} d:grid gap:[9px] w:full max-w:[320px]`}>
        <div className={sampleHeaderClassName}>
          <strong>{title}</strong>
          <span className={mutedTextClassName}>{caption}</span>
        </div>
        <fieldset className="m:0 p:0 border-width:0 d:grid grid-columns:[repeat(3,minmax(0,1fr))] gap:[7px] min-w:0">
          <legend className="sr:only">{title} focus candidates</legend>
          <button type="button" className={focusableCardClassName}>
            A
          </button>
          <button type="button" className={focusableCardClassName}>
            B
          </button>
          <button type="button" className={focusableCardClassName}>
            C
          </button>
          <button type="button" className={focusableCardClassName}>
            D
          </button>
          <button type="button" className={focusableCardClassName}>
            E
          </button>
          <button type="button" className={focusableCardClassName}>
            F
          </button>
        </fieldset>
        <StaticStructureNote>The border marks the candidate container, but it does not simulate containment or move focus.</StaticStructureNote>
      </div>
    </LabeledSample>
  );
}

function SpatialActionPanel({ className, title, caption, scroll = false }: { className: string; title: string; caption: string; scroll?: boolean }) {
  const panelClassName = scroll ? "max-h:[180px] overflow-y:auto" : "";

  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[270px] min-w:0 max-w:full">
      <div className={`${className} ${frameClassName} ${panelClassName} d:grid gap:2x w:full max-w:[300px]`}>
        <strong>{title}</strong>
        <span className={mutedTextClassName}>{caption}</span>
        <button type="button" className={focusableCardClassName}>
          first focusable control
        </button>
        <button type="button" className={focusableCardClassName}>
          second focusable control
        </button>
        {scroll ? (
          <div className="min-h:[96px] d:grid align-content:end border-t-width:1 border-t-style:dashed border-t-color:[color-mix(in_oklab,#0f766e_45%,transparent)] p-t:2x">
            <span className={mutedTextClassName}>Real overflow gives the browser room to scroll.</span>
          </div>
        ) : null}
        <StaticStructureNote>The controls and overflow are real; the page does not pretend that focus or scrolling won.</StaticStructureNote>
      </div>
    </LabeledSample>
  );
}

function SpatialFunctionMap({ className, title, caption, aligned = false }: { className: string; title: string; caption: string; aligned?: boolean }) {
  const candidateLayoutClassName = aligned ? "d:grid grid-columns:[repeat(3,minmax(0,1fr))] gap:2x min-w:0" : "d:grid grid-columns:[repeat(2,minmax(0,1fr))] gap:[8px_18px] min-w:0";

  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[300px] min-w:0 max-w:full">
      <div className={`${className} ${frameClassName} d:grid gap:2x w:full max-w:[340px]`}>
        <div className={sampleHeaderClassName}>
          <strong>{title}</strong>
          <span className={mutedTextClassName}>{caption}</span>
        </div>
        <fieldset className={`m:0 p:0 border-width:0 ${candidateLayoutClassName}`}>
          <legend className="sr:only">{title} focus candidates</legend>
          <button type="button" className={focusableCardClassName}>
            current
          </button>
          <button type="button" className={focusableCardClassName}>
            candidate A
          </button>
          <button type="button" className={focusableCardClassName}>
            candidate B
          </button>
        </fieldset>
        <StaticStructureNote>The geometry is real, but no candidate is highlighted as if the unsupported algorithm had selected it.</StaticStructureNote>
      </div>
    </LabeledSample>
  );
}

export function ReadingFlowDemo() {
  const groups: NavigationExampleGroup[] = [
    {
      title: "Source and visual order",
      note: "Compare DOM order with visual flex order, then use Tab to test the browser instead of trusting a painted path.",
      samples: [
        <ReadingFlowBoard key="source-order" className="reading-flow:source-order" mode="visual order: A → B → C">
          <ReadingCard label="A" detail="DOM first" />
          <ReadingCard label="B" detail="DOM second" />
          <ReadingCard label="C" detail="DOM third" />
        </ReadingFlowBoard>,
        <ReadingFlowBoard key="flex-visual" className="reading-flow:flex-visual" mode="visual order: B → A → C">
          <ReadingCard label="A" detail="DOM first" orderClassName="order:2" />
          <ReadingCard label="B" detail="DOM second" orderClassName="order:1" />
          <ReadingCard label="C" detail="DOM third" orderClassName="order:3" />
        </ReadingFlowBoard>,
      ],
    },
    {
      title: "Grid structures",
      note: "The numbered buttons stay in one DOM sequence; the property asks a supporting browser to interpret that grid by rows or columns.",
      samples: [
        <ReadingFlowBoard key="grid-rows" className="reading-flow:grid-rows" mode="requested path: rows" domOrder="1 → 2 → 3 → 4 → 5 → 6" grid>
          <ReadingCard label="1" detail="DOM 1" />
          <ReadingCard label="2" detail="DOM 2" />
          <ReadingCard label="3" detail="DOM 3" />
          <ReadingCard label="4" detail="DOM 4" />
          <ReadingCard label="5" detail="DOM 5" />
          <ReadingCard label="6" detail="DOM 6" />
        </ReadingFlowBoard>,
        <ReadingFlowBoard key="grid-columns" className="reading-flow:grid-columns" mode="requested path: columns" domOrder="1 → 2 → 3 → 4 → 5 → 6" grid>
          <ReadingCard label="1" detail="DOM 1" />
          <ReadingCard label="2" detail="DOM 2" />
          <ReadingCard label="3" detail="DOM 3" />
          <ReadingCard label="4" detail="DOM 4" />
          <ReadingCard label="5" detail="DOM 5" />
          <ReadingCard label="6" detail="DOM 6" />
        </ReadingFlowBoard>,
      ],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="reading-flow"
      intro="Controls the reading and sequential navigation order inside a layout container when the browser supports it. Keep source order meaningful as the baseline."
      examplesNote="These examples use real focusable buttons. Visual order is labeled separately from DOM order so a static fallback cannot masquerade as reading-flow behavior."
      reference={<NavigationTokenReference property="reading-flow" cssKeywordValues={["normal", "source-order", "flex-visual", "flex-flow", "grid-rows", "grid-columns", "grid-order"]} />}
      referenceNote="CSS keywords and global keywords for reading-flow."
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples groups={groups} />
        <BrowserGatedCssNote property="reading-flow" value="flex-visual" effect="a changed reading or sequential focus path" />
      </div>
    </DemoCanvasWithReference>
  );
}

export function ReadingOrderDemo() {
  const groups: NavigationExampleGroup[] = [
    {
      title: "Supported forms",
      note: "Each token is applied to the middle focusable button inside a reading-flow context; visual positions deliberately stay fixed.",
      samples: [<ReadingOrderBoard key="-1" className="reading-order:-1" highlight="priority -1" />, <ReadingOrderBoard key="1" className="reading-order:1" highlight="follow-up 1" />, <ReadingOrderBoard key="$order" className="reading-order:$order $order:2" highlight="variable 2" />],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="reading-order"
      intro="Moves an item within its parent's reading flow without changing visual layout when the browser supports the feature."
      examplesNote="Tab through the real buttons to test sequential focus. The page never paints a fake active or reordered state."
      reference={<NavigationTokenReference property="reading-order" />}
      referenceNote="TeaCSS-supported numeric and variable forms for reading-order."
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples groups={groups} />
        <BrowserGatedCssNote property="reading-order" value="-1" effect="a changed sequential focus or assistive reading order" />
      </div>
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
      intro={`Shows the legacy CSS declaration for choosing a focus target when directional keyboard navigation moves ${direction}. Browser support is very limited, so the demo keeps the controls real and the fallback honest.`}
      examplesNote="Click the current button and try the named arrow key. Use Tab as the dependable fallback for inspecting the same focusable DOM controls."
      reference={<NavigationTokenReference property={property} cssKeywordValues={["auto"]} />}
      referenceNote={`CSS keywords and supported target forms for ${property}. The documented bracket token emits #next current, so the demo provides id=next.`}
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples
          sourceHint={navigationSourceHint}
          groups={[
            {
              title: "CSS keyword and explicit target",
              note: `The ${explicitToken} class is on the current button, and the intended ${direction} button is the real DOM target with id="next".`,
              samples: [<DirectionPad key="auto" className={`${property}:auto`} direction={direction} />, <DirectionPad key="explicit" className={explicitToken} direction={direction} explicit />],
            },
          ]}
        />
        <BrowserGatedCssNote property={property} value="#next current" effect={`guaranteed ${direction}-arrow focus movement`} />
      </div>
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
      intro="Creates a boundary for directional focus navigation in supporting browsers."
      examplesNote="The grids contain real buttons and expose the TeaCSS class on the candidate container; their static borders do not claim that focus was contained."
      reference={<NavigationTokenReference property="spatial-navigation-contain" cssKeywordValues={["auto", "contain"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-contain."
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples
          groups={[
            {
              title: "CSS keywords",
              note: "Use Tab to inspect every control. A supporting spatial-navigation implementation may use the container when an arrow key is pressed.",
              samples: [<SpatialGrid key="auto" className="spatial-nav-contain:auto" title="default candidate search" caption="container structure" />, <SpatialGrid key="contain" className="spatial-nav-contain:contain" title="local candidate boundary" caption="container structure" />],
            },
          ]}
        />
        <BrowserGatedCssNote property="spatial-navigation-contain" value="contain" effect="guaranteed live directional focus containment" />
      </div>
    </DemoCanvasWithReference>
  );
}

export function SpatialNavigationActionDemo() {
  return (
    <DemoCanvasWithReference
      title="spatial-navigation-action"
      intro="Chooses whether directional navigation should move focus or scroll a container in supporting browsers."
      examplesNote="The controls and scrollable region are real. The captions identify author intent without fabricating which action a browser chose."
      reference={<NavigationTokenReference property="spatial-navigation-action" cssKeywordValues={["auto", "focus", "scroll"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-action."
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples
          groups={[
            {
              title: "CSS keywords",
              note: "Focus the real controls with Tab and scroll the overflow sample normally; arrow-key arbitration remains browser-gated.",
              samples: [
                <SpatialActionPanel key="auto" className="spatial-nav-action:auto" title="automatic action" caption="browser chooses" />,
                <SpatialActionPanel key="focus" className="spatial-nav-action:focus" title="focus intent" caption="author requests focus" />,
                <SpatialActionPanel key="scroll" className="spatial-nav-action:scroll" title="scroll intent" caption="real overflow region" scroll />,
              ],
            },
          ]}
        />
        <BrowserGatedCssNote property="spatial-navigation-action" value="scroll" effect="guaranteed arrow-key focus-versus-scroll arbitration" />
      </div>
    </DemoCanvasWithReference>
  );
}

export function SpatialNavigationFunctionDemo() {
  return (
    <DemoCanvasWithReference
      title="spatial-navigation-function"
      intro="Chooses the algorithm used to select the next directional focus target in supporting browsers."
      examplesNote="The buttons provide real candidate geometry. No candidate is pre-highlighted because that would fake the algorithm's result."
      reference={<NavigationTokenReference property="spatial-navigation-function" cssKeywordValues={["normal", "grid"]} />}
      referenceNote="CSS keywords and global keywords for spatial-navigation-function."
    >
      <div className={sampleStackClassName}>
        <NavigationCoreExamples
          groups={[
            {
              title: "CSS keywords",
              note: "Use the real controls to inspect DOM and geometry. A supporting browser, not this static story, decides the next candidate.",
              samples: [<SpatialFunctionMap key="normal" className="spatial-nav-function:normal" title="general geometry" caption="normal intent" />, <SpatialFunctionMap key="grid" className="spatial-nav-function:grid" title="aligned geometry" caption="grid intent" aligned />],
            },
          ]}
        />
        <BrowserGatedCssNote property="spatial-navigation-function" value="grid" effect="guaranteed live spatial-navigation algorithm changes" />
      </div>
    </DemoCanvasWithReference>
  );
}
