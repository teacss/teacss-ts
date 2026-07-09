import type { CSSProperties } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { MaskCoreExamples, type MaskExampleGroup, MaskTokenReference, maskGlobalKeywordRows, maskReferenceRow } from "./maskingGuidance";

const filled = { width: 140, height: 140, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";

type StaticMaskSampleProps = {
  className: string;
  label?: string;
  style?: CSSProperties;
};

type MaskCanvasProps = {
  cssKeywordValues?: readonly string[];
  examplesNote: string;
  globalKeywordRows?: readonly ReturnType<typeof maskReferenceRow>[];
  groups: readonly MaskExampleGroup[];
  intro: string;
  property: string;
  referenceNote: string;
  sourceHint?: string;
  supportedFormRows?: readonly ReturnType<typeof maskReferenceRow>[];
};

function StaticMaskSample({ className, label = className, style = filled }: StaticMaskSampleProps) {
  return (
    <LabeledSample label={label}>
      <div className={className} style={style} />
    </LabeledSample>
  );
}

function MaskCanvas({ cssKeywordValues = [], examplesNote, globalKeywordRows, groups, intro, property, referenceNote, sourceHint, supportedFormRows }: MaskCanvasProps) {
  return (
    <DemoCanvasWithReference title={property} intro={intro} examplesNote={examplesNote} reference={<MaskTokenReference property={property} cssKeywordValues={cssKeywordValues} globalKeywordRows={globalKeywordRows} supportedFormRows={supportedFormRows} />} referenceNote={referenceNote}>
      <MaskCoreExamples groups={groups} sourceHint={sourceHint} />
    </DemoCanvasWithReference>
  );
}

const maskRepeatSupportedRows = [maskReferenceRow("mask-repeat:[repeat_space]", "mask-repeat:repeat space;", "Uses bracket syntax for a two-value mask-repeat pattern."), maskReferenceRow("mask-repeat:$value", "mask-repeat:var(--value);", "Reads mask-repeat from a value-side CSS variable.")] as const;

const maskSizeSupportedRows = [
  maskReferenceRow("mask-size:[60px_60px]", "mask-size:60px 60px;", "Uses bracket syntax for an exact two-axis mask size."),
  maskReferenceRow("mask-size:[50%_auto]", "mask-size:50% auto;", "Uses bracket syntax for a percentage plus auto mask size."),
  maskReferenceRow("mask-size:$value", "mask-size:var(--value);", "Reads mask-size from a value-side CSS variable."),
] as const;

const maskPositionSupportedRows = [maskReferenceRow("mask-position:[10px_20px]", "mask-position:10px 20px;", "Uses bracket syntax for an exact two-axis mask position."), maskReferenceRow("mask-position:$value", "mask-position:var(--value);", "Reads mask-position from a value-side CSS variable.")] as const;

const maskImageSupportedRows = [
  maskReferenceRow("mask-image:[radial-gradient(circle,black_60%,transparent_70%)]", "mask-image:radial-gradient(circle,black 60%,transparent 70%);", "Uses bracket syntax for a raw CSS mask image."),
  maskReferenceRow("mask-image:$value", "mask-image:var(--value);", "Reads mask-image from a value-side CSS variable."),
] as const;

const clipPathSupportedRows = [
  maskReferenceRow("clip-path:[polygon(50%_0,100%_100%,0_100%)]", "clip-path:polygon(50% 0,100% 100%,0 100%);", "Uses bracket syntax for an arbitrary polygon shape."),
  maskReferenceRow("clip-path:$value", "clip-path:var(--value);", "Reads clip-path from a value-side CSS variable."),
] as const;

export function MaskClipDemo() {
  return (
    <MaskCanvas
      property="mask-clip"
      intro="Clip and origin boxes confine where the mask is painted within an element's box model."
      examplesNote="Core mask-clip forms: CSS box keywords and shorter TeaCSS box aliases."
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for mask-clip."
      cssKeywordValues={["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "no-clip"]}
      globalKeywordRows={maskGlobalKeywordRows("mask-clip")}
      groups={[
        {
          title: "CSS box keyword",
          note: "Use full CSS box names when the mask should be clipped to the exact box model area.",
          samples: [<StaticMaskSample key="content-box" className={`mask-clip:content-box mask-origin:content-box ${tile}`} label={`mask-clip:content-box mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />],
        },
        {
          title: "TeaCSS box alias",
          note: "Use shorter aliases such as content when the intent matches the CSS *-box value.",
          samples: [<StaticMaskSample key="content" className={`mask-clip:content mask-origin:content ${tile}`} label={`mask-clip:content mask-origin:content ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />],
        },
      ]}
    />
  );
}

export function MaskRepeatDemo() {
  return (
    <MaskCanvas
      property="mask-repeat"
      intro="Controls whether the mask image tiles across the box."
      examplesNote="Core mask-repeat forms: CSS repeat keywords, TeaCSS aliases, and two-value repeat patterns."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-repeat."
      cssKeywordValues={["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"]}
      supportedFormRows={maskRepeatSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-repeat")}
      groups={[
        {
          title: "CSS repeat keywords",
          note: "Choose whether the same mask image repeats, spaces, rounds, or draws only once.",
          samples: [
            <StaticMaskSample key="space" className={`mask-repeat:space mask-size:[40px_40px] ${tile}`} label={`mask-repeat:space mask-size:[40px_40px] ${tile}`} />,
            <StaticMaskSample key="no-repeat" className={`mask-repeat:no-repeat mask-size:[40px_40px] ${tile}`} label={`mask-repeat:no-repeat mask-size:[40px_40px] ${tile}`} />,
          ],
        },
        {
          title: "Two-value pattern",
          note: "Use bracket syntax when horizontal and vertical repeat behavior differ.",
          samples: [<StaticMaskSample key="two-value" className={`mask-repeat:[repeat_space] mask-size:[40px_40px] ${tile}`} label={`mask-repeat:[repeat_space] mask-size:[40px_40px] ${tile}`} />],
        },
      ]}
    />
  );
}

export function MaskTypeDemo() {
  return (
    <MaskCanvas
      property="mask-type"
      intro="On SVG mask elements, chooses alpha versus luminance interpretation."
      examplesNote="Core mask-type forms: alpha and luminance interpretation."
      referenceNote="CSS keywords and global keywords for mask-type."
      cssKeywordValues={["luminance", "alpha"]}
      globalKeywordRows={maskGlobalKeywordRows("mask-type")}
      groups={[
        {
          title: "CSS keywords",
          note: "alpha uses source alpha; luminance uses source brightness.",
          samples: [<StaticMaskSample key="alpha" className={`mask-type:alpha ${tile}`} label={`mask-type:alpha ${tile}`} />, <StaticMaskSample key="luminance" className={`mask-type:luminance ${tile}`} label={`mask-type:luminance ${tile}`} />],
        },
      ]}
    />
  );
}

export function MaskModeDemo() {
  return (
    <MaskCanvas
      property="mask-mode"
      intro="Selects whether the mask's alpha or luminance drives the cut."
      examplesNote="Core mask-mode forms: alpha, luminance, source matching, and TeaCSS match alias."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-mode."
      cssKeywordValues={["alpha", "luminance", "match-source"]}
      globalKeywordRows={maskGlobalKeywordRows("mask-mode")}
      sourceHint="mask-mode:match"
      groups={[
        {
          title: "CSS keywords",
          note: "Use alpha or luminance explicitly, or match-source when the source should decide.",
          samples: [<StaticMaskSample key="luminance" className={`mask-mode:luminance ${tile}`} label={`mask-mode:luminance ${tile}`} />, <StaticMaskSample key="alpha" className={`mask-mode:alpha ${tile}`} label={`mask-mode:alpha ${tile}`} />],
        },
        {
          title: "TeaCSS alias",
          note: "match is the shorter TeaCSS form for match-source.",
          samples: [<StaticMaskSample key="match" className={`mask-mode:match ${tile}`} label={`mask-mode:match ${tile}`} />],
        },
      ]}
    />
  );
}

export function MaskCompositeDemo() {
  return (
    <MaskCanvas
      property="mask-composite"
      intro="Controls how stacked mask layers combine."
      examplesNote="Core mask-composite forms: add, subtract, intersect, and exclude."
      referenceNote="CSS keywords and global keywords for mask-composite."
      cssKeywordValues={["add", "subtract", "intersect", "exclude"]}
      globalKeywordRows={maskGlobalKeywordRows("mask-composite")}
      groups={[
        {
          title: "CSS keywords",
          note: "Composite keywords decide how multiple mask layers combine before the final visible area is drawn.",
          samples: [
            <StaticMaskSample key="exclude" className="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%),linear-gradient(black,black)]" label="mask-composite:exclude mask-image:[radial-gradient(...),linear-gradient(...)]" />,
            <StaticMaskSample key="intersect" className="mask-composite:intersect mask-image:[radial-gradient(circle,black_50%,transparent_55%),linear-gradient(black,black)]" label="mask-composite:intersect mask-image:[radial-gradient(...),linear-gradient(...)]" />,
          ],
        },
      ]}
    />
  );
}

export function MaskSizeDemo() {
  return (
    <MaskCanvas
      property="mask-size"
      intro="Sizes the mask image with keywords or explicit dimensions."
      examplesNote="Core mask-size forms: cover, contain, full stretch, and arbitrary dimensions."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-size."
      cssKeywordValues={["auto", "cover", "contain"]}
      supportedFormRows={maskSizeSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-size")}
      groups={[
        {
          title: "CSS size keywords",
          note: "cover fills the box, contain keeps the whole mask image visible, and auto uses the natural size.",
          samples: [
            <StaticMaskSample key="cover" className={`mask-repeat:no-repeat mask-size:cover ${tile}`} label={`mask-repeat:no-repeat mask-size:cover ${tile}`} />,
            <StaticMaskSample key="contain" className={`mask-repeat:no-repeat mask-size:contain ${tile}`} label={`mask-repeat:no-repeat mask-size:contain ${tile}`} />,
          ],
        },
        {
          title: "Supported forms",
          note: "Use full for a 100% two-axis stretch, or bracket syntax for exact dimensions.",
          samples: [
            <StaticMaskSample key="full" className={`mask-repeat:no-repeat mask-size:full ${tile}`} label={`mask-repeat:no-repeat mask-size:full ${tile}`} />,
            <StaticMaskSample key="arbitrary" className={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} label={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} />,
          ],
        },
      ]}
    />
  );
}

export function MaskPositionDemo() {
  return (
    <MaskCanvas
      property="mask-position"
      intro="Anchors a mask image inside its positioning area. Use `mask-position:*` for sides and corners, or bracket syntax when both axes need exact lengths or percentages."
      examplesNote="Core mask-position forms: side anchors, corner anchors, and exact two-axis positions."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-position."
      cssKeywordValues={["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]}
      supportedFormRows={maskPositionSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-position")}
      groups={[
        {
          title: "CSS position keywords",
          note: "Anchor a non-repeating mask image to a side, corner, or the center of its positioning area.",
          samples: [
            <StaticMaskSample key="top-left" className={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} label={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} />,
            <StaticMaskSample key="center" className={`mask-repeat:no-repeat mask-size:contain mask-position:center ${tile}`} label={`mask-repeat:no-repeat mask-size:contain mask-position:center ${tile}`} />,
          ],
        },
        {
          title: "Supported forms",
          note: "Use bracket syntax when the mask position needs exact two-axis CSS.",
          samples: [<StaticMaskSample key="arbitrary" className={`mask-repeat:no-repeat mask-size:[40px_40px] mask-position:[10px_20px] ${tile}`} label={`mask-repeat:no-repeat mask-size:[40px_40px] mask-position:[10px_20px] ${tile}`} />],
        },
      ]}
    />
  );
}

export function MaskImageDemo() {
  return (
    <MaskCanvas
      property="mask-image"
      intro="A raw mask image cuts the box down to the image's opaque regions."
      examplesNote="Core mask-image forms: clearing the image and supplying arbitrary CSS images."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-image."
      cssKeywordValues={["none"]}
      supportedFormRows={maskImageSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-image")}
      sourceHint="mask-image:none"
      groups={[
        {
          title: "CSS keyword",
          note: "none removes the mask image, so the element is not cut by this property.",
          samples: [<StaticMaskSample key="none" className="mask-image:none" label="mask-image:none" />],
        },
        {
          title: "Supported forms",
          note: "Use bracket syntax for raw image functions such as radial gradients.",
          samples: [<StaticMaskSample key="radial" className="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" label="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" />],
        },
      ]}
    />
  );
}

export function ClipPathDemo() {
  return (
    <MaskCanvas
      property="clip-path"
      intro="Clips the box to a basic shape or polygon, without using mask image alpha."
      examplesNote="Core clip-path forms: none, common basic shapes, arbitrary polygons, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for clip-path."
      cssKeywordValues={["none"]}
      supportedFormRows={clipPathSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("clip-path")}
      sourceHint="clip-path:none"
      groups={[
        {
          title: "CSS keyword",
          note: "none removes clipping so the whole box is visible.",
          samples: [<StaticMaskSample key="none" className="clip-path:none" label="clip-path:none" />],
        },
        {
          title: "Supported forms",
          note: "Use bracket syntax for a complete CSS basic shape or polygon.",
          samples: [<StaticMaskSample key="circle" className="clip-path:[circle(50%)]" label="clip-path:[circle(50%)]" />, <StaticMaskSample key="polygon" className="clip-path:[polygon(50%_0,100%_100%,0_100%)]" label="clip-path:[polygon(50%_0,100%_100%,0_100%)]" />],
        },
      ]}
    />
  );
}

export function MaskOriginDemo() {
  return (
    <MaskCanvas
      property="mask-origin"
      intro="Chooses which box the mask image is positioned against."
      examplesNote="Core mask-origin forms: CSS box keywords and shorter TeaCSS box aliases."
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for mask-origin."
      cssKeywordValues={["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"]}
      globalKeywordRows={maskGlobalKeywordRows("mask-origin")}
      groups={[
        {
          title: "CSS box keyword",
          note: "Use full CSS box names to choose the positioning area for the mask image.",
          samples: [<StaticMaskSample key="content-box" className={`mask-origin:content-box ${tile}`} label={`mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />],
        },
        {
          title: "TeaCSS box alias",
          note: "Use shorter aliases such as content when the intent matches the CSS *-box value.",
          samples: [<StaticMaskSample key="content" className={`mask-origin:content ${tile}`} label={`mask-origin:content ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />],
        },
      ]}
    />
  );
}
