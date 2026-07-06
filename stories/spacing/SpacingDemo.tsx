import { type CSSProperties, Fragment, type ReactNode } from "react";
import { type CssWideKeyword, cssWideKeywordGuidance, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { TokenLabel } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup, type RuleReferenceSubgroup, type RuleTokenGroup, type RuleTokenRow } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { tokenGroupsByTokenValue, tokenValueFromClassName } from "../_shared/tokenReferenceRows";

const frame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const inner: CSSProperties = { background: "#0f766e", color: "#fff", padding: "4px 8px" };
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const previewSurface: CSSProperties = { ...frame, padding: 14, overflow: "auto" };
const previewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const paddingTarget: CSSProperties = { ...frame, display: "inline-block", minWidth: 92, boxSizing: "border-box" };
const paddingScaleTarget: CSSProperties = { ...paddingTarget, boxSizing: "content-box" };
const verticalPaddingTarget: CSSProperties = { ...paddingTarget, writingMode: "vertical-rl" };
const paddingContent: CSSProperties = { display: "block", minWidth: 54, minHeight: 28, background: "#0f766e", color: "#fff", fontFamily: mono, fontSize: 12, lineHeight: "28px", textAlign: "center", whiteSpace: "nowrap" };
const directionLabel: CSSProperties = { margin: "0 0 6px", color: "color-mix(in oklab, currentColor 58%, transparent)", fontSize: 12, fontFamily: mono };
const paddingSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 190px", minWidth: 0 };
const paddingSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const paddingSampleFrame: CSSProperties = { ...previewSurface, minHeight: 76, display: "grid", alignItems: "center" };
const paddingReferencePreview: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3 };
const paddingReferencePreviewChip: CSSProperties = { fontFamily: mono, fontSize: 10.5, lineHeight: 1.3, color: "#fff", background: "#0f766e", padding: "1px 5px" };
const marginSampleFrame: CSSProperties = { ...previewSurface, minHeight: 84, overflow: "hidden", display: "block" };
const marginSampleTarget: CSSProperties = { ...inner, width: 96, minHeight: 32, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 12, lineHeight: 1.2, whiteSpace: "nowrap" };
const paddingExamplesCss = `
[data-padding-example-samples] {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-start;
}

[data-padding-example-samples][data-padding-example-sample-layout="four"] {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 760px) {
  [data-padding-example-samples][data-padding-example-sample-layout="four"] {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}
`;
const marginExamplesCss = `
[data-margin-example-samples] {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-start;
}

[data-margin-example-samples][data-margin-example-sample-layout="four"] {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 760px) {
  [data-margin-example-samples][data-margin-example-sample-layout="four"] {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}
`;
const spaceExamplesCss = `
[data-space-example-samples] {
  min-width: 0;
}
`;
const paddingEdgeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "$value", "[2px]"] as const;
const marginValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "auto", "-1x", "-4", "-0.5", "$value", "[2px]", "$x|2px"] as const;
const spaceThemeScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const spaceSupportedFormValues = ["$value", "[2px]", "reverse"] as const;
const paddingThemeScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const paddingNumericScaleValues = ["0", "0.5", "1/2", "10"] as const;
const paddingAbsoluteLengthValues = ["10px", "10pt", "10pc", "10in", "10cm", "10mm", "10rpx"] as const;
const paddingFontRelativeLengthValues = ["10%", "10em", "10rem", "10ex", "10rex", "10ch", "10rch", "10cap", "10rcap", "10ic", "10ric", "10lh", "10rlh"] as const;
const paddingViewportLengthValues = ["10vw", "10vh", "10vi", "10vb", "10vmin", "10vmax", "10svw", "10svh", "10svi", "10svb", "10svmin", "10svmax", "10lvw", "10lvh", "10lvi", "10lvb", "10lvmin", "10lvmax", "10dvw", "10dvh", "10dvi", "10dvb", "10dvmin", "10dvmax"] as const;
const paddingContainerLengthValues = ["10cqw", "10cqh", "10cqi", "10cqb", "10cqmin", "10cqmax"] as const;
const paddingVariableAndArbitraryValues = ["[--my-var]", "[2px]", "[2px_4px]", "[calc(1rem_+_2px)]", "$value", "$x|2px", "4!"] as const;
const marginThemeScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const marginNumericScaleValues = paddingNumericScaleValues;
const marginAbsoluteLengthValues = paddingAbsoluteLengthValues;
const marginFontRelativeLengthValues = paddingFontRelativeLengthValues;
const marginViewportLengthValues = paddingViewportLengthValues;
const marginContainerLengthValues = paddingContainerLengthValues;
const marginCssKeywordValues = ["auto"] as const;
const marginNegativeValues = ["-1x", "-4", "-0.5"] as const;
const marginVariableAndArbitraryValues = paddingVariableAndArbitraryValues;
const allSidesMarginReferenceValues = [
  ...marginThemeScaleValues,
  ...marginNumericScaleValues,
  ...marginAbsoluteLengthValues,
  ...marginFontRelativeLengthValues,
  ...marginViewportLengthValues,
  ...marginContainerLengthValues,
  ...marginCssKeywordValues,
  ...marginNegativeValues,
  ...marginVariableAndArbitraryValues,
] as const;
const physicalPaddingGroups = [
  { title: "padding-top", prefix: "pt", property: "padding-top" },
  { title: "padding-right", prefix: "pr", property: "padding-right" },
  { title: "padding-bottom", prefix: "pb", property: "padding-bottom" },
  { title: "padding-left", prefix: "pl", property: "padding-left" },
] as const;
const logicalInlinePaddingGroups = [
  { title: "padding-inline-start", prefix: "padding-inline-start", property: "padding-inline-start" },
  { title: "padding-inline-end", prefix: "padding-inline-end", property: "padding-inline-end" },
] as const;
const logicalBlockPaddingGroups = [
  { title: "padding-block-start", prefix: "padding-block-start", property: "padding-block-start" },
  { title: "padding-block-end", prefix: "padding-block-end", property: "padding-block-end" },
] as const;
const physicalMarginGroups = [
  { title: "margin-top", prefix: "mt", property: "margin-top" },
  { title: "margin-right", prefix: "mr", property: "margin-right" },
  { title: "margin-bottom", prefix: "mb", property: "margin-bottom" },
  { title: "margin-left", prefix: "ml", property: "margin-left" },
] as const;
const logicalInlineMarginGroups = [
  { title: "margin-inline-start", prefix: "margin-inline-start", property: "margin-inline-start" },
  { title: "margin-inline-end", prefix: "margin-inline-end", property: "margin-inline-end" },
] as const;
const logicalBlockMarginGroups = [
  { title: "margin-block-start", prefix: "margin-block-start", property: "margin-block-start" },
  { title: "margin-block-end", prefix: "margin-block-end", property: "margin-block-end" },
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
  { className: "p:[2px]", css: "padding:2px;" },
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

function remapPaddingPairRows(prefix: "px" | "py", properties: readonly [string, string]): RuleTokenRow[] {
  return allSidesPaddingRows.map(({ className, css }) => {
    const value = css.replace(/^padding:/, "").replace(/;$/, "");
    return {
      className: `${prefix}:${className.slice(2)}`,
      css: `${properties[0]}:${value};${properties[1]}:${value};`,
    };
  });
}

const physicalAxisPaddingRichGroups: RuleTokenGroup[] = [
  {
    title: "px",
    rows: remapPaddingPairRows("px", ["padding-left", "padding-right"]),
  },
  {
    title: "py",
    rows: remapPaddingPairRows("py", ["padding-top", "padding-bottom"]),
  },
];
const logicalAxisPaddingRichGroups: RuleTokenGroup[] = [
  {
    title: "padding-inline",
    rows: remapPaddingRows("padding-inline", "padding-inline"),
  },
  {
    title: "padding-block",
    rows: remapPaddingRows("padding-block", "padding-block"),
  },
];

function paddingEdgeCss(property: string, value: (typeof paddingEdgeValues)[number]) {
  if (value === "0") return property + ":0;";
  if (value === "$value") return property + ":var(--value);";
  if (value === "[2px]") return property + ":2px;";
  return property + ":var(--spacing-" + value + ");";
}

function marginCss(property: string, value: string) {
  const important = value.endsWith("!");
  const rawValue = important ? value.slice(0, -1) : value;
  let resolved: string | undefined;

  if (rawValue === "0") resolved = "0";
  else if (rawValue === "0.5" || rawValue === "1/2") resolved = "calc(var(--spacing) * 0.5)";
  else if (/^\d+(?:\.\d+)?$/.test(rawValue)) resolved = `calc(var(--spacing) * ${rawValue})`;
  else if (rawValue === "auto") resolved = "auto";
  else if (rawValue === "$value") resolved = "var(--value)";
  else if (rawValue === "$x|2px") resolved = "var(--x, 2px)";
  else if (rawValue === "[--my-var]") resolved = "var(--my-var)";
  else if (rawValue === "[2px]") resolved = "2px";
  else if (rawValue === "[2px_4px]") resolved = "2px 4px";
  else if (rawValue === "[calc(1rem_+_2px)]") resolved = "calc(1rem + 2px)";
  else if (rawValue.startsWith("-")) {
    const raw = rawValue.slice(1);
    if (raw.endsWith("x")) return property + ":calc(var(--spacing-" + raw + ") * -1);";
    resolved = "calc(var(--spacing) * -" + raw + ")";
  } else if (/^10(?:px|pt|pc|in|cm|mm|rpx|%|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|(?:s|l|d)?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$/.test(rawValue)) {
    resolved = rawValue;
  } else if (/^\d+x$/.test(rawValue)) {
    resolved = "var(--spacing-" + rawValue + ")";
  }

  return property + ":" + (resolved ?? "var(--spacing-" + rawValue + ")") + (important ? " !important" : "") + ";";
}

function spaceValueCss(value: (typeof spaceThemeScaleValues)[number] | "$value" | "[2px]") {
  if (value === "$value") return "var(--value)";
  if (value === "[2px]") return "2px";
  return `var(--spacing-${value})`;
}

function spaceCss(axis: "x" | "y", value: (typeof spaceThemeScaleValues)[number] | "$value" | "[2px]") {
  const spacing = spaceValueCss(value);
  if (axis === "x") return `--T-space-x-reverse:0;margin-left: calc(${spacing} * var(--T-space-x-reverse));margin-right: calc(${spacing} * calc(1 - var(--T-space-x-reverse)));`;
  return `--T-space-y-reverse:0;margin-top: calc(${spacing} * var(--T-space-y-reverse));margin-bottom: calc(${spacing} * calc(1 - var(--T-space-y-reverse)));`;
}

function logicalSpaceCss(axis: "inline" | "block", value: (typeof spaceThemeScaleValues)[number] | "$value" | "[2px]") {
  const spacing = spaceValueCss(value);
  if (axis === "inline") return `--T-space-inline-reverse:0;margin-inline-start: calc(${spacing} * var(--T-space-inline-reverse));margin-inline-end: calc(${spacing} * calc(1 - var(--T-space-inline-reverse)));`;
  return `--T-space-block-reverse:0;margin-block-start: calc(${spacing} * var(--T-space-block-reverse));margin-block-end: calc(${spacing} * calc(1 - var(--T-space-block-reverse)));`;
}

const allSidesMarginGroups: RuleTokenGroup[] = [
  {
    title: "margin",
    rows: allSidesMarginReferenceValues.map((value): RuleTokenRow => ({ className: `m:${value}`, css: marginCss("margin", value) })),
  },
];

const spaceXGroups: RuleTokenGroup[] = [
  {
    title: "space-x",
    rows: [...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-x:${value}`, css: spaceCss("x", value) })), { className: "space-x:$value", css: spaceCss("x", "$value") }, { className: "space-x:[2px]", css: spaceCss("x", "[2px]") }, { className: "space-x:reverse", css: "--T-space-x-reverse:1;" }],
  },
];

const spaceYGroups: RuleTokenGroup[] = [
  {
    title: "space-y",
    rows: [...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-y:${value}`, css: spaceCss("y", value) })), { className: "space-y:$value", css: spaceCss("y", "$value") }, { className: "space-y:[2px]", css: spaceCss("y", "[2px]") }, { className: "space-y:reverse", css: "--T-space-y-reverse:1;" }],
  },
];
const spaceInlineGroups: RuleTokenGroup[] = [
  {
    title: "space-inline",
    rows: [
      ...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-inline:${value}`, css: logicalSpaceCss("inline", value) })),
      { className: "space-inline:$value", css: logicalSpaceCss("inline", "$value") },
      { className: "space-inline:[2px]", css: logicalSpaceCss("inline", "[2px]") },
      { className: "space-inline:reverse", css: "--T-space-inline-reverse:1;" },
    ],
  },
];
const spaceBlockGroups: RuleTokenGroup[] = [
  {
    title: "space-block",
    rows: [
      ...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-block:${value}`, css: logicalSpaceCss("block", value) })),
      { className: "space-block:$value", css: logicalSpaceCss("block", "$value") },
      { className: "space-block:[2px]", css: logicalSpaceCss("block", "[2px]") },
      { className: "space-block:reverse", css: "--T-space-block-reverse:1;" },
    ],
  },
];

function marginClassGroups(groups: readonly { title: string; prefix: string; property: string }[]): RuleTokenGroup[] {
  return groups.map((group) => ({
    title: group.title,
    rows: marginValues.map((value): RuleTokenRow => ({ className: `${group.prefix}:${value}`, css: marginCss(group.property, value) })),
  }));
}

function remapMarginRows(prefix: string, property: string): RuleTokenRow[] {
  return allSidesMarginGroups[0].rows.map(({ className, css }) => ({
    className: `${prefix}:${className.slice(2)}`,
    css: css.replace(/^margin:/, `${property}:`),
  }));
}

function remapMarginPairRows(prefix: "mx" | "my", properties: readonly [string, string]): RuleTokenRow[] {
  return allSidesMarginGroups[0].rows.map(({ className, css }) => {
    const value = css.replace(/^margin:/, "").replace(/;$/, "");
    return {
      className: `${prefix}:${className.slice(2)}`,
      css: `${properties[0]}:${value};${properties[1]}:${value};`,
    };
  });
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

function PaddingToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function PaddingSample({ className, children, targetStyle = paddingScaleTarget }: { className: string; id?: string; children?: ReactNode; targetStyle?: CSSProperties }) {
  return (
    <div style={paddingSample}>
      <p style={paddingSampleLabel}>
        <PaddingToken className={className} />
      </p>
      <div style={paddingSampleFrame}>
        <div className={className} style={targetStyle}>
          <span style={paddingContent}>{children ?? className}</span>
        </div>
      </div>
    </div>
  );
}

function PaddingScenario({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={paddingSample}>
      <p style={directionLabel}>{label}</p>
      <div style={paddingSampleFrame}>{children}</div>
    </div>
  );
}

type SpacingExampleGroup = CoreExampleGroup<ReactNode> & {
  sampleLayout?: "four";
};

function spacingExample(title: ReactNode, note: ReactNode, sample: ReactNode, sampleLayout?: "four"): SpacingExampleGroup {
  return { title, note, sampleLayout, samples: [sample] };
}

function SpacingExamplesSection({ css, groups, listAttribute, rowAttribute, sampleAttribute, sampleLayoutAttribute }: { css: string; groups: readonly SpacingExampleGroup[]; listAttribute: `data-${string}`; rowAttribute: `data-${string}`; sampleAttribute: `data-${string}`; sampleLayoutAttribute: `data-${string}` }) {
  return (
    <>
      <CoreExampleGroups
        groups={groups}
        listAttribute={listAttribute}
        renderSamples={(group) => {
          const sampleAttributes = {
            [sampleAttribute]: "",
            ...(group.sampleLayout ? { [sampleLayoutAttribute]: group.sampleLayout } : {}),
          };

          return (
            <div {...sampleAttributes}>
              {group.samples.map((sample, index) => (
                <Fragment key={index}>{sample}</Fragment>
              ))}
            </div>
          );
        }}
        rowAttribute={rowAttribute}
      />
      <style>{css}</style>
    </>
  );
}

function PaddingExamplesSection() {
  const groups: SpacingExampleGroup[] = [
    spacingExample(
      "All sides",
      "p:* applies the same inside spacing on every side of the content box. Larger spacing tokens make the border box grow outward.",
      <>
        <PaddingSample className="p:2x" id="all-2x" />
        <PaddingSample className="p:4x" id="all-4x" />
        <PaddingSample className="p:8x" id="all-8x" />
      </>,
    ),
    spacingExample(
      "Axis shorthands",
      "px:* targets physical left and right together. py:* targets physical top and bottom together.",
      <>
        <PaddingSample className="px:4x" id="axis-inline" />
        <PaddingSample className="py:4x" id="axis-block" />
      </>,
    ),
    spacingExample(
      "Physical edges",
      "pt, pr, pb, and pl target top, right, bottom, and left directly when physical sides are the clearest authoring form.",
      <>
        <PaddingSample className="pt:6x" id="physical-top" />
        <PaddingSample className="pr:6x" id="physical-right" />
        <PaddingSample className="pb:6x" id="physical-bottom" />
        <PaddingSample className="pl:6x" id="physical-left" />
      </>,
      "four",
    ),
  ];

  return (
    <SpacingExamplesSection
      css={paddingExamplesCss}
      groups={[
        ...groups,
        spacingExample(
          "Logical inline edges",
          "padding-inline-start and padding-inline-end follow inline start/end, so the same class responds to the element direction instead of hard-coding left or right.",
          <>
            <PaddingScenario label="dir=ltr">
              <div dir="ltr" style={previewRow}>
                <div className="padding-inline-start:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-inline-start:8x</span>
                </div>
                <div className="padding-inline-end:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-inline-end:8x</span>
                </div>
              </div>
            </PaddingScenario>
            <PaddingScenario label="dir=rtl">
              <div dir="rtl" style={previewRow}>
                <div className="padding-inline-start:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-inline-start:8x</span>
                </div>
                <div className="padding-inline-end:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-inline-end:8x</span>
                </div>
              </div>
            </PaddingScenario>
          </>,
        ),
        spacingExample(
          "Logical block edges",
          "padding-block-start and padding-block-end follow block start/end. They become especially useful when writing-mode changes.",
          <>
            <PaddingScenario label="writing-mode=horizontal-tb">
              <div style={previewRow}>
                <div className="padding-block-start:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-block-start:8x</span>
                </div>
                <div className="padding-block-end:8x" style={paddingTarget}>
                  <span style={paddingContent}>padding-block-end:8x</span>
                </div>
              </div>
            </PaddingScenario>
            <PaddingScenario label="writing-mode=vertical-rl">
              <div style={previewRow}>
                <div className="padding-block-start:8x" style={verticalPaddingTarget}>
                  <span style={paddingContent}>padding-block-start:8x</span>
                </div>
                <div className="padding-block-end:8x" style={verticalPaddingTarget}>
                  <span style={paddingContent}>padding-block-end:8x</span>
                </div>
              </div>
            </PaddingScenario>
          </>,
        ),
        spacingExample(
          "Supported value forms",
          "Padding supports zero, exact CSS values, variables with fallbacks, and important declarations. Padding values stay non-negative.",
          <>
            <PaddingSample className="p:0" id="form-zero" />
            <PaddingSample className="p:[2px_4px]" id="form-arbitrary" />
            <PaddingSample className="p:$x|2px" id="form-variable" />
            <PaddingSample className="p:4!" id="form-important" />
          </>,
          "four",
        ),
      ]}
      listAttribute="data-padding-example-list"
      rowAttribute="data-padding-example-row"
      sampleAttribute="data-padding-example-samples"
      sampleLayoutAttribute="data-padding-example-sample-layout"
    />
  );
}

function MarginToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function MarginSample({ className, children, targetStyle = marginSampleTarget }: { className: string; id?: string; children?: ReactNode; targetStyle?: CSSProperties }) {
  return (
    <div style={paddingSample}>
      <p style={paddingSampleLabel}>
        <MarginToken className={className} />
      </p>
      <div style={marginSampleFrame}>
        <div className={className} style={targetStyle}>
          {children ?? className}
        </div>
      </div>
    </div>
  );
}

function MarginScenario({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={paddingSample}>
      <p style={directionLabel}>{label}</p>
      <div style={marginSampleFrame}>{children}</div>
    </div>
  );
}

function MarginExamplesSection() {
  return (
    <SpacingExamplesSection
      css={marginExamplesCss}
      groups={[
        spacingExample(
          "All sides",
          "m:* creates outside spacing around the element. Use it when the space belongs outside the border box.",
          <>
            <MarginSample className="m:2x" id="all-2x" />
            <MarginSample className="m:4x" id="all-4x" />
            <MarginSample className="m:8x" id="all-8x" />
          </>,
        ),
        spacingExample(
          "Axis shorthands",
          "mx:* targets physical left and right together. my:* targets physical top and bottom together, and mx:auto is useful for centering fixed-width boxes.",
          <>
            <MarginSample className="mx:auto" id="axis-inline-auto" targetStyle={{ ...marginSampleTarget, width: 120, textAlign: "center" }} />
            <MarginSample className="my:6x" id="axis-block" />
          </>,
        ),
        spacingExample(
          "Physical edges",
          "mt, mr, mb, and ml target top, right, bottom, and left directly when physical sides are the clearest authoring form.",
          <>
            <MarginSample className="mt:6x" id="physical-top" />
            <MarginSample className="mr:6x" id="physical-right" />
            <MarginSample className="mb:6x" id="physical-bottom" />
            <MarginSample className="ml:6x" id="physical-left" />
          </>,
          "four",
        ),
        spacingExample(
          "Logical inline edges",
          "margin-inline-start and margin-inline-end follow inline start/end, so the same class responds to text direction instead of hard-coding left or right.",
          <>
            <MarginScenario label="dir=ltr">
              <div dir="ltr" style={previewRow}>
                <div className="margin-inline-start:6x" style={marginSampleTarget}>
                  margin-inline-start:6x
                </div>
                <div className="margin-inline-end:6x" style={marginSampleTarget}>
                  margin-inline-end:6x
                </div>
              </div>
            </MarginScenario>
            <MarginScenario label="dir=rtl">
              <div dir="rtl" style={previewRow}>
                <div className="margin-inline-start:6x" style={marginSampleTarget}>
                  margin-inline-start:6x
                </div>
                <div className="margin-inline-end:6x" style={marginSampleTarget}>
                  margin-inline-end:6x
                </div>
              </div>
            </MarginScenario>
          </>,
        ),
        spacingExample(
          "Logical block edges",
          "margin-block-start and margin-block-end follow block start/end. They become useful when writing-mode changes.",
          <>
            <MarginScenario label="writing-mode=horizontal-tb">
              <div style={previewRow}>
                <div className="margin-block-start:6x" style={marginSampleTarget}>
                  margin-block-start:6x
                </div>
                <div className="margin-block-end:6x" style={marginSampleTarget}>
                  margin-block-end:6x
                </div>
              </div>
            </MarginScenario>
            <MarginScenario label="writing-mode=vertical-rl">
              <div style={previewRow}>
                <div className="margin-block-start:6x" style={{ ...marginSampleTarget, writingMode: "vertical-rl" }}>
                  margin-block-start:6x
                </div>
                <div className="margin-block-end:6x" style={{ ...marginSampleTarget, writingMode: "vertical-rl" }}>
                  margin-block-end:6x
                </div>
              </div>
            </MarginScenario>
          </>,
        ),
        spacingExample(
          "Supported value forms",
          "Margin supports zero, auto, negative values, exact CSS values, and variables with fallbacks.",
          <>
            <MarginSample className="m:0" id="form-zero" />
            <MarginSample className="m:auto" id="form-auto" targetStyle={{ ...marginSampleTarget, width: 120, textAlign: "center" }} />
            <MarginSample className="m:-1x" id="form-negative" />
            <MarginSample className="m:$x|2px" id="form-variable" />
          </>,
          "four",
        ),
      ]}
      listAttribute="data-margin-example-list"
      rowAttribute="data-margin-example-row"
      sampleAttribute="data-margin-example-samples"
      sampleLayoutAttribute="data-margin-example-sample-layout"
    />
  );
}

function readableTarget(target: string) {
  return target.replace(/-/g, " ");
}

function spacingValueGuidance(value: string, target: string, kind: "padding" | "margin" | "space") {
  const important = value.endsWith("!");
  const raw = important ? value.slice(0, -1) : value;
  const emphasis = important ? " The ! marker makes the spacing override normal declarations." : "";

  if (kind === "space") {
    const axis = target.endsWith("-x") ? "physical horizontal axis" : target.endsWith("-y") ? "physical vertical axis" : target.endsWith("-inline") ? "logical inline axis" : "logical block axis";
    if (raw === "reverse") return `Flips the between-children spacing to the opposite side on the ${axis}.`;
    if (raw === "$value") return `Reads between-children spacing on the ${axis} from the CSS variable --value.${emphasis}`;
    if (raw.startsWith("[") && raw.endsWith("]")) return `Uses an exact between-children spacing value on the ${axis}; underscores inside brackets become spaces.${emphasis}`;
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
      guidance: spacingValueGuidance(tokenValueFromClassName(row.className), group.title, kind),
    })),
  );
}

function guidanceSectionsForSpacingGroups(groups: readonly RuleTokenGroup[], kind: "padding" | "margin" | "space"): RuleReferenceSubgroup[] {
  return groups.map((group) => ({
    title: group.title,
    dataValue: group.title,
    rows: group.rows.map((row) => ({
      className: row.className,
      css: row.css,
      guidance: spacingValueGuidance(tokenValueFromClassName(row.className), group.title, kind),
    })),
  }));
}

function spacingGlobalSections(groups: readonly RuleTokenGroup[]): RuleReferenceSubgroup[] {
  return groups.map((group) => {
    const prefix = group.rows[0]?.className.split(":")[0];

    return {
      title: group.title,
      dataValue: group.title,
      rows: prefix
        ? cssWideKeywords.map((keyword: CssWideKeyword) => ({
            className: `${prefix}:${keyword}`,
            css: `${group.title}:${keyword};`,
            guidance: cssWideKeywordGuidance(readableTarget(group.title), keyword),
          }))
        : [],
    };
  });
}

function PaddingReferencePreview({ labels }: { labels: readonly string[] }) {
  return (
    <div style={paddingReferencePreview}>
      {labels.map((label, index) => (
        <code key={`${label}-${index}`} style={paddingReferencePreviewChip}>
          {label}
        </code>
      ))}
    </div>
  );
}

function paddingReferenceSectionsForValues(groups: readonly RuleTokenGroup[], values: readonly string[]) {
  return guidanceSectionsForSpacingGroups(tokenGroupsByTokenValue(groups, values), "padding");
}

function marginReferenceSectionsForValues(groups: readonly RuleTokenGroup[], values: readonly string[]) {
  return guidanceSectionsForSpacingGroups(tokenGroupsByTokenValue(groups, values), "margin");
}

function spaceReferenceRows(groups: readonly RuleTokenGroup[]) {
  return guidanceRowsForSpacingGroups(groups, "space");
}

const paddingAxisGroups = [...physicalAxisPaddingRichGroups, ...logicalAxisPaddingRichGroups];
const paddingPhysicalGroups = paddingClassGroups(physicalPaddingGroups);
const paddingLogicalInlineGroups = paddingClassGroups(logicalInlinePaddingGroups);
const paddingLogicalBlockGroups = paddingClassGroups(logicalBlockPaddingGroups);
const paddingReferenceGroups = [...allSidesPaddingGroups, ...paddingAxisGroups, ...paddingPhysicalGroups, ...paddingLogicalInlineGroups, ...paddingLogicalBlockGroups];
const paddingSupportedFormValues = [...paddingNumericScaleValues, ...paddingAbsoluteLengthValues, ...paddingFontRelativeLengthValues, ...paddingViewportLengthValues, ...paddingContainerLengthValues, ...paddingVariableAndArbitraryValues] as const;
const paddingReferenceNote = "Complete list of theme spacing tokens, supported TeaCSS forms, directional prefixes, and global keywords. Open when you need the full generated surface.";

function PaddingTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: [],
      sections: paddingReferenceSectionsForValues(paddingReferenceGroups, paddingThemeScaleValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: paddingReferenceSectionsForValues(paddingReferenceGroups, paddingSupportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: spacingGlobalSections(paddingReferenceGroups),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="padding" groupDataAttribute="data-family" />;
}

const marginAxisGroups: RuleTokenGroup[] = [
  {
    title: "mx",
    rows: remapMarginPairRows("mx", ["margin-left", "margin-right"]),
  },
  {
    title: "my",
    rows: remapMarginPairRows("my", ["margin-top", "margin-bottom"]),
  },
  {
    title: "margin-inline",
    rows: remapMarginRows("margin-inline", "margin-inline"),
  },
  {
    title: "margin-block",
    rows: remapMarginRows("margin-block", "margin-block"),
  },
];
const marginPhysicalGroups = marginClassGroups(physicalMarginGroups);
const marginLogicalInlineGroups = marginClassGroups(logicalInlineMarginGroups);
const marginLogicalBlockGroups = marginClassGroups(logicalBlockMarginGroups);
const marginReferenceGroups = [...allSidesMarginGroups, ...marginAxisGroups, ...marginPhysicalGroups, ...marginLogicalInlineGroups, ...marginLogicalBlockGroups];
const marginSupportedFormValues = [...marginNumericScaleValues, ...marginAbsoluteLengthValues, ...marginFontRelativeLengthValues, ...marginViewportLengthValues, ...marginContainerLengthValues, ...marginNegativeValues, ...marginVariableAndArbitraryValues] as const;
const marginReferenceNote = "Complete list of theme spacing tokens, margin CSS keywords, supported TeaCSS forms, directional prefixes, and global keywords. Open when you need the full generated surface.";

function MarginTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      preview: <PaddingReferencePreview labels={["m:1x", "mx:1x", "mt:1x", "..."]} />,
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginThemeScaleValues),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      preview: <PaddingReferencePreview labels={["auto"]} />,
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginCssKeywordValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      preview: <PaddingReferencePreview labels={["m:0", "m:-1x", "mx:*", "mt:*", "$value", "[...]"]} />,
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginSupportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      preview: <PaddingReferencePreview labels={["inherit", "initial", "unset"]} />,
      rows: [],
      sections: spacingGlobalSections(marginReferenceGroups),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="margin" groupDataAttribute="data-family" />;
}

const spaceReferenceNote = "Complete list of child-spacing scale tokens and reverse forms for physical x/y axes and logical inline/block axes. Open when you need the full generated surface.";

function SpaceTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      preview: <PaddingReferencePreview labels={["space-x:1x", "...", "space-x:9x"]} />,
      rows: spaceReferenceRows(tokenGroupsByTokenValue([spaceXGroups[0], spaceYGroups[0], spaceInlineGroups[0], spaceBlockGroups[0]], spaceThemeScaleValues)),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      preview: <PaddingReferencePreview labels={["$value", "[2px]", "reverse"]} />,
      rows: spaceReferenceRows(tokenGroupsByTokenValue([spaceXGroups[0], spaceYGroups[0], spaceInlineGroups[0], spaceBlockGroups[0]], spaceSupportedFormValues)),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="space" groupDataAttribute="data-family" />;
}

export function PaddingDemo() {
  return (
    <DemoCanvasWithReference
      title="padding"
      intro="Padding is the space inside an element, between its content and border. Use `p:*` for all sides, physical axis and edge prefixes for physical directions, and full logical property tokens when layout should follow writing direction. CSS padding cannot be negative; use margin for outside spacing."
      examplesNote="Each example focuses on one padding authoring form: all sides, physical axis shorthands, physical edges, logical edges, and supported value forms."
      reference={<PaddingTokenReference />}
      referenceNote={paddingReferenceNote}
    >
      <PaddingExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function MarginDemo() {
  return (
    <DemoCanvasWithReference
      title="margin"
      intro="Margin creates outside space around an element. Use `m:*` for all sides, physical axis and edge prefixes for physical directions, and full logical property tokens when layout should follow writing direction. Margin also supports `auto` and negative values on the value side."
      examplesNote="Each example focuses on one margin authoring form: all sides, physical axis shorthands, physical edges, logical edges, and supported value forms."
      reference={<MarginTokenReference />}
      referenceNote={marginReferenceNote}
    >
      <MarginExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function SpaceDemo() {
  return (
    <DemoCanvasWithReference
      title="space"
      intro="Spacing inserted between children via physical `space-x:` / `space-y:` utilities or logical `space-inline:` / `space-block:` utilities."
      examplesNote="Each example shows one child-spacing axis, including the reverse form used with reversed flex directions."
      reference={<SpaceTokenReference />}
      referenceNote={spaceReferenceNote}
    >
      <SpacingExamplesSection
        css={spaceExamplesCss}
        groups={[
          spacingExample(
            "space-y:",
            "Physical vertical spacing inserted between stacked children. Larger values create larger spaces, and reverse moves the spacing to the opposite side for reversed columns.",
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
              <div className="space-y:4x space-y:reverse" style={{ ...frame, display: "flex", flexDirection: "column-reverse" }}>
                <div style={inner}>one</div>
                <div style={inner}>two</div>
                <div style={inner}>three</div>
              </div>
            </div>,
          ),
          spacingExample(
            "space-x:",
            "Physical horizontal spacing inserted between inline children. Use reverse with a reversed row direction so the visible gap stays between siblings.",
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
              <div className="space-x:4x space-x:reverse" style={{ ...frame, display: "flex", flexDirection: "row-reverse" }}>
                <div style={inner}>one</div>
                <div style={inner}>two</div>
                <div style={inner}>three</div>
              </div>
            </div>,
          ),
          spacingExample(
            "space-inline:",
            "Logical inline spacing follows writing direction while keeping the same authored token.",
            <div style={{ display: "grid", gap: 8 }}>
              <div dir="ltr" className="space-inline:4x" style={{ ...frame, display: "flex" }}>
                <div style={inner}>one</div>
                <div style={inner}>two</div>
                <div style={inner}>three</div>
              </div>
              <div dir="rtl" className="space-inline:4x" style={{ ...frame, display: "flex" }}>
                <div style={inner}>one</div>
                <div style={inner}>two</div>
                <div style={inner}>three</div>
              </div>
            </div>,
          ),
          spacingExample(
            "space-block:",
            "Logical block spacing follows the element writing mode.",
            <div className="space-block:4x" style={{ ...frame, display: "flex", flexDirection: "column", writingMode: "vertical-rl" }}>
              <div style={inner}>one</div>
              <div style={inner}>two</div>
              <div style={inner}>three</div>
            </div>,
          ),
        ]}
        listAttribute="data-space-example-list"
        rowAttribute="data-space-example-row"
        sampleAttribute="data-space-example-samples"
        sampleLayoutAttribute="data-space-example-sample-layout"
      />
    </DemoCanvasWithReference>
  );
}
