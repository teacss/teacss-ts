import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { TokenLabel } from "../_shared/DemoPrimitives";
import { RuleExample, type RuleGuidanceRow, type RuleReferenceGroup, RuleReferenceSection, type RuleTokenGroup, type RuleTokenRow } from "../_shared/RuleTokenGallery";

const frame: CSSProperties = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const inner: CSSProperties = { background: "#0f766e", color: "#fff", padding: "4px 8px" };
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const previewSurface: CSSProperties = { ...frame, padding: 14, overflow: "auto" };
const previewRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const paddingTarget: CSSProperties = { ...frame, display: "inline-block", minWidth: 92, boxSizing: "border-box" };
const paddingScaleTarget: CSSProperties = { ...paddingTarget, boxSizing: "content-box" };
const verticalPaddingTarget: CSSProperties = { ...paddingTarget, writingMode: "vertical-rl" };
const paddingContent: CSSProperties = { display: "block", minWidth: 54, minHeight: 28, background: "#0f766e", color: "#fff", fontFamily: mono, fontSize: 12, lineHeight: "28px", textAlign: "center", whiteSpace: "nowrap" };
const directionLabel: CSSProperties = { margin: "0 0 6px", color: "color-mix(in oklab, currentColor 58%, transparent)", fontSize: 12, fontFamily: mono };
const paddingStack: CSSProperties = { display: "grid", gap: 18 };
const paddingExampleList: CSSProperties = { display: "grid", gap: 0 };
const paddingExampleInfo: CSSProperties = { display: "grid", alignContent: "start", gap: 5, minWidth: 0 };
const paddingExampleTitle: CSSProperties = { margin: 0, fontSize: 12.5, fontWeight: 650 };
const paddingExampleNote: CSSProperties = { margin: 0, color: muted, fontSize: 12.5, lineHeight: 1.5, maxWidth: "58ch" };
const paddingSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 190px", minWidth: 0 };
const paddingSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const paddingSampleFrame: CSSProperties = { ...previewSurface, minHeight: 76, display: "grid", alignItems: "center" };
const paddingReferencePreview: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3 };
const paddingReferencePreviewChip: CSSProperties = { fontFamily: mono, fontSize: 10.5, lineHeight: 1.3, color: "#fff", background: "#0f766e", padding: "1px 5px" };
const marginSampleFrame: CSSProperties = { ...previewSurface, minHeight: 84, overflow: "hidden", display: "block" };
const marginSampleTarget: CSSProperties = { ...inner, width: 96, minHeight: 32, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 12, lineHeight: 1.2, whiteSpace: "nowrap" };
const paddingExamplesCss = `
[data-padding-example-row] {
  display: grid;
  grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr);
  gap: 16px;
  align-items: start;
  padding: 14px 0;
  border-top: 1px dashed ${hairline};
}

[data-padding-example-row]:first-child {
  border-top: 0;
  padding-top: 0;
}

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
  [data-padding-example-row] {
    grid-template-columns: minmax(0, 1fr);
  }

  [data-padding-example-samples][data-padding-example-sample-layout="four"] {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}
`;
const marginExamplesCss = `
[data-margin-example-row] {
  display: grid;
  grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr);
  gap: 16px;
  align-items: start;
  padding: 14px 0;
  border-top: 1px dashed ${hairline};
}

[data-margin-example-row]:first-child {
  border-top: 0;
  padding-top: 0;
}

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
  [data-margin-example-row] {
    grid-template-columns: minmax(0, 1fr);
  }

  [data-margin-example-samples][data-margin-example-sample-layout="four"] {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}
`;
const paddingEdgeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "$value", "[2px]"] as const;
const marginValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "0", "auto", "-1x", "-4", "-0.5", "$value", "[2px]", "$x|2px"] as const;
const spaceValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const paddingThemeScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const paddingNumericScaleValues = ["0", "0.5", "1/2", "10"] as const;
const paddingAbsoluteLengthValues = ["10px", "10pt", "10pc", "10in", "10cm", "10mm", "10rpx"] as const;
const paddingFontRelativeLengthValues = ["10%", "10em", "10rem", "10ex", "10rex", "10ch", "10rch", "10cap", "10rcap", "10ic", "10ric", "10lh", "10rlh"] as const;
const paddingViewportLengthValues = ["10vw", "10vh", "10vi", "10vb", "10vmin", "10vmax", "10svw", "10svh", "10svi", "10svb", "10svmin", "10svmax", "10lvw", "10lvh", "10lvi", "10lvb", "10lvmin", "10lvmax", "10dvw", "10dvh", "10dvi", "10dvb", "10dvmin", "10dvmax"] as const;
const paddingContainerLengthValues = ["10cqw", "10cqh", "10cqi", "10cqb", "10cqmin", "10cqmax"] as const;
const paddingVariableAndArbitraryValues = ["[--my-var]", "[2px_4px]", "[calc(1rem_+_2px)]", "$value", "$x|2px", "4!"] as const;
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
  { title: "padding-inline-start", prefix: "px-start", property: "padding-inline-start" },
  { title: "padding-inline-end", prefix: "px-end", property: "padding-inline-end" },
] as const;
const logicalBlockPaddingGroups = [
  { title: "padding-block-start", prefix: "py-start", property: "padding-block-start" },
  { title: "padding-block-end", prefix: "py-end", property: "padding-block-end" },
] as const;
const physicalMarginGroups = [
  { title: "margin-top", prefix: "mt", property: "margin-top" },
  { title: "margin-right", prefix: "mr", property: "margin-right" },
  { title: "margin-bottom", prefix: "mb", property: "margin-bottom" },
  { title: "margin-left", prefix: "ml", property: "margin-left" },
] as const;
const logicalInlineMarginGroups = [
  { title: "margin-inline-start", prefix: "mx-start", property: "margin-inline-start" },
  { title: "margin-inline-end", prefix: "mx-end", property: "margin-inline-end" },
] as const;
const logicalBlockMarginGroups = [
  { title: "margin-block-start", prefix: "my-start", property: "margin-block-start" },
  { title: "margin-block-end", prefix: "my-end", property: "margin-block-end" },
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

function spaceCss(axis: "x" | "y", value: (typeof spaceValues)[number]) {
  const spacing = `var(--spacing-${value})`;
  if (axis === "x") return `--T-space-x-reverse:0;margin-inline-start: calc(${spacing} * var(--T-space-x-reverse));margin-inline-end: calc(${spacing} * calc(1 - var(--T-space-x-reverse)));`;
  return `--T-space-y-reverse:0;margin-block-start: calc(${spacing} * var(--T-space-y-reverse));margin-block-end: calc(${spacing} * calc(1 - var(--T-space-y-reverse)));`;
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

function remapMarginRows(prefix: string, property: string): RuleTokenRow[] {
  return allSidesMarginGroups[0].rows.map(({ className, css }) => ({
    className: `${prefix}:${className.slice(2)}`,
    css: css.replace(/^margin:/, `${property}:`),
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

function PaddingExampleRow({ title, note, children, sampleLayout }: { title: string; note: ReactNode; children: ReactNode; sampleLayout?: "four" }) {
  return (
    <article data-padding-example-row="">
      <div style={paddingExampleInfo}>
        <h4 style={paddingExampleTitle}>{title}</h4>
        <p style={paddingExampleNote}>{note}</p>
      </div>
      <div data-padding-example-samples="" data-padding-example-sample-layout={sampleLayout}>
        {children}
      </div>
    </article>
  );
}

function PaddingExamplesSection() {
  return (
    <section style={paddingStack} aria-label="Examples">
      <div style={paddingExampleList} data-padding-example-list="">
        <PaddingExampleRow title="All sides" note="p:* applies the same inside spacing on every side of the content box. Larger spacing tokens make the border box grow outward.">
          <PaddingSample className="p:2x" id="all-2x" />
          <PaddingSample className="p:4x" id="all-4x" />
          <PaddingSample className="p:8x" id="all-8x" />
        </PaddingExampleRow>

        <PaddingExampleRow title="Axis shorthands" note="px:* targets inline start and end together. py:* targets block start and end together.">
          <PaddingSample className="px:4x" id="axis-inline" />
          <PaddingSample className="py:4x" id="axis-block" />
        </PaddingExampleRow>

        <PaddingExampleRow title="Physical edges" note="pt, pr, pb, and pl target top, right, bottom, and left directly when physical sides are the clearest authoring form." sampleLayout="four">
          <PaddingSample className="pt:6x" id="physical-top" />
          <PaddingSample className="pr:6x" id="physical-right" />
          <PaddingSample className="pb:6x" id="physical-bottom" />
          <PaddingSample className="pl:6x" id="physical-left" />
        </PaddingExampleRow>

        <PaddingExampleRow title="Logical inline edges" note="px-start and px-end follow inline start/end, so the same class responds to the element direction instead of hard-coding left or right.">
          <PaddingScenario label="dir=ltr">
            <div dir="ltr" style={previewRow}>
              <div className="px-start:8x" style={paddingTarget}>
                <span style={paddingContent}>px-start:8x</span>
              </div>
              <div className="px-end:8x" style={paddingTarget}>
                <span style={paddingContent}>px-end:8x</span>
              </div>
            </div>
          </PaddingScenario>
          <PaddingScenario label="dir=rtl">
            <div dir="rtl" style={previewRow}>
              <div className="px-start:8x" style={paddingTarget}>
                <span style={paddingContent}>px-start:8x</span>
              </div>
              <div className="px-end:8x" style={paddingTarget}>
                <span style={paddingContent}>px-end:8x</span>
              </div>
            </div>
          </PaddingScenario>
        </PaddingExampleRow>

        <PaddingExampleRow title="Logical block edges" note="py-start and py-end follow block start/end. They become especially useful when writing-mode changes.">
          <PaddingScenario label="writing-mode=horizontal-tb">
            <div style={previewRow}>
              <div className="py-start:8x" style={paddingTarget}>
                <span style={paddingContent}>py-start:8x</span>
              </div>
              <div className="py-end:8x" style={paddingTarget}>
                <span style={paddingContent}>py-end:8x</span>
              </div>
            </div>
          </PaddingScenario>
          <PaddingScenario label="writing-mode=vertical-rl">
            <div style={previewRow}>
              <div className="py-start:8x" style={verticalPaddingTarget}>
                <span style={paddingContent}>py-start:8x</span>
              </div>
              <div className="py-end:8x" style={verticalPaddingTarget}>
                <span style={paddingContent}>py-end:8x</span>
              </div>
            </div>
          </PaddingScenario>
        </PaddingExampleRow>

        <PaddingExampleRow title="Supported value forms" note="Padding supports zero, exact CSS values, variables with fallbacks, and important declarations. Padding values stay non-negative." sampleLayout="four">
          <PaddingSample className="p:0" id="form-zero" />
          <PaddingSample className="p:[2px_4px]" id="form-arbitrary" />
          <PaddingSample className="p:$x|2px" id="form-variable" />
          <PaddingSample className="p:4!" id="form-important" />
        </PaddingExampleRow>
      </div>
      <style>{paddingExamplesCss}</style>
    </section>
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

function MarginExampleRow({ title, note, children, sampleLayout }: { title: string; note: ReactNode; children: ReactNode; sampleLayout?: "four" }) {
  return (
    <article data-margin-example-row="">
      <div style={paddingExampleInfo}>
        <h4 style={paddingExampleTitle}>{title}</h4>
        <p style={paddingExampleNote}>{note}</p>
      </div>
      <div data-margin-example-samples="" data-margin-example-sample-layout={sampleLayout}>
        {children}
      </div>
    </article>
  );
}

function MarginExamplesSection() {
  return (
    <section style={paddingStack} aria-label="Examples">
      <div style={paddingExampleList} data-margin-example-list="">
        <MarginExampleRow title="All sides" note="m:* creates outside spacing around the element. Use it when the space belongs outside the border box.">
          <MarginSample className="m:2x" id="all-2x" />
          <MarginSample className="m:4x" id="all-4x" />
          <MarginSample className="m:8x" id="all-8x" />
        </MarginExampleRow>

        <MarginExampleRow title="Axis shorthands" note="mx:* targets inline start and end together. my:* targets block start and end together, and mx:auto is useful for centering fixed-width boxes.">
          <MarginSample className="mx:auto" id="axis-inline-auto" targetStyle={{ ...marginSampleTarget, width: 120, textAlign: "center" }} />
          <MarginSample className="my:6x" id="axis-block" />
        </MarginExampleRow>

        <MarginExampleRow title="Physical edges" note="mt, mr, mb, and ml target top, right, bottom, and left directly when physical sides are the clearest authoring form." sampleLayout="four">
          <MarginSample className="mt:6x" id="physical-top" />
          <MarginSample className="mr:6x" id="physical-right" />
          <MarginSample className="mb:6x" id="physical-bottom" />
          <MarginSample className="ml:6x" id="physical-left" />
        </MarginExampleRow>

        <MarginExampleRow title="Logical inline edges" note="mx-start and mx-end follow inline start/end, so the same class responds to text direction instead of hard-coding left or right.">
          <MarginScenario label="dir=ltr">
            <div dir="ltr" style={previewRow}>
              <div className="mx-start:6x" style={marginSampleTarget}>
                mx-start:6x
              </div>
              <div className="mx-end:6x" style={marginSampleTarget}>
                mx-end:6x
              </div>
            </div>
          </MarginScenario>
          <MarginScenario label="dir=rtl">
            <div dir="rtl" style={previewRow}>
              <div className="mx-start:6x" style={marginSampleTarget}>
                mx-start:6x
              </div>
              <div className="mx-end:6x" style={marginSampleTarget}>
                mx-end:6x
              </div>
            </div>
          </MarginScenario>
        </MarginExampleRow>

        <MarginExampleRow title="Logical block edges" note="my-start and my-end follow block start/end. They become useful when writing-mode changes.">
          <MarginScenario label="writing-mode=horizontal-tb">
            <div style={previewRow}>
              <div className="my-start:6x" style={marginSampleTarget}>
                my-start:6x
              </div>
              <div className="my-end:6x" style={marginSampleTarget}>
                my-end:6x
              </div>
            </div>
          </MarginScenario>
          <MarginScenario label="writing-mode=vertical-rl">
            <div style={previewRow}>
              <div className="my-start:6x" style={{ ...marginSampleTarget, writingMode: "vertical-rl" }}>
                my-start:6x
              </div>
              <div className="my-end:6x" style={{ ...marginSampleTarget, writingMode: "vertical-rl" }}>
                my-end:6x
              </div>
            </div>
          </MarginScenario>
        </MarginExampleRow>

        <MarginExampleRow title="Supported value forms" note="Margin supports zero, auto, negative values, exact CSS values, and variables with fallbacks." sampleLayout="four">
          <MarginSample className="m:0" id="form-zero" />
          <MarginSample className="m:auto" id="form-auto" targetStyle={{ ...marginSampleTarget, width: 120, textAlign: "center" }} />
          <MarginSample className="m:-1x" id="form-negative" />
          <MarginSample className="m:$x|2px" id="form-variable" />
        </MarginExampleRow>
      </div>
      <style>{marginExamplesCss}</style>
    </section>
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

function PaddingReferencePreview({ labels }: { labels: readonly string[] }) {
  return (
    <div style={paddingReferencePreview}>
      {labels.map((label) => (
        <code key={label} style={paddingReferencePreviewChip}>
          {label}
        </code>
      ))}
    </div>
  );
}

function paddingReferenceRows(groups: readonly RuleTokenGroup[]) {
  return guidanceRowsForSpacingGroups(groups, "padding");
}

function paddingReferenceRowsForValues(groups: readonly RuleTokenGroup[], values: readonly string[]) {
  const valueSet = new Set(values);
  const scopedGroups = groups.map((group) => ({
    ...group,
    rows: group.rows.filter((row) => valueSet.has(tokenValue(row.className))),
  }));
  return paddingReferenceRows(scopedGroups);
}

function marginReferenceRows(groups: readonly RuleTokenGroup[]) {
  return guidanceRowsForSpacingGroups(groups, "margin");
}

function marginReferenceRowsForValues(groups: readonly RuleTokenGroup[], values: readonly string[]) {
  const valueSet = new Set(values);
  const scopedGroups = groups.map((group) => ({
    ...group,
    rows: group.rows.filter((row) => valueSet.has(tokenValue(row.className))),
  }));
  return marginReferenceRows(scopedGroups);
}

function spaceReferenceRows(groups: readonly RuleTokenGroup[]) {
  return guidanceRowsForSpacingGroups(groups, "space");
}

const paddingAxisGroups = [...inlineAxisPaddingRichGroups, ...blockAxisPaddingRichGroups];
const paddingPhysicalGroups = paddingClassGroups(physicalPaddingGroups);
const paddingLogicalInlineGroups = paddingClassGroups(logicalInlinePaddingGroups);
const paddingLogicalBlockGroups = paddingClassGroups(logicalBlockPaddingGroups);
const paddingReferenceNote = "Complete list of spacing scale tokens, edge prefixes, CSS length forms, variables, arbitrary values, and supported important forms. Open when you need the full generated surface.";

function PaddingTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "Theme spacing scale",
      dataValue: "all-sides-theme-scale",
      preview: <PaddingReferencePreview labels={["p:1x", "...", "p:9x"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingThemeScaleValues),
    },
    {
      title: "Numeric scale values",
      dataValue: "all-sides-numeric-scale",
      preview: <PaddingReferencePreview labels={["p:0", "p:0.5", "p:1/2", "p:10"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingNumericScaleValues),
    },
    {
      title: "Absolute CSS lengths",
      dataValue: "all-sides-absolute-lengths",
      preview: <PaddingReferencePreview labels={["px", "pt", "cm"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingAbsoluteLengthValues),
    },
    {
      title: "Font and percent units",
      dataValue: "all-sides-font-percent-units",
      preview: <PaddingReferencePreview labels={["%", "em", "lh"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingFontRelativeLengthValues),
    },
    {
      title: "Viewport units",
      dataValue: "all-sides-viewport-units",
      preview: <PaddingReferencePreview labels={["vw", "svh", "dvi"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingViewportLengthValues),
    },
    {
      title: "Container query units",
      dataValue: "all-sides-container-units",
      preview: <PaddingReferencePreview labels={["cqw", "cqi", "cqmax"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingContainerLengthValues),
    },
    {
      title: "Variables, arbitrary values, and important",
      dataValue: "all-sides-supported-forms",
      preview: <PaddingReferencePreview labels={["$value", "[...]", "!"]} />,
      rows: paddingReferenceRowsForValues(allSidesPaddingGroups, paddingVariableAndArbitraryValues),
    },
    {
      title: "Axis shorthands",
      dataValue: "axis-shorthands",
      preview: <PaddingReferencePreview labels={["px:*", "py:*"]} />,
      rows: paddingReferenceRows(paddingAxisGroups),
    },
    {
      title: "Physical edges",
      dataValue: "physical-edges",
      preview: <PaddingReferencePreview labels={["pt:*", "pr:*", "pb:*", "pl:*"]} />,
      rows: paddingReferenceRows(paddingPhysicalGroups),
    },
    {
      title: "Logical inline edges",
      dataValue: "logical-inline-edges",
      preview: <PaddingReferencePreview labels={["px-start:*", "px-end:*"]} />,
      rows: paddingReferenceRows(paddingLogicalInlineGroups),
    },
    {
      title: "Logical block edges",
      dataValue: "logical-block-edges",
      preview: <PaddingReferencePreview labels={["py-start:*", "py-end:*"]} />,
      rows: paddingReferenceRows(paddingLogicalBlockGroups),
    },
  ];

  return <RuleReferenceSection groups={groups} anchorPrefix="padding-theme-tokens" groupDataAttribute="data-family" />;
}

const marginAxisGroups: RuleTokenGroup[] = [
  {
    title: "margin-inline",
    rows: remapMarginRows("mx", "margin-inline"),
  },
  {
    title: "margin-block",
    rows: remapMarginRows("my", "margin-block"),
  },
];
const marginPhysicalGroups = marginClassGroups(physicalMarginGroups);
const marginLogicalInlineGroups = marginClassGroups(logicalInlineMarginGroups);
const marginLogicalBlockGroups = marginClassGroups(logicalBlockMarginGroups);
const marginReferenceNote = "Complete list of spacing scale tokens, numeric values, CSS length forms, margin CSS keywords, edge prefixes, negative values, variables, arbitrary values, and supported important forms. Open when you need the full generated surface.";

function MarginTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "Theme spacing scale",
      dataValue: "all-sides-theme-scale",
      preview: <PaddingReferencePreview labels={["m:1x", "...", "m:9x"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginThemeScaleValues),
    },
    {
      title: "Numeric scale values",
      dataValue: "all-sides-numeric-scale",
      preview: <PaddingReferencePreview labels={["m:0", "m:0.5", "m:1/2", "m:10"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginNumericScaleValues),
    },
    {
      title: "Absolute CSS lengths",
      dataValue: "all-sides-absolute-lengths",
      preview: <PaddingReferencePreview labels={["px", "pt", "cm"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginAbsoluteLengthValues),
    },
    {
      title: "Font and percent units",
      dataValue: "all-sides-font-percent-units",
      preview: <PaddingReferencePreview labels={["%", "em", "lh"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginFontRelativeLengthValues),
    },
    {
      title: "Viewport units",
      dataValue: "all-sides-viewport-units",
      preview: <PaddingReferencePreview labels={["vw", "svh", "dvi"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginViewportLengthValues),
    },
    {
      title: "Container query units",
      dataValue: "all-sides-container-units",
      preview: <PaddingReferencePreview labels={["cqw", "cqi", "cqmax"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginContainerLengthValues),
    },
    {
      title: "CSS keyword values",
      dataValue: "all-sides-css-keywords",
      preview: <PaddingReferencePreview labels={["auto"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginCssKeywordValues),
    },
    {
      title: "Negative values",
      dataValue: "all-sides-negative-values",
      preview: <PaddingReferencePreview labels={["-1x", "-4", "-0.5"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginNegativeValues),
    },
    {
      title: "Variables, arbitrary values, and important",
      dataValue: "all-sides-supported-forms",
      preview: <PaddingReferencePreview labels={["$value", "[...]", "!"]} />,
      rows: marginReferenceRowsForValues(allSidesMarginGroups, marginVariableAndArbitraryValues),
    },
    {
      title: "Axis shorthands",
      dataValue: "axis-shorthands",
      preview: <PaddingReferencePreview labels={["mx:*", "my:*"]} />,
      rows: marginReferenceRows(marginAxisGroups),
    },
    {
      title: "Physical edges",
      dataValue: "physical-edges",
      preview: <PaddingReferencePreview labels={["mt:*", "mr:*", "mb:*", "ml:*"]} />,
      rows: marginReferenceRows(marginPhysicalGroups),
    },
    {
      title: "Logical inline edges",
      dataValue: "logical-inline-edges",
      preview: <PaddingReferencePreview labels={["mx-start:*", "mx-end:*"]} />,
      rows: marginReferenceRows(marginLogicalInlineGroups),
    },
    {
      title: "Logical block edges",
      dataValue: "logical-block-edges",
      preview: <PaddingReferencePreview labels={["my-start:*", "my-end:*"]} />,
      rows: marginReferenceRows(marginLogicalBlockGroups),
    },
  ];

  return <RuleReferenceSection groups={groups} anchorPrefix="margin-theme-tokens" groupDataAttribute="data-family" />;
}

const spaceReferenceNote = "Complete list of child-spacing scale tokens and reverse forms for inline and block axes. Open when you need the full generated surface.";

function SpaceTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "Inline child spacing",
      dataValue: "inline-child-spacing",
      preview: <PaddingReferencePreview labels={["space-x:1x", "...", "space-x:9x"]} />,
      rows: spaceReferenceRows(spaceXGroups),
    },
    {
      title: "Block child spacing",
      dataValue: "block-child-spacing",
      preview: <PaddingReferencePreview labels={["space-y:1x", "...", "space-y:9x"]} />,
      rows: spaceReferenceRows(spaceYGroups),
    },
  ];

  return <RuleReferenceSection groups={groups} anchorPrefix="space-theme-tokens" groupDataAttribute="data-family" />;
}

export function PaddingDemo() {
  return (
    <DemoCanvasWithReference
      title="padding"
      intro="Padding is the space inside an element, between its content and border. Use `p:*` for all sides, axis and edge prefixes for specific directions, and logical prefixes when layout should follow writing direction. CSS padding cannot be negative; use margin for outside spacing."
      examplesNote="Each example focuses on one padding authoring form: all sides, axis shorthands, physical edges, logical edges, and supported value forms."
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
      intro="Margin creates outside space around an element. Use `m:*` for all sides, axis and edge prefixes for specific directions, and logical prefixes when layout should follow writing direction. Margin also supports `auto` and negative values on the value side."
      examplesNote="Each example focuses on one margin authoring form: all sides, axis shorthands, physical edges, logical edges, and supported value forms."
      reference={<MarginTokenReference />}
      referenceNote={marginReferenceNote}
    >
      <MarginExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function SpaceDemo() {
  return (
    <DemoCanvasWithReference title="space" intro="Gap inserted between stacked or inline children via the space-between utilities." reference={<SpaceTokenReference />} referenceNote={spaceReferenceNote}>
      <RuleExample label="space-y:" note="Vertical gap inserted between stacked children — wider value, wider gaps.">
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
        </div>
      </RuleExample>

      <RuleExample label="space-x:" note="Horizontal gap inserted between inline children.">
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
        </div>
      </RuleExample>
    </DemoCanvasWithReference>
  );
}
