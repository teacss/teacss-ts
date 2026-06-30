import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, ruleFrame, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

type RenderingRow = {
  className: string;
  guidance: ReactNode;
  sample: ReactNode;
};

const frame: CSSProperties = { ...ruleFrame, padding: 12 };
const sampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };
const imageBox: CSSProperties = { width: 96, height: 96, backgroundSize: "100% 100%" };

// A 2x2 checker upscaled, so image-rendering differences are visible.
const tinyChecker = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E%3Crect width='1' height='1' fill='%237c3aed'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%237c3aed'/%3E%3C/svg%3E\")";

function RenderingGuidedDemo({ title, intro, label, note, rows }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly RenderingRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <DemoSection label={label} note={note}>
        <div style={ruleStack}>
          <RuleGuidanceTable rows={rows} guidanceHeader="Description" anchorPrefix={`rendering-${title}`} />
          <div style={sampleGrid}>{rows.map((row) => row.sample)}</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ImageRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-rendering:pixelated",
      guidance: "Preserves hard pixel edges when a tiny bitmap is scaled up.",
      sample: <div key="pixelated" className="image-rendering:pixelated" style={{ ...imageBox, imageRendering: "pixelated", backgroundImage: tinyChecker }} />,
    },
    {
      className: "image-rendering:edge",
      guidance: "Maps to crisp-edges for contrast-preserving image scaling where supported.",
      sample: <div key="edge" className="image-rendering:edge" style={{ ...imageBox, imageRendering: "crisp-edges", backgroundImage: tinyChecker }} />,
    },
  ];
  return <RenderingGuidedDemo title="image-rendering" intro="Image rendering controls how the browser scales raster images." label="image-rendering:" note="Use this when scaled pixel art, icons, or low-resolution images need a specific interpolation style." rows={rows} />;
}

export function WillChangeDemo() {
  const rows: RenderingRow[] = [
    {
      className: "will-change:transform",
      guidance: "Hints that transform will change soon so the browser can prepare rendering work ahead of time.",
      sample: (
        <div key="will-change" className="will-change:transform" style={{ ...frame, display: "inline-block", willChange: "transform" }}>
          promoted layer
        </div>
      ),
    },
  ];
  return <RenderingGuidedDemo title="will-change" intro="Will-change hints which properties may animate or update soon." label="will-change:" note="Use only for elements that are about to change; leaving it on permanently can waste memory." rows={rows} />;
}

export function TextRenderingDemo() {
  const rows: RenderingRow[] = [
    {
      className: "text-rendering:legibility",
      guidance: "Requests legibility optimizations such as kerning and ligatures where the browser supports them.",
      sample: (
        <p key="legibility" className="text-rendering:legibility" style={{ ...frame, margin: 0, textRendering: "optimizeLegibility" }}>
          Affluent typography - fi fl ffi
        </p>
      ),
    },
  ];
  return <RenderingGuidedDemo title="text-rendering" intro="Text rendering hints whether to optimize for speed, legibility, or geometry." label="text-rendering:" note="The visual effect is subtle and browser dependent, so use it as a rendering hint rather than a layout control." rows={rows} />;
}

export function ImageOrientationDemo() {
  const rows: RenderingRow[] = [
    {
      className: "image-orientation:from-image",
      guidance: "Respects orientation metadata from the source image when such metadata exists.",
      sample: <div key="from-image" className="image-orientation:from-image" style={{ ...imageBox, imageOrientation: "from-image", backgroundImage: tinyChecker }} />,
    },
    {
      className: "image-orientation:[90deg_flip]",
      guidance: "Applies a manual orientation value; the checker is illustrative because it has no EXIF metadata.",
      sample: <div key="manual" className="image-orientation:[90deg_flip]" style={{ ...imageBox, imageOrientation: "90deg flip", backgroundImage: tinyChecker }} />,
    },
  ];
  return <RenderingGuidedDemo title="image-orientation" intro="Image orientation controls whether an image honors source metadata or a manual rotation/flip." label="image-orientation:" note="The visible effect requires image orientation data or a source where rotation and flip are meaningful." rows={rows} />;
}

export function ViewTransitionNameDemo() {
  const headerStyle = { viewTransitionName: "header" } as CSSProperties;
  const rows: RenderingRow[] = [
    {
      className: "view-transition-name:header",
      guidance: "Names the element as the header transition group for the View Transitions API.",
      sample: (
        <div key="header" className="view-transition-name:header" style={{ ...frame, ...headerStyle, display: "inline-block" }}>
          tagged: header
        </div>
      ),
    },
    {
      className: "view-transition-name:none",
      guidance: "Opts the element out of having its own named view transition group.",
      sample: (
        <div key="none" className="view-transition-name:none" style={{ ...frame, viewTransitionName: "none", display: "inline-block" } as CSSProperties}>
          untagged
        </div>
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
