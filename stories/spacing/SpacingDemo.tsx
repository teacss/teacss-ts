import { Fragment, type ReactNode } from "react";
import { type CssWideKeyword, cssWideKeywordGuidance, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleLabelClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { PositioningCanvas } from "../_shared/PositioningGuidance";
import { type RuleGuidanceRow, type RuleReferenceGroup, type RuleReferenceSubgroup, type RuleTokenGroup, type RuleTokenRow, ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { type StandardGeneratedExampleGroup, standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { tokenGroupsByTokenValue, tokenValueFromClassName } from "../_shared/tokenReferenceRows";

const innerClassName = "bg-color:[#0f766e] text-color:white p-y:1x p-x:2x";
const previewSurfaceClassName = `${ruleFrameClassName} p:[14px] overflow:auto`;
const previewRowClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:start min-w:0 max-w:full";
const paddingTargetClassName = `${ruleFrameClassName} d:inline-block min-w:[92px] box-sizing:border-box`;
const paddingScaleTargetClassName = `${ruleFrameClassName} d:inline-block min-w:[92px] box-sizing:content-box`;
const verticalPaddingTargetClassName = `${paddingTargetClassName} writing-mode:vertical-rl`;
const paddingContentClassName = `${innerClassName} d:block min-w:[54px] min-h:[28px] font-family:mono font-size:[12px] line-height:[28px] text-align:center white-space:nowrap`;
const directionLabelClassName = "m-t:0 m-x:0 m-b:[6px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] font-family:mono font-size:[12px]";
const spacingSampleClassName = "d:grid gap:[6px] flex:[1_1_190px] min-w:0 max-w:full";
const spacingSampleLabelClassName = `${demoSampleLabelClassName} overflow-wrap:anywhere word-break:break-word`;
const paddingSampleFrameClassName = `${previewSurfaceClassName} min-h:[76px] d:grid align-items:center justify-items:start`;
const marginSampleFrameClassName = `${ruleFrameClassName} p:[14px] min-h:[84px] overflow:hidden d:block`;
const marginSampleTargetClassName = `${innerClassName} min-h:[32px] box-sizing:border-box d:flex align-items:center justify-content:center font-family:mono font-size:[12px] line-height:[1.2] white-space:nowrap`;
const wrappingSamplesClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:start min-w:0 max-w:full";
const fourColumnSamplesClassName = "d:grid grid-columns:[repeat(4,minmax(0,1fr))] grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))]@max-[760px] gap:2x min-w:0 max-w:full";
const containedSamplesClassName = "min-w:0 max-w:full";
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
  { title: "p-t", prefix: "p-t", property: "padding-top" },
  { title: "p-r", prefix: "p-r", property: "padding-right" },
  { title: "p-b", prefix: "p-b", property: "padding-bottom" },
  { title: "p-l", prefix: "p-l", property: "padding-left" },
] as const;
const logicalInlinePaddingGroups = [
  { title: "p-s", prefix: "p-s", property: "padding-inline-start" },
  { title: "p-e", prefix: "p-e", property: "padding-inline-end" },
] as const;
const logicalBlockPaddingGroups = [
  { title: "p-u", prefix: "p-u", property: "padding-block-start" },
  { title: "p-n", prefix: "p-n", property: "padding-block-end" },
] as const;
const physicalMarginGroups = [
  { title: "m-t", prefix: "m-t", property: "margin-top" },
  { title: "m-r", prefix: "m-r", property: "margin-right" },
  { title: "m-b", prefix: "m-b", property: "margin-bottom" },
  { title: "m-l", prefix: "m-l", property: "margin-left" },
] as const;
const logicalInlineMarginGroups = [
  { title: "m-s", prefix: "m-s", property: "margin-inline-start" },
  { title: "m-e", prefix: "m-e", property: "margin-inline-end" },
] as const;
const logicalBlockMarginGroups = [
  { title: "m-u", prefix: "m-u", property: "margin-block-start" },
  { title: "m-n", prefix: "m-n", property: "margin-block-end" },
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

function remapPaddingPairRows(prefix: string, properties: readonly [string, string]): RuleTokenRow[] {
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
    title: "p-x",
    rows: remapPaddingPairRows("p-x", ["padding-left", "padding-right"]),
  },
  {
    title: "p-y",
    rows: remapPaddingPairRows("p-y", ["padding-top", "padding-bottom"]),
  },
  {
    title: "p-a",
    rows: remapPaddingRows("p-a", "padding-inline"),
  },
  {
    title: "p-c",
    rows: remapPaddingRows("p-c", "padding-block"),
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

const spaceAxisProperties = {
  x: ["margin-left", "margin-right"],
  y: ["margin-top", "margin-bottom"],
  a: ["margin-inline-start", "margin-inline-end"],
  c: ["margin-block-start", "margin-block-end"],
} as const;

type SpaceAxis = keyof typeof spaceAxisProperties;

function spaceCss(axis: SpaceAxis, value: (typeof spaceThemeScaleValues)[number] | "$value" | "[2px]") {
  const spacing = spaceValueCss(value);
  const [startProperty, endProperty] = spaceAxisProperties[axis];

  return `--T-space-${axis}-reverse:0;${startProperty}: calc(${spacing} * var(--T-space-${axis}-reverse));${endProperty}: calc(${spacing} * calc(1 - var(--T-space-${axis}-reverse)));`;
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

const spaceAGroups: RuleTokenGroup[] = [
  {
    title: "space-a",
    rows: [...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-a:${value}`, css: spaceCss("a", value) })), { className: "space-a:$value", css: spaceCss("a", "$value") }, { className: "space-a:[2px]", css: spaceCss("a", "[2px]") }, { className: "space-a:reverse", css: "--T-space-a-reverse:1;" }],
  },
];

const spaceCGroups: RuleTokenGroup[] = [
  {
    title: "space-c",
    rows: [...spaceThemeScaleValues.map((value): RuleTokenRow => ({ className: `space-c:${value}`, css: spaceCss("c", value) })), { className: "space-c:$value", css: spaceCss("c", "$value") }, { className: "space-c:[2px]", css: spaceCss("c", "[2px]") }, { className: "space-c:reverse", css: "--T-space-c-reverse:1;" }],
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

function remapMarginPairRows(prefix: string, properties: readonly [string, string]): RuleTokenRow[] {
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

function PaddingSample({ className, id, children, targetClassName = paddingScaleTargetClassName }: { className: string; id?: string; children?: ReactNode; targetClassName?: string }) {
  return (
    <div className={spacingSampleClassName} data-sample-id={id}>
      <p className={spacingSampleLabelClassName}>
        <PaddingToken className={className} />
      </p>
      <div className={paddingSampleFrameClassName}>
        <div className={`${className} ${targetClassName}`} data-padding-sample={className}>
          <span className={paddingContentClassName}>{children ?? className}</span>
        </div>
      </div>
    </div>
  );
}

function PaddingScenario({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={spacingSampleClassName}>
      <p className={directionLabelClassName}>{label}</p>
      <div className={paddingSampleFrameClassName}>{children}</div>
    </div>
  );
}

type SpacingExampleGroup = CoreExampleGroup<ReactNode> & {
  sampleLayout?: "four";
};

function spacingExample(title: ReactNode, note: ReactNode, sample: ReactNode, sampleLayout?: "four"): SpacingExampleGroup {
  return { title, note, sampleLayout, samples: [sample] };
}

function SpacingExamplesSection({
  groups,
  listAttribute,
  rowAttribute,
  sampleAttribute,
  sampleLayoutAttribute,
  defaultSamplesClassName,
}: {
  groups: readonly SpacingExampleGroup[];
  listAttribute: `data-${string}`;
  rowAttribute: `data-${string}`;
  sampleAttribute: `data-${string}`;
  sampleLayoutAttribute: `data-${string}`;
  defaultSamplesClassName: string;
}) {
  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute={listAttribute}
      renderSamples={(group) => {
        const sampleAttributes = {
          [sampleAttribute]: "",
          ...(group.sampleLayout ? { [sampleLayoutAttribute]: group.sampleLayout } : {}),
        };
        const samplesClassName = group.sampleLayout === "four" ? fourColumnSamplesClassName : defaultSamplesClassName;

        return (
          <div {...sampleAttributes} className={samplesClassName}>
            {group.samples.map((sample, index) => (
              <Fragment key={index}>{sample}</Fragment>
            ))}
          </div>
        );
      }}
      rowAttribute={rowAttribute}
    />
  );
}

const insetSamplesClassName = wrappingSamplesClassName;
const insetSampleClassName = "d:grid gap:[6px] flex:[1_1_220px] min-w:0 max-w:full";
const insetSampleLabelClassName = "m:0 d:flex flex-wrap:wrap gap:1x align-items:center font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const insetSurfaceClassName = `${ruleFrameClassName} position:relative min-h:[112px] p:3x overflow:hidden box-sizing:border-box`;
const insetTargetClassName = "bg-color:[#0f766e] text-color:white p-y:[6px] p-x:[10px] min-w:[78px] min-h:[30px] box-sizing:border-box d:grid place-items:center font-family:mono font-size:[12px] line-height:[1.2] text-align:center white-space:nowrap";

function InsetToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function InsetTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p className={insetSampleLabelClassName}>
      {tokens.map((token) => (
        <InsetToken key={token} className={token} />
      ))}
    </p>
  );
}

function InsetBoxSample({ className, dir, label = className, targetClassName = "", surfaceClassName = "", tokens = [className] }: { className: string; dir?: "ltr" | "rtl"; label?: ReactNode; targetClassName?: string; surfaceClassName?: string; tokens?: readonly string[] }) {
  return (
    <div className={insetSampleClassName}>
      <InsetTokenRow tokens={tokens} />
      <div dir={dir} className={`${insetSurfaceClassName}${surfaceClassName ? ` ${surfaceClassName}` : ""}`}>
        <span className={`position:absolute ${className} ${insetTargetClassName}${targetClassName ? ` ${targetClassName}` : ""}`} data-inset-sample={className}>
          {label}
        </span>
      </div>
    </div>
  );
}

const insetExtraReferenceRows = [
  standardGeneratedReferenceRow("i-t:1/2", "top:50%;", "Offsets the physical top edge by half of the containing block."),
  standardGeneratedReferenceRow("i-t:[10px]", "top:10px;", "Uses bracket syntax for an exact top offset."),
  standardGeneratedReferenceRow("i-t:$gap", "top:var(--gap);", "Reads the physical top offset from a CSS variable."),
];

const insetExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "All sides",
    note: "i:* pins every edge of an absolutely positioned child inside its positioned parent.",
    samples: [
      {
        key: "inset-all-sides",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i:4x" label="i:4x" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Axis shorthands",
    note: "i-x:* writes physical left and right offsets. i-y:* writes physical top and bottom offsets. i-a:* and i-c:* write logical inline and block offsets.",
    samples: [
      {
        key: "inset-axis",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i-x:4x" label="i-x:4x" targetClassName="i-t:[34px] h:[30px]" />
            <InsetBoxSample className="i-y:4x" label="i-y:4x" targetClassName="i-l:[64px] w:[94px]" />
            <InsetBoxSample className="i-a:4x" label="i-a:4x" targetClassName="i-t:[34px] h:[30px]" />
            <InsetBoxSample className="i-c:4x" label="i-c:4x" targetClassName="i-l:[64px] w:[94px]" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Physical edges",
    note: "i-t, i-r, i-b, and i-l target one physical side directly.",
    samples: [
      {
        key: "inset-physical",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i-t:2x" label="i-t:2x" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-r:2x" label="i-r:2x" targetClassName="i-t:[34px]" />
            <InsetBoxSample className="i-b:2x" label="i-b:2x" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-l:2x" label="i-l:2x" targetClassName="i-t:[34px]" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical inline edges",
    note: "i-s:* and i-e:* write logical inline offsets. Compare LTR and RTL: inline start and end swap physical sides without changing the utility.",
    samples: [
      {
        key: "inset-logical-edges",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i-s:2x" dir="ltr" label={<span dir="ltr">dir=ltr</span>} targetClassName="i-t:[34px]" />
            <InsetBoxSample className="i-s:2x" dir="rtl" label={<span dir="ltr">dir=rtl</span>} targetClassName="i-t:[34px]" />
            <InsetBoxSample className="i-e:2x" dir="ltr" label={<span dir="ltr">dir=ltr</span>} targetClassName="i-t:[34px]" />
            <InsetBoxSample className="i-e:2x" dir="rtl" label={<span dir="ltr">dir=rtl</span>} targetClassName="i-t:[34px]" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical block edges",
    note: "i-u:* and i-n:* target logical block start and end. In vertical-rl, those sides move from top/bottom to right/left.",
    samples: [
      {
        key: "inset-logical-block-edges",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i-u:2x" label="horizontal-tb" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-n:2x" label="horizontal-tb" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-u:2x" label={<span className="writing-mode:horizontal-tb">vertical-rl</span>} surfaceClassName="writing-mode:vertical-rl" targetClassName="i-t:[20px]" />
            <InsetBoxSample className="i-n:2x" label={<span className="writing-mode:horizontal-tb">vertical-rl</span>} surfaceClassName="writing-mode:vertical-rl" targetClassName="i-t:[20px]" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Supported value forms",
    note: "Inset offsets accept auto, fractions, negative spacing, bracket values, and CSS variables.",
    samples: [
      {
        key: "inset-supported-forms",
        node: (
          <div className={insetSamplesClassName}>
            <InsetBoxSample className="i-t:auto" label="i-t:auto" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-t:1/2" label="i-t:1/2" targetClassName="i-l:[20px] translate-y:[-50%]" />
            <InsetBoxSample className="i-t:-2x" label="i-t:-2x" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-t:[10px]" label="i-t:[10px]" targetClassName="i-l:[20px]" />
            <InsetBoxSample className="i-t:$gap" label="i-t:$gap" surfaceClassName="$gap:22px" targetClassName="i-l:[20px]" />
          </div>
        ),
      },
    ],
  },
];

export function InsetDemo() {
  return (
    <PositioningCanvas
      title="inset"
      intro="Offsets positioned elements with the spacing axis model: all edges, physical pairs, logical axes, logical edges, or physical edges."
      property="inset"
      label="i: / i-x: / i-y: / i-a: / i-c: / i-s: / i-e: / i-u: / i-n: / i-t: / i-r: / i-b: / i-l:"
      note="Inset utilities live in the spacing family because their values are distances. They affect positioned elements; i-x/i-y are physical pairs, i-a/i-c are logical axes, i-s/i-e/i-u/i-n are logical edges, and i-t/i-r/i-b/i-l are physical edges."
      exampleGroups={insetExampleGroups}
      extraReferenceRows={insetExtraReferenceRows}
    />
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
      "Axis pairs",
      "p-x:* targets physical left and right. p-y:* targets physical top and bottom. p-a:* and p-c:* target logical inline and block axes.",
      <>
        <PaddingSample className="p-x:4x" id="axis-inline" />
        <PaddingSample className="p-y:4x" id="axis-block" />
        <PaddingSample className="p-a:4x" id="axis-logical-inline" />
        <PaddingSample className="p-c:4x" id="axis-logical-block" />
      </>,
      "four",
    ),
    spacingExample(
      "Physical edges",
      "p-t, p-r, p-b, and p-l target top, right, bottom, and left directly when physical sides are the clearest authoring form.",
      <>
        <PaddingSample className="p-t:6x" id="physical-top" />
        <PaddingSample className="p-r:6x" id="physical-right" />
        <PaddingSample className="p-b:6x" id="physical-bottom" />
        <PaddingSample className="p-l:6x" id="physical-left" />
      </>,
      "four",
    ),
  ];

  return (
    <SpacingExamplesSection
      defaultSamplesClassName={wrappingSamplesClassName}
      groups={[
        ...groups,
        spacingExample(
          "Logical inline edges",
          "p-s:* and p-e:* follow inline start/end, so the same class responds to the element direction instead of hard-coding left or right.",
          <>
            <PaddingScenario label="dir=ltr">
              <div dir="ltr" className={previewRowClassName}>
                <div className={`p-s:8x ${paddingTargetClassName}`} data-padding-sample="p-s:8x">
                  <span className={paddingContentClassName}>p-s:8x</span>
                </div>
                <div className={`p-e:8x ${paddingTargetClassName}`} data-padding-sample="p-e:8x">
                  <span className={paddingContentClassName}>p-e:8x</span>
                </div>
              </div>
            </PaddingScenario>
            <PaddingScenario label="dir=rtl">
              <div dir="rtl" className={previewRowClassName}>
                <div className={`p-s:8x ${paddingTargetClassName}`} data-padding-sample="p-s:8x">
                  <span className={paddingContentClassName}>p-s:8x</span>
                </div>
                <div className={`p-e:8x ${paddingTargetClassName}`} data-padding-sample="p-e:8x">
                  <span className={paddingContentClassName}>p-e:8x</span>
                </div>
              </div>
            </PaddingScenario>
          </>,
        ),
        spacingExample(
          "Logical block edges",
          "p-u:* and p-n:* follow block start/end. They become especially useful when writing-mode changes.",
          <>
            <PaddingScenario label="writing-mode=horizontal-tb">
              <div className={previewRowClassName}>
                <div className={`p-u:8x ${paddingTargetClassName}`} data-padding-sample="p-u:8x">
                  <span className={paddingContentClassName}>p-u:8x</span>
                </div>
                <div className={`p-n:8x ${paddingTargetClassName}`} data-padding-sample="p-n:8x">
                  <span className={paddingContentClassName}>p-n:8x</span>
                </div>
              </div>
            </PaddingScenario>
            <PaddingScenario label="writing-mode=vertical-rl">
              <div className={previewRowClassName}>
                <div className={`p-u:8x ${verticalPaddingTargetClassName}`} data-padding-sample="p-u:8x">
                  <span className={paddingContentClassName}>p-u:8x</span>
                </div>
                <div className={`p-n:8x ${verticalPaddingTargetClassName}`} data-padding-sample="p-n:8x">
                  <span className={paddingContentClassName}>p-n:8x</span>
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

function MarginSample({ className, id, children, targetClassName = "w:[96px]" }: { className: string; id?: string; children?: ReactNode; targetClassName?: string }) {
  return (
    <div className={spacingSampleClassName} data-sample-id={id}>
      <p className={spacingSampleLabelClassName}>
        <MarginToken className={className} />
      </p>
      <div className={marginSampleFrameClassName}>
        <div className={`${className} ${targetClassName} ${marginSampleTargetClassName}`} data-margin-sample={className}>
          {children ?? className}
        </div>
      </div>
    </div>
  );
}

function MarginScenario({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={spacingSampleClassName}>
      <p className={directionLabelClassName}>{label}</p>
      <div className={marginSampleFrameClassName}>{children}</div>
    </div>
  );
}

function MarginExamplesSection() {
  return (
    <SpacingExamplesSection
      defaultSamplesClassName={wrappingSamplesClassName}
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
          "Axis pairs",
          "m-x:* targets physical left and right. m-y:* targets physical top and bottom. m-a:* and m-c:* target logical inline and block axes.",
          <>
            <MarginSample className="m-x:auto" id="axis-inline-auto" targetClassName="w:[120px]" />
            <MarginSample className="m-y:6x" id="axis-block" />
            <MarginSample className="m-a:auto" id="axis-logical-inline-auto" targetClassName="w:[120px]" />
            <MarginSample className="m-c:6x" id="axis-logical-block" />
          </>,
          "four",
        ),
        spacingExample(
          "Physical edges",
          "m-t, m-r, m-b, and m-l target top, right, bottom, and left directly when physical sides are the clearest authoring form.",
          <>
            <MarginSample className="m-t:6x" id="physical-top" />
            <MarginSample className="m-r:6x" id="physical-right" />
            <MarginSample className="m-b:6x" id="physical-bottom" />
            <MarginSample className="m-l:6x" id="physical-left" />
          </>,
          "four",
        ),
        spacingExample(
          "Logical inline edges",
          "m-s:* and m-e:* follow inline start/end, so the same class responds to text direction instead of hard-coding left or right.",
          <>
            <MarginScenario label="dir=ltr">
              <div dir="ltr" className={previewRowClassName}>
                <div className={`m-s:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-s:6x">
                  m-s:6x
                </div>
                <div className={`m-e:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-e:6x">
                  m-e:6x
                </div>
              </div>
            </MarginScenario>
            <MarginScenario label="dir=rtl">
              <div dir="rtl" className={previewRowClassName}>
                <div className={`m-s:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-s:6x">
                  m-s:6x
                </div>
                <div className={`m-e:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-e:6x">
                  m-e:6x
                </div>
              </div>
            </MarginScenario>
          </>,
        ),
        spacingExample(
          "Logical block edges",
          "m-u:* and m-n:* follow block start/end. They become useful when writing-mode changes.",
          <>
            <MarginScenario label="writing-mode=horizontal-tb">
              <div className={previewRowClassName}>
                <div className={`m-u:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-u:6x">
                  m-u:6x
                </div>
                <div className={`m-n:6x w:[96px] ${marginSampleTargetClassName}`} data-margin-sample="m-n:6x">
                  m-n:6x
                </div>
              </div>
            </MarginScenario>
            <MarginScenario label="writing-mode=vertical-rl">
              <div className={previewRowClassName}>
                <div className={`m-u:6x w:[96px] ${marginSampleTargetClassName} writing-mode:vertical-rl`} data-margin-sample="m-u:6x">
                  m-u:6x
                </div>
                <div className={`m-n:6x w:[96px] ${marginSampleTargetClassName} writing-mode:vertical-rl`} data-margin-sample="m-n:6x">
                  m-n:6x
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
            <MarginSample className="m:auto" id="form-auto" targetClassName="w:[120px]" />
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

function cssPropertyFromGroup(group: RuleTokenGroup) {
  const firstCss = group.rows[0]?.css;
  if (!firstCss) return group.title;

  const properties = [...firstCss.matchAll(/(?:^|;)([a-z-]+):/g)].map((match) => match[1]);
  return properties.length > 0 ? properties.join(" + ") : group.title;
}

function spacingValueGuidance(value: string, target: string, kind: "padding" | "margin" | "space") {
  const important = value.endsWith("!");
  const raw = important ? value.slice(0, -1) : value;
  const emphasis = important ? " The ! marker makes the spacing override normal declarations." : "";

  if (kind === "space") {
    const axis = target.endsWith("-x") ? "physical x axis" : target.endsWith("-y") ? "physical y axis" : target.endsWith("-a") ? "logical inline axis" : "logical block axis";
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
  return groups.map((group) => {
    const property = cssPropertyFromGroup(group);

    return {
      title: property,
      dataValue: group.title,
      rows: group.rows.map((row) => ({
        className: row.className,
        css: row.css,
        guidance: spacingValueGuidance(tokenValueFromClassName(row.className), property, kind),
      })),
    };
  });
}

function spacingGlobalSections(groups: readonly RuleTokenGroup[]): RuleReferenceSubgroup[] {
  return groups.map((group) => {
    const prefix = group.rows[0]?.className.split(":")[0];
    const property = cssPropertyFromGroup(group);

    return {
      title: property,
      dataValue: group.title,
      rows: prefix
        ? cssWideKeywords.map((keyword: CssWideKeyword) => ({
            className: `${prefix}:${keyword}`,
            css: `${property}:${keyword};`,
            guidance: cssWideKeywordGuidance(readableTarget(property), keyword),
          }))
        : [],
    };
  });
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

const paddingAxisGroups = physicalAxisPaddingRichGroups;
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
    title: "m-x",
    rows: remapMarginPairRows("m-x", ["margin-left", "margin-right"]),
  },
  {
    title: "m-y",
    rows: remapMarginPairRows("m-y", ["margin-top", "margin-bottom"]),
  },
  {
    title: "m-a",
    rows: remapMarginRows("m-a", "margin-inline"),
  },
  {
    title: "m-c",
    rows: remapMarginRows("m-c", "margin-block"),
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
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginThemeScaleValues),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginCssKeywordValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: marginReferenceSectionsForValues(marginReferenceGroups, marginSupportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: spacingGlobalSections(marginReferenceGroups),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="margin" groupDataAttribute="data-family" />;
}

const spaceReferenceNote = "Complete list of child-spacing scale tokens and reverse forms for physical x/y pairs and logical a/c axes. Open when you need the full generated surface.";

function SpaceTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: spaceReferenceRows(tokenGroupsByTokenValue([spaceXGroups[0], spaceYGroups[0], spaceAGroups[0], spaceCGroups[0]], spaceThemeScaleValues)),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: spaceReferenceRows(tokenGroupsByTokenValue([spaceXGroups[0], spaceYGroups[0], spaceAGroups[0], spaceCGroups[0]], spaceSupportedFormValues)),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="space" groupDataAttribute="data-family" />;
}

export function PaddingDemo() {
  return (
    <DemoCanvasWithReference
      title="padding"
      intro="Padding is the space inside an element, between its content and border. Use `p:*` for all sides, `p-x:*` / `p-y:*` for physical pairs, `p-a:*` / `p-c:*` for logical axes, `p-s:*` / `p-e:*` / `p-u:*` / `p-n:*` for logical edges, and `p-t:*` / `p-r:*` / `p-b:*` / `p-l:*` for physical edges. CSS padding cannot be negative; use margin for outside spacing."
      examplesNote="Each example focuses on one padding authoring form: all sides, physical pairs, logical axes, physical edges, logical edges, and supported value forms."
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
      intro="Margin creates outside space around an element. Use `m:*` for all sides, `m-x:*` / `m-y:*` for physical pairs, `m-a:*` / `m-c:*` for logical axes, `m-s:*` / `m-e:*` / `m-u:*` / `m-n:*` for logical edges, and `m-t:*` / `m-r:*` / `m-b:*` / `m-l:*` for physical edges. Margin also supports `auto` and negative values on the value side."
      examplesNote="Each example focuses on one margin authoring form: all sides, physical pairs, logical axes, physical edges, logical edges, and supported value forms."
      reference={<MarginTokenReference />}
      referenceNote={marginReferenceNote}
    >
      <MarginExamplesSection />
    </DemoCanvasWithReference>
  );
}

const childSpacingSamplesClassName = "d:flex flex-wrap:wrap gap:3x align-items:start min-w:0 max-w:full";
const childSpacingSampleClassName = "flex:[1_1_220px] min-w:0 max-w:full";
const childSpacingSurfaceClassName = `${ruleFrameClassName} box-sizing:border-box min-w:0 max-w:full overflow:auto`;

function ChildSpacingSample({ className, layoutClassName = "" }: { className: string; layoutClassName?: string }) {
  return (
    <LabeledSample label={<TokenLabel>{className}</TokenLabel>} className={childSpacingSampleClassName}>
      <div className={`${className} ${childSpacingSurfaceClassName}${layoutClassName ? ` ${layoutClassName}` : ""}`} data-space-sample={className}>
        <div className={innerClassName}>
          <span className="d:block writing-mode:horizontal-tb">one</span>
        </div>
        <div className={innerClassName}>
          <span className="d:block writing-mode:horizontal-tb">two</span>
        </div>
        <div className={innerClassName}>
          <span className="d:block writing-mode:horizontal-tb">three</span>
        </div>
      </div>
    </LabeledSample>
  );
}

export function SpaceDemo() {
  return (
    <DemoCanvasWithReference
      title="space"
      intro="Spacing inserted between children via physical `space-x:` / `space-y:` pairs or logical `space-a:` / `space-c:` axes."
      examplesNote="Each example shows one child-spacing axis, including the reverse form used with reversed flex directions."
      reference={<SpaceTokenReference />}
      referenceNote={spaceReferenceNote}
    >
      <SpacingExamplesSection
        defaultSamplesClassName={containedSamplesClassName}
        groups={[
          spacingExample(
            "space-y:",
            "Physical y-axis spacing inserted between stacked children. Larger values create larger spaces, and reverse moves the spacing to the opposite side for reversed columns.",
            <div className={childSpacingSamplesClassName}>
              <ChildSpacingSample className="space-y:2x" />
              <ChildSpacingSample className="space-y:6x" />
              <ChildSpacingSample className="space-y:4x space-y:reverse" layoutClassName="d:flex flex-direction:column-reverse" />
            </div>,
          ),
          spacingExample(
            "space-x:",
            "Physical x-axis spacing inserted between inline children. Use reverse with a reversed row direction so the visible gap stays between siblings.",
            <div className={childSpacingSamplesClassName}>
              <ChildSpacingSample className="space-x:2x" layoutClassName="d:flex" />
              <ChildSpacingSample className="space-x:6x" layoutClassName="d:flex" />
              <ChildSpacingSample className="space-x:4x space-x:reverse" layoutClassName="d:flex flex-direction:row-reverse" />
            </div>,
          ),
          spacingExample(
            "space-a:",
            "Logical inline-axis spacing follows writing mode. The vertical-rl reverse sample turns the inline axis vertical, rather than repeating the physical x-axis example.",
            <div className={childSpacingSamplesClassName}>
              <ChildSpacingSample className="space-a:2x" layoutClassName="d:flex" />
              <ChildSpacingSample className="space-a:4x space-a:reverse" layoutClassName="writing-mode:vertical-rl d:flex flex-direction:row-reverse min-h:[150px]" />
            </div>,
          ),
          spacingExample(
            "space-c:",
            "Logical block-axis spacing follows writing mode. The vertical-rl reverse sample moves the block axis horizontally and keeps spacing between reversed siblings.",
            <div className={childSpacingSamplesClassName}>
              <ChildSpacingSample className="space-c:2x" />
              <ChildSpacingSample className="space-c:4x space-c:reverse" layoutClassName="writing-mode:vertical-rl d:flex flex-direction:column-reverse min-h:[112px]" />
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
