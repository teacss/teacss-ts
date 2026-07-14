import { type CSSProperties, useId } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { MaskCoreExamples, type MaskExampleGroup, MaskTokenReference } from "./maskingGuidance";

const maskSampleClassName = "box-sizing:border-box w:[140px] h:[140px] bg-image:[linear-gradient(135deg,#0f766e,#ec4899)]";
const maskBoxModelClassName = "p:6x border-width:8 border-style:dashed border-color:[rgba(255,255,255,0.55)]";
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";
const maskModeTile = "mask-image:[radial-gradient(circle_at_center,white_0_28%,gray_29%_45%,transparent_55%)]";
const solidMask = "mask-image:[linear-gradient(black,black)] mask-size:full mask-repeat:no-repeat";
const intrinsicMaskSourceUrl = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 120 60" preserveAspectRatio="none"><path fill="white" d="M4 4h68v20H40v32H4z"/><circle cx="96" cy="40" r="16" fill="white"/></svg>')}`;
const intrinsicMaskAssetStyle = { maskImage: `url("${intrinsicMaskSourceUrl}")` } as CSSProperties;
const compositeMaskClassName = "mask-image:[radial-gradient(circle_at_38%_50%,black_0_34%,transparent_35%),radial-gradient(circle_at_62%_50%,black_0_34%,transparent_35%)]";

type StaticMaskSampleProps = {
  assetStyle?: CSSProperties;
  className: string;
  composite?: boolean;
  fixture?: "intrinsic-asymmetric";
  label?: string;
};

type MaskCanvasProps = {
  cssKeywordValues?: readonly string[];
  examplesNote: string;
  groups: readonly MaskExampleGroup[];
  intro: string;
  property: string;
  referenceNote: string;
  sourceHint?: string;
};

function StaticMaskSample({ assetStyle, className, composite = false, fixture, label = className }: StaticMaskSampleProps) {
  return (
    <LabeledSample label={label}>
      <div className={`${maskSampleClassName} ${className}`} style={assetStyle} data-dynamic-asset-style={assetStyle ? "" : undefined} data-mask-composite-sample={composite ? "" : undefined} data-mask-fixture={fixture} />
    </LabeledSample>
  );
}

function MaskCanvas({ cssKeywordValues = [], examplesNote, groups, intro, property, referenceNote, sourceHint }: MaskCanvasProps) {
  return (
    <DemoCanvasWithReference title={property} intro={intro} examplesNote={examplesNote} reference={<MaskTokenReference property={property} cssKeywordValues={cssKeywordValues} />} referenceNote={referenceNote}>
      <MaskCoreExamples groups={groups} sourceHint={sourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskClipDemo() {
  return (
    <MaskCanvas
      property="mask-clip"
      intro="Clip and origin boxes confine where the mask is painted within an element's box model."
      examplesNote="Core mask-clip forms: CSS box keywords and shorter TeaCSS box aliases."
      referenceNote="CSS keywords, TeaCSS-supported aliases, and global keywords for mask-clip."
      cssKeywordValues={["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "no-clip"]}
      groups={[
        {
          title: "CSS box keyword",
          note: "Use full CSS box names when the mask should be clipped to the exact box model area.",
          samples: [
            <StaticMaskSample key="border-box" className={`mask-clip:border-box mask-origin:border-box ${solidMask} ${maskBoxModelClassName}`} label="mask-clip:border-box mask-origin:border-box" />,
            <StaticMaskSample key="content-box" className={`mask-clip:content-box mask-origin:border-box ${solidMask} ${maskBoxModelClassName}`} label="mask-clip:content-box mask-origin:border-box" />,
          ],
        },
        {
          title: "TeaCSS box alias",
          note: "Use shorter aliases such as content when the intent matches the CSS *-box value.",
          samples: [<StaticMaskSample key="content" className={`mask-clip:content mask-origin:border-box ${solidMask} ${maskBoxModelClassName}`} label="mask-clip:content mask-origin:border-box" />],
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

function SvgMaskTypeSample({ value }: { value: "alpha" | "luminance" }) {
  const id = `mask-type-${value}-${useId().replaceAll(":", "")}`;
  const maskTypeClassName = value === "alpha" ? "mask-type:alpha" : "mask-type:luminance";
  return (
    <LabeledSample label={`mask-type:${value}`}>
      <svg className="d:block w:[140px] h:[140px]" viewBox="0 0 140 140" role="img" aria-label={`${value} SVG mask interpretation`} data-svg-mask-type={value}>
        <defs>
          <mask id={id} className={maskTypeClassName} maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="140">
            <rect width="70" height="140" fill="black" />
            <rect x="70" width="70" height="140" fill="white" />
          </mask>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#0f766e" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <rect width="140" height="140" fill={`url(#${id}-fill)`} mask={`url(#${id})`} />
      </svg>
      <span className="font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">{value === "alpha" ? "Black and white are both opaque under alpha." : "Black is hidden and white remains under luminance."}</span>
    </LabeledSample>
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
      groups={[
        {
          title: "CSS keywords",
          note: "alpha uses source alpha; luminance uses source brightness.",
          samples: [<SvgMaskTypeSample key="alpha" value="alpha" />, <SvgMaskTypeSample key="luminance" value="luminance" />],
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
      sourceHint="mask-mode:match"
      groups={[
        {
          title: "CSS keywords",
          note: "The shared white-and-gray source keeps both rings opaque under alpha; luminance fades the gray ring according to brightness.",
          samples: [<StaticMaskSample key="luminance" className={`mask-mode:luminance ${maskModeTile}`} label={`mask-mode:luminance ${maskModeTile}`} />, <StaticMaskSample key="alpha" className={`mask-mode:alpha ${maskModeTile}`} label={`mask-mode:alpha ${maskModeTile}`} />],
        },
        {
          title: "TeaCSS alias",
          note: "match is the shorter TeaCSS form for match-source.",
          samples: [<StaticMaskSample key="match" className={`mask-mode:match ${maskModeTile}`} label={`mask-mode:match ${maskModeTile}`} />],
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
      groups={[
        {
          title: "CSS keywords",
          note: "The first mask image is the current source layer; the following image is the destination below it. The four Porter-Duff operators therefore produce distinct union, source-out, overlap, and exclusive-or shapes.",
          samples: [
            <StaticMaskSample key="add" className={`mask-composite:add ${compositeMaskClassName}`} label="mask-composite:add · union" composite />,
            <StaticMaskSample key="subtract" className={`mask-composite:subtract ${compositeMaskClassName}`} label="mask-composite:subtract · source-out" composite />,
            <StaticMaskSample key="intersect" className={`mask-composite:intersect ${compositeMaskClassName}`} label="mask-composite:intersect · overlap" composite />,
            <StaticMaskSample key="exclude" className={`mask-composite:exclude ${compositeMaskClassName}`} label="mask-composite:exclude · exclusive-or" composite />,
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
      examplesNote="Core mask-size forms: intrinsic sizing, fitted sizing, the single-value full alias, and arbitrary dimensions."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for mask-size."
      cssKeywordValues={["auto", "cover", "contain"]}
      groups={[
        {
          title: "CSS size keywords",
          note: "cover fills the box, contain keeps the whole mask image visible, and auto uses the natural size.",
          samples: [
            <StaticMaskSample key="auto" className="mask-repeat:no-repeat mask-position:center mask-size:auto" label="mask-repeat:no-repeat mask-position:center mask-size:auto" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
            <StaticMaskSample key="cover" className="mask-repeat:no-repeat mask-position:center mask-size:cover" label="mask-repeat:no-repeat mask-position:center mask-size:cover" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
            <StaticMaskSample key="contain" className="mask-repeat:no-repeat mask-position:center mask-size:contain" label="mask-repeat:no-repeat mask-position:center mask-size:contain" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
          ],
        },
        {
          title: "Supported forms",
          note: "full emits the single CSS size 100% (width 100%, height auto), so it coincides visually with contain in this square box. The two-value arbitrary sample stretches the mask independently across both axes.",
          samples: [
            <StaticMaskSample key="full" className="mask-repeat:no-repeat mask-position:center mask-size:full" label="mask-repeat:no-repeat mask-position:center mask-size:full" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
            <StaticMaskSample key="arbitrary" className="mask-repeat:no-repeat mask-position:center mask-size:[100%_100%]" label="mask-repeat:no-repeat mask-position:center mask-size:[100%_100%]" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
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
      groups={[
        {
          title: "CSS position keywords",
          note: "Anchor a non-repeating mask image to a side, corner, or the center of its positioning area.",
          samples: [
            <StaticMaskSample key="top-left" className="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:top-left" label="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:top-left" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
            <StaticMaskSample key="center" className="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:center" label="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:center" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
          ],
        },
        {
          title: "Supported forms",
          note: "Use bracket syntax when the mask position needs exact two-axis CSS.",
          samples: [<StaticMaskSample key="arbitrary" className="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:[10px_20px]" label="mask-repeat:no-repeat mask-size:[96px_48px] mask-position:[10px_20px]" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />],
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
      groups={[
        {
          title: "CSS box keyword",
          note: "Use full CSS box names to choose the positioning area for the mask image.",
          samples: [
            <StaticMaskSample key="border-box" className={`mask-origin:border-box mask-clip:border-box mask-repeat:no-repeat mask-position:top-left mask-size:[72px_36px] ${maskBoxModelClassName}`} label="mask-origin:border-box mask-clip:border-box" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />,
            <StaticMaskSample
              key="content-box"
              className={`mask-origin:content-box mask-clip:border-box mask-repeat:no-repeat mask-position:top-left mask-size:[72px_36px] ${maskBoxModelClassName}`}
              label="mask-origin:content-box mask-clip:border-box"
              assetStyle={intrinsicMaskAssetStyle}
              fixture="intrinsic-asymmetric"
            />,
          ],
        },
        {
          title: "TeaCSS box alias",
          note: "Use shorter aliases such as content when the intent matches the CSS *-box value.",
          samples: [<StaticMaskSample key="content" className={`mask-origin:content mask-clip:border-box mask-repeat:no-repeat mask-position:top-left mask-size:[72px_36px] ${maskBoxModelClassName}`} label="mask-origin:content mask-clip:border-box" assetStyle={intrinsicMaskAssetStyle} fixture="intrinsic-asymmetric" />],
        },
      ]}
    />
  );
}
