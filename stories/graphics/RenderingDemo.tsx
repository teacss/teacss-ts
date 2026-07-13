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
import tables from "../_vocab/tables.generated.json";
import { interactivityGuidance } from "../adjustments/InteractivityDemo";

type RenderingRow = RuleGuidanceRow & {
  sample: ReactNode;
};
type RenderingExampleGroup = CoreExampleGroup<RenderingRow>;

const frameClassName = `${ruleFrameClassName} p:3x`;
const keywordFrameLayoutClassName = `${frameClassName} box-sizing:border d:inline-grid place-items:center min-w:[128px]`;
const keywordFrameClassName = `${keywordFrameLayoutClassName} min-h:[56px]`;
const textFrameClassName = `${frameClassName} m:0 max-w:[220px]`;
const imageBoxClassName = "w:[96px] h:[96px] bg-size:[100%_100%]";
const imageResolutionFrameClassName = `${keywordFrameLayoutClassName} align-content:center bg-size:[32px_32px] min-h:[88px]`;
const graphicsTable = tables.graphics as GeneratedVocabTable;
const transitionsTable = tables.transitions as GeneratedVocabTable;
const dynamicRangeFrameClassName = "d:grid gap:2x max-w:[620px] p:3x outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const dynamicRangeGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap:2x";
const dynamicRangePanelClassName = "p:3x border border-width:1 border-color:[color-mix(in_oklab,currentColor_16%,transparent)]";
const dynamicRangeLabelClassName = "d:block m-b:[6px]";
const dynamicRangeCaptionClassName = "font-size:[13px] line-height:[1.35]";
const dynamicRangeCodeClassName = "d:block p-y:2x p-x:[10px] white-space:normal bg-color:gray-100 text-color:gray-900 border border-width:1 border-color:gray-300";
const viewTransitionSampleStackClassName = "d:grid gap:2x min-w:0 max-w:[360px]";
const viewTransitionStageClassName = "box-sizing:border d:grid align-items:center min-h:[112px] w:full p:3x overflow:hidden outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const viewTransitionSubjectClassName = "box-sizing:border d:grid align-content:center gap:1x min-h:[68px] p-y:2x p-x:3x radius:2x outline outline-width:1 outline-color:[color-mix(in_oklab,#0f766e_48%,transparent)]";
const viewTransitionDetailClassName = "font-size:[11.5px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_68%,transparent)]";
const viewTransitionControlClassName = "d:flex flex-wrap:wrap align-items:center gap:2x";
const viewTransitionButtonClassName =
  "appearance:none min-h:[38px] p-y:[7px] p-x:[11px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:teal-700@hover radius:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,#0f766e_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const viewTransitionStatusClassName = "m:0 flex:[1_1_170px] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";

// A 2x2 checker upscaled, so image-rendering differences are visible.
const tinyChecker = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E%3Crect width='1' height='1' fill='%237c3aed'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%237c3aed'/%3E%3C/svg%3E\")";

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

function ImageResolutionSample({ label, className, children }: { label: ReactNode; className: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <div className={`${className} ${imageResolutionFrameClassName}`} data-rendering-asset="" style={{ backgroundImage: tinyChecker }}>
        {children}
      </div>
    </LabeledSample>
  );
}

export function DynamicRangeLimitDemo() {
  const panels = [
    { token: "dynamic-range-limit:standard", label: "standard", caption: "Clamp highlights to reference white.", className: "bg-color:amber-100 text-color:amber-900" },
    { token: "dynamic-range-limit:constrained", label: "constrained", caption: "Keep highlights moderated in mixed media.", className: "bg-color:teal-100 text-color:teal-900" },
    { token: "dynamic-range-limit:no-limit", label: "no-limit", caption: "Allow the display's HDR headroom.", className: "bg-color:blue-100 text-color:blue-900" },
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
      <div className={dynamicRangeFrameClassName}>
        <div className={dynamicRangeGridClassName}>
          {panels.map((panel) => (
            <div key={panel.token} className={`${panel.token} ${dynamicRangePanelClassName} ${panel.className}`}>
              <strong className={dynamicRangeLabelClassName}>{panel.label}</strong>
              <span className={dynamicRangeCaptionClassName}>{panel.caption}</span>
            </div>
          ))}
        </div>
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
      className: "image-rendering:edge",
      guidance: "TeaCSS alias for crisp-edges; use when crisp pixel art should keep hard contrast.",
      css: "image-rendering:crisp-edges;",
      sample: <ImageSample key="edge" label="edge alias" className="image-rendering:edge" />,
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
      examplesNote="Core image-rendering examples: browser default, TeaCSS alias, pixel art, and smooth interpolation."
      reference={<RenderingTokenReference anchorPrefix="rendering-image-rendering" rows={rows} cssKeywordValues={["auto", "crisp-edges", "pixelated", "smooth", "high-quality"]} supportedFormValues={["edge"]} />}
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for image-rendering."
    >
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use this when scaled pixel art, icons, photos, or low-resolution images need a specific interpolation style.",
            samples: rowsByTokenValue(rows, ["auto", "crisp-edges", "pixelated", "smooth"]),
          },
          {
            title: "TeaCSS aliases",
            note: "edge maps to crisp-edges for shorter authoring when the intent is sharp pixel edges.",
            samples: rowsByTokenValue(rows, ["edge"]),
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
      className: "will-change:scroll",
      guidance: "TeaCSS alias for scroll-position; use shortly before scroll position is expected to change.",
      css: "will-change:scroll-position;",
      sample: (
        <KeywordSample key="scroll" label="scroll" className="will-change:scroll">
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
          promoted layer
        </KeywordSample>
      ),
    },
    ...cssWideRenderingRows("will-change", "will-change"),
  ];
  return (
    <DemoCanvasWithReference
      title="will-change"
      intro="Will-change hints which properties may animate or update soon."
      examplesNote="Core will-change examples: default, common CSS keywords, and the TeaCSS scroll alias."
      reference={<RenderingTokenReference anchorPrefix="rendering-will-change" rows={rows} cssKeywordValues={["auto", "contents", "transform"]} supportedFormValues={["scroll"]} />}
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for will-change."
    >
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use only for elements that are about to change; leaving it on permanently can waste memory.",
            samples: rowsByTokenValue(rows, ["auto", "contents", "transform"]),
          },
          {
            title: "TeaCSS aliases",
            note: "scroll maps to scroll-position for concise authoring around imminent scroll updates.",
            samples: rowsByTokenValue(rows, ["scroll"]),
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
      className: "text-rendering:speed",
      guidance: "Aliases optimizeSpeed for a shorter TeaCSS value when speed is the intent.",
      css: "text-rendering:optimizeSpeed;",
      sample: <TextSample key="speed" label="speed alias" className="text-rendering:speed" />,
    },
    {
      className: "text-rendering:optimizeLegibility",
      guidance: "Requests legibility optimizations such as kerning and ligatures where the browser supports them.",
      css: "text-rendering:optimizeLegibility;",
      sample: <TextSample key="optimizeLegibility" label="optimizeLegibility" className="text-rendering:optimizeLegibility" />,
    },
    {
      className: "text-rendering:legibility",
      guidance: "Aliases optimizeLegibility for copy where readable typography matters more than paint speed.",
      css: "text-rendering:optimizeLegibility;",
      sample: <TextSample key="legibility" label="legibility alias" className="text-rendering:legibility" />,
    },
    {
      className: "text-rendering:geometricPrecision",
      guidance: "Preserves geometric accuracy for text paths and transforms where supported.",
      css: "text-rendering:geometricPrecision;",
      sample: <TextSample key="geometricPrecision" label="geometricPrecision" className="text-rendering:geometricPrecision" />,
    },
    {
      className: "text-rendering:precision",
      guidance: "Aliases geometricPrecision for places where exact glyph geometry is the intent.",
      css: "text-rendering:geometricPrecision;",
      sample: <TextSample key="precision" label="precision alias" className="text-rendering:precision" />,
    },
    ...cssWideRenderingRows("text-rendering", "text-rendering"),
  ];
  return (
    <DemoCanvasWithReference
      title="text-rendering"
      intro="Text rendering hints whether to optimize for speed, legibility, or geometry."
      examplesNote="Core text-rendering examples: canonical CSS keywords and shorter TeaCSS aliases."
      reference={<RenderingTokenReference anchorPrefix="rendering-text-rendering" rows={rows} cssKeywordValues={["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"]} supportedFormValues={["speed", "legibility", "precision"]} />}
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for text-rendering."
    >
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "The visual effect is subtle and browser dependent, so use it as a rendering hint rather than a layout control.",
            samples: rowsByTokenValue(rows, ["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"]),
          },
          {
            title: "TeaCSS aliases",
            note: "Aliases map to the longer CSS keywords when the intent is speed, legibility, or geometric precision.",
            samples: rowsByTokenValue(rows, ["speed", "legibility", "precision"]),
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
      sample: <ImageSample key="from-image" label="from-image" className="image-orientation:from-image" />,
    },
    {
      className: "image-orientation:none",
      guidance: "Ignores source image orientation metadata and renders from the encoded pixel data.",
      css: "image-orientation:none;",
      sample: <ImageSample key="none" label="none" className="image-orientation:none" />,
    },
    ...cssWideRenderingRows("image-orientation", "image-orientation"),
    {
      className: "image-orientation:[90deg_flip]",
      guidance: "Applies a manual orientation value; underscores become spaces inside arbitrary values.",
      css: "image-orientation:90deg flip;",
      sample: <ImageSample key="manual" label="[90deg_flip]" className="image-orientation:[90deg_flip]" />,
    },
  ];
  return (
    <DemoCanvasWithReference
      title="image-orientation"
      intro="Image orientation controls whether an image honors source metadata or a manual rotation/flip."
      examplesNote="Core image-orientation examples: source metadata, no metadata, and bracketed manual orientation."
      reference={<RenderingTokenReference anchorPrefix="rendering-image-orientation" rows={rows} cssKeywordValues={["from-image", "none"]} supportedFormValues={["[90deg_flip]"]} />}
      referenceNote="CSS keywords, TeaCSS-supported arbitrary forms, and global keywords for image-orientation."
    >
      <BrowserGatedCssNote property="image-orientation" value="90deg flip" effect="a guaranteed live manual rotation/flip rendering" />
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "The visible effect requires image orientation data or a source where rotation and flip are meaningful.",
            samples: rowsByTokenValue(rows, ["from-image", "none"]),
          },
          {
            title: "Supported forms",
            note: "Bracket syntax keeps a manual orientation fragment intact; underscores become spaces in the emitted CSS.",
            samples: rowsByTokenValue(rows, ["[90deg_flip]"]),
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
      guidance: "Uses image metadata, then rounds that density so image pixels map cleanly to device pixels.",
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
      guidance: "Treats the raster as a two-device-pixel-density image, useful for high-density screen assets.",
      css: "image-resolution:2dppx;",
      sample: (
        <ImageResolutionSample key="2dppx" label="2dppx" className="image-resolution:2dppx">
          retina asset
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
      guidance: "Combines an explicit resolution with snap when the image should align to device pixels.",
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
      <BrowserGatedCssNote property="image-resolution" value="1dppx" effect="a guaranteed live raster density effect in current Chromium" />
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
    <LabeledSample label={label} className="flex:[1_1_300px] min-w:0 max-w:full">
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
      guidance: "Asks the browser to derive a unique transition name, using the element id when one is present.",
      css: "view-transition-name:auto;",
      sample: <ViewTransitionNameSample key="auto" label="auto" className="view-transition-name:auto" detail="auto derives a unique name from the element id when present, allowing matching ids to pair across documents." />,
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
    if (value === "auto") return "Asks the browser to derive a unique name, using the element id when one is present.";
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
      <RenderingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "none opts out; auto can derive a stable name from an id; match-element derives an identity-based name for same-document transitions.",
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
