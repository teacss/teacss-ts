import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, RuleGuidanceList, type RuleGuidanceRow, type RuleReferenceGroup, RuleReferenceSection, type RuleTokenGroup, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";

const frame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const inner: CSSProperties = { background: "#0f766e", color: "#fff", padding: "4px 8px" };
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const exampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, alignItems: "start" };
const previewSurface: CSSProperties = { ...frame, padding: 14, overflow: "auto" };
const previewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const paddingTarget: CSSProperties = { ...frame, display: "inline-block", minWidth: 92, boxSizing: "border-box" };
const paddingScaleTarget: CSSProperties = { ...paddingTarget, boxSizing: "content-box" };
const verticalPaddingTarget: CSSProperties = { ...paddingTarget, writingMode: "vertical-rl" };
const paddingContent: CSSProperties = { display: "block", minWidth: 54, minHeight: 28, background: "#0f766e", color: "#fff", fontFamily: mono, fontSize: 12, lineHeight: "28px", textAlign: "center", whiteSpace: "nowrap" };
const directionLabel: CSSProperties = { margin: "0 0 6px", color: "color-mix(in oklab, currentColor 58%, transparent)", fontSize: 12, fontFamily: mono };
const scaleExampleStack: CSSProperties = { display: "grid", gap: 14 };
const marginScalePreviewGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, alignItems: "stretch" };
const marginScaleFrame: CSSProperties = { ...frame, height: 176, boxSizing: "border-box", overflow: "hidden", background: "color-mix(in oklab, currentColor 2%, transparent)" };
const marginScaleTarget: CSSProperties = { ...inner, minHeight: 32, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 12, lineHeight: 1.2, whiteSpace: "nowrap" };
const paddingScalePreviewValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const paddingInlineScalePreviewRows = [
  { className: "px:1x", value: "1x" },
  { className: "px:2x", value: "2x" },
  { className: "px:3x", value: "3x" },
  { className: "px:4x", value: "4x" },
  { className: "px:5x", value: "5x" },
  { className: "px:6x", value: "6x" },
  { className: "px:7x", value: "7x" },
  { className: "px:8x", value: "8x" },
  { className: "px:9x", value: "9x" },
] as const;
const paddingBlockScalePreviewRows = [
  { className: "py:1x", value: "1x" },
  { className: "py:2x", value: "2x" },
  { className: "py:3x", value: "3x" },
  { className: "py:4x", value: "4x" },
  { className: "py:5x", value: "5x" },
  { className: "py:6x", value: "6x" },
  { className: "py:7x", value: "7x" },
  { className: "py:8x", value: "8x" },
  { className: "py:9x", value: "9x" },
] as const;
const paddingEdgeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "$value", "[2px]"] as const;
const allSidesMarginValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "auto", "-1x", "-4", "[2px]", "$value", "$x|2px"] as const;
const marginValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "auto", "-1x", "-4", "$value", "[2px]", "$x|2px"] as const;
const spaceValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const physicalPaddingGroups = [
  { title: "padding-top", prefix: "pt", property: "padding-top" },
  { title: "padding-right", prefix: "pr", property: "padding-right" },
  { title: "padding-bottom", prefix: "pb", property: "padding-bottom" },
  { title: "padding-left", prefix: "pl", property: "padding-left" },
] as const;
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
const allSidesPaddingRows = [
  { className: "p:1x", css: "padding:var(--spacing-1x);" },
  { className: "p:2x", css: "padding:var(--spacing-2x);" },
  { className: "p:3x", css: "padding:var(--spacing-3x);" },
  { className: "p:4x", css: "padding:var(--spacing-4x);" },
  { className: "p:5x", css: "padding:var(--spacing-5x);" },
  { className: "p:6x", css: "padding:var(--spacing-6x);" },
  { className: "p:7x", css: "padding:var(--spacing-7x);" },
  { className: "p:8x", css: "padding:var(--spacing-8x);" },
  { className: "p:9x", css: "padding:var(--spacing-9x);" },
  { className: "p:0", css: "padding:0;" },
  { className: "p:0.5", css: "padding:calc(var(--spacing) * 0.5);" },
  { className: "p:1/2", css: "padding:calc(var(--spacing) * 0.5);" },
  { className: "p:10", css: "padding:calc(var(--spacing) * 10);" },
  { className: "p:10px", css: "padding:10px;" },
  { className: "p:10pt", css: "padding:10pt;" },
  { className: "p:10pc", css: "padding:10pc;" },
  { className: "p:10in", css: "padding:10in;" },
  { className: "p:10cm", css: "padding:10cm;" },
  { className: "p:10mm", css: "padding:10mm;" },
  { className: "p:10rpx", css: "padding:10rpx;" },
  { className: "p:10%", css: "padding:10%;" },
  { className: "p:10em", css: "padding:10em;" },
  { className: "p:10rem", css: "padding:10rem;" },
  { className: "p:10ex", css: "padding:10ex;" },
  { className: "p:10rex", css: "padding:10rex;" },
  { className: "p:10ch", css: "padding:10ch;" },
  { className: "p:10rch", css: "padding:10rch;" },
  { className: "p:10cap", css: "padding:10cap;" },
  { className: "p:10rcap", css: "padding:10rcap;" },
  { className: "p:10ic", css: "padding:10ic;" },
  { className: "p:10ric", css: "padding:10ric;" },
  { className: "p:10lh", css: "padding:10lh;" },
  { className: "p:10rlh", css: "padding:10rlh;" },
  { className: "p:10vw", css: "padding:10vw;" },
  { className: "p:10vh", css: "padding:10vh;" },
  { className: "p:10vi", css: "padding:10vi;" },
  { className: "p:10vb", css: "padding:10vb;" },
  { className: "p:10vmin", css: "padding:10vmin;" },
  { className: "p:10vmax", css: "padding:10vmax;" },
  { className: "p:10svw", css: "padding:10svw;" },
  { className: "p:10svh", css: "padding:10svh;" },
  { className: "p:10svi", css: "padding:10svi;" },
  { className: "p:10svb", css: "padding:10svb;" },
  { className: "p:10svmin", css: "padding:10svmin;" },
  { className: "p:10svmax", css: "padding:10svmax;" },
  { className: "p:10lvw", css: "padding:10lvw;" },
  { className: "p:10lvh", css: "padding:10lvh;" },
  { className: "p:10lvi", css: "padding:10lvi;" },
  { className: "p:10lvb", css: "padding:10lvb;" },
  { className: "p:10lvmin", css: "padding:10lvmin;" },
  { className: "p:10lvmax", css: "padding:10lvmax;" },
  { className: "p:10dvw", css: "padding:10dvw;" },
  { className: "p:10dvh", css: "padding:10dvh;" },
  { className: "p:10dvi", css: "padding:10dvi;" },
  { className: "p:10dvb", css: "padding:10dvb;" },
  { className: "p:10dvmin", css: "padding:10dvmin;" },
  { className: "p:10dvmax", css: "padding:10dvmax;" },
  { className: "p:10cqw", css: "padding:10cqw;" },
  { className: "p:10cqh", css: "padding:10cqh;" },
  { className: "p:10cqi", css: "padding:10cqi;" },
  { className: "p:10cqb", css: "padding:10cqb;" },
  { className: "p:10cqmin", css: "padding:10cqmin;" },
  { className: "p:10cqmax", css: "padding:10cqmax;" },
  { className: "p:4!", css: "padding:calc(var(--spacing) * 4) !important;" },
  { className: "p:[--my-var]", css: "padding:var(--my-var);" },
  { className: "p:[2px_4px]", css: "padding:2px 4px;" },
  { className: "p:[calc(1rem_+_2px)]", css: "padding:calc(1rem + 2px);" },
  { className: "p:$value", css: "padding:var(--value);" },
  { className: "p:$x|2px", css: "padding:var(--x, 2px);" },
] as const;
const allSidesPaddingGroups: RuleTokenGroup[] = [
  {
    title: "padding",
    rows: allSidesPaddingRows.map(({ className, css }): RuleTokenRow => ({ className, css })),
  },
];

function remapPaddingRows(prefix: string, property: string): RuleTokenRow[] {
  return allSidesPaddingRows.map(({ className, css }) => ({
    className: `${prefix}:${className.slice(2)}`,
    css: css.replace(/^padding:/, `${property}:`),
  }));
}

const inlineAxisPaddingRichGroups: RuleTokenGroup[] = [
  {
    title: "padding-inline",
    rows: remapPaddingRows("px", "padding-inline"),
  },
];
const blockAxisPaddingRichGroups: RuleTokenGroup[] = [
  {
    title: "padding-block",
    rows: remapPaddingRows("py", "padding-block"),
  },
];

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
  if (value === "$x|2px") return property + ":var(--x, 2px);";
  if (value === "[2px]") return property + ":2px;";
  if (value.startsWith("-")) {
    const raw = value.slice(1);
    if (raw.endsWith("x")) return property + ":calc(var(--spacing-" + raw + ") * -1);";
    return property + ":calc(var(--spacing) * -" + raw + ");";
  }
  return property + ":var(--spacing-" + value + ");";
}

function spaceCss(axis: "x" | "y", value: (typeof spaceValues)[number]) {
  const spacing = `var(--spacing-${value})`;
  if (axis === "x") return `--T-space-x-reverse:0;margin-inline-start: calc(${spacing} * var(--T-space-x-reverse));margin-inline-end: calc(${spacing} * calc(1 - var(--T-space-x-reverse)));`;
  return `--T-space-y-reverse:0;margin-block-start: calc(${spacing} * var(--T-space-y-reverse));margin-block-end: calc(${spacing} * calc(1 - var(--T-space-y-reverse)));`;
}

const allSidesMarginGroups: RuleTokenGroup[] = [
  {
    title: "margin",
    rows: allSidesMarginValues.map((value): RuleTokenRow => ({ className: `m:${value}`, css: marginCss("margin", value) })),
  },
];

const spaceXGroups: RuleTokenGroup[] = [
  {
    title: "space-x",
    rows: [...spaceValues.map((value): RuleTokenRow => ({ className: `space-x:${value}`, css: spaceCss("x", value) })), { className: "space-x:reverse", css: "--T-space-x-reverse:1;" }],
  },
];

const spaceYGroups: RuleTokenGroup[] = [
  {
    title: "space-y",
    rows: [...spaceValues.map((value): RuleTokenRow => ({ className: `space-y:${value}`, css: spaceCss("y", value) })), { className: "space-y:reverse", css: "--T-space-y-reverse:1;" }],
  },
];

function marginClassGroups(groups: readonly { title: string; prefix: string; property: string }[]): RuleTokenGroup[] {
  return groups.map((group) => ({
    title: group.title,
    rows: marginValues.map((value): RuleTokenRow => ({ className: `${group.prefix}:${value}`, css: marginCss(group.property, value) })),
  }));
}

function paddingClassGroups(groups: readonly { title: string; prefix: string; property: string }[]): RuleTokenGroup[] {
  return groups.map((group) => ({
    title: group.title,
    rows: paddingEdgeValues.map((value): RuleTokenRow => {
      const className = `${group.prefix}:${value}`;
      return { className, css: paddingEdgeCss(group.property, value) };
    }),
  }));
}

function PaddingExample({ label, note, children }: { label: string; note: ReactNode; children: ReactNode }) {
  return (
    <DemoSection label={label} note={note}>
      <div style={previewSurface}>{children}</div>
    </DemoSection>
  );
}

function tokenValue(className: string) {
  return className.slice(className.indexOf(":") + 1);
}

function readableTarget(target: string) {
  return target.replace(/-/g, " ");
}

function spacingValueGuidance(value: string, target: string, kind: "padding" | "margin" | "space") {
  const important = value.endsWith("!");
  const raw = important ? value.slice(0, -1) : value;
  const emphasis = important ? " The ! marker makes the spacing override normal declarations." : "";

  if (kind === "space") {
    const axis = target.endsWith("-x") ? "inline axis" : "block axis";
    if (raw === "reverse") return `Flips the between-children spacing to the opposite side on the ${axis}.`;
    if (/^\d+x$/.test(raw)) return `Adds the ${raw} spacing token between sibling children on the ${axis}; no extra gap is added before the first or after the last child.${emphasis}`;
    return `Adds ${raw} between sibling children on the ${axis}.${emphasis}`;
  }

  const place = kind === "padding" ? "inside the border" : "outside the border";
  const targetName = readableTarget(target);

  if (/^\d+x$/.test(raw)) return `Uses TeaCSS spacing token ${raw} for ${targetName} ${place}.${emphasis}`;
  if (raw === "0") return `Removes ${targetName} ${place}.${emphasis}`;
  if (raw === "0.5" || raw === "1/2") return `Uses half of the base spacing unit for ${targetName} ${place}.${emphasis}`;
  if (/^\d+$/.test(raw)) return `Uses ${raw} times the base spacing unit for ${targetName} ${place}.${emphasis}`;
  if (raw === "auto") return `Lets the browser resolve ${targetName}; common for centering with inline-axis margins.`;
  if (raw.startsWith("-")) return `Uses a negative ${targetName} value, pulling the element closer to neighboring boxes.`;
  if (raw === "$value") return `Reads ${targetName} from the CSS variable --value.${emphasis}`;
  if (raw === "$x|2px") return `Reads ${targetName} from --x and falls back to 2px when the variable is unset.${emphasis}`;
  if (raw === "[--my-var]") return `Reads ${targetName} from the exact CSS custom property --my-var.${emphasis}`;
  if (raw.startsWith("[") && raw.endsWith("]")) return `Uses an exact CSS value for ${targetName}; underscores inside brackets become spaces.${emphasis}`;
  if (raw.endsWith("%")) return `Uses a CSS percentage for ${targetName}; spacing percentages resolve from the containing block.${emphasis}`;
  if (/^10(?:sv|lv|dv)?v/.test(raw)) return `Uses the viewport-relative CSS length ${raw} for ${targetName}.${emphasis}`;
  if (/^10cq/.test(raw)) return `Uses the container-query CSS length ${raw} for ${targetName}.${emphasis}`;
  if (/^10(?:em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh)$/.test(raw)) return `Uses the font-relative CSS length ${raw} for ${targetName}.${emphasis}`;
  if (/^10(?:px|pt|pc|in|cm|mm|rpx)$/.test(raw)) return `Passes through the exact length ${raw} for ${targetName}.${emphasis}`;
  return `Sets ${targetName} to ${raw}.${emphasis}`;
}

function guidanceRowsForSpacingGroups(groups: readonly RuleTokenGroup[], kind: "padding" | "margin" | "space"): RuleGuidanceRow[] {
  return groups.flatMap((group) =>
    group.rows.map((row) => ({
      className: row.className,
      css: row.css,
      guidance: spacingValueGuidance(tokenValue(row.className), group.title, kind),
    })),
  );
}

function referenceGroupsForSpacingGroups(groups: readonly RuleTokenGroup[], kind: "padding" | "margin" | "space"): RuleReferenceGroup[] {
  return groups.map((group) => ({
    title: group.title,
    dataValue: group.title,
    rows: group.rows.map((row) => ({
      className: row.className,
      css: row.css,
      guidance: spacingValueGuidance(tokenValue(row.className), group.title, kind),
    })),
  }));
}

function DescriptionGuidanceGroups({ groups, anchorPrefix, kind }: { groups: readonly RuleTokenGroup[]; anchorPrefix: string; kind: "padding" | "margin" | "space" }) {
  return <RuleGuidanceList rows={guidanceRowsForSpacingGroups(groups, kind)} guidanceHeader="Description" anchorPrefix={anchorPrefix} />;
}

function paddingScaleTargetStyle(value: (typeof paddingScalePreviewValues)[number]): CSSProperties {
  return { ...paddingScaleTarget, padding: `var(--spacing-${value})` };
}

function paddingInlineScaleTargetStyle(value: (typeof paddingScalePreviewValues)[number]): CSSProperties {
  return { ...paddingScaleTarget, paddingInline: `var(--spacing-${value})` };
}

function paddingBlockScaleTargetStyle(value: (typeof paddingScalePreviewValues)[number]): CSSProperties {
  return { ...paddingScaleTarget, paddingBlock: `var(--spacing-${value})` };
}

function PaddingScalePreview() {
  return (
    <div style={previewRow}>
      {paddingScalePreviewValues.map((value) => {
        const className = `p:${value}`;
        return (
          <div key={className} className={className} style={paddingScaleTargetStyle(value)}>
            <span style={paddingContent}>{className}</span>
          </div>
        );
      })}
    </div>
  );
}

function PaddingInlineScalePreview() {
  return (
    <div style={previewRow}>
      {paddingInlineScalePreviewRows.map(({ className, value }) => {
        return (
          <div key={className} className={className} style={paddingInlineScaleTargetStyle(value)}>
            <span style={paddingContent}>{className}</span>
          </div>
        );
      })}
    </div>
  );
}

function PaddingBlockScalePreview() {
  return (
    <div style={previewRow}>
      {paddingBlockScalePreviewRows.map(({ className, value }) => {
        return (
          <div key={className} className={className} style={paddingBlockScaleTargetStyle(value)}>
            <span style={paddingContent}>{className}</span>
          </div>
        );
      })}
    </div>
  );
}

const paddingReferenceGroups: RuleReferenceGroup[] = [
  ...referenceGroupsForSpacingGroups(allSidesPaddingGroups, "padding"),
  ...referenceGroupsForSpacingGroups(inlineAxisPaddingRichGroups, "padding"),
  ...referenceGroupsForSpacingGroups(blockAxisPaddingRichGroups, "padding"),
  ...referenceGroupsForSpacingGroups(paddingClassGroups(physicalPaddingGroups), "padding"),
  ...referenceGroupsForSpacingGroups(paddingClassGroups(logicalInlinePaddingGroups), "padding"),
  ...referenceGroupsForSpacingGroups(paddingClassGroups(logicalBlockPaddingGroups), "padding"),
];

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
          <PaddingScalePreview />
        </div>
      </PaddingExample>

      <PaddingExample label="px:" note="Inline-axis padding applies equally to inline start and inline end.">
        <div style={scaleExampleStack}>
          <PaddingInlineScalePreview />
        </div>
      </PaddingExample>

      <PaddingExample label="py:" note="Block-axis padding applies equally to block start and block end.">
        <div style={scaleExampleStack}>
          <PaddingBlockScalePreview />
        </div>
      </PaddingExample>

      <PaddingExample label="pt: / pr: / pb: / pl:" note="Physical edge padding targets top, right, bottom, or left directly.">
        <div style={scaleExampleStack}>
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

      <PaddingExample label="pis: / pie:" note="Logical inline padding follows the element direction.">
        <div style={scaleExampleStack}>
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

      <RuleReferenceSection title="All tokens" note="Complete generated reference. Padding tokens are grouped by side, axis, and logical direction; hover or focus any token to inspect the emitted CSS." groups={paddingReferenceGroups} anchorPrefix="padding-all-tokens" />
    </DemoCanvas>
  );
}

export function MarginDemo() {
  return (
    <DemoCanvas title="margin" intro="Margin creates outside space around an element. Use `m:*` for all sides, axis and edge prefixes for specific directions, and logical prefixes when layout should follow writing direction. Margin also supports `auto` and negative values on the value side.">
      <RuleExample label="m:" note="All-sides margin offsets the element from surrounding content.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={allSidesMarginGroups} anchorPrefix="margin-all" kind="margin" />
          <MarginScalePreview />
        </div>
      </RuleExample>

      <RuleExample label="mt: / mr: / mb: / ml:" note="Physical edge margin targets top, right, bottom, or left directly.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={marginClassGroups(physicalMarginGroups)} anchorPrefix="margin-edge" kind="margin" />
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
          <DescriptionGuidanceGroups groups={marginClassGroups(inlineAxisMarginGroups)} anchorPrefix="margin-axis-inline" kind="margin" />
          <div style={frame}>
            <div className="mx:auto" style={{ ...inner, width: 120, textAlign: "center" }}>
              mx:auto
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="my:" note="Block-axis margin applies equally to block start and block end.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={marginClassGroups(blockAxisMarginGroups)} anchorPrefix="margin-axis-block" kind="margin" />
          <div style={{ ...frame, paddingBlock: 18 }}>
            <div className="my:6x" style={inner}>
              my:6x
            </div>
          </div>
        </div>
      </RuleExample>

      <RuleExample label="mis: / mie:" note="Logical inline margin follows the element direction.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={marginClassGroups(logicalInlineMarginGroups)} anchorPrefix="margin-logical-inline" kind="margin" />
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
          <DescriptionGuidanceGroups groups={marginClassGroups(logicalBlockMarginGroups)} anchorPrefix="margin-logical-block" kind="margin" />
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
      <RuleExample label="space-y:" note="Vertical gap inserted between stacked children — wider value, wider gaps.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={spaceYGroups} anchorPrefix="space-y" kind="space" />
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
        </div>
      </RuleExample>

      <RuleExample label="space-x:" note="Horizontal gap inserted between inline children.">
        <div style={ruleStack}>
          <DescriptionGuidanceGroups groups={spaceXGroups} anchorPrefix="space-x" kind="space" />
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
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}
