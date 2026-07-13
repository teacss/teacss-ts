import type { ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { type GeneratedVocabTable, supportedValueGuidance } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { tokenValueFromClassName } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const transformsTable = { ...tables.transforms, ...tables.motions } as GeneratedVocabTable;

// Per-property demos: each renders above its property's reference list.
// Transforms are statically visible, so each shows several representative
// values side by side. Where it clarifies the effect, a dashed "ghost" marks
// the element's original (untransformed) footprint behind the transformed box.

const transformBoxLayoutClassName = "w:[80px] h:[56px] d:grid place-items:center text-color:#fff font-size:[12px] font-weight:[650] text-align:center box-sizing:border";
const transformBoxClassName = `${transformBoxLayoutClassName} bg-color:#0f766e`;
const transformStageBaseClassName = "position:relative d:grid place-items:center min-w:0 max-w:full outline:[1px_solid_color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const transformStageHeightClassNames = { default: "h:[130px]", tall: "h:[180px]", vertical: "h:[190px]", origin: "h:[220px]" } as const;
const transformRowClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,130px),1fr))] gap:3x min-w:0 max-w:full";
const transformWideRowClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap:3x min-w:0 max-w:full";
const transformGhostClassName = "position:absolute w:[80px] h:[56px] border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_35%,transparent)] pointer-events:none";
const transformLabelClassName = "position:absolute i-t:[6px] i-l:2x m:0 max-w:[calc(100%_-_16px)] font-family:mono font-size:[11px] line-height:[1.25] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const transformParentClassName = "w:full h:full d:grid place-items:center min-w:0";

type TransformStageHeight = keyof typeof transformStageHeightClassNames;

type TransformSample = {
  className: string;
  label?: ReactNode;
  children?: ReactNode;
  stageClassName?: string;
  stageHeight?: TransformStageHeight;
  boxClassName?: string;
  withGhost?: boolean;
  parentClassName?: string;
};

function transformGuidance(property: string, value: string) {
  const supported = supportedValueGuidance(property, value);
  if (supported) return supported;

  if (property === "rotate" || property === "rotate-z") {
    if (value === "none") return "Disables the individual rotate property.";
    if (value === "0") return "Leaves the box at its original angle.";
    return value.startsWith("-") ? `Rotates counter-clockwise by ${value.slice(1)} degrees.` : `Rotates clockwise by ${value} degrees.`;
  }
  if (property === "rotate-x") return `Rotates around the horizontal x axis by ${value} degrees; perspective makes the depth visible.`;
  if (property === "rotate-y") return `Rotates around the vertical y axis by ${value} degrees; perspective makes the depth visible.`;
  if (property === "scale") {
    if (value === "none") return "Disables the individual scale property so no independent scale is applied.";
    return `Scales both axes using the authored ${value} value.`;
  }
  if (property === "scale-x" || property === "scale-y" || property === "scale-z") {
    const axis = property.slice("scale-".length);
    if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)\/[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) {
      const [numerator, denominator] = value.split("/").map(Number);
      return `Scales the ${axis} axis to ${(numerator / denominator) * 100}% of its original size.`;
    }
    if (value === "100") return `Keeps the ${axis} axis at its original 100% size.`;
    return Number(value) < 100 ? `Shrinks the ${axis} axis to ${value}% of its original size.` : `Expands the ${axis} axis to ${value}% of its original size.`;
  }
  if (property === "translate") {
    if (value === "none") return "Disables the individual translate property.";
    if (value === "full") return "Moves along the x axis by the element's own full width.";
    if (value === "1/2") return "Moves along the x axis by 50% of the element size.";
    return `Moves along the x axis by spacing step ${value}.`;
  }
  if (property === "translate-x" || property === "translate-y" || property === "translate-z") {
    const axis = property.slice("translate-".length);
    if (value === "full") return `Moves one full element size along the ${axis} axis.`;
    return `Moves along the ${axis} axis by spacing step ${value}.`;
  }
  if (property === "transform") {
    if (value === "none") return "Clears the transform property so no transform-function list is applied.";
    return "Applies the authored transform-function list in source order.";
  }
  if (property === "transform-box") {
    if (value === "border") return "Uses the border box as the transform reference box.";
    if (value === "content") return "Uses the content box as the transform reference box.";
    if (value === "fill") return "Uses the SVG fill box as the transform reference box.";
    if (value === "stroke") return "Uses the SVG stroke box as the transform reference box.";
    return "Uses the nearest SVG viewport as the transform reference box.";
  }
  if (property === "transform-style") return value === "3d" ? "Preserves child elements in 3D space." : "Flattens child transforms onto the parent's plane.";
  if (property === "transform-origin") return `Uses ${value} as the pivot point for rotate and scale transforms.`;
  if (property === "perspective") {
    if (value === "none") return "Removes the perspective depth projection from the parent.";
    return `Projects transformed children from a ${value} viewing distance.`;
  }
  if (property === "perspective-origin") return `Places the perspective vanishing point at ${value}.`;
  if (property === "backface-visibility") return value === "hidden" ? "Hides the element when its back face points toward the viewer." : "Keeps the element painted when its back face points toward the viewer.";
  if (property === "skew") return `Slants the element along x by ${value} degrees; the omitted y angle defaults to 0.`;
  if (property === "skew-x") return `Slants the element horizontally by ${value} degrees.`;
  if (property === "skew-y") return `Slants the element vertically by ${value} degrees.`;
  if (property === "zoom") {
    if (value.endsWith("%")) return `Sets layout zoom to ${value}.`;
    return value === "1" ? "Keeps the element at its normal layout size." : `Sets layout zoom to a ${value} scale factor.`;
  }
  if (property === "offset-path") {
    if (value === "none") return "Clears the motion path.";
    if (value === "border-box") return "Uses the border box as the motion path reference box.";
    return `Uses ${value} as the motion path geometry.`;
  }
  if (property === "offset-distance") return `Places the element ${value} along its motion path.`;
  if (property === "offset-rotate") {
    if (value === "auto") return "Rotates the element to follow the path tangent.";
    if (value === "reverse") return "Follows the path tangent, then flips the element 180 degrees.";
    return `Uses ${value} as the path-following rotation.`;
  }
  if (property === "offset-anchor") {
    if (value === "auto") return "Uses the transform-origin as the point attached to the path.";
    return `Attaches the ${value} point of the element to the path.`;
  }
  if (property === "offset-position") {
    if (value === "normal") return "Uses the normal starting position for an implicit path.";
    if (value === "auto") return "Lets the browser derive the path starting position.";
    return `Starts the implicit path from ${value}.`;
  }

  return `Sets ${property} to ${value}.`;
}

function TransformCanvas({ property, intro, children }: { property: string; intro: ReactNode; children: ReactNode }) {
  const note = "Hover any token for usage and emitted CSS.";
  const referenceFamily = property.startsWith("offset-") ? "motion-path" : "transform";
  return (
    <StandardGeneratedDemo
      anchorPrefix={`transforms-${property}`}
      guidance={(value) => transformGuidance(property, value)}
      intro={intro}
      label={`${property}:`}
      note={note}
      property={property}
      referenceNote={`Representative CSS ${referenceFamily} values generated for ${property}; the examples above also show authored dynamic forms where useful.`}
      splitDemoSections
      table={transformsTable}
      title={property}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

function TransformSampleCell({ className, label, children, stageClassName, stageHeight = "default", boxClassName, withGhost = false, parentClassName }: TransformSample) {
  const stageClasses = `${transformStageBaseClassName} ${transformStageHeightClassNames[stageHeight]}${stageClassName ? ` ${stageClassName}` : ""}`;
  const boxClasses = `${transformBoxClassName}${boxClassName ? ` ${boxClassName}` : ""} ${className}`;
  const content = (
    <div className={boxClasses} data-transform-target="">
      {children ?? tokenValueFromClassName(className)}
    </div>
  );

  return (
    <div className={stageClasses} data-transform-stage="">
      <p className={transformLabelClassName}>{label ?? className}</p>
      {withGhost ? <div className={transformGhostClassName} aria-hidden="true" /> : null}
      {parentClassName ? <div className={`${transformParentClassName} ${parentClassName}`}>{content}</div> : content}
    </div>
  );
}

function TransformSampleGrid({ samples, withGhost = false, stageClassName, stageHeight, parentClassName, rowClassName = transformRowClassName }: { samples: readonly TransformSample[]; withGhost?: boolean; stageClassName?: string; stageHeight?: TransformStageHeight; parentClassName?: string; rowClassName?: string }) {
  return (
    <div className={rowClassName}>
      {samples.map((sample, index) => {
        const sampleStageClassName = [stageClassName, sample.stageClassName].filter(Boolean).join(" ");
        return <TransformSampleCell key={`${sample.className}-${index}`} {...sample} withGhost={sample.withGhost ?? withGhost} stageClassName={sampleStageClassName || undefined} stageHeight={sample.stageHeight ?? stageHeight} parentClassName={sample.parentClassName ?? parentClassName} />;
      })}
    </div>
  );
}

function PerspectiveSample({ className, label, value }: { className: string; label: string; value: "none" | "300" | "600" }) {
  return (
    <div className={`${transformStageBaseClassName} ${transformStageHeightClassNames.default}`} data-perspective-stage={value}>
      <p className={transformLabelClassName}>{label}</p>
      <div className={`${transformParentClassName} ${className}`}>
        <div className={`${transformBoxClassName} rotate-y:45`} data-transform-target="">
          {value}
        </div>
      </div>
    </div>
  );
}

const depthSceneClassName = "position:relative w:[80px] h:[56px]";
const depthFrontClassName = `${transformBoxLayoutClassName} position:absolute i:0 translate-z:[28px] bg-color:#0f766e`;
const depthBackClassName = `${transformBoxLayoutClassName} position:absolute i:0 translate-z:[-28px] bg-color:#0ea5e9`;

function ScaleZSample({ className, label }: { className: string; label: string }) {
  return (
    <div className={`${transformStageBaseClassName} ${transformStageHeightClassNames.default} perspective:300`} data-transform-context="scale-z-depth">
      <p className={transformLabelClassName}>{label}</p>
      <div className={`${depthSceneClassName} transform-style:3d rotate-y:45`} data-depth-rotator="">
        <div className={`position:relative w:full h:full transform-style:3d ${className}`} data-depth-group="">
          <div className={depthFrontClassName} data-depth-layer="front">
            front
          </div>
          <div className={depthBackClassName} data-depth-layer="back">
            back
          </div>
        </div>
      </div>
    </div>
  );
}

function TransformStyleDepthSample({ className, label }: { className: string; label: string }) {
  return (
    <div className={`${transformStageBaseClassName} ${transformStageHeightClassNames.default} perspective:300`} data-transform-context="transform-style-depth">
      <p className={transformLabelClassName}>{label}</p>
      <div className={`${depthSceneClassName} rotate-y:35 ${className}`} data-depth-group="">
        <div className={`${transformBoxLayoutClassName} position:absolute i:0 translate-z:[36px] bg-color:#0f766e`} data-depth-layer="front">
          front
        </div>
        <div className={`${transformBoxLayoutClassName} position:absolute i:0 translate-z:[-20px] bg-color:#0ea5e9`} data-depth-layer="back">
          back
        </div>
      </div>
    </div>
  );
}

const transformBoxHtmlClassNames = {
  border: "transform-box:border transform-origin:top-left rotate:18",
  content: "transform-box:content transform-origin:top-left rotate:18",
} as const;

function TransformBoxHtmlSample({ value }: { value: keyof typeof transformBoxHtmlClassNames }) {
  const className = transformBoxHtmlClassNames[value];
  return (
    <div className={`${transformStageBaseClassName} ${transformStageHeightClassNames.tall}`} data-transform-stage="">
      <p className={transformLabelClassName}>{className}</p>
      <div className={`w:[72px] h:[44px] box-sizing:content p:2x border-width:8 border-style:solid border-color:#0ea5e9 bg-color:#0f766e text-color:#fff d:grid place-items:center font-size:[12px] ${className}`} data-transform-target="">
        {value}
      </div>
    </div>
  );
}

const transformBoxSvgClassNames = {
  fill: "transform-box:fill transform-origin:top-left rotate:20",
  stroke: "transform-box:stroke transform-origin:top-left rotate:20",
  view: "transform-box:view transform-origin:top-left rotate:20",
} as const;

function TransformBoxSvgSample({ value }: { value: keyof typeof transformBoxSvgClassNames }) {
  const className = transformBoxSvgClassNames[value];
  return (
    <div className={`${transformStageBaseClassName} ${transformStageHeightClassNames.tall}`} data-transform-stage="">
      <p className={transformLabelClassName}>{className}</p>
      <svg role="img" aria-label={`${value} transform reference box`} className="w:[120px] h:[90px] overflow:visible" viewBox="0 0 120 90">
        <rect x="28" y="20" width="58" height="38" rx="4" fill="none" stroke="currentColor" strokeDasharray="4 3" opacity="0.24" />
        <rect className={className} x="28" y="20" width="58" height="38" rx="4" fill="#0f766e" stroke="#0ea5e9" strokeWidth="12" />
      </svg>
    </div>
  );
}

export function RotateDemo() {
  return (
    <TransformCanvas property="rotate" intro="Rotates the element in the 2D plane by an angle (the rotate property). The dashed ghost marks the original orientation.">
      <DemoSection label="rotate:" note="Positive values turn clockwise, negative values turn counter-clockwise, and none/0 leave the box in its original orientation.">
        <TransformSampleGrid withGhost samples={[{ className: "rotate:none" }, { className: "rotate:45" }, { className: "rotate:90" }, { className: "rotate:180" }, { className: "rotate:-45" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

export function ScaleDemo() {
  return (
    <TransformCanvas property="scale" intro="Scales both axes with percentages or unitless factors. The dashed ghost marks the original 100% footprint.">
      <DemoSection label="scale:" note="scale:none disables the individual scale property; numeric values can still be authored when a custom ratio is needed.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="scale:none" withGhost />
          <TransformSampleCell className="scale:50" withGhost />
          <TransformSampleCell className="scale:100" withGhost />
          <TransformSampleCell className="scale:[1.25]" withGhost />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function TranslateDemo() {
  return (
    <TransformCanvas property="translate" intro="Moves the element without affecting layout. A scalar sets x; bracket syntax can supply one to three components for x, y, and z. The dashed ghost marks the original position.">
      <DemoSection label="translate:" note="translate:full shifts one element width on x; bracket values can provide explicit x/y offsets and an optional z length.">
        <div className={transformWideRowClassName}>
          <TransformSampleCell className="translate:[8px_4px]" withGhost />
          <TransformSampleCell className="translate:[14px_6px]" withGhost />
          <TransformSampleCell className="translate:[8px_4px_18px]" label="translate: x y z" stageClassName="perspective:300" withGhost>
            3D
          </TransformSampleCell>
          <TransformSampleCell className="translate:full" withGhost />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function TransformDemo() {
  return (
    <TransformCanvas property="transform" intro="transform accepts an authored transform-function list. CSS also exposes separate translate, rotate, and scale properties; those are applied before the transform list in their defined order.">
      <DemoSection label="transform:" note="Compare an ordered transform list with separate individual transform properties. transform:none clears only the transform-function list.">
        <TransformSampleGrid
          samples={[
            { className: "transform:none", label: "transform:none", children: "none", withGhost: true },
            { className: "transform:[translateX(6px)_rotate(12deg)_scale(1.1)]", label: "authored transform list", children: "list", withGhost: true },
            { className: "translate:[6px_0] rotate:12 scale:110", label: "individual properties", children: "individual", withGhost: true },
          ]}
        />
      </DemoSection>
    </TransformCanvas>
  );
}

export function TransformOriginDemo() {
  return (
    <TransformCanvas property="transform-origin" intro="transform-origin moves the pivot point a transform rotates and scales around. Same rotate:45 applied, different origins.">
      <DemoSection label="transform-origin:" note="Identical rotate:45 pivots around each generated origin. The dashed box marks the original unrotated footprint.">
        <TransformSampleGrid
          rowClassName={transformWideRowClassName}
          stageHeight="origin"
          withGhost
          samples={[
            { className: "rotate:45 transform-origin:top", label: "transform-origin:top", children: "top" },
            { className: "rotate:45 transform-origin:bottom", label: "transform-origin:bottom", children: "bottom" },
            { className: "rotate:45 transform-origin:left", label: "transform-origin:left", children: "left" },
            { className: "rotate:45 transform-origin:right", label: "transform-origin:right", children: "right" },
            { className: "rotate:45 transform-origin:center", label: "transform-origin:center", children: "center" },
            { className: "rotate:45 transform-origin:top-left", label: "transform-origin:top-left", children: "top-left" },
            { className: "rotate:45 transform-origin:top-right", label: "transform-origin:top-right", children: "top-right" },
            { className: "rotate:45 transform-origin:bottom-left", label: "transform-origin:bottom-left", children: "bottom-left" },
            { className: "rotate:45 transform-origin:bottom-right", label: "transform-origin:bottom-right", children: "bottom-right" },
          ]}
        />
      </DemoSection>
      <DemoSection label="transform-origin:inherit / initial" note="The parent sets top-left explicitly: inherit uses that pivot, while initial resets the child to center.">
        <TransformSampleGrid
          rowClassName={transformWideRowClassName}
          stageHeight="origin"
          withGhost
          samples={[
            { className: "rotate:45 transform-origin:inherit", parentClassName: "transform-origin:top-left", label: "inherit · parent top-left", children: "inherit" },
            { className: "rotate:45 transform-origin:initial", parentClassName: "transform-origin:top-left", label: "initial · parent top-left", children: "initial" },
          ]}
        />
      </DemoSection>
    </TransformCanvas>
  );
}

export function PerspectiveDemo() {
  return (
    <TransformCanvas property="perspective" intro="perspective on the parent gives a transformed child distance-based depth — a smaller value exaggerates the foreshortening.">
      <DemoSection label="perspective:none" note="Removes perspective, so the child rotation is flattened without distance-based foreshortening.">
        <PerspectiveSample className="perspective:none" label="perspective:none" value="none" />
      </DemoSection>
      <DemoSection label="perspective:600 / perspective:300 with rotate-y:45" note="The same child rotation reads as more dramatic depth at the closer 300 perspective.">
        <div className={transformRowClassName}>
          <PerspectiveSample className="perspective:600" label="perspective:600" value="600" />
          <PerspectiveSample className="perspective:300" label="perspective:300" value="300" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function SkewXDemo() {
  return (
    <TransformCanvas property="skew-x" intro="Skews the element along the x axis, slanting it horizontally (composes via transform).">
      <DemoSection label="skew-x:" note="Increasing horizontal slant; the dashed ghost marks the unskewed box.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="skew-x:3" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-x:6" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-x:12" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-x:45" withGhost stageHeight="tall" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function RotateXDemo() {
  return (
    <TransformCanvas property="rotate-x" intro="3D rotation about the horizontal x axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-x:" note="Tipping the box around its horizontal axis; 90deg turns it edge-on, 180deg shows its back face.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="rotate-x:45" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-x:90" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-x:180" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-x:270" stageClassName="perspective:300" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function ScaleXDemo() {
  return (
    <TransformCanvas property="scale-x" intro="Scales the x axis only, stretching or squashing the element horizontally.">
      <DemoSection label="scale-x:" note="Width changes while height stays the same. Ghost marks the original width.">
        <TransformSampleGrid withGhost samples={[{ className: "scale-x:50" }, { className: "scale-x:75" }, { className: "scale-x:90" }, { className: "scale-x:100" }, { className: "scale-x:110" }, { className: "scale-x:125" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

export function ZoomDemo() {
  return (
    <TransformCanvas property="zoom" intro="zoom magnifies the box and its layout footprint (unlike scale, it affects surrounding layout).">
      <DemoSection label="zoom:" note="Percentages are explicit; unitless numbers are scale factors, so 1 is normal size and 1.5 matches 150%.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="zoom:50%" />
          <TransformSampleCell className="zoom:100%" />
          <TransformSampleCell className="zoom:150%" />
          <TransformSampleCell className="zoom:1.5" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function TransformBoxDemo() {
  return (
    <TransformCanvas property="transform-box" intro="transform-box chooses the reference box used by transform-origin and percentage-based transforms. HTML exposes border/content boxes; SVG adds fill, stroke, and viewport boxes.">
      <DemoSection label="transform-box:border / content" note="The same bordered, padded HTML box rotates around the selected top-left reference corner.">
        <div className={transformRowClassName}>
          <TransformBoxHtmlSample value="border" />
          <TransformBoxHtmlSample value="content" />
        </div>
      </DemoSection>
      <DemoSection label="transform-box:fill / stroke / view" note="Real SVG geometry makes the fill bounds, stroked bounds, and full viewBox reference frames observable.">
        <div className={transformRowClassName}>
          <TransformBoxSvgSample value="fill" />
          <TransformBoxSvgSample value="stroke" />
          <TransformBoxSvgSample value="view" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function TransformStyleDemo() {
  return (
    <TransformCanvas property="transform-style" intro="transform-style:3d keeps children in their own 3D space so depth reads through; flat collapses them onto the parent's plane.">
      <DemoSection label="transform-style:3d vs flat (nested z layers)" note="Both tilted parents contain children at positive and negative z positions. preserve-3d keeps that separation; flat collapses it before the parent rotation.">
        <div className={transformRowClassName}>
          <TransformStyleDepthSample className="transform-style:3d" label="transform-style:3d" />
          <TransformStyleDepthSample className="transform-style:flat" label="transform-style:flat" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function PerspectiveOriginDemo() {
  return (
    <TransformCanvas property="perspective-origin" intro="perspective-origin moves the vanishing point the 3D perspective is viewed from.">
      <DemoSection label="perspective-origin:" note="Shifting the vanishing point changes the viewing angle of the same rotate-y:45 child.">
        <TransformSampleGrid
          samples={[
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:top", label: "perspective-origin:top", children: "top" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:bottom", label: "perspective-origin:bottom", children: "bottom" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:left", label: "perspective-origin:left", children: "left" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:right", label: "perspective-origin:right", children: "right" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:center", label: "perspective-origin:center", children: "center" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:top-left", label: "perspective-origin:top-left", children: "top-left" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:top-right", label: "perspective-origin:top-right", children: "top-right" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:bottom-left", label: "perspective-origin:bottom-left", children: "bottom-left" },
            { className: "rotate-y:45", parentClassName: "perspective:300 perspective-origin:bottom-right", label: "perspective-origin:bottom-right", children: "bottom-right" },
          ]}
        />
      </DemoSection>
      <DemoSection label="perspective-origin:inherit / initial" note="The stage sets top-left explicitly: inherit keeps that vanishing point, while initial resets it to center.">
        <TransformSampleGrid
          samples={[
            { className: "rotate-y:45", stageClassName: "perspective-origin:top-left", parentClassName: "perspective:300 perspective-origin:inherit", label: "inherit · stage top-left", children: "inherit" },
            { className: "rotate-y:45", stageClassName: "perspective-origin:top-left", parentClassName: "perspective:300 perspective-origin:initial", label: "initial · stage top-left", children: "initial" },
          ]}
        />
      </DemoSection>
    </TransformCanvas>
  );
}

export function BackfaceVisibilityDemo() {
  return (
    <TransformCanvas property="backface-visibility" intro="backface-visibility:hidden hides the element once its back faces the viewer; visible keeps it painted.">
      <DemoSection label="backface-vis:" note="Every sample is flipped 180 degrees. The cascade pair inherits from an explicit hidden parent, so initial visibly resets to visible.">
        <TransformSampleGrid
          stageClassName="perspective:300"
          samples={[
            { className: "backface-vis:visible rotate-y:180", label: "backface-vis:visible", children: "visible" },
            { className: "backface-vis:hidden rotate-y:180", label: "backface-vis:hidden", children: "hidden" },
            { className: "backface-vis:inherit rotate-y:180", parentClassName: "backface-vis:hidden", label: "inherit · parent hidden", children: "inherit" },
            { className: "backface-vis:initial rotate-y:180", parentClassName: "backface-vis:hidden", label: "initial · parent hidden", children: "initial" },
          ]}
        />
      </DemoSection>
    </TransformCanvas>
  );
}

export function SkewDemo() {
  return (
    <TransformCanvas property="skew" intro="Maps to the CSS skew(ax, ay?) function; the omitted y angle defaults to 0.">
      <DemoSection label="skew:" note="Single values slant along x only; the bracket example supplies both angles to the exact skew(ax, ay) function.">
        <div className={transformWideRowClassName}>
          <TransformSampleCell className="skew:3" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew:6" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew:12" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew:45" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew:[12deg_6deg]" withGhost stageHeight="tall" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function SkewYDemo() {
  return (
    <TransformCanvas property="skew-y" intro="Skews the element along the y axis, slanting it vertically (composes via transform).">
      <DemoSection label="skew-y:" note="Increasing vertical slant; the dashed ghost marks the unskewed box.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="skew-y:3" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-y:6" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-y:12" withGhost stageHeight="tall" />
          <TransformSampleCell className="skew-y:45" withGhost stageHeight="tall" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function RotateYDemo() {
  return (
    <TransformCanvas property="rotate-y" intro="3D rotation about the vertical y axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-y:" note="Turning the box like a door; 90deg faces edge-on, 180deg shows the back face.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="rotate-y:45" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-y:90" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-y:180" stageClassName="perspective:300" />
          <TransformSampleCell className="rotate-y:270" stageClassName="perspective:300" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function RotateZDemo() {
  return (
    <TransformCanvas property="rotate-z" intro="Rotation about the z axis — the same plane as a 2D rotate.">
      <DemoSection label="rotate-z:" note="In-plane rotation; identical to 2D rotate. The ghost marks the original orientation.">
        <div className={transformRowClassName}>
          <TransformSampleCell className="rotate-z:45" withGhost />
          <TransformSampleCell className="rotate-z:90" withGhost />
          <TransformSampleCell className="rotate-z:180" withGhost />
          <TransformSampleCell className="rotate-z:270" withGhost />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function ScaleYDemo() {
  return (
    <TransformCanvas property="scale-y" intro="Scales the y axis only, stretching or squashing the element vertically.">
      <DemoSection label="scale-y:" note="Height changes while width stays the same. Ghost marks the original height.">
        <TransformSampleGrid withGhost samples={[{ className: "scale-y:50" }, { className: "scale-y:75" }, { className: "scale-y:90" }, { className: "scale-y:100" }, { className: "scale-y:110" }, { className: "scale-y:125" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

export function ScaleZDemo() {
  return (
    <TransformCanvas property="scale-z" intro="Scales the z axis — only visible once children sit in a 3D space (perspective + preserve-3d).">
      <DemoSection label="scale-z:" note="Each tilted preserve-3d group has front and back faces translated to opposite z depths. scale-z changes their separation, making the z-only scale observable.">
        <div className={transformRowClassName}>
          <ScaleZSample className="scale-z:50" label="scale-z:50" />
          <ScaleZSample className="scale-z:75" label="scale-z:75" />
          <ScaleZSample className="scale-z:90" label="scale-z:90" />
          <ScaleZSample className="scale-z:100" label="scale-z:100" />
          <ScaleZSample className="scale-z:110" label="scale-z:110" />
          <ScaleZSample className="scale-z:125" label="scale-z:125" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function TranslateXDemo() {
  return (
    <TransformCanvas property="translate-x" intro="Moves the element along the x axis only.">
      <DemoSection label="translate-x:" note="Increasing rightward shift off the original position (the ghost); full means one box width.">
        <TransformSampleGrid rowClassName={transformWideRowClassName} withGhost samples={[{ className: "translate-x:1" }, { className: "translate-x:2" }, { className: "translate-x:4" }, { className: "translate-x:8" }, { className: "translate-x:full" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

export function TranslateYDemo() {
  return (
    <TransformCanvas property="translate-y" intro="Moves the element along the y axis only.">
      <DemoSection label="translate-y:" note="Increasing downward shift off the original position (the ghost); full means one box height.">
        <TransformSampleGrid stageHeight="vertical" withGhost samples={[{ className: "translate-y:1" }, { className: "translate-y:2" }, { className: "translate-y:4" }, { className: "translate-y:8" }, { className: "translate-y:full" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

export function TranslateZDemo() {
  return (
    <TransformCanvas property="translate-z" intro="Moves the element toward or away from the viewer along the z axis — needs perspective to read.">
      <DemoSection label="translate-z:" note="Pushing the box toward the viewer makes it appear larger at the closer z offset.">
        <TransformSampleGrid parentClassName="perspective:300 transform-style:3d" samples={[{ className: "translate-z:1" }, { className: "translate-z:2" }, { className: "translate-z:4" }, { className: "translate-z:8" }, { className: "translate-z:[12px]" }]} />
      </DemoSection>
    </TransformCanvas>
  );
}

const motionStageClassName = `${transformStageBaseClassName} h:[120px]`;
const motionCanvasClassName = "position:relative d:grid place-items:center w:[calc(100%_-_24px)] h:[calc(100%_-_36px)] m-t:[16px]";
const motionDotClassName = "position:relative z-index:1 w:[16px] h:[16px] bg-color:#0f766e radius:full";
const motionMarkerClassName = "position:relative z-index:1 w:[28px] h:[12px] bg-color:#0f766e";
const motionGuideClassNames = {
  box: "position:absolute w:[80px] h:[56px] border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_24%,transparent)]",
  circle: "position:absolute w:[64px] h:[64px] border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_24%,transparent)] radius:full",
  diagonal: "position:absolute w:[72%] h:[1px] bg-color:[color-mix(in_oklab,currentColor_20%,transparent)] rotate:-45",
  horizontal: "position:absolute w:[72%] h:[1px] bg-color:[color-mix(in_oklab,currentColor_20%,transparent)]",
  none: "d:none",
} as const;

function MotionPathSample({ className, guide = "horizontal", label, marker = false }: { className: string; guide?: keyof typeof motionGuideClassNames; label: string; marker?: boolean }) {
  return (
    <div className={motionStageClassName} data-motion-mode="static">
      <p className={transformLabelClassName}>{label}</p>
      <div className={motionCanvasClassName} data-motion-canvas="">
        <span className={motionGuideClassNames[guide]} aria-hidden="true" />
        <span className={`${marker ? motionMarkerClassName : motionDotClassName} ${className}`} data-motion-target="" />
      </div>
    </div>
  );
}

export function OffsetPathDemo() {
  return (
    <TransformCanvas property="offset-path" intro="Defines the geometry a positioned element travels along (ray / shape / url / coord-box). path('…') needs a quoted string, so supply it via a $var.">
      <DemoSection label="offset-path:" note="Stable markers sit halfway along each real path, so the comparison remains inspectable without continuous motion. none clears the path; border-box uses a coordinate-box path.">
        <div className={transformRowClassName}>
          <MotionPathSample className="offset-path:none" guide="none" label="offset-path:none" />
          <MotionPathSample className="offset-path:[ray(45deg)] offset-distance:50%" guide="diagonal" label="ray(45deg) · 50%" />
          <MotionPathSample className="offset-path:[circle(50%)] offset-distance:50%" guide="circle" label="circle(50%) · 50%" />
          <MotionPathSample className="offset-path:border-box offset-distance:50%" guide="box" label="border-box · 50%" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function OffsetDistanceDemo() {
  return (
    <TransformCanvas property="offset-distance" intro="How far along the offset-path the element sits (length / percentage). Brackets preserve an exact authored length.">
      <DemoSection label="offset-distance:" note="Each dot uses the same horizontal ray and changes only its distance along the path.">
        <div className={transformRowClassName}>
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:0" label="offset-distance:0" />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:[10px]" label="offset-distance:[10px]" />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50%" label="offset-distance:50%" />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:100%" label="offset-distance:100%" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function OffsetRotateDemo() {
  return (
    <TransformCanvas property="offset-rotate" intro="The element's rotation as it follows the path: auto (tangent), reverse, a fixed angle, or auto plus an angle offset.">
      <DemoSection label="offset-rotate:" note="Each marker sits halfway along the same ray. auto follows the tangent, reverse flips it, and angle values force or offset rotation.">
        <div className={transformRowClassName}>
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-rotate:auto" label="offset-rotate:auto" marker />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-rotate:reverse" label="offset-rotate:reverse" marker />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-rotate:90deg" label="offset-rotate:90deg" marker />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-rotate:[auto_90deg]" label="auto + 90deg" marker />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function OffsetAnchorDemo() {
  return (
    <TransformCanvas property="offset-anchor" intro="Which point of the element is placed on the path: auto (the transform-origin) or an explicit position.">
      <DemoSection label="offset-anchor:" note="All samples use the same path point; changing the anchor changes which point of the box sits on that path.">
        <div className={transformRowClassName}>
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-anchor:auto" label="offset-anchor:auto" />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-anchor:center" label="offset-anchor:center" />
          <MotionPathSample className="offset-path:[ray(90deg)] offset-distance:50% offset-anchor:[top_left]" label="offset-anchor:top left" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}

export function OffsetPositionDemo() {
  return (
    <TransformCanvas property="offset-position" intro="The starting position of a path that begins at the element itself (normal | auto | a position) — used when offset-path is a bare ray or shape without an origin.">
      <DemoSection label="offset-position:" note="The same implicit ray starts from normal, auto, or an explicit top-left origin.">
        <div className={transformRowClassName}>
          <MotionPathSample className="offset-position:normal offset-path:[ray(90deg)] offset-distance:30%" label="offset-position:normal" />
          <MotionPathSample className="offset-position:auto offset-path:[ray(90deg)] offset-distance:30%" label="offset-position:auto" />
          <MotionPathSample className="offset-position:[top_left] offset-path:[ray(90deg)] offset-distance:30%" label="offset-position:top left" />
        </div>
      </DemoSection>
    </TransformCanvas>
  );
}
