import type { ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { type GeneratedVocabTable, supportedValueGuidance } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import motionsGeneratedTable from "../_vocab/tables.generated/motions.json";

const motionsTable = motionsGeneratedTable as GeneratedVocabTable;
const motionStageClassName = "position:relative d:grid place-items:center min-w:0 max-w:full h:[132px] outline:[1px_solid_color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const motionCanvasClassName = "position:relative d:grid place-items:center w:[calc(100%_-_32px)] h:[72px] m-t:[20px]";
const motionRowClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap:3x min-w:0 max-w:full";
const motionLabelClassName = "position:absolute i-t:[6px] i-l:2x m:0 max-w:[calc(100%_-_16px)] font-family:mono font-size:[11px] line-height:[1.25] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const motionDotClassName = "position:relative z-index:1 w:[16px] h:[16px] bg-color:#0f766e radius:full";
const motionMarkerClassName = "position:relative z-index:1 w:[30px] h:[18px] bg-color:#0f766e clip-path:[polygon(0_0,70%_0,100%_50%,70%_100%,0_100%,25%_50%)]";
const guideStrokeClassName = "border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_28%,transparent)]";
const guideLineClassName = "position:absolute h:[1px] bg-color:[color-mix(in_oklab,currentColor_24%,transparent)] transform-origin:left";
// Static guides keep each computed motion-path value inspectable without timing-dependent animation.
const motionGuideClassNames = {
  box: `position:absolute i:0 ${guideStrokeClassName}`,
  circle: `position:absolute w:[64px] h:[64px] radius:full ${guideStrokeClassName}`,
  diagonal: `${guideLineClassName} i-l:50% i-t:50% w:[36px] rotate:-45`,
  horizontal: `${guideLineClassName} i-l:50% i-t:50% w:50%`,
  "auto-horizontal": `${guideLineClassName} i-l:[calc(50%_-_8px)] i-t:[calc(50%_-_8px)] w:[calc(50%_+_8px)]`,
  none: "d:none",
  "top-horizontal": `${guideLineClassName} i-l:[16px] i-t:[16px] w:[calc(100%_-_16px)]`,
} as const;

function motionGuidance(property: string, value: string) {
  if (property === "offset-path") {
    const supported = supportedValueGuidance(property, value);
    if (supported) return supported;
    if (value === "none") return "Clears the motion path.";
    if (value === "border-box") return "Uses the full border box perimeter as the path.";
    return `Uses ${value} as the motion path geometry.`;
  }
  if (property === "offset-distance") {
    const supported = supportedValueGuidance(property, value);
    return supported || `Places the element ${value} along its motion path.`;
  }
  if (property === "offset-rotate") {
    if (value === "auto") return "Rotates the element to follow the path tangent.";
    if (value === "reverse") return "Follows the tangent, then flips the element 180 degrees.";
    if (value.startsWith("[auto_") || value.startsWith("[reverse_")) return `Adds the explicit angle in ${value} to the tangent-following rotation.`;
    if (value.startsWith("$")) return `Reads ${property} from a CSS variable.`;
    const supported = supportedValueGuidance(property, value);
    if (supported && !value.startsWith("[")) return supported;
    return `Uses ${value} as a fixed rotation in the offset transform; it does not follow the path tangent.`;
  }
  if (property === "offset-anchor") {
    const supported = supportedValueGuidance(property, value);
    if (supported) return supported;
    return value === "auto" ? "Uses transform-origin as the point attached to the path." : `Attaches the ${value} point of the element to the path.`;
  }
  if (property === "offset-position") {
    const supported = supportedValueGuidance(property, value);
    if (supported) return supported;
    if (value === "normal") return "Does not establish an offset starting position; the path function uses its own default.";
    if (value === "auto") return "Uses the element's own top-left corner as the offset starting position.";
    return `Starts the implicit path from ${value}.`;
  }
  const supported = supportedValueGuidance(property, value);
  if (supported) return supported;
  return `Sets ${property} to ${value}.`;
}

function MotionCanvas({ property, intro, children }: { property: string; intro: ReactNode; children: ReactNode }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`motions-${property}`}
      guidance={(value) => motionGuidance(property, value)}
      intro={intro}
      label={`${property}:`}
      note="Hover any token for usage and emitted CSS."
      property={property}
      referenceNote={`Representative current CSS Motion Path values generated for ${property}.`}
      splitDemoSections
      table={motionsTable}
      title={property}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

type MotionGuide = keyof typeof motionGuideClassNames;

function MotionPathSample({ className, guide = "horizontal", label, marker = false }: { className: string; guide?: MotionGuide; label: string; marker?: boolean }) {
  return (
    <div className={motionStageClassName} data-motion-mode="static">
      <p className={motionLabelClassName}>{label}</p>
      <div className={motionCanvasClassName} data-motion-canvas="">
        <span className={motionGuideClassNames[guide]} data-motion-guide={guide} aria-hidden="true" />
        <span className={`${marker ? motionMarkerClassName : motionDotClassName} ${className}`} data-motion-target="" />
      </div>
    </div>
  );
}

export function OffsetPathDemo() {
  return (
    <MotionCanvas property="offset-path" intro="Defines the geometry a positioned element travels along (ray / shape / url / coord-box). path('…') needs a quoted string, so supply it via a $var.">
      <DemoSection label="offset-path:" note="Each dashed guide is the same geometry as its authored path: a rightward ray, an exact 32px circle, or the full border-box perimeter.">
        <div className={motionRowClassName}>
          <MotionPathSample className="offset-path:none" guide="none" label="offset-path:none" />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:50%" label="ray · 50%" />
          <MotionPathSample className="offset-path:[circle(32px_at_center)] offset-distance:50%" guide="circle" label="circle(32px) · 50%" />
          <MotionPathSample className="offset-path:border-box offset-distance:50%" guide="box" label="border-box · 50%" />
        </div>
      </DemoSection>
    </MotionCanvas>
  );
}

export function OffsetDistanceDemo() {
  return (
    <MotionCanvas property="offset-distance" intro="Controls how far along the offset-path the element sits; negative distances are valid and brackets preserve exact authored lengths.">
      <DemoSection label="offset-distance:" note="Every dot uses the same rightward ray; only the distance changes.">
        <div className={motionRowClassName}>
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:0" label="offset-distance:0" />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:[10px]" label="offset-distance:[10px]" />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:50%" label="offset-distance:50%" />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:100%" label="offset-distance:100%" />
        </div>
      </DemoSection>
    </MotionCanvas>
  );
}

export function OffsetRotateDemo() {
  return (
    <MotionCanvas property="offset-rotate" intro="Controls whether an element follows the path tangent, reverses it, uses a fixed angle, or adds an angle to the tangent.">
      <DemoSection label="offset-rotate:" note="The asymmetric arrow and 45-degree path make all four rotations visually distinct.">
        <div className={motionRowClassName}>
          <MotionPathSample className="offset-path:[ray(45deg_closest-side)] offset-distance:50% offset-rotate:auto" guide="diagonal" label="offset-rotate:auto" marker />
          <MotionPathSample className="offset-path:[ray(45deg_closest-side)] offset-distance:50% offset-rotate:reverse" guide="diagonal" label="offset-rotate:reverse" marker />
          <MotionPathSample className="offset-path:[ray(45deg_closest-side)] offset-distance:50% offset-rotate:[90deg]" guide="diagonal" label="offset-rotate:[90deg]" marker />
          <MotionPathSample className="offset-path:[ray(45deg_closest-side)] offset-distance:50% offset-rotate:[auto_90deg]" guide="diagonal" label="auto + 90deg" marker />
        </div>
      </DemoSection>
    </MotionCanvas>
  );
}

export function OffsetAnchorDemo() {
  return (
    <MotionCanvas property="offset-anchor" intro="Chooses which point of the element is attached to the path.">
      <DemoSection label="offset-anchor:" note="The auto sample uses a bottom-right transform-origin; the other samples attach the center or top-left explicitly.">
        <div className={motionRowClassName}>
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:50% transform-origin:bottom-right offset-anchor:auto offset-rotate:[0deg]" label="offset-anchor:auto" marker />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:50% offset-anchor:center offset-rotate:[0deg]" label="offset-anchor:center" marker />
          <MotionPathSample className="offset-path:[ray(90deg_farthest-side)] offset-distance:50% offset-anchor:top-left offset-rotate:[0deg]" label="offset-anchor:top-left" marker />
        </div>
      </DemoSection>
    </MotionCanvas>
  );
}

export function OffsetPositionDemo() {
  return (
    <MotionCanvas property="offset-position" intro="Sets the starting position of an implicit ray or shape path.">
      <DemoSection label="offset-position:" note="normal leaves the path function to use its own default; auto starts from the element's pre-transform top-left corner. The auto and explicit 16px 16px samples each have a guide matching their authored origin.">
        <div className={motionRowClassName}>
          <MotionPathSample className="offset-position:normal offset-path:[ray(90deg_farthest-side)] offset-distance:30%" label="offset-position:normal" />
          <MotionPathSample className="offset-position:auto offset-path:[ray(90deg_farthest-side)] offset-distance:30%" guide="auto-horizontal" label="offset-position:auto" />
          <MotionPathSample className="offset-position:[16px_16px] offset-anchor:top-left offset-path:[ray(90deg_farthest-side)] offset-distance:30%" guide="top-horizontal" label="offset-position:16px 16px" />
        </div>
      </DemoSection>
    </MotionCanvas>
  );
}
