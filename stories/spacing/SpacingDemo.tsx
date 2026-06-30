import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";
import { formatCss } from "../_vocab/formatCss";

const frame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const inner: CSSProperties = { background: "#7c3aed", color: "#fff", padding: "4px 8px" };
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const exampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, alignItems: "start" };
const previewSurface: CSSProperties = { ...frame, padding: 14, overflow: "auto" };
const previewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const paddingTarget: CSSProperties = { ...frame, display: "inline-block", minWidth: 92, boxSizing: "border-box" };
const verticalPaddingTarget: CSSProperties = { ...paddingTarget, writingMode: "vertical-rl" };
const paddingContent: CSSProperties = { display: "block", minWidth: 54, minHeight: 28, background: "#7c3aed", color: "#fff", fontFamily: mono, fontSize: 12, lineHeight: "28px", textAlign: "center", whiteSpace: "nowrap" };
const directionLabel: CSSProperties = { margin: "0 0 6px", color: "color-mix(in oklab, currentColor 58%, transparent)", fontSize: 12, fontFamily: mono };
const scaleExampleStack: CSSProperties = { display: "grid", gap: 14 };
const classGroup: CSSProperties = { display: "grid", gap: 6 };
const classGroupTitle: CSSProperties = { margin: 0, color: "color-mix(in oklab, currentColor 58%, transparent)", fontFamily: mono, fontSize: 12, fontWeight: 600 };
const classList: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, fontFamily: mono, fontSize: 12.5 };
const guidanceTableWrap: CSSProperties = { overflowX: "auto" };
const guidanceTable: CSSProperties = { width: "100%", borderCollapse: "collapse", tableLayout: "fixed", minWidth: 760, fontSize: 12.5, lineHeight: 1.5 };
const guidanceClassColumn: CSSProperties = { width: 196 };
const guidanceHeadCell: CSSProperties = { padding: "8px 10px", textAlign: "left", color: "color-mix(in oklab, currentColor 58%, transparent)", borderBottom: "1px solid color-mix(in oklab, currentColor 12%, transparent)", fontWeight: 600 };
const guidanceCell: CSSProperties = { padding: "8px 10px", borderBottom: "1px solid color-mix(in oklab, currentColor 8%, transparent)", verticalAlign: "top" };
const guidanceClassCell: CSSProperties = { ...guidanceCell, width: 196, fontFamily: mono, color: "#7c3aed", whiteSpace: "nowrap" };
const marginScalePreviewGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, alignItems: "stretch" };
const marginScaleFrame: CSSProperties = { ...frame, height: 176, boxSizing: "border-box", overflow: "hidden", background: "color-mix(in oklab, currentColor 2%, transparent)" };
const marginScaleTarget: CSSProperties = { ...inner, minHeight: 32, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 12, lineHeight: 1.2, whiteSpace: "nowrap" };
const paddingScalePreviewValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const paddingEdgeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "$value", "[2px]"] as const;
const marginValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "auto", "-1x", "-4", "$value", "[2px]", "$x,2px"] as const;
const physicalPaddingGroups = [
  { title: "padding-top", prefix: "pt", property: "padding-top" },
  { title: "padding-right", prefix: "pr", property: "padding-right" },
  { title: "padding-bottom", prefix: "pb", property: "padding-bottom" },
  { title: "padding-left", prefix: "pl", property: "padding-left" },
] as const;
const inlineAxisPaddingGroups = [{ title: "padding-inline", prefix: "px", property: "padding-inline" }] as const;
const blockAxisPaddingGroups = [{ title: "padding-block", prefix: "py", property: "padding-block" }] as const;
const logicalInlinePaddingGroups = [
  { title: "padding-inline-start", prefix: "pis", property: "padding-inline-start" },
  { title: "padding-inline-end", prefix: "pie", property: "padding-inline-end" },
] as const;
const logicalBlockPaddingGroups = [
  { title: "padding-block-start", prefix: "pbs", property: "padding-block-start" },
  { title: "padding-block-end", prefix: "pbe", property: "padding-block-end" },
] as const;
const physicalMarginGroups = [
  { title: "margin-top", prefix: "mt", property: "margin-top" },
  { title: "margin-right", prefix: "mr", property: "margin-right" },
  { title: "margin-bottom", prefix: "mb", property: "margin-bottom" },
  { title: "margin-left", prefix: "ml", property: "margin-left" },
] as const;
const inlineAxisMarginGroups = [{ title: "margin-inline", prefix: "mx", property: "margin-inline" }] as const;
const blockAxisMarginGroups = [{ title: "margin-block", prefix: "my", property: "margin-block" }] as const;
const logicalInlineMarginGroups = [
  { title: "margin-inline-start", prefix: "mis", property: "margin-inline-start" },
  { title: "margin-inline-end", prefix: "mie", property: "margin-inline-end" },
] as const;
const logicalBlockMarginGroups = [
  { title: "margin-block-start", prefix: "mbs", property: "margin-block-start" },
  { title: "margin-block-end", prefix: "mbe", property: "margin-block-end" },
] as const;
const guidanceHoverCss = `
.pg-token { position: relative; display: inline-flex; max-width: 100%; padding: 2px 5px; margin: -2px -5px; border: 0; appearance: none; font: inherit; color: #7c3aed; background: transparent; cursor: default; outline: none; text-align: left; transition: color .1s ease, background .1s ease, box-shadow .1s ease; }
.pg-token:hover, .pg-token:focus, .pg-token:focus-visible { color: #6d28d9; background: color-mix(in oklab, #7c3aed 9%, transparent); }
.pg-token:focus-visible { box-shadow: 0 0 0 2px color-mix(in oklab, #7c3aed 35%, transparent); }
.pg-card { position: absolute; left: 0; top: calc(100% + 6px); z-index: 30; display: none; width: max-content; max-width: min(560px, calc(100vw - 32px)); white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.55; font-size: 12.5px; color: var(--color-foreground, #18181b); background: var(--color-background, #fff); border: 1px solid color-mix(in oklab, currentColor 14%, transparent); padding: 10px 12px; box-shadow: 0 12px 32px color-mix(in oklab, currentColor 18%, transparent); }
.pg-card code { font-family: ${mono}; white-space: pre-wrap; }
@position-try --pg-shift { left: auto; right: 12px; top: calc(anchor(bottom) + 6px); bottom: auto; }
@position-try --pg-shift-up { left: auto; right: 12px; bottom: calc(anchor(top) + 6px); top: auto; }
@supports (anchor-name: --x) {
  .pg-card { position: fixed; left: anchor(left); right: auto; top: calc(anchor(bottom) + 6px); bottom: auto; position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block, --pg-shift, --pg-shift-up; }
}
.pg-token:hover .pg-card, .pg-token:focus .pg-card, .pg-token:focus-visible .pg-card { display: block; }
`;

const paddingScaleGuidance = [
  ["p:1x", "Use for dense badges, tiny labels, and compact inline affordances."],
  ["p:2x", "Use for small chips, icon wrappers, and tight controls where density matters."],
  ["p:3x", "Use for compact list rows or small buttons that still need readable breathing room."],
  ["p:4x", "Use as the default comfortable padding for common controls and small surfaces."],
  ["p:5x", "Use when a control or surface needs a slightly calmer, roomier feel."],
  ["p:6x", "Use for medium panels, form groups, and content blocks with clear separation."],
  ["p:7x", "Use for spacious grouped content where the container should feel intentional."],
  ["p:8x", "Use for large containers, page sections, and prominent content regions."],
  ["p:9x", "Use sparingly for hero-like areas, empty states, and very generous layout spacing."],
  ["p:0", "Use to remove all padding while keeping the element's box otherwise unchanged."],
  ["p:0.5", "Use a fractional multiplier for very fine spacing adjustments on compact UI."],
  ["p:1/2", "Use a fraction when half-step spacing reads more clearly than a decimal."],
  ["p:10", "Use a numeric multiplier when you need a spacing step beyond the named token range."],
  ["p:10px", "Use an exact pixel length when matching a fixed design measurement."],
  ["p:10pt", "Use point units only when matching print-oriented or typography-derived measurements."],
  ["p:10pc", "Use pica units only for print-style layouts that already use pica measurements."],
  ["p:10in", "Use inch units for print or physical-size layouts, not routine screen spacing."],
  ["p:10cm", "Use centimeter units for print or physical-size layouts."],
  ["p:10mm", "Use millimeter units for fine physical-size or print measurements."],
  ["p:10rpx", "Use responsive pixel units only in runtimes that define rpx semantics."],
  ["p:10%", "Use percentage padding when spacing should scale from the containing block."],
  ["p:10em", "Use em padding when spacing should scale with the element's own font size."],
  ["p:10rem", "Use rem padding when spacing should scale from the root font size."],
  ["p:10ex", "Use ex padding when spacing should follow the font's x-height."],
  ["p:10rex", "Use root ex padding when spacing should follow the root font's x-height."],
  ["p:10ch", "Use ch padding when spacing should relate to character measure."],
  ["p:10rch", "Use root ch padding when spacing should relate to the root character measure."],
  ["p:10cap", "Use cap padding when spacing should follow the font's cap height."],
  ["p:10rcap", "Use root cap padding when spacing should follow the root font's cap height."],
  ["p:10ic", "Use ic padding for CJK-oriented layouts that should follow ideographic character measure."],
  ["p:10ric", "Use root ic padding for CJK-oriented layouts based on the root ideographic measure."],
  ["p:10lh", "Use line-height padding when spacing should track the element's line rhythm."],
  ["p:10rlh", "Use root line-height padding when spacing should track the page's base line rhythm."],
  ["p:10vw", "Use viewport-width padding for spacing tied to the viewport's width."],
  ["p:10vh", "Use viewport-height padding for spacing tied to the viewport's height."],
  ["p:10vi", "Use viewport inline-size padding for writing-mode-aware viewport spacing."],
  ["p:10vb", "Use viewport block-size padding for writing-mode-aware viewport spacing."],
  ["p:10vmin", "Use vmin padding when spacing should follow the smaller viewport axis."],
  ["p:10vmax", "Use vmax padding when spacing should follow the larger viewport axis."],
  ["p:10svw", "Use small viewport width padding when mobile browser chrome should stay accounted for."],
  ["p:10svh", "Use small viewport height padding when mobile browser chrome should stay accounted for."],
  ["p:10svi", "Use small viewport inline-size padding for writing-mode-aware mobile-safe spacing."],
  ["p:10svb", "Use small viewport block-size padding for writing-mode-aware mobile-safe spacing."],
  ["p:10svmin", "Use small vmin padding when spacing should follow the smaller small-viewport axis."],
  ["p:10svmax", "Use small vmax padding when spacing should follow the larger small-viewport axis."],
  ["p:10lvw", "Use large viewport width padding when spacing should follow the expanded viewport width."],
  ["p:10lvh", "Use large viewport height padding when spacing should follow the expanded viewport height."],
  ["p:10lvi", "Use large viewport inline-size padding for writing-mode-aware expanded viewport spacing."],
  ["p:10lvb", "Use large viewport block-size padding for writing-mode-aware expanded viewport spacing."],
  ["p:10lvmin", "Use large vmin padding when spacing should follow the smaller large-viewport axis."],
  ["p:10lvmax", "Use large vmax padding when spacing should follow the larger large-viewport axis."],
  ["p:10dvw", "Use dynamic viewport width padding when spacing should react to viewport chrome changes."],
  ["p:10dvh", "Use dynamic viewport height padding when spacing should react to viewport chrome changes."],
  ["p:10dvi", "Use dynamic viewport inline-size padding for writing-mode-aware responsive spacing."],
  ["p:10dvb", "Use dynamic viewport block-size padding for writing-mode-aware responsive spacing."],
  ["p:10dvmin", "Use dynamic vmin padding when spacing should follow the smaller dynamic viewport axis."],
  ["p:10dvmax", "Use dynamic vmax padding when spacing should follow the larger dynamic viewport axis."],
  ["p:10cqw", "Use container query width padding when spacing should follow the query container width."],
  ["p:10cqh", "Use container query height padding when spacing should follow the query container height."],
  ["p:10cqi", "Use container query inline-size padding for writing-mode-aware component spacing."],
  ["p:10cqb", "Use container query block-size padding for writing-mode-aware component spacing."],
  ["p:10cqmin", "Use cqmin padding when spacing should follow the smaller query container axis."],
  ["p:10cqmax", "Use cqmax padding when spacing should follow the larger query container axis."],
  ["p:4!", "Use the important suffix only when a utility must override a competing declaration."],
  ["p:[--my-var]", "Use a bracketed custom property reference when the variable name is already complete."],
  ["p:[2px_4px]", "Use a bracketed shorthand for custom CSS values such as vertical and horizontal padding."],
  ["p:[calc(1rem_+_2px)]", "Use a bracketed calculation when padding needs to combine tokens, units, or offsets."],
  ["p:$value", "Use a value-side CSS variable when padding should come from runtime or theme-defined state."],
  ["p:$x,2px", "Use a value-side CSS variable fallback when the custom property may be unset."],
] as const;

const paddingGuidanceCss = {
  "p:1x": "padding:var(--spacing-1x);",
  "p:2x": "padding:var(--spacing-2x);",
  "p:3x": "padding:var(--spacing-3x);",
  "p:4x": "padding:var(--spacing-4x);",
  "p:5x": "padding:var(--spacing-5x);",
  "p:6x": "padding:var(--spacing-6x);",
  "p:7x": "padding:var(--spacing-7x);",
  "p:8x": "padding:var(--spacing-8x);",
  "p:9x": "padding:var(--spacing-9x);",
  "p:0": "padding:0;",
  "p:0.5": "padding:calc(var(--spacing) * 0.5);",
  "p:1/2": "padding:calc(var(--spacing) * 0.5);",
  "p:10": "padding:calc(var(--spacing) * 10);",
  "p:10px": "padding:10px;",
  "p:10pt": "padding:10pt;",
  "p:10pc": "padding:10pc;",
  "p:10in": "padding:10in;",
  "p:10cm": "padding:10cm;",
  "p:10mm": "padding:10mm;",
  "p:10rpx": "padding:10rpx;",
  "p:10%": "padding:10%;",
  "p:10em": "padding:10em;",
  "p:10rem": "padding:10rem;",
  "p:10ex": "padding:10ex;",
  "p:10rex": "padding:10rex;",
  "p:10ch": "padding:10ch;",
  "p:10rch": "padding:10rch;",
  "p:10cap": "padding:10cap;",
  "p:10rcap": "padding:10rcap;",
  "p:10ic": "padding:10ic;",
  "p:10ric": "padding:10ric;",
  "p:10lh": "padding:10lh;",
  "p:10rlh": "padding:10rlh;",
  "p:10vw": "padding:10vw;",
  "p:10vh": "padding:10vh;",
  "p:10vi": "padding:10vi;",
  "p:10vb": "padding:10vb;",
  "p:10vmin": "padding:10vmin;",
  "p:10vmax": "padding:10vmax;",
  "p:10svw": "padding:10svw;",
  "p:10svh": "padding:10svh;",
  "p:10svi": "padding:10svi;",
  "p:10svb": "padding:10svb;",
  "p:10svmin": "padding:10svmin;",
  "p:10svmax": "padding:10svmax;",
  "p:10lvw": "padding:10lvw;",
  "p:10lvh": "padding:10lvh;",
  "p:10lvi": "padding:10lvi;",
  "p:10lvb": "padding:10lvb;",
  "p:10lvmin": "padding:10lvmin;",
  "p:10lvmax": "padding:10lvmax;",
  "p:10dvw": "padding:10dvw;",
  "p:10dvh": "padding:10dvh;",
  "p:10dvi": "padding:10dvi;",
  "p:10dvb": "padding:10dvb;",
  "p:10dvmin": "padding:10dvmin;",
  "p:10dvmax": "padding:10dvmax;",
  "p:10cqw": "padding:10cqw;",
  "p:10cqh": "padding:10cqh;",
  "p:10cqi": "padding:10cqi;",
  "p:10cqb": "padding:10cqb;",
  "p:10cqmin": "padding:10cqmin;",
  "p:10cqmax": "padding:10cqmax;",
  "p:4!": "padding:calc(var(--spacing) * 4) !important;",
  "p:[--my-var]": "padding:var(--my-var);",
  "p:[2px_4px]": "padding:2px 4px;",
  "p:[calc(1rem_+_2px)]": "padding:calc(1rem + 2px);",
  "p:$value": "padding:var(--value);",
  "p:$x,2px": "padding:var(--x, 2px);",
} satisfies Record<(typeof paddingScaleGuidance)[number][0], string>;

const marginScaleGuidance = [
  ["m:1x", "Use for tiny optical separation where elements still read as one group."],
  ["m:2x", "Use for tight separation between chips, icons, badges, or dense inline controls."],
  ["m:3x", "Use between compact controls or short text blocks that need a visible pause."],
  ["m:4x", "Use as the default small outside gap between related components."],
  ["m:5x", "Use when adjacent components need a calmer separation without becoming sections."],
  ["m:6x", "Use between list items, form rows, or compact component groups."],
  ["m:7x", "Use for grouped content that should breathe while still staying associated."],
  ["m:8x", "Use between larger blocks inside the same surface or page region."],
  ["m:9x", "Use sparingly for generous separation between major regions."],
  ["m:0", "Use to remove outside space and let parent layout or gap utilities control spacing."],
  ["m:auto", "Use to absorb free space, commonly to center a sized block or push an item in a flex/grid context."],
  ["m:-1x", "Use a tiny negative offset for optical alignment with neighboring edges."],
  ["m:-4", "Use negative margin only when an element intentionally overlaps or escapes its container."],
  ["m:[2px]", "Use an arbitrary value when matching an exact design measurement outside the scale."],
  ["m:$value", "Use a value-side CSS variable when outside spacing comes from runtime or theme state."],
  ["m:$x,2px", "Use a CSS variable fallback when the margin variable may be unset."],
] as const;

const anchorName = (name: string) => ({ anchorName: name }) as unknown as CSSProperties;
const positionAnchor = (name: string) => ({ positionAnchor: name }) as unknown as CSSProperties;

function paddingEdgeCss(property: string, value: (typeof paddingEdgeValues)[number]) {
  if (value === "0") return property + ":0;";
  if (value === "$value") return property + ":var(--value);";
  if (value === "[2px]") return property + ":2px;";
  return property + ":var(--spacing-" + value + ");";
}

function marginCss(property: string, value: string) {
  if (value === "0") return property + ":0;";
  if (value === "auto") return property + ":auto;";
  if (value === "$value") return property + ":var(--value);";
  if (value === "$x,2px") return property + ":var(--x, 2px);";
  if (value === "[2px]") return property + ":2px;";
  if (value.startsWith("-")) {
    const raw = value.slice(1);
    if (raw.endsWith("x")) return property + ":calc(var(--spacing-" + raw + ") * -1);";
    return property + ":calc(var(--spacing) * -" + raw + ");";
  }
  return property + ":var(--spacing-" + value + ");";
}

function marginClassGroups(groups: readonly { title: string; prefix: string; property: string }[]): RuleTokenGroup[] {
  return groups.map((group) => ({
    title: group.title,
    rows: marginValues.map((value): RuleTokenRow => ({ className: `${group.prefix}:${value}`, css: marginCss(group.property, value) })),
  }));
}

function PaddingExample({ label, note, children }: { label: string; note: ReactNode; children: ReactNode }) {
  return (
    <DemoSection label={label} note={note}>
      <div style={previewSurface}>{children}</div>
    </DemoSection>
  );
}

function GuidanceToken({ token, css, anchor, tooltipId }: { token: string; css: string; anchor: string; tooltipId: string }) {
  return (
    <button type="button" className="pg-token" style={anchorName(anchor)} aria-label={token} aria-describedby={tooltipId}>
      <code>{token}</code>
      <span id={tooltipId} className="pg-card" role="tooltip" style={positionAnchor(anchor)}>
        <code>{formatCss(token, css)}</code>
      </span>
    </button>
  );
}

function PaddingClassGroups({ groups, anchorPrefix }: { groups: readonly { title: string; prefix: string; property: string }[]; anchorPrefix: string }) {
  return (
    <>
      {groups.map((group) => (
        <div key={group.prefix} style={classGroup}>
          <p style={classGroupTitle}>{group.title}</p>
          <div style={classList}>
            {paddingEdgeValues.map((value, index) => {
              const className = `${group.prefix}:${value}`;
              return <GuidanceToken key={className} token={className} css={paddingEdgeCss(group.property, value)} anchor={`--pg-${anchorPrefix}-${group.prefix}-${index}`} tooltipId={`pg-${anchorPrefix}-${group.prefix}-${index}`} />;
            })}
          </div>
        </div>
      ))}
    </>
  );
}

function PaddingScaleGuidance() {
  return (
    <div style={guidanceTableWrap}>
      <style>{guidanceHoverCss}</style>
      <table style={guidanceTable}>
        <colgroup>
          <col style={guidanceClassColumn} />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th style={guidanceHeadCell}>Class</th>
            <th style={guidanceHeadCell}>Design guidance</th>
          </tr>
        </thead>
        <tbody>
          {paddingScaleGuidance.map(([className, guidance], index) => (
            <tr key={className}>
              <td style={guidanceClassCell}>
                <GuidanceToken token={className} css={paddingGuidanceCss[className]} anchor={`--pg-c${index}`} tooltipId={`pg-c${index}`} />
              </td>
              <td style={guidanceCell}>{guidance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MarginScaleGuidance() {
  return (
    <div style={classGroup}>
      <style>{guidanceHoverCss}</style>
      <p style={classGroupTitle}>margin</p>
      <div style={guidanceTableWrap}>
        <table style={guidanceTable}>
          <colgroup>
            <col style={guidanceClassColumn} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th style={guidanceHeadCell}>Class</th>
              <th style={guidanceHeadCell}>Design guidance</th>
            </tr>
          </thead>
          <tbody>
            {marginScaleGuidance.map(([className, guidance], index) => {
              const value = className.slice("m:".length);
              return (
                <tr key={className}>
                  <td style={guidanceClassCell}>
                    <GuidanceToken token={className} css={marginCss("margin", value)} anchor={`--mg-c${index}`} tooltipId={`mg-c${index}`} />
                  </td>
                  <td style={guidanceCell}>{guidance}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaddingScalePreview() {
  return (
    <div style={previewRow}>
      {paddingScalePreviewValues.map((value) => {
        const className = `p:${value}`;
        return (
          <div key={className} className={className} style={paddingTarget}>
            <span style={paddingContent}>{className}</span>
          </div>
        );
      })}
    </div>
  );
}

function marginScaleTargetStyle(value: string): CSSProperties {
  return { ...marginScaleTarget, margin: `var(--spacing-${value})` };
}

function MarginScalePreview() {
  return (
    <div style={marginScalePreviewGrid}>
      <div style={marginScaleFrame}>
        <div className="m:1x" style={marginScaleTargetStyle("1x")}>
          m:1x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:2x" style={marginScaleTargetStyle("2x")}>
          m:2x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:3x" style={marginScaleTargetStyle("3x")}>
          m:3x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:4x" style={marginScaleTargetStyle("4x")}>
          m:4x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:5x" style={marginScaleTargetStyle("5x")}>
          m:5x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:6x" style={marginScaleTargetStyle("6x")}>
          m:6x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:7x" style={marginScaleTargetStyle("7x")}>
          m:7x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:8x" style={marginScaleTargetStyle("8x")}>
          m:8x
        </div>
      </div>
      <div style={marginScaleFrame}>
        <div className="m:9x" style={marginScaleTargetStyle("9x")}>
          m:9x
        </div>
      </div>
    </div>
  );
}

export function PaddingDemo() {
  return (
    <DemoCanvas title="padding" intro="Padding is the space inside an element, between its content and border. Use `p:*` for all sides, axis and edge prefixes for specific directions, and logical prefixes when layout should follow writing direction. CSS padding cannot be negative; use margin for outside spacing.">
      <PaddingExample label="p:" note="All-sides padding grows outward from the content box.">
        <div style={scaleExampleStack}>
          <PaddingScaleGuidance />
          <PaddingScalePreview />
        </div>
      </PaddingExample>

      <PaddingExample label="pt: / pr: / pb: / pl:" note="Physical edge padding targets top, right, bottom, or left directly.">
        <div style={scaleExampleStack}>
          <PaddingClassGroups groups={physicalPaddingGroups} anchorPrefix="edge" />
          <div style={previewRow}>
            <div className="pt:6x" style={paddingTarget}>
              <span style={paddingContent}>pt:6x</span>
            </div>
            <div className="pr:6x" style={paddingTarget}>
              <span style={paddingContent}>pr:6x</span>
            </div>
            <div className="pb:6x" style={paddingTarget}>
              <span style={paddingContent}>pb:6x</span>
            </div>
            <div className="pl:6x" style={paddingTarget}>
              <span style={paddingContent}>pl:6x</span>
            </div>
          </div>
        </div>
      </PaddingExample>

      <PaddingExample label="px:" note="Inline-axis padding applies equally to inline start and inline end.">
        <div style={scaleExampleStack}>
          <PaddingClassGroups groups={inlineAxisPaddingGroups} anchorPrefix="axis-inline" />
          <div className="px:8x" style={paddingTarget}>
            <span style={paddingContent}>px:8x</span>
          </div>
        </div>
      </PaddingExample>

      <PaddingExample label="py:" note="Block-axis padding applies equally to block start and block end.">
        <div style={scaleExampleStack}>
          <PaddingClassGroups groups={blockAxisPaddingGroups} anchorPrefix="axis-block" />
          <div className="py:8x" style={paddingTarget}>
            <span style={paddingContent}>py:8x</span>
          </div>
        </div>
      </PaddingExample>

      <PaddingExample label="pis: / pie:" note="Logical inline padding follows the element direction.">
        <div style={scaleExampleStack}>
          <PaddingClassGroups groups={logicalInlinePaddingGroups} anchorPrefix="logical-inline" />
          <div style={exampleGrid}>
            <div>
              <p style={directionLabel}>dir=ltr</p>
              <div dir="ltr" style={previewRow}>
                <div className="pis:8x" style={paddingTarget}>
                  <span style={paddingContent}>pis:8x</span>
                </div>
                <div className="pie:8x" style={paddingTarget}>
                  <span style={paddingContent}>pie:8x</span>
                </div>
              </div>
            </div>
            <div>
              <p style={directionLabel}>dir=rtl</p>
              <div dir="rtl" style={previewRow}>
                <div className="pis:8x" style={paddingTarget}>
                  <span style={paddingContent}>pis:8x</span>
                </div>
                <div className="pie:8x" style={paddingTarget}>
                  <span style={paddingContent}>pie:8x</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PaddingExample>

      <PaddingExample label="pbs: / pbe:" note="Logical block padding follows the element writing mode.">
        <div style={scaleExampleStack}>
          <PaddingClassGroups groups={logicalBlockPaddingGroups} anchorPrefix="logical-block" />
          <div style={exampleGrid}>
            <div>
              <p style={directionLabel}>writing-mode=horizontal-tb</p>
              <div style={previewRow}>
                <div className="pbs:8x" style={paddingTarget}>
                  <span style={paddingContent}>pbs:8x</span>
                </div>
                <div className="pbe:8x" style={paddingTarget}>
                  <span style={paddingContent}>pbe:8x</span>
                </div>
              </div>
            </div>
            <div>
              <p style={directionLabel}>writing-mode=vertical-rl</p>
              <div style={previewRow}>
                <div className="pbs:8x" style={verticalPaddingTarget}>
                  <span style={paddingContent}>pbs:8x</span>
                </div>
                <div className="pbe:8x" style={verticalPaddingTarget}>
                  <span style={paddingContent}>pbe:8x</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PaddingExample>
    </DemoCanvas>
  );
}

export function MarginDemo() {
  return (
    <DemoCanvas title="margin" intro="Margin creates outside space around an element. Use `m:*` for all sides, axis and edge prefixes for specific directions, and logical prefixes when layout should follow writing direction. Margin also supports `auto` and negative values on the value side.">
      <RuleExample label="m:" note="All-sides margin offsets the element from surrounding content.">
        <div style={ruleStack}>
          <MarginScaleGuidance />
          <MarginScalePreview />
        </div>
      </RuleExample>

      <RuleExample label="mt: / mr: / mb: / ml:" note="Physical edge margin targets top, right, bottom, or left directly.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={marginClassGroups(physicalMarginGroups)} anchorPrefix="margin-edge" />
          <div style={previewRow}>
            <div style={frame}>
              <div className="mt:6x" style={inner}>
                mt:6x
              </div>
            </div>
            <div style={frame}>
              <div className="mr:6x" style={inner}>
                mr:6x
              </div>
            </div>
            <div style={frame}>
              <div className="mb:6x" style={inner}>
                mb:6x
              </div>
            </div>
            <div style={frame}>
              <div className="ml:6x" style={inner}>
                ml:6x
              </div>
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="mx:" note="Inline-axis margin applies equally to inline start and inline end.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={marginClassGroups(inlineAxisMarginGroups)} anchorPrefix="margin-axis-inline" />
          <div style={frame}>
            <div className="mx:auto" style={{ ...inner, width: 120, textAlign: "center" }}>
              mx:auto
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="my:" note="Block-axis margin applies equally to block start and block end.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={marginClassGroups(blockAxisMarginGroups)} anchorPrefix="margin-axis-block" />
          <div style={{ ...frame, paddingBlock: 18 }}>
            <div className="my:6x" style={inner}>
              my:6x
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="mis: / mie:" note="Logical inline margin follows the element direction.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={marginClassGroups(logicalInlineMarginGroups)} anchorPrefix="margin-logical-inline" />
          <div style={exampleGrid}>
            <div>
              <p style={directionLabel}>dir=ltr</p>
              <div dir="ltr" style={previewRow}>
                <div style={frame}>
                  <div className="mis:6x" style={inner}>
                    mis:6x
                  </div>
                </div>
                <div style={frame}>
                  <div className="mie:6x" style={inner}>
                    mie:6x
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p style={directionLabel}>dir=rtl</p>
              <div dir="rtl" style={previewRow}>
                <div style={frame}>
                  <div className="mis:6x" style={inner}>
                    mis:6x
                  </div>
                </div>
                <div style={frame}>
                  <div className="mie:6x" style={inner}>
                    mie:6x
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="mbs: / mbe:" note="Logical block margin follows the element writing mode.">
        <div style={ruleStack}>
          <RuleTokenGroups groups={marginClassGroups(logicalBlockMarginGroups)} anchorPrefix="margin-logical-block" />
          <div style={exampleGrid}>
            <div>
              <p style={directionLabel}>writing-mode=horizontal-tb</p>
              <div style={previewRow}>
                <div style={frame}>
                  <div className="mbs:6x" style={inner}>
                    mbs:6x
                  </div>
                </div>
                <div style={frame}>
                  <div className="mbe:6x" style={inner}>
                    mbe:6x
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p style={directionLabel}>writing-mode=vertical-rl</p>
              <div style={previewRow}>
                <div style={{ ...frame, writingMode: "vertical-rl" }}>
                  <div className="mbs:6x" style={inner}>
                    mbs:6x
                  </div>
                </div>
                <div style={{ ...frame, writingMode: "vertical-rl" }}>
                  <div className="mbe:6x" style={inner}>
                    mbe:6x
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}

export function SpaceDemo() {
  return (
    <DemoCanvas title="space" intro="Gap inserted between stacked or inline children via the space-between utilities.">
      <DemoSection label="space-y:2x vs space-y:6x" note="Vertical gap inserted between stacked children — wider value, wider gaps.">
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div className="space-y:2x" style={frame}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
          <div className="space-y:6x" style={frame}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="space-x:2x vs space-x:6x" note="Horizontal gap inserted between inline children.">
        <div style={{ display: "grid", gap: 8 }}>
          <div className="space-x:2x" style={{ ...frame, display: "flex" }}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
          <div className="space-x:6x" style={{ ...frame, display: "flex" }}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
