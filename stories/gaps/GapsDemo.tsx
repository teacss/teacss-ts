import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrame as frame } from "../_shared/DemoPrimitives";
import { BrowserGatedNote } from "../_shared/SupportNotes";

const cellStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  minWidth: 42,
  minHeight: 32,
  background: "color-mix(in oklab, Canvas 82%, currentColor 18%)",
  border: "1px solid color-mix(in oklab, currentColor 13%, transparent)",
  font: "11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const boardStyle: CSSProperties = {
  ...frame,
  display: "grid",
  gridTemplateColumns: "repeat(3, 42px)",
  gridTemplateRows: "repeat(3, 32px)",
  gap: 12,
  width: "max-content",
  backgroundImage:
    "linear-gradient(to right, transparent 0 42px, var(--preview-column-rule) 42px 54px, transparent 54px 96px, var(--preview-column-rule) 96px 108px, transparent 108px), linear-gradient(to bottom, transparent 0 32px, var(--preview-row-rule) 32px 44px, transparent 44px 76px, var(--preview-row-rule) 76px 88px, transparent 88px)",
};

const toneStyle: CSSProperties = { display: "grid", gap: 8 };

const breakTokens = {
  column: ["column-rule-break:normal", "column-rule-break:none", "column-rule-break:intersection"] as const,
  row: ["row-rule-break:normal", "row-rule-break:none", "row-rule-break:intersection"] as const,
};

const insetTokens = {
  "column-rule-inset-cap-start": ["column-rule-inset-cap-start:2", "column-rule-inset-cap-start:overlap-join"] as const,
  "column-rule-inset-cap-end": ["column-rule-inset-cap-end:1x", "column-rule-inset-cap-end:[10%]"] as const,
  "column-rule-inset-junction-start": ["column-rule-inset-junction-start:[10%]", "column-rule-inset-junction-start:$inset"] as const,
  "column-rule-inset-junction-end": ["column-rule-inset-junction-end:$inset", "column-rule-inset-junction-end:overlap-join"] as const,
  "row-rule-inset-cap-start": ["row-rule-inset-cap-start:2", "row-rule-inset-cap-start:overlap-join"] as const,
  "row-rule-inset-cap-end": ["row-rule-inset-cap-end:1x", "row-rule-inset-cap-end:[10%]"] as const,
  "row-rule-inset-junction-start": ["row-rule-inset-junction-start:[-5px]", "row-rule-inset-junction-start:$inset"] as const,
  "row-rule-inset-junction-end": ["row-rule-inset-junction-end:$inset", "row-rule-inset-junction-end:overlap-join"] as const,
};

const visibilityTokens = {
  column: ["column-rule-visibility-items:all", "column-rule-visibility-items:around", "column-rule-visibility-items:between"] as const,
  row: ["row-rule-visibility-items:all", "row-rule-visibility-items:around", "row-rule-visibility-items:between"] as const,
};

const colorTokens = {
  column: ["column-rule-color:red-800", "column-rule-color:[red,_blue]", "column-rule-color:$ruleColor"] as const,
  row: ["row-rule-color:blue-800", "row-rule-color:[repeat(2,_red,_blue)]", "row-rule-color:$ruleColor"] as const,
};

const styleTokens = {
  column: ["column-rule-style:solid", "column-rule-style:[solid,_dashed]", "column-rule-style:$ruleStyle"] as const,
  row: ["row-rule-style:dotted", "row-rule-style:[repeat(auto,_solid,_dashed)]", "row-rule-style:$ruleStyle"] as const,
};

const widthTokens = {
  column: ["column-rule-width:thin", "column-rule-width:2", "column-rule-width:[1px,_2px]"] as const,
  row: ["row-rule-width:thick", "row-rule-width:2", "row-rule-width:[repeat(2,_1px,_3px)]"] as const,
};

const overlapTokens = ["rule-overlap:row-over-column", "rule-overlap:column-over-row"] as const;

export function GapsSourceScanAnchors() {
  return (
    <span hidden>
      <span className="column-rule-break:normal column-rule-break:none column-rule-break:intersection row-rule-break:normal row-rule-break:none row-rule-break:intersection" />
      <span className="column-rule-inset-cap-start:2 column-rule-inset-cap-start:overlap-join column-rule-inset-cap-end:1x column-rule-inset-cap-end:[10%]" />
      <span className="column-rule-inset-junction-start:[10%] column-rule-inset-junction-end:$inset column-rule-inset-junction-end:overlap-join" />
      <span className="row-rule-inset-cap-start:2 row-rule-inset-cap-start:overlap-join row-rule-inset-cap-end:1x row-rule-inset-cap-end:[10%]" />
      <span className="row-rule-inset-junction-start:[-5px] row-rule-inset-junction-end:$inset row-rule-inset-junction-end:overlap-join" />
      <span className="column-rule-visibility-items:all column-rule-visibility-items:around column-rule-visibility-items:between row-rule-visibility-items:all row-rule-visibility-items:around row-rule-visibility-items:between" />
      <span className="rule-overlap:row-over-column rule-overlap:column-over-row" />
      <span className="column-rule-color:red-800 column-rule-color:[red,_blue] row-rule-color:blue-800 row-rule-color:[repeat(2,_red,_blue)]" />
      <span className="column-rule-style:solid column-rule-style:[solid,_dashed] row-rule-style:dotted row-rule-style:[repeat(auto,_solid,_dashed)]" />
      <span className="column-rule-width:thin column-rule-width:2 column-rule-width:[1px,_2px] row-rule-width:thick row-rule-width:2 row-rule-width:[repeat(2,_1px,_3px)]" />
    </span>
  );
}

function GapBoard({ token, columnColor = "#0f766e66", rowColor = "#0f766e66", mode, children }: { token: string; columnColor?: string; rowColor?: string; mode?: string; children?: ReactNode }) {
  const style = {
    ...boardStyle,
    "--preview-column-rule": columnColor,
    "--preview-row-rule": rowColor,
    "--inset": "8px",
    "--ruleColor": "red, blue",
    "--ruleStyle": "dashed",
    "--ruleWidth": "3px",
  } as CSSProperties;
  const classes = ["display:grid", "gap:3x", token].join(" ");

  return (
    <div data-example-mode={mode} className={classes} style={style} role="img" aria-label={token}>
      {Array.from({ length: 9 }, (_, index) => (
        <span key={index} style={cellStyle}>
          {children ?? index + 1}
        </span>
      ))}
    </div>
  );
}

function Examples({ tokens, notes, columnColor, rowColor, mode }: { tokens: readonly string[]; notes: readonly string[]; columnColor?: string; rowColor?: string; mode?: string }) {
  return (
    <div style={toneStyle}>
      {tokens.map((token, index) => (
        <DemoSection key={token} label={token} note={notes[index] ?? "Applies this longhand directly to the grid, flex, or multicol container."}>
          <GapBoard token={token} columnColor={columnColor} rowColor={rowColor} mode={mode} />
        </DemoSection>
      ))}
    </div>
  );
}

function GapDecorationComputedNote() {
  return <BrowserGatedNote>Computed-reference preview: the board uses static background guide lines while the real TeaCSS class remains inspectable, so treat this as emitted CSS and computed-value proof rather than browser-painted gap-decoration geometry.</BrowserGatedNote>;
}

function BreakDemo({ title, tokens, axis }: { title: string; tokens: readonly string[]; axis: "column" | "row" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  return (
    <DemoCanvas title={title} intro="Controls where visible gap decoration segments stop when items span across gaps.">
      <Examples tokens={tokens} notes={["Default segment breaks chosen by the layout mode.", "Keeps decorations continuous behind spanning items.", "Keeps each visible gap segment separated at intersections."]} {...color} />
    </DemoCanvas>
  );
}

function InsetDemo({ title, tokens }: { title: keyof typeof insetTokens; tokens: readonly string[] }) {
  return (
    <DemoCanvas title={title} intro="Adjusts one endpoint family for gap decoration segments, so caps and junctions can be shortened, extended, or joined.">
      <Examples tokens={tokens} notes={["Length values move that endpoint inward or outward.", "Use overlap-join, variables, or arbitrary lengths when the endpoint needs exact draft CSS grammar."]} mode="computed-reference" />
      <GapDecorationComputedNote />
    </DemoCanvas>
  );
}

function VisibilityDemo({ title, tokens, axis }: { title: string; tokens: readonly string[]; axis: "column" | "row" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  return (
    <DemoCanvas title={title} intro="Chooses which gap decoration segments are drawn around items versus only between neighboring items.">
      <Examples tokens={tokens} notes={["Draw every item-related segment.", "Focus decoration around item edges.", "Keep only decoration between neighboring items."]} mode="computed-reference" {...color} />
      <GapDecorationComputedNote />
    </DemoCanvas>
  );
}

function RuleOverlapDemoBase() {
  return (
    <DemoCanvas title="rule-overlap" intro="Controls paint order where row-direction and column-direction gap decorations cross.">
      <Examples tokens={overlapTokens} notes={["Row-direction decoration paints above column-direction decoration.", "Column-direction decoration paints above row-direction decoration."]} columnColor="#0f766e88" rowColor="#0f766e88" />
    </DemoCanvas>
  );
}

function PaintDemo({ title, tokens, axis, kind }: { title: string; tokens: readonly string[]; axis: "column" | "row"; kind: "color" | "style" | "width" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  const intro = kind === "color" ? "Sets the color list used by gap decorations in one direction." : kind === "style" ? "Sets the border-style-like line style list used by gap decorations in one direction." : "Sets the line width list used by gap decorations in one direction.";
  return (
    <DemoCanvas title={title} intro={intro}>
      <Examples tokens={tokens} notes={["Single values apply to every decoration in that direction.", "Bracketed values carry comma-separated lists and repeat() notation.", "Variables keep the draft list grammar explicit when runtime state chooses it."]} {...color} />
    </DemoCanvas>
  );
}

export function ColumnRuleBreakDemo() {
  return <BreakDemo title="column-rule-break" tokens={breakTokens.column} axis="column" />;
}

export function RowRuleBreakDemo() {
  return <BreakDemo title="row-rule-break" tokens={breakTokens.row} axis="row" />;
}

export function ColumnRuleInsetCapStartDemo() {
  return <InsetDemo title="column-rule-inset-cap-start" tokens={insetTokens["column-rule-inset-cap-start"]} />;
}

export function ColumnRuleInsetCapEndDemo() {
  return <InsetDemo title="column-rule-inset-cap-end" tokens={insetTokens["column-rule-inset-cap-end"]} />;
}

export function ColumnRuleInsetJunctionStartDemo() {
  return <InsetDemo title="column-rule-inset-junction-start" tokens={insetTokens["column-rule-inset-junction-start"]} />;
}

export function ColumnRuleInsetJunctionEndDemo() {
  return <InsetDemo title="column-rule-inset-junction-end" tokens={insetTokens["column-rule-inset-junction-end"]} />;
}

export function RowRuleInsetCapStartDemo() {
  return <InsetDemo title="row-rule-inset-cap-start" tokens={insetTokens["row-rule-inset-cap-start"]} />;
}

export function RowRuleInsetCapEndDemo() {
  return <InsetDemo title="row-rule-inset-cap-end" tokens={insetTokens["row-rule-inset-cap-end"]} />;
}

export function RowRuleInsetJunctionStartDemo() {
  return <InsetDemo title="row-rule-inset-junction-start" tokens={insetTokens["row-rule-inset-junction-start"]} />;
}

export function RowRuleInsetJunctionEndDemo() {
  return <InsetDemo title="row-rule-inset-junction-end" tokens={insetTokens["row-rule-inset-junction-end"]} />;
}

export function ColumnRuleVisibilityItemsDemo() {
  return <VisibilityDemo title="column-rule-visibility-items" tokens={visibilityTokens.column} axis="column" />;
}

export function RowRuleVisibilityItemsDemo() {
  return <VisibilityDemo title="row-rule-visibility-items" tokens={visibilityTokens.row} axis="row" />;
}

export function RuleOverlapDemo() {
  return <RuleOverlapDemoBase />;
}

export function ColumnRuleColorDemo() {
  return <PaintDemo title="column-rule-color" tokens={colorTokens.column} axis="column" kind="color" />;
}

export function RowRuleColorDemo() {
  return <PaintDemo title="row-rule-color" tokens={colorTokens.row} axis="row" kind="color" />;
}

export function ColumnRuleStyleDemo() {
  return <PaintDemo title="column-rule-style" tokens={styleTokens.column} axis="column" kind="style" />;
}

export function RowRuleStyleDemo() {
  return <PaintDemo title="row-rule-style" tokens={styleTokens.row} axis="row" kind="style" />;
}

export function ColumnRuleWidthDemo() {
  return <PaintDemo title="column-rule-width" tokens={widthTokens.column} axis="column" kind="width" />;
}

export function RowRuleWidthDemo() {
  return <PaintDemo title="row-rule-width" tokens={widthTokens.row} axis="row" kind="width" />;
}
