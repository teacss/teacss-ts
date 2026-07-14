import { type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedVocabTable, rowsForGeneratedGuidance, supportedValueGuidance } from "../_shared/generatedGuidance";
import { type RuleGuidanceRow, type RuleReferenceGroup, ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { referenceRows, rowsByTokenValue } from "../_shared/tokenReferenceRows";
import { startViewTransition, type ViewTransitionHost } from "../_shared/viewTransitions";
import graphicsGeneratedTable from "../_vocab/tables.generated/graphics.json";
import transitionsGeneratedTable from "../_vocab/tables.generated/transitions.json";
import { interactivityGuidance } from "../adjustments/InteractivityDemo";

type RenderingRow = RuleGuidanceRow & {
  sample: ReactNode;
};
type RenderingExampleGroup = CoreExampleGroup<RenderingRow>;

const frameClassName = `${ruleFrameClassName} p:3x`;
const keywordFrameLayoutClassName = `${frameClassName} box-sizing:border-box d:inline-grid place-items:center min-w:[128px]`;
const keywordFrameClassName = `${keywordFrameLayoutClassName} min-h:[56px]`;
const textFrameClassName = `${frameClassName} m:0 max-w:[220px]`;
const imageBoxClassName = "w:[96px] h:[96px] bg-size:[100%_100%]";
const imageResolutionFrameClassName = `${keywordFrameLayoutClassName} align-content:center min-h:[88px] bg-repeat:no-repeat bg-position:center`;
const graphicsTable = graphicsGeneratedTable as GeneratedVocabTable;
const transitionsTable = transitionsGeneratedTable as GeneratedVocabTable;
const dynamicRangeFrameClassName = "d:grid gap:2x max-w:[620px] p:3x outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const dynamicRangeGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap:2x";
const dynamicRangePanelClassName = "p:3x border border-width:1 border-color:[color-mix(in_oklab,currentColor_16%,transparent)]";
const dynamicRangeLabelClassName = "d:block m-b:[6px]";
const dynamicRangeCaptionClassName = "font-size:[13px] line-height:[1.35]";
const dynamicRangeCodeClassName = "d:block p-y:2x p-x:[10px] white-space:normal bg-color:gray-100 text-color:gray-900 border border-width:1 border-color:gray-300";
const viewTransitionSampleStackClassName = "d:grid gap:2x min-w:0 max-w:[360px]";
const viewTransitionStageClassName = "box-sizing:border-box d:grid align-items:center min-h:[112px] w:full p:3x overflow:hidden outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const viewTransitionSubjectClassName = "box-sizing:border-box d:grid align-content:center gap:1x min-h:[68px] p-y:2x p-x:3x radius:2x outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,#0f766e_48%,transparent)]";
const viewTransitionDetailClassName = "font-size:[11.5px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_68%,transparent)]";
const viewTransitionControlClassName = "d:flex flex-wrap:wrap align-items:center gap:2x";
const viewTransitionButtonClassName =
  "appearance:none min-h:[38px] p-y:[7px] p-x:[11px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:teal-700@hover radius:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,#0f766e_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const viewTransitionStatusClassName = "m:0 flex-grow:1 flex-shrink:1 flex-basis:[170px] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";

// A real 2×2 PNG checker, so interpolation examples exercise raster scaling
// instead of silently falling back to vector rendering.
const tinyCheckerData = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4nGOosXr7/9cZ0f8MIALEAQBhNgr5KWkkkwAAAABJRU5ErkJggg==";
// An asymmetric JPEG with EXIF Orientation=6 makes from-image and none observably different.
const orientationRasterData =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wBDAAQDAwMDAgQDAwMEBAQFBgoGBgUFBgwICQcKDgwPDg4MDQ0PERYTDxAVEQ0NExoTFRcYGRkZDxIbHRsYHRYYGRj/2wBDAQQEBAYFBgsGBgsYEA0QGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBj/wAARCAAgADADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzeitz+z7P/nj/AOPH/GvQ/hF4X8E6r4g1+58Y6NLqOmaXodxqbQQzSI5MTRkldrrk7SwAJxzXxtHA1K1SNOG70R+lYXx44fxNWNGNGsm+8YW/9OHkFdT8NP8Aktfg/wD7Ddl/6PSvVP8AhJv2Vf8Aomnij/wIf/5Lq1pnjj9mLR9bs9X074deKIbyznS5gl85m2SIwZWwbsg4IBwQRX1cOAM7jJN0T0cV4uZDVozpx57tNbR6r/EfX9FeEf8ADWXw6/6Avij/AMBoP/j1Y3h34+6Lr/7TVg+mw39ro2sadDpEqXsaK63SzSvC4CbyQTL5eMqP3hY8KK+njwvmXLOc6TiopvXrbp622+4/E3muFvFRmnd2Pm+vWPgHo/8AwkPirxToH2j7N/aPhq7s/P2b/L8x4k3bcjON2cZGfWvJ69s/Ze/5K9qX/YHl/wDR8Nfn+BnKGIhOO6dz8oyKKlj6Sfc1f+GP/wDqof8A5SP/ALfR/wAMf/8AVQ//ACkf/b6+n6K/R/8AXLOP+f3/AJLH/wCRP1P+xMF/J+L/AMz5g/4Y/wD+qh/+Uj/7fWX4f/Z4/sn9o3TNAvdQ/trR7Kyj1m9nez8pG/eukduVPmK25owSGI3IJMcivrOoltrZL2S8W3iW4kRYnmCAO6KWKqW6kAu5A7bm9TVx4yzRxnGrUvdNbRVm+uiT0/Ml5JhE4uEbWd93+rP/2Q==";
// A larger raster lets image-resolution change natural image dimensions.
const resolutionRasterData = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAYAAACbU/80AAAASUlEQVR4nGO4o6b2n5b41xlRvJhh1AGjITAaAgMeAmKLvf4Tg2kFRh0wGgKjITDwIaCa/Po/NfFk41ck4VEHjIbAaAgwDHQ2BACQgzr5qW+LCAAAAABJRU5ErkJggg==";
const resolutionRaster = 'url("' + resolutionRasterData + '")';
const tinyChecker = `url("${tinyCheckerData}")`;

function KeywordSample({ label, className, children }: { label: ReactNode; className?: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <div className={`${className ?? ""} ${keywordFrameClassName}`}>{children}</div>
    </LabeledSample>
  );
}

function ImageSample({ label, className }: { label: ReactNode; className: string }) {
  return (
    <LabeledSample label={label}>
      <div className={`${className} ${imageBoxClassName}`} data-rendering-asset="" style={{ backgroundImage: tinyChecker }} />
    </LabeledSample>
  );
}

function ContentImageSample({ label, className }: { label: ReactNode; className: string }) {
  return (
    <LabeledSample label={label}>
      <img alt="" aria-hidden="true" className={`${className} ${imageBoxClassName}`} data-orientation-asset="exif-oriented-raster" height="96" src={orientationRasterData} width="96" />
    </LabeledSample>
  );
}

function ImageResolutionSample({ label, className, children }: { label: ReactNode; className: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <div className={`${className} ${imageResolutionFrameClassName}`} data-rendering-asset="" style={{ backgroundImage: resolutionRaster }}>
        {children}
      </div>
    </LabeledSample>
  );
}

export function DynamicRangeLimitDemo() {
  const panels = [
    { token: "dynamic-range-limit:standard", label: "standard", caption: "Clamp highlights to reference white." },
    { token: "dynamic-range-limit:constrained", label: "constrained", caption: "Keep highlights moderated in mixed media." },
    { token: "dynamic-range-limit:no-limit", label: "no-limit", caption: "Allow the display's HDR headroom." },
  ] as const;

  return (
    <StandardGeneratedDemo
      anchorPrefix="graphics-dynamic-range-limit"
      guidance={(value, className) => interactivityGuidance("dynamic-range-limit", value, className)}
      intro="Controls how much HDR highlight range descendants may use."
      note="Dynamic range limit is inherited. Use the keywords for broad SDR/HDR policy, or a bracketed dynamic-range-limit-mix() function when a gradual mix is needed."
      property="dynamic-range-limit"
      table={graphicsTable}
      title="dynamic-range-limit"
    >
      <BrowserGatedCssNote property="dynamic-range-limit" value="standard" effect="a visible HDR highlight-range difference" />
      <BrowserGatedCssNote property="color" value="color(rec2100-linear 2.4 1.35 0.35)" effect="the authored HDR sample color" />
      <div className={dynamicRangeFrameClassName}>
        <div className={dynamicRangeGridClassName}>
          {panels.map((panel) => (
            <div key={panel.token} className={`${panel.token} ${dynamicRangePanelClassName} bg-color:[color(rec2100-linear_2.4_1.35_0.35)] text-color:[color(display-p3_0.05_0.05_0.05)]`} data-dynamic-range-subject="">
              <strong className={dynamicRangeLabelClassName}>{panel.label}</strong>
              <span className={dynamicRangeCaptionClassName}>{panel.caption}</span>
            </div>
          ))}
        </div>
        <p className={dynamicRangeCaptionClassName}>
          All panels use the same HDR color in rec2100-linear, with channels above reference white. A visible difference requires support for both that color space and dynamic-range-limit, plus an HDR display and rendering path; on SDR, compare the emitted and computed values instead.
        </p>
        <code className={`dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)] ${dynamicRangeCodeClassName}`}>dynamic-range-limit: dynamic-range-limit-mix(standard 40%, no-limit 60%)</code>
      </div>
    </StandardGeneratedDemo>
  );
}

function TextSample({ label, className }: { label: ReactNode; className: string }) {
  return (
    <LabeledSample label={label}>
      <p className={`${className} ${textFrameClassName}`}>Affluent typography - fi fl ffi</p>
    </LabeledSample>
  );
}

function cssWideRenderingRows(prefix: string, property: string): RenderingRow[] {
  return cssWideGuidanceRows(prefix, property).map((row) => ({
    ...row,
    sample: (
      <KeywordSample key={row.className} label={row.className}>
        cascade reset
      </KeywordSample>
    ),
  }));
}

function RenderingCoreExamples({ children, groups }: { children?: ReactNode; groups: readonly RenderingExampleGroup[] }) {
  return (
    <>
      {children}
      <CoreExampleGroups groups={groups} listAttribute="data-rendering-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples.map((row) => row.sample)}</div>} rowAttribute="data-rendering-example-row" />
    </>
  );
}

function RenderingTokenReference({ anchorPrefix, rows, cssKeywordValues, supportedFormValues = [] }: { anchorPrefix: string; rows: readonly RuleGuidanceRow[]; cssKeywordValues: readonly string[]; supportedFormValues?: readonly string[] }) {
  const cssKeywordRows = rowsByTokenValue(rows, cssKeywordValues);
  const supportedFormRows = rowsByTokenValue(rows, supportedFormValues);
  const globalKeywordRows = rows.filter((row) => !cssKeywordRows.includes(row) && !supportedFormRows.includes(row));
  const groups: RuleReferenceGroup[] = [];

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (supportedFormRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedFormRows),
    });
  }

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

export function ImageRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-rendering:auto",
      guidance: "Use the browser default interpolation for ordinary images.",
      css: "image-rendering:auto;",
      sample: <ImageSample key="auto" label="auto" className="image-rendering:auto" />,
    },
    {
      className: "image-rendering:crisp-edges",
      guidance: "Use the canonical crisp-edges value for sharp upscaled icons or pixel art where supported.",
      css: "image-rendering:crisp-edges;",
      sample: <ImageSample key="crisp-edges" label="crisp-edges" className="image-rendering:crisp-edges" />,
    },
    {
      className: "image-rendering:pixelated",
      guidance: "Preserves blocky pixel edges when a tiny bitmap is scaled up.",
      css: "image-rendering:pixelated;",
      sample: <ImageSample key="pixelated" label="pixelated" className="image-rendering:pixelated" />,
    },
    {
      className: "image-rendering:smooth",
      guidance: "Use for smooth photos or illustrations that should avoid jagged scaling where supported.",
      css: "image-rendering:smooth;",
      sample: <ImageSample key="smooth" label="smooth" className="image-rendering:smooth" />,
    },
    {
      className: "image-rendering:high-quality",
      guidance: "Requests higher-quality interpolation where supported; browsers may treat it like auto.",
      css: "image-rendering:high-quality;",
      sample: <ImageSample key="high-quality" label="high-quality" className="image-rendering:high-quality" />,
    },
    ...cssWideRenderingRows("image-rendering", "image-rendering"),
  ];
  return (
    <DemoCanvasWithReference
      title="image-rendering"
      intro="Image rendering controls how the browser scales raster images."
      examplesNote="Core image-rendering examples use a real 2×2 PNG so interpolation remains visible when the browser supports each keyword."
      reference={<RenderingTokenReference anchorPrefix="rendering-image-rendering" rows={rows} cssKeywordValues={["auto", "crisp-edges", "pixelated", "smooth", "high-quality"]} />}
      referenceNote="Standard CSS keywords and global keywords for image-rendering."
    >
      <BrowserGatedCssNote property="image-rendering" value="smooth" effect="a live smooth-interpolation rendering" />
      <BrowserGatedCssNote property="image-rendering" value="high-quality" effect="a live high-quality interpolation rendering" />
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use this when scaled pixel art, icons, photos, or low-resolution images need a specific interpolation style.",
            samples: rowsByTokenValue(rows, ["auto", "crisp-edges", "pixelated", "smooth"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function WillChangeDemo() {
  const rows: RenderingRow[] = [
    {
      className: "will-change:auto",
      guidance: "Use the default when no rendering hint is needed.",
      css: "will-change:auto;",
      sample: (
        <KeywordSample key="auto" label="auto" className="will-change:auto">
          default
        </KeywordSample>
      ),
    },
    {
      className: "will-change:scroll-position",
      guidance: "Use shortly before scroll position is expected to change.",
      css: "will-change:scroll-position;",
      sample: (
        <KeywordSample key="scroll-position" label="scroll-position" className="will-change:scroll-position">
          scroll position
        </KeywordSample>
      ),
    },
    {
      className: "will-change:contents",
      guidance: "Use when the element's contents are about to change in a way the browser can prepare for.",
      css: "will-change:contents;",
      sample: (
        <KeywordSample key="contents" label="contents" className="will-change:contents">
          contents
        </KeywordSample>
      ),
    },
    {
      className: "will-change:transform",
      guidance: "Hints that transform will change soon so the browser can prepare rendering work ahead of time.",
      css: "will-change:transform;",
      sample: (
        <KeywordSample key="transform" label="transform" className="will-change:transform">
          transform hint
        </KeywordSample>
      ),
    },
    {
      className: "will-change:[transform,opacity]",
      guidance: "Hints that both transform and opacity will change soon; comma-separated features share one declaration.",
      css: "will-change:transform,opacity;",
      sample: (
        <KeywordSample key="transform-opacity" label="transform + opacity" className="will-change:[transform,opacity]">
          two features
        </KeywordSample>
      ),
    },
    ...cssWideRenderingRows("will-change", "will-change"),
  ];
  return (
    <DemoCanvasWithReference
      title="will-change"
      intro="Will-change hints which properties may animate or update soon."
      examplesNote="Core will-change examples use the standard keywords plus single-property and comma-separated feature forms."
      reference={<RenderingTokenReference anchorPrefix="rendering-will-change" rows={rows} cssKeywordValues={["auto", "scroll-position", "contents"]} supportedFormValues={["transform", "[transform,opacity]"]} />}
      referenceNote="Standard CSS keywords, property-name forms, and global keywords for will-change."
    >
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use only for elements that are about to change; leaving it on permanently can waste memory.",
            samples: rowsByTokenValue(rows, ["auto", "scroll-position", "contents"]),
          },
          {
            title: "Supported forms",
            note: "Property names identify the features expected to change; use one comma-separated list when several features will change together.",
            samples: rowsByTokenValue(rows, ["transform", "[transform,opacity]"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function TextRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "text-rendering:auto",
      guidance: "Use the browser default balance of speed, legibility, and geometric precision.",
      css: "text-rendering:auto;",
      sample: <TextSample key="auto" label="auto" className="text-rendering:auto" />,
    },
    {
      className: "text-rendering:optimizeSpeed",
      guidance: "Prioritizes faster text drawing over expensive typographic refinements.",
      css: "text-rendering:optimizeSpeed;",
      sample: <TextSample key="optimizeSpeed" label="optimizeSpeed" className="text-rendering:optimizeSpeed" />,
    },
    {
      className: "text-rendering:optimizeLegibility",
      guidance: "Requests legibility optimizations such as kerning and ligatures where the browser supports them.",
      css: "text-rendering:optimizeLegibility;",
      sample: <TextSample key="optimizeLegibility" label="optimizeLegibility" className="text-rendering:optimizeLegibility" />,
    },
    {
      className: "text-rendering:geometricPrecision",
      guidance: "Preserves geometric accuracy for text paths and transforms where supported.",
      css: "text-rendering:geometricPrecision;",
      sample: <TextSample key="geometricPrecision" label="geometricPrecision" className="text-rendering:geometricPrecision" />,
    },
    ...cssWideRenderingRows("text-rendering", "text-rendering"),
  ];
  return (
    <DemoCanvasWithReference
      title="text-rendering"
      intro="Text rendering hints whether to optimize for speed, legibility, or geometry."
      examplesNote="Core text-rendering examples use only the canonical CSS keywords."
      reference={<RenderingTokenReference anchorPrefix="rendering-text-rendering" rows={rows} cssKeywordValues={["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"]} />}
      referenceNote="Standard CSS keywords and global keywords for text-rendering."
    >
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "The visual effect is subtle and browser dependent, so use it as a rendering hint rather than a layout control.",
            samples: rowsByTokenValue(rows, ["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ImageOrientationDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-orientation:from-image",
      guidance: "Respects EXIF orientation metadata from the source image when such metadata exists.",
      css: "image-orientation:from-image;",
      sample: <ContentImageSample key="from-image" label="from-image" className="image-orientation:from-image" />,
    },
    {
      className: "image-orientation:none",
      guidance: "For content images, ignores source orientation metadata and renders from the encoded pixel data.",
      css: "image-orientation:none;",
      sample: <ContentImageSample key="none" label="none" className="image-orientation:none" />,
    },
    {
      className: "image-orientation:flip",
      guidance: "Uses the deprecated optional flip value to mirror a content image horizontally after a 0deg rotation.",
      css: "image-orientation:flip;",
      sample: <ContentImageSample key="flip" label="flip" className="image-orientation:flip" />,
    },
    {
      className: "image-orientation:[90deg]",
      guidance: "Uses the deprecated optional angle form to rotate a content image 90 degrees clockwise.",
      css: "image-orientation:90deg;",
      sample: <ContentImageSample key="90deg" label="[90deg]" className="image-orientation:[90deg]" />,
    },
    {
      className: "image-orientation:[90deg_flip]",
      guidance: "Uses the deprecated optional combined form to rotate a content image, then flip it horizontally.",
      css: "image-orientation:90deg flip;",
      sample: <ContentImageSample key="90deg-flip" label="[90deg_flip]" className="image-orientation:[90deg_flip]" />,
    },
    ...cssWideRenderingRows("image-orientation", "image-orientation"),
  ];
  return (
    <DemoCanvasWithReference
      title="image-orientation"
      intro="Image orientation corrects source-image orientation before layout; it is optional for implementations."
      examplesNote="The EXIF-oriented content-image fixture makes metadata and manual orientation inspectable. Deprecated angle/flip values apply only to content images; decorative images keep from-image behavior."
      reference={<RenderingTokenReference anchorPrefix="rendering-image-orientation" rows={rows} cssKeywordValues={["from-image", "none", "flip"]} supportedFormValues={["[90deg]", "[90deg_flip]"]} />}
      referenceNote="Current CSS Images 3 values and global keywords. Angle/flip forms remain standardized but are deprecated and optional."
    >
      <BrowserGatedCssNote property="image-orientation" value="none" effect="the live EXIF metadata override shown by this fixture" />
      <BrowserGatedCssNote property="image-orientation" value="90deg flip" effect="the deprecated manual orientation shown by this fixture" />
      <RenderingCoreExamples
        groups={[
          {
            title: "Metadata keywords",
            note: "The fixture carries EXIF Orientation=6, so from-image honors its metadata while none exposes the encoded content-image orientation.",
            samples: rowsByTokenValue(rows, ["from-image", "none"]),
          },
          {
            title: "Deprecated manual orientation",
            note: "Angle/flip values reproduce source-orientation corrections only where implemented. For new authored layout rotation or mirroring, use CSS transforms.",
            samples: rowsByTokenValue(rows, ["flip", "[90deg]", "[90deg_flip]"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ImageResolutionDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-resolution:from-image",
      guidance: "Uses the image file's own density metadata when it exists, otherwise falls back to the default 1dppx.",
      css: "image-resolution:from-image;",
      sample: (
        <ImageResolutionSample key="from-image" label="from-image" className="image-resolution:from-image">
          metadata
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:[from-image_snap]",
      guidance: "Uses image metadata, then requests the optional snap adjustment for the current display.",
      css: "image-resolution:from-image snap;",
      sample: (
        <ImageResolutionSample key="from-image-snap" label="[from-image_snap]" className="image-resolution:[from-image_snap]">
          metadata snapped
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:1dppx",
      guidance: "Treats one image pixel as one CSS px, matching the initial CSS assumption.",
      css: "image-resolution:1dppx;",
      sample: (
        <ImageResolutionSample key="1dppx" label="1dppx" className="image-resolution:1dppx">
          default density
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:2dppx",
      guidance: "Uses two image pixels per CSS px (192dpi), so natural CSS dimensions are half the source pixel dimensions.",
      css: "image-resolution:2dppx;",
      sample: (
        <ImageResolutionSample key="2dppx" label="2dppx" className="image-resolution:2dppx">
          2× source density
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:96dpi",
      guidance: "Uses the CSS screen reference density: 96 dots per inch.",
      css: "image-resolution:96dpi;",
      sample: (
        <ImageResolutionSample key="96dpi" label="96dpi" className="image-resolution:96dpi">
          screen reference
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:300dpi",
      guidance: "Sizes a high-resolution print image from a 300 dots-per-inch density.",
      css: "image-resolution:300dpi;",
      sample: (
        <ImageResolutionSample key="300dpi" label="300dpi" className="image-resolution:300dpi">
          print asset
        </ImageResolutionSample>
      ),
    },
    ...cssWideRenderingRows("image-resolution", "image-resolution"),
    {
      className: "image-resolution:[from-image_300dpi]",
      guidance: "Combines metadata with a fallback resolution; underscores become spaces inside bracket values.",
      css: "image-resolution:from-image 300dpi;",
      sample: (
        <ImageResolutionSample key="metadata-fallback" label="[from-image_300dpi]" className="image-resolution:[from-image_300dpi]">
          metadata or 300dpi
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:[300dpi_snap]",
      guidance: "Combines an explicit resolution with a request for the optional snap adjustment.",
      css: "image-resolution:300dpi snap;",
      sample: (
        <ImageResolutionSample key="snap-fallback" label="[300dpi_snap]" className="image-resolution:[300dpi_snap]">
          300dpi snapped
        </ImageResolutionSample>
      ),
    },
  ];
  return (
    <DemoCanvasWithReference
      title="image-resolution"
      intro="Image resolution sets the preferred pixel density used to determine raster image sizing."
      examplesNote="Core image-resolution examples: image metadata, density values, and bracketed snap forms."
      reference={<RenderingTokenReference anchorPrefix="rendering-image-resolution" rows={rows} cssKeywordValues={["from-image"]} supportedFormValues={["[from-image_snap]", "1dppx", "2dppx", "96dpi", "300dpi", "[from-image_300dpi]", "[300dpi_snap]"]} />}
      referenceNote="CSS keywords, TeaCSS-supported density forms, arbitrary forms, and global keywords for image-resolution."
    >
      <BrowserGatedCssNote property="image-resolution" value="1dppx" effect="a live raster density effect" />
      <BrowserGatedCssNote property="image-resolution" value="300dpi snap" effect="the optional snapped-density behavior shown by the advanced sample" />
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "This affects raster images, including content images and decorative image layers; vector formats do not have a natural pixel density to override.",
            samples: rowsByTokenValue(rows, ["from-image"]),
          },
          {
            title: "Supported forms",
            note: "Density values and bracketed fragments keep resolution plus snap fallback syntax inspectable.",
            samples: rowsByTokenValue(rows, ["1dppx", "2dppx", "300dpi", "[from-image_300dpi]", "[300dpi_snap]"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

function ViewTransitionNameSample({ className, detail, label }: { className: string; detail: ReactNode; label: string }) {
  const [active, setActive] = useState(false);
  const [runState, setRunState] = useState<"fallback" | "native" | "pending" | "ready">("ready");
  const pendingRef = useRef(false);
  const subjectId = useId();

  const toggle = () => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    const host = (typeof document === "undefined" ? null : document) as unknown as ViewTransitionHost | null;
    setRunState("pending");
    startViewTransition(
      host,
      () => {
        flushSync(() => {
          setActive((current) => !current);
        });
      },
      (mode) => {
        pendingRef.current = false;
        setRunState(mode);
      },
    );
  };

  const status =
    runState === "ready"
      ? "Ready: this button requests document.startViewTransition()."
      : runState === "pending"
        ? "Requested document.startViewTransition(); waiting for the transition to finish."
        : runState === "native"
          ? "The last document.startViewTransition() transition finished."
          : "document.startViewTransition() is unavailable or was rejected; the state still changed without transition animation.";

  return (
    <LabeledSample label={label} className="flex-grow:1 flex-shrink:1 flex-basis:[300px] min-w:0 max-w:full">
      <div className={viewTransitionSampleStackClassName}>
        <div className={viewTransitionStageClassName}>
          <div
            id={subjectId}
            className={`${className} ${viewTransitionSubjectClassName} ${active ? "justify-self:end w:2/3 bg-color:pink-100 text-color:pink-900" : "justify-self:start w:1/2 bg-color:teal-100 text-color:teal-900"}`}
            data-view-transition-name-sample=""
            data-view-transition-state={active ? "expanded" : "compact"}
          >
            <strong>{active ? "new state" : "old state"}</strong>
            <span className={viewTransitionDetailClassName}>{detail}</span>
          </div>
        </div>
        <div className={viewTransitionControlClassName}>
          <button type="button" className={viewTransitionButtonClassName} data-view-transition-trigger="" aria-expanded={active} aria-controls={subjectId} disabled={runState === "pending"} onClick={toggle}>
            Toggle view state
          </button>
          <p className={viewTransitionStatusClassName} data-view-transition-api={runState} aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </LabeledSample>
  );
}

export function ViewTransitionNameDemo() {
  const rows: RenderingRow[] = [
    {
      className: "view-transition-name:none",
      guidance: "Opts the element out of having its own named view transition group.",
      css: "view-transition-name:none;",
      sample: <ViewTransitionNameSample key="none" label="none" className="view-transition-name:none" detail="none leaves the subject inside the root capture instead of creating an independent group." />,
    },
    {
      className: "view-transition-name:auto",
      guidance: "When supported, asks the browser to derive a unique transition name, using the element id when one is present.",
      css: "view-transition-name:auto;",
      sample: <ViewTransitionNameSample key="auto" label="auto" className="view-transition-name:auto" detail="When supported, auto derives a unique name from the element id, allowing matching ids to pair across documents." />,
    },
    {
      className: "view-transition-name:match-element",
      guidance: "Asks the browser to derive a unique transition name from element identity for a same-document transition.",
      css: "view-transition-name:match-element;",
      sample: <ViewTransitionNameSample key="match-element" label="match-element" className="view-transition-name:match-element" detail="match-element derives a unique name from element identity for same-document transitions." />,
    },
    {
      className: "view-transition-name:header",
      guidance: "Names the element as the header transition group for the View Transitions API.",
      css: "view-transition-name:header;",
      sample: <ViewTransitionNameSample key="header" label="header" className="view-transition-name:header" detail="header gives this moving subject its own old and new captures." />,
    },
    {
      className: "view-transition-name:[a]",
      guidance: "Uses an arbitrary custom identifier when the transition name should come from a local convention.",
      css: "view-transition-name:a;",
      sample: <ViewTransitionNameSample key="arbitrary" label="[a]" className="view-transition-name:[a]" detail="Bracket syntax emits the custom identifier a for an independent capture." />,
    },
  ];
  const tokenRows = rowsForGeneratedGuidance(transitionsTable, "view-transition-name", (value) => {
    if (value === "none") return "Opts the element out of having its own named view transition group.";
    if (value === "auto") return "When supported, asks the browser to derive a unique name, using the element id when one is present.";
    if (value === "match-element") return "Asks the browser to derive a unique name from element identity for same-document transitions.";
    if (value === "header") return "Uses the custom identifier header as the transition name.";
    return supportedValueGuidance("view-transition-name", value);
  });

  return (
    <DemoCanvasWithReference
      title="view-transition-name"
      intro="View transition name marks an element for independent View Transitions API animation."
      examplesNote="Core view-transition-name examples: opting out, deriving names automatically, and naming transition groups explicitly."
      reference={<RenderingTokenReference anchorPrefix="rendering-view-transition-name" rows={tokenRows} cssKeywordValues={["none", "auto", "match-element"]} supportedFormValues={["header", "[hero-card]", "$viewTransitionName"]} />}
      referenceNote="Latest CSS keywords and TeaCSS-supported custom-ident, variable, and global forms for view-transition-name."
    >
      <BrowserGatedCssNote property="view-transition-name" value="auto" effect="automatic id-derived transition naming" />
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "none opts out; where supported, auto derives a stable name from an id; match-element derives an identity-based name for same-document transitions.",
            samples: rowsByTokenValue(rows, ["none", "auto", "match-element"]),
          },
          {
            title: "Supported forms",
            note: "Each control calls the real same-document View Transitions API. A named subject moves as its own capture; none leaves it inside the root capture.",
            samples: rowsByTokenValue(rows, ["header", "[a]"]),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
