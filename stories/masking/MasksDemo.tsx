import type { CSSProperties } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { MaskCoreExamples, type MaskExampleGroup, MaskTokenReference, maskGlobalKeywordRows, maskReferenceRow } from "./maskingGuidance";

const filled = { width: 140, height: 140, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";
const borderedBox = { width: 140, height: 140, border: "20px solid #0f766e", background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const maskSrc = "mask-border-source:[linear-gradient(45deg,black,transparent)]";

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

const maskBorderSourceSupportedRows = [
  maskReferenceRow("mask-border-source:[linear-gradient(black,transparent)]", "mask-border-source:linear-gradient(black,transparent);", "Uses bracket syntax for a gradient mask-border source."),
  maskReferenceRow("mask-border-source:$value", "mask-border-source:var(--value);", "Reads mask-border-source from a value-side CSS variable."),
] as const;

const maskBorderSliceSupportedRows = [
  maskReferenceRow("mask-border-slice:[20_fill]", "mask-border-slice:20 fill;", "Uses bracket syntax for a slice value that also keeps the center region."),
  maskReferenceRow("mask-border-slice:$value", "mask-border-slice:var(--value);", "Reads mask-border-slice from a value-side CSS variable."),
] as const;

const maskBorderWidthSupportedRows = [maskReferenceRow("mask-border-width:30px", "mask-border-width:30px;", "Uses a CSS length for mask-border-width."), maskReferenceRow("mask-border-width:$value", "mask-border-width:var(--value);", "Reads mask-border-width from a value-side CSS variable.")] as const;

const maskBorderOutsetSupportedRows = [maskReferenceRow("mask-border-outset:10", "mask-border-outset:10;", "Outsets the mask border area by a numeric value."), maskReferenceRow("mask-border-outset:$value", "mask-border-outset:var(--value);", "Reads mask-border-outset from a value-side CSS variable.")] as const;

const maskBorderRepeatSupportedRows = [
  maskReferenceRow("mask-border-repeat:[round_space]", "mask-border-repeat:round space;", "Uses bracket syntax for different horizontal and vertical repeat modes."),
  maskReferenceRow("mask-border-repeat:$value", "mask-border-repeat:var(--value);", "Reads mask-border-repeat from a value-side CSS variable."),
] as const;

const maskBorderModeSupportedRows = [maskReferenceRow("mask-border-mode:$value", "mask-border-mode:var(--value);", "Reads mask-border-mode from a value-side CSS variable.")] as const;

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
      intro="Anchors the mask image within the box."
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

export function MaskBorderSourceDemo() {
  return (
    <MaskCanvas
      property="mask-border-source"
      intro="The image whose edges are sliced into a mask applied to the element's border area."
      examplesNote="Core mask-border-source forms: none, image URLs, gradients, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-border-source."
      cssKeywordValues={["none"]}
      supportedFormRows={maskBorderSourceSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-source")}
      groups={[
        {
          title: "Supported forms",
          note: "Use bracket syntax for the source image that will be sliced into the mask border.",
          samples: [<StaticMaskSample key="gradient" className="mask-border-source:[linear-gradient(black,transparent)] mask-border-slice:[20_fill]" label="mask-border-source:[linear-gradient(black,transparent)] mask-border-slice:[20_fill]" style={borderedBox} />],
        },
      ]}
    />
  );
}

export function MaskBorderSliceDemo() {
  return (
    <MaskCanvas
      property="mask-border-slice"
      intro="Slices the source into nine regions: corners, edges, and an optional filled middle."
      examplesNote="Core mask-border-slice forms: numbers, percentages, fill, and variables."
      referenceNote="TeaCSS-supported forms and global keywords for mask-border-slice."
      supportedFormRows={maskBorderSliceSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-slice")}
      groups={[
        {
          title: "Supported forms",
          note: "Use bracket syntax when the slice value also needs the fill keyword.",
          samples: [<StaticMaskSample key="fill" className={`${maskSrc} mask-border-slice:[20_fill]`} label={`${maskSrc} mask-border-slice:[20_fill]`} style={borderedBox} />],
        },
      ]}
    />
  );
}

export function MaskBorderWidthDemo() {
  return (
    <MaskCanvas
      property="mask-border-width"
      intro="Controls the width of the mask border with lengths, percentages, numeric multiples of border width, or auto."
      examplesNote="Core mask-border-width forms: auto, numeric values, lengths, two-axis values, and variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-border-width."
      cssKeywordValues={["auto"]}
      supportedFormRows={maskBorderWidthSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-width")}
      groups={[
        {
          title: "Supported forms",
          note: "Use lengths or variables when the mask border band should not follow the element's border width.",
          samples: [<StaticMaskSample key="width" className={`${maskSrc} mask-border-slice:[20_fill] mask-border-width:30px`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-width:30px`} style={borderedBox} />],
        },
      ]}
    />
  );
}

export function MaskBorderOutsetDemo() {
  return (
    <MaskCanvas
      property="mask-border-outset"
      intro="Pushes the mask border outward beyond the border box by a length or number."
      examplesNote="Core mask-border-outset forms: numeric outsets, two-axis values, and variables."
      referenceNote="TeaCSS-supported forms and global keywords for mask-border-outset."
      supportedFormRows={maskBorderOutsetSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-outset")}
      groups={[
        {
          title: "Supported forms",
          note: "Use numeric values or variables to push the mask border area outside the border box.",
          samples: [<StaticMaskSample key="outset" className={`${maskSrc} mask-border-slice:[20_fill] mask-border-outset:10`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-outset:10`} style={borderedBox} />],
        },
      ]}
    />
  );
}

export function MaskBorderRepeatDemo() {
  return (
    <MaskCanvas
      property="mask-border-repeat"
      intro="Controls how edge slices fill the border area: stretch, repeat, round, or space."
      examplesNote="Core mask-border-repeat forms: CSS repeat keywords, two-value patterns, and variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-border-repeat."
      cssKeywordValues={["stretch", "repeat", "round", "space"]}
      supportedFormRows={maskBorderRepeatSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-repeat")}
      groups={[
        {
          title: "CSS keywords",
          note: "Repeat keywords decide how the sliced edge pieces fill the mask border area.",
          samples: [<StaticMaskSample key="round" className={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:round`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:round`} style={borderedBox} />],
        },
        {
          title: "Supported forms",
          note: "Use bracket syntax when horizontal and vertical mask-border-repeat values differ.",
          samples: [<StaticMaskSample key="two-value" className={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:[round_space]`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:[round_space]`} style={borderedBox} />],
        },
      ]}
    />
  );
}

export function MaskBorderModeDemo() {
  return (
    <MaskCanvas
      property="mask-border-mode"
      intro="Chooses whether the source's luminance or alpha channel defines the mask border."
      examplesNote="Core mask-border-mode forms: luminance, alpha, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-border-mode."
      cssKeywordValues={["luminance", "alpha"]}
      supportedFormRows={maskBorderModeSupportedRows}
      globalKeywordRows={maskGlobalKeywordRows("mask-border-mode")}
      groups={[
        {
          title: "CSS keywords",
          note: "luminance uses source brightness; alpha uses the source alpha channel.",
          samples: [
            <div key="luminance" style={{ display: "grid", gap: 8 }}>
              <StaticMaskSample className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:luminance`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:luminance`} style={borderedBox} />
              <BrowserGatedCssNote property="mask-border-mode" value="luminance" effect="a guaranteed live alpha-vs-luminance comparison" />
            </div>,
            <StaticMaskSample key="alpha" className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:alpha`} label={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:alpha`} style={borderedBox} />,
          ],
        },
      ]}
    />
  );
}
