import type { CSSProperties, ReactNode } from "react";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { LabeledSample, demoSampleGrid as sampleGrid } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection, ruleFrame } from "../_shared/RuleTokenGallery";

type RenderingRow = RuleGuidanceRow & {
  sample: ReactNode;
};

const frame: CSSProperties = { ...ruleFrame, padding: 12 };
const keywordFrame: CSSProperties = { ...frame, display: "inline-grid", placeItems: "center", minWidth: 128, minHeight: 56, boxSizing: "border-box" };
const textFrame: CSSProperties = { ...frame, margin: 0, maxWidth: 220 };
const imageBox: CSSProperties = { width: 96, height: 96, backgroundSize: "100% 100%" };

// A 2x2 checker upscaled, so image-rendering differences are visible.
const tinyChecker = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E%3Crect width='1' height='1' fill='%237c3aed'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%237c3aed'/%3E%3C/svg%3E\")";

function KeywordSample({ label, className, children, style }: { label: ReactNode; className?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={label}>
      <div className={className} style={{ ...keywordFrame, ...style }}>
        {children}
      </div>
    </LabeledSample>
  );
}

function ImageSample({ label, className, style }: { label: ReactNode; className: string; style: CSSProperties }) {
  return (
    <LabeledSample label={label}>
      <div className={className} style={{ ...imageBox, backgroundImage: tinyChecker, ...style }} />
    </LabeledSample>
  );
}

function ImageResolutionSample({ label, className, value, children }: { label: ReactNode; className: string; value: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <div
        className={className}
        style={
          {
            ...keywordFrame,
            alignContent: "center",
            backgroundImage: tinyChecker,
            backgroundSize: "32px 32px",
            imageResolution: value,
            minHeight: 88,
          } as unknown as CSSProperties
        }
      >
        {children}
      </div>
    </LabeledSample>
  );
}

function TextSample({ label, className, textRendering }: { label: ReactNode; className: string; textRendering: string }) {
  return (
    <LabeledSample label={label}>
      <p className={className} style={{ ...textFrame, textRendering } as CSSProperties}>
        Affluent typography - fi fl ffi
      </p>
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

function RenderingGuidedDemo({ title, intro, label, note, rows }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly RenderingRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`rendering-${title}`}>
        <div style={sampleGrid}>{rows.map((row) => row.sample)}</div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ImageRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-rendering:auto",
      guidance: "Use the browser default interpolation for ordinary images.",
      css: "image-rendering:auto;",
      sample: <ImageSample key="auto" label="auto" className="image-rendering:auto" style={{ imageRendering: "auto" } as CSSProperties} />,
    },
    {
      className: "image-rendering:edge",
      guidance: "TeaCSS alias for crisp-edges; use when crisp pixel art should keep hard contrast.",
      css: "image-rendering:crisp-edges;",
      sample: <ImageSample key="edge" label="edge alias" className="image-rendering:edge" style={{ imageRendering: "crisp-edges" } as CSSProperties} />,
    },
    {
      className: "image-rendering:crisp-edges",
      guidance: "Use the canonical crisp-edges value for sharp upscaled icons or pixel art where supported.",
      css: "image-rendering:crisp-edges;",
      sample: <ImageSample key="crisp-edges" label="crisp-edges" className="image-rendering:crisp-edges" style={{ imageRendering: "crisp-edges" } as CSSProperties} />,
    },
    {
      className: "image-rendering:pixelated",
      guidance: "Preserves blocky pixel edges when a tiny bitmap is scaled up.",
      css: "image-rendering:pixelated;",
      sample: <ImageSample key="pixelated" label="pixelated" className="image-rendering:pixelated" style={{ imageRendering: "pixelated" } as CSSProperties} />,
    },
    {
      className: "image-rendering:smooth",
      guidance: "Use for smooth photos or illustrations that should avoid jagged scaling where supported.",
      css: "image-rendering:smooth;",
      sample: <ImageSample key="smooth" label="smooth" className="image-rendering:smooth" style={{ imageRendering: "smooth" } as CSSProperties} />,
    },
    {
      className: "image-rendering:high-quality",
      guidance: "Requests higher-quality interpolation where supported; browsers may treat it like auto.",
      css: "image-rendering:high-quality;",
      sample: <ImageSample key="high-quality" label="high-quality" className="image-rendering:high-quality" style={{ imageRendering: "high-quality" } as unknown as CSSProperties} />,
    },
    ...cssWideRenderingRows("image-rendering", "image-rendering"),
  ];
  return <RenderingGuidedDemo title="image-rendering" intro="Image rendering controls how the browser scales raster images." label="image-rendering:" note="Use this when scaled pixel art, icons, photos, or low-resolution images need a specific interpolation style." rows={rows} />;
}

export function WillChangeDemo() {
  const rows: RenderingRow[] = [
    {
      className: "will-change:auto",
      guidance: "Use the default when no rendering hint is needed.",
      css: "will-change:auto;",
      sample: (
        <KeywordSample key="auto" label="auto" className="will-change:auto" style={{ willChange: "auto" }}>
          default
        </KeywordSample>
      ),
    },
    {
      className: "will-change:scroll",
      guidance: "TeaCSS alias for scroll-position; use shortly before scroll position is expected to change.",
      css: "will-change:scroll-position;",
      sample: (
        <KeywordSample key="scroll" label="scroll" className="will-change:scroll" style={{ willChange: "scroll-position" }}>
          scroll position
        </KeywordSample>
      ),
    },
    {
      className: "will-change:contents",
      guidance: "Use when the element's contents are about to change in a way the browser can prepare for.",
      css: "will-change:contents;",
      sample: (
        <KeywordSample key="contents" label="contents" className="will-change:contents" style={{ willChange: "contents" }}>
          contents
        </KeywordSample>
      ),
    },
    {
      className: "will-change:transform",
      guidance: "Hints that transform will change soon so the browser can prepare rendering work ahead of time.",
      css: "will-change:transform;",
      sample: (
        <KeywordSample key="transform" label="transform" className="will-change:transform" style={{ willChange: "transform" }}>
          promoted layer
        </KeywordSample>
      ),
    },
    ...cssWideRenderingRows("will-change", "will-change"),
  ];
  return <RenderingGuidedDemo title="will-change" intro="Will-change hints which properties may animate or update soon." label="will-change:" note="Use only for elements that are about to change; leaving it on permanently can waste memory." rows={rows} />;
}

export function TextRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "text-rendering:auto",
      guidance: "Use the browser default balance of speed, legibility, and geometric precision.",
      css: "text-rendering:auto;",
      sample: <TextSample key="auto" label="auto" className="text-rendering:auto" textRendering="auto" />,
    },
    {
      className: "text-rendering:optimizeSpeed",
      guidance: "Prioritizes faster text drawing over expensive typographic refinements.",
      css: "text-rendering:optimizeSpeed;",
      sample: <TextSample key="optimizeSpeed" label="optimizeSpeed" className="text-rendering:optimizeSpeed" textRendering="optimizeSpeed" />,
    },
    {
      className: "text-rendering:speed",
      guidance: "Aliases optimizeSpeed for a shorter TeaCSS value when speed is the intent.",
      css: "text-rendering:optimizeSpeed;",
      sample: <TextSample key="speed" label="speed alias" className="text-rendering:speed" textRendering="optimizeSpeed" />,
    },
    {
      className: "text-rendering:optimizeLegibility",
      guidance: "Requests legibility optimizations such as kerning and ligatures where the browser supports them.",
      css: "text-rendering:optimizeLegibility;",
      sample: <TextSample key="optimizeLegibility" label="optimizeLegibility" className="text-rendering:optimizeLegibility" textRendering="optimizeLegibility" />,
    },
    {
      className: "text-rendering:legibility",
      guidance: "Aliases optimizeLegibility for copy where readable typography matters more than paint speed.",
      css: "text-rendering:optimizeLegibility;",
      sample: <TextSample key="legibility" label="legibility alias" className="text-rendering:legibility" textRendering="optimizeLegibility" />,
    },
    {
      className: "text-rendering:geometricPrecision",
      guidance: "Preserves geometric accuracy for text paths and transforms where supported.",
      css: "text-rendering:geometricPrecision;",
      sample: <TextSample key="geometricPrecision" label="geometricPrecision" className="text-rendering:geometricPrecision" textRendering="geometricPrecision" />,
    },
    {
      className: "text-rendering:precision",
      guidance: "Aliases geometricPrecision for places where exact glyph geometry is the intent.",
      css: "text-rendering:geometricPrecision;",
      sample: <TextSample key="precision" label="precision alias" className="text-rendering:precision" textRendering="geometricPrecision" />,
    },
    ...cssWideRenderingRows("text-rendering", "text-rendering"),
  ];
  return (
    <RenderingGuidedDemo
      title="text-rendering"
      intro="Text rendering hints whether to optimize for speed, legibility, or geometry."
      label="text-rendering:"
      note="Aliases map to the longer CSS keywords. The visual effect is subtle and browser dependent, so use it as a rendering hint rather than a layout control."
      rows={rows}
    />
  );
}

export function ImageOrientationDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-orientation:from-image",
      guidance: "Respects EXIF orientation metadata from the source image when such metadata exists.",
      css: "image-orientation:from-image;",
      sample: <ImageSample key="from-image" label="from-image" className="image-orientation:from-image" style={{ imageOrientation: "from-image" } as CSSProperties} />,
    },
    {
      className: "image-orientation:none",
      guidance: "Ignores source image orientation metadata and renders from the encoded pixel data.",
      css: "image-orientation:none;",
      sample: <ImageSample key="none" label="none" className="image-orientation:none" style={{ imageOrientation: "none" } as CSSProperties} />,
    },
    ...cssWideRenderingRows("image-orientation", "image-orientation"),
    {
      className: "image-orientation:[90deg_flip]",
      guidance: "Applies a manual orientation value; underscores become spaces inside arbitrary values.",
      css: "image-orientation:90deg flip;",
      sample: <ImageSample key="manual" label="[90deg_flip]" className="image-orientation:[90deg_flip]" style={{ imageOrientation: "90deg flip" } as CSSProperties} />,
    },
  ];
  return <RenderingGuidedDemo title="image-orientation" intro="Image orientation controls whether an image honors source metadata or a manual rotation/flip." label="image-orientation:" note="The visible effect requires image orientation data or a source where rotation and flip are meaningful." rows={rows} />;
}

export function ImageResolutionDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-resolution:from-image",
      guidance: "Uses the image file's own density metadata when it exists, otherwise falls back to the default 1dppx.",
      css: "image-resolution:from-image;",
      sample: (
        <ImageResolutionSample key="from-image" label="from-image" className="image-resolution:from-image" value="from-image">
          metadata
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:[from-image_snap]",
      guidance: "Uses image metadata, then rounds that density so image pixels map cleanly to device pixels.",
      css: "image-resolution:from-image snap;",
      sample: (
        <ImageResolutionSample key="from-image-snap" label="[from-image_snap]" className="image-resolution:[from-image_snap]" value="from-image snap">
          metadata snapped
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:1dppx",
      guidance: "Treats one image pixel as one CSS px, matching the initial CSS assumption.",
      css: "image-resolution:1dppx;",
      sample: (
        <ImageResolutionSample key="1dppx" label="1dppx" className="image-resolution:1dppx" value="1dppx">
          default density
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:2dppx",
      guidance: "Treats the raster as a two-device-pixel-density image, useful for high-density screen assets.",
      css: "image-resolution:2dppx;",
      sample: (
        <ImageResolutionSample key="2dppx" label="2dppx" className="image-resolution:2dppx" value="2dppx">
          retina asset
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:96dpi",
      guidance: "Uses the CSS screen reference density: 96 dots per inch.",
      css: "image-resolution:96dpi;",
      sample: (
        <ImageResolutionSample key="96dpi" label="96dpi" className="image-resolution:96dpi" value="96dpi">
          screen reference
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:300dpi",
      guidance: "Sizes a high-resolution print image from a 300 dots-per-inch density.",
      css: "image-resolution:300dpi;",
      sample: (
        <ImageResolutionSample key="300dpi" label="300dpi" className="image-resolution:300dpi" value="300dpi">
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
        <ImageResolutionSample key="metadata-fallback" label="[from-image_300dpi]" className="image-resolution:[from-image_300dpi]" value="from-image 300dpi">
          metadata or 300dpi
        </ImageResolutionSample>
      ),
    },
    {
      className: "image-resolution:[300dpi_snap]",
      guidance: "Combines an explicit resolution with snap when the image should align to device pixels.",
      css: "image-resolution:300dpi snap;",
      sample: (
        <ImageResolutionSample key="snap-fallback" label="[300dpi_snap]" className="image-resolution:[300dpi_snap]" value="300dpi snap">
          300dpi snapped
        </ImageResolutionSample>
      ),
    },
  ];
  return (
    <RenderingGuidedDemo
      title="image-resolution"
      intro="Image resolution sets the preferred pixel density used to determine raster image sizing."
      label="image-resolution:"
      note="This affects raster images, including content images and decorative image layers; vector formats do not have a natural pixel density to override."
      rows={rows}
    />
  );
}

export function ViewTransitionNameDemo() {
  const rows: RenderingRow[] = [
    {
      className: "view-transition-name:none",
      guidance: "Opts the element out of having its own named view transition group.",
      css: "view-transition-name:none;",
      sample: (
        <KeywordSample key="none" label="none" className="view-transition-name:none" style={{ viewTransitionName: "none" } as CSSProperties}>
          untagged
        </KeywordSample>
      ),
    },
    {
      className: "view-transition-name:header",
      guidance: "Names the element as the header transition group for the View Transitions API.",
      css: "view-transition-name:header;",
      sample: (
        <KeywordSample key="header" label="header" className="view-transition-name:header" style={{ viewTransitionName: "header" } as CSSProperties}>
          tagged: header
        </KeywordSample>
      ),
    },
    {
      className: "view-transition-name:[a]",
      guidance: "Uses an arbitrary custom identifier when the transition name should come from a local convention.",
      css: "view-transition-name:a;",
      sample: (
        <KeywordSample key="arbitrary" label="[a]" className="view-transition-name:[a]" style={{ viewTransitionName: "a" } as CSSProperties}>
          tagged: a
        </KeywordSample>
      ),
    },
  ];
  return (
    <RenderingGuidedDemo
      title="view-transition-name"
      intro="View transition name marks an element for independent View Transitions API animation."
      label="view-transition-name:"
      note="This is a marker for transitions between document states, so the static demo shows the named element rather than an animation."
      rows={rows}
    />
  );
}
