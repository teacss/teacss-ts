import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 80, height: 56, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 96, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference list.
// Transforms are statically visible, so each shows several representative
// values side by side. Where it clarifies the effect, a dashed "ghost" marks
// the element's original (untransformed) footprint behind the transformed box.

// A faint dashed outline pinned to the cell, sized like the box, marking where
// the element sat before the transform. The transformed box overlaps it.
const ghost: CSSProperties = {
  position: "absolute",
  width: 80,
  height: 56,
  border: "1px dashed color-mix(in oklab, currentColor 35%, transparent)",
};
const overlayStage: CSSProperties = { ...stage, position: "relative" };

// A horizontal row of independent stages, one per representative value.
const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 12 };
const cellStage: CSSProperties = { ...stage, position: "relative", flex: "1 1 130px", minWidth: 130 };

type TransformSample = {
  className: string;
  label?: ReactNode;
  children?: ReactNode;
  stageStyle?: CSSProperties;
  boxStyle?: CSSProperties;
  withGhost?: boolean;
  parentClassName?: string;
  parentStyle?: CSSProperties;
};

function tokenValue(token: string) {
  return token.slice(token.indexOf(":") + 1);
}

function TransformSampleCell({ className, label, children, stageStyle, boxStyle, withGhost = false, parentClassName, parentStyle }: TransformSample) {
  const content = (
    <div className={className} style={{ ...box, ...boxStyle }}>
      {children ?? tokenValue(className)}
    </div>
  );

  return (
    <div style={{ ...cellStage, ...stageStyle }}>
      <p style={{ position: "absolute", top: 6, left: 8, margin: 0, fontSize: 11, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>{label ?? className}</p>
      {withGhost ? <div style={ghost} /> : null}
      {parentClassName ? (
        <div className={parentClassName} style={{ display: "grid", placeItems: "center", ...parentStyle }}>
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  );
}

function TransformSampleGrid({ samples, withGhost = false, stageStyle, parentClassName }: { samples: readonly TransformSample[]; withGhost?: boolean; stageStyle?: CSSProperties; parentClassName?: string }) {
  return (
    <div style={row}>
      {samples.map((sample) => {
        return <TransformSampleCell key={sample.className} {...sample} withGhost={sample.withGhost ?? withGhost} stageStyle={{ ...stageStyle, ...sample.stageStyle }} parentClassName={sample.parentClassName ?? parentClassName} />;
      })}
    </div>
  );
}

export function RotateDemo() {
  return (
    <DemoCanvas title="rotate" intro="Rotates the element in the 2D plane by an angle (the rotate property). The dashed ghost marks the original orientation.">
      <DemoSection label="rotate:" note="Positive values turn clockwise, negative values turn counter-clockwise, and none/0 leave the box in its original orientation.">
        <TransformSampleGrid
          withGhost
          samples={[
            { className: "rotate:none" },
            { className: "rotate:0" },
            { className: "rotate:45" },
            { className: "rotate:90" },
            { className: "rotate:180" },
            { className: "rotate:270" },
            { className: "rotate:360" },
            { className: "rotate:-45" },
            { className: "rotate:-90" },
            { className: "rotate:-180" },
            { className: "rotate:-270" },
            { className: "rotate:-360" },
          ]}
        />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleDemo() {
  return (
    <DemoCanvas title="scale" intro="Scales both axes by a percentage of the original size. The dashed ghost marks the original 100% footprint.">
      <DemoSection label="scale:" note="scale:none disables the individual scale property; numeric values can still be authored when a custom ratio is needed.">
        <div style={row}>
          <TransformSampleCell className="scale:none" withGhost />
          <TransformSampleCell className="scale:50" withGhost />
          <TransformSampleCell className="scale:100" withGhost />
          <TransformSampleCell className="scale:150" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateDemo() {
  return (
    <DemoCanvas title="translate" intro="Moves the element along the x and y axes without affecting layout. The dashed ghost marks the original position.">
      <DemoSection label="translate:" note="translate:full shifts by the element's own size; bracket values can provide explicit x/y offsets.">
        <div style={row}>
          <TransformSampleCell className="translate:full" withGhost stageStyle={{ height: 150 }} />
          <TransformSampleCell className="translate:[8px,4px]" withGhost />
          <TransformSampleCell className="translate:[14px,6px]" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformDemo() {
  return (
    <DemoCanvas title="transform" intro="The individual transform utilities compose into a single transform on one element.">
      <DemoSection label="transform:" note="transform:none clears the transform shorthand; individual transform utilities can still compose on the same element.">
        <TransformSampleGrid
          samples={[
            { className: "transform:none", label: "transform:none", children: "none", withGhost: true },
            { className: "rotate:12 scale:110 translate:[6px,0]", label: "rotate + scale + translate", children: "combo", withGhost: true },
          ]}
        />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformOriginDemo() {
  return (
    <DemoCanvas title="transform-origin" intro="transform-origin moves the pivot point a transform rotates and scales around. Same rotate:45 applied, different origins.">
      <DemoSection label="transform-origin:center / top-left / bottom-right" note="Identical rotate:45 pivots around three different anchor points.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:45 transform-origin:center" style={box}>
              center
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:45 transform-origin:top-left" style={box}>
              top-left
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:45 transform-origin:bottom-right" style={box}>
              bot-right
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PerspectiveDemo() {
  return (
    <DemoCanvas title="perspective" intro="perspective on the parent (with preserve-3d) gives child 3D rotations real depth — a smaller value exaggerates the foreshortening.">
      <DemoSection label="perspective:600 / perspective:300 with rotate-y:45" note="The same child rotation reads as more dramatic depth at the closer 300 perspective.">
        <div style={row}>
          <div style={cellStage}>
            <div className="perspective:600 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                600
              </div>
            </div>
          </div>
          <div style={cellStage}>
            <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                300
              </div>
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewXDemo() {
  return (
    <DemoCanvas title="skew-x" intro="Skews the element along the x axis, slanting it horizontally (composes via transform).">
      <DemoSection label="skew-x:" note="Increasing horizontal slant; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <TransformSampleCell className="skew-x:3" withGhost />
          <TransformSampleCell className="skew-x:6" withGhost />
          <TransformSampleCell className="skew-x:12" withGhost />
          <TransformSampleCell className="skew-x:45" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateXDemo() {
  return (
    <DemoCanvas title="rotate-x" intro="3D rotation about the horizontal x axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-x:" note="Tipping the box around its horizontal axis; 90deg turns it edge-on, 180deg shows its back face.">
        <div style={row}>
          <TransformSampleCell className="rotate-x:45" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-x:90" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-x:180" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-x:270" stageStyle={{ perspective: 300 }} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleXDemo() {
  return (
    <DemoCanvas title="scale-x" intro="Scales the x axis only, stretching or squashing the element horizontally.">
      <DemoSection label="scale-x:" note="Width changes while height stays the same. Ghost marks the original width.">
        <TransformSampleGrid withGhost samples={[{ className: "scale-x:50" }, { className: "scale-x:75" }, { className: "scale-x:90" }, { className: "scale-x:100" }, { className: "scale-x:110" }, { className: "scale-x:125" }]} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ZoomDemo() {
  return (
    <DemoCanvas title="zoom" intro="zoom magnifies the box and its layout footprint (unlike scale, it affects surrounding layout).">
      <DemoSection label="zoom:" note="50 is smaller, 100 is the original size, and larger values increase both the visual size and layout footprint.">
        <div style={row}>
          <TransformSampleCell className="zoom:50" />
          <TransformSampleCell className="zoom:100" />
          <TransformSampleCell className="zoom:150" />
          <TransformSampleCell className="zoom:200" />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformBoxDemo() {
  return (
    <DemoCanvas title="transform-box" intro="transform-box sets which box a transform's reference frame is taken from — mostly relevant for SVG fill-box / stroke-box.">
      <DemoSection label="transform-box:border rotate:12" note="The transform's reference box is the border box (the default for HTML elements).">
        <div style={overlayStage}>
          <div style={ghost} />
          <div className="transform-box:border rotate:12" style={box}>
            border
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformStyleDemo() {
  return (
    <DemoCanvas title="transform-style" intro="transform-style:3d keeps children in their own 3D space so depth reads through; flat collapses them onto the parent's plane.">
      <DemoSection label="transform-style:3d vs flat (same perspective + rotate-y:45)" note="3d preserves the child's depth; flat projects it onto the parent, losing the perspective.">
        <div style={row}>
          <div style={cellStage}>
            <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                3d
              </div>
            </div>
          </div>
          <div style={cellStage}>
            <div className="perspective:300 transform-style:flat" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                flat
              </div>
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PerspectiveOriginDemo() {
  return (
    <DemoCanvas title="perspective-origin" intro="perspective-origin moves the vanishing point the 3D perspective is viewed from.">
      <DemoSection label="perspective-origin:center / top-left (rotate-y:45)" note="Shifting the vanishing point changes the viewing angle of the same 3D rotation.">
        <div style={row}>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="perspective-origin:center" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                center
              </div>
            </div>
          </div>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="perspective-origin:top-left" style={{ display: "grid", placeItems: "center" }}>
              <div className="rotate-y:45" style={box}>
                top-left
              </div>
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackfaceVisibilityDemo() {
  return (
    <DemoCanvas title="backface-visibility" intro="backface-visibility:hidden hides the element once its back faces the viewer; visible keeps it painted.">
      <DemoSection label="backface-vis:visible vs hidden (both rotate-y:180)" note="Flipped 180 degrees: visible shows the mirrored face, hidden paints nothing.">
        <div style={row}>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="backface-vis:visible rotate-y:180" style={box}>
              visible
            </div>
          </div>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="backface-vis:hidden rotate-y:180" style={box}>
              hidden
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewDemo() {
  return (
    <DemoCanvas title="skew" intro="Skews the element on both axes at once (composes via transform).">
      <DemoSection label="skew:" note="Slants on both x and y; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <TransformSampleCell className="skew:3" withGhost />
          <TransformSampleCell className="skew:6" withGhost />
          <TransformSampleCell className="skew:12" withGhost />
          <TransformSampleCell className="skew:45" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewYDemo() {
  return (
    <DemoCanvas title="skew-y" intro="Skews the element along the y axis, slanting it vertically (composes via transform).">
      <DemoSection label="skew-y:" note="Increasing vertical slant; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <TransformSampleCell className="skew-y:3" withGhost />
          <TransformSampleCell className="skew-y:6" withGhost />
          <TransformSampleCell className="skew-y:12" withGhost />
          <TransformSampleCell className="skew-y:45" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateYDemo() {
  return (
    <DemoCanvas title="rotate-y" intro="3D rotation about the vertical y axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-y:" note="Turning the box like a door; 90deg faces edge-on, 180deg shows the back face.">
        <div style={row}>
          <TransformSampleCell className="rotate-y:45" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-y:90" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-y:180" stageStyle={{ perspective: 300 }} />
          <TransformSampleCell className="rotate-y:270" stageStyle={{ perspective: 300 }} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateZDemo() {
  return (
    <DemoCanvas title="rotate-z" intro="Rotation about the z axis — the same plane as a 2D rotate.">
      <DemoSection label="rotate-z:" note="In-plane rotation; identical to 2D rotate. The ghost marks the original orientation.">
        <div style={row}>
          <TransformSampleCell className="rotate-z:45" withGhost />
          <TransformSampleCell className="rotate-z:90" withGhost />
          <TransformSampleCell className="rotate-z:180" withGhost />
          <TransformSampleCell className="rotate-z:270" withGhost />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleYDemo() {
  return (
    <DemoCanvas title="scale-y" intro="Scales the y axis only, stretching or squashing the element vertically.">
      <DemoSection label="scale-y:" note="Height changes while width stays the same. Ghost marks the original height.">
        <TransformSampleGrid withGhost samples={[{ className: "scale-y:50" }, { className: "scale-y:75" }, { className: "scale-y:90" }, { className: "scale-y:100" }, { className: "scale-y:110" }, { className: "scale-y:125" }]} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleZDemo() {
  return (
    <DemoCanvas title="scale-z" intro="Scales the z axis — only visible once children sit in a 3D space (perspective + preserve-3d).">
      <DemoSection label="scale-z:" note="Scales depth along the z axis inside a 3D parent; paired with rotate-y so the depth is visible.">
        <TransformSampleGrid
          parentClassName="perspective:300 transform-style:3d"
          samples={[
            { className: "scale-z:50 rotate-y:45", label: "scale-z:50" },
            { className: "scale-z:75 rotate-y:45", label: "scale-z:75" },
            { className: "scale-z:90 rotate-y:45", label: "scale-z:90" },
            { className: "scale-z:100 rotate-y:45", label: "scale-z:100" },
            { className: "scale-z:110 rotate-y:45", label: "scale-z:110" },
            { className: "scale-z:125 rotate-y:45", label: "scale-z:125" },
          ]}
        />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateXDemo() {
  return (
    <DemoCanvas title="translate-x" intro="Moves the element along the x axis only.">
      <DemoSection label="translate-x:" note="Increasing rightward shift off the original position (the ghost); full means one box width.">
        <TransformSampleGrid withGhost samples={[{ className: "translate-x:1" }, { className: "translate-x:2" }, { className: "translate-x:4" }, { className: "translate-x:8" }, { className: "translate-x:full" }]} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateYDemo() {
  return (
    <DemoCanvas title="translate-y" intro="Moves the element along the y axis only.">
      <DemoSection label="translate-y:" note="Increasing downward shift off the original position (the ghost); full means one box height.">
        <TransformSampleGrid withGhost stageStyle={{ height: 130 }} samples={[{ className: "translate-y:1" }, { className: "translate-y:2" }, { className: "translate-y:4" }, { className: "translate-y:8" }, { className: "translate-y:full" }]} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateZDemo() {
  return (
    <DemoCanvas title="translate-z" intro="Moves the element toward or away from the viewer along the z axis — needs perspective to read.">
      <DemoSection label="translate-z:" note="Pushing the box toward the viewer makes it appear larger at the closer z offset.">
        <TransformSampleGrid parentClassName="perspective:300 transform-style:3d" samples={[{ className: "translate-z:1" }, { className: "translate-z:2" }, { className: "translate-z:4" }, { className: "translate-z:8" }, { className: "translate-z:full" }]} />
      </DemoSection>
    </DemoCanvas>
  );
}

// CSS Motion Path (offset-*): a dot rides along an offset-path. A small keyframe
// animation drives offset-distance from 0% → 100% so the motion is actually visible.
const motionStage = { display: "grid", placeItems: "center", height: 120, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;
const dot = { width: 16, height: 16, background: "#7c3aed" } as const;
const motionKeyframes = "@keyframes T-offset-ride{from{offset-distance:0%}to{offset-distance:100%}}";

export function OffsetPathDemo() {
  return (
    <DemoCanvas title="offset-path" intro="Defines the geometry a positioned element travels along (ray / shape / url / coord-box). path('…') needs a quoted string, so supply it via a $var.">
      <style>{motionKeyframes}</style>
      <DemoSection label="offset-path:[ray(45deg)] (animated along the ray)" note="The dot rides a 45° ray as offset-distance animates 0% → 100%.">
        <div style={motionStage}>
          <div className="offset-path:[ray(45deg)]" style={{ ...dot, animation: "T-offset-ride 2s linear infinite alternate" }} />
        </div>
      </DemoSection>
      <DemoSection label="offset-path:[circle(40px_at_center)]" note="Riding a basic-shape path instead of a ray.">
        <div style={motionStage}>
          <div className="offset-path:[circle(40px_at_center)]" style={{ ...dot, animation: "T-offset-ride 2.5s linear infinite" }} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OffsetDistanceDemo() {
  return (
    <DemoCanvas title="offset-distance" intro="How far along the offset-path the element sits (length / percentage). Bare numbers become rem.">
      <DemoSection label="offset-path:[ray(0deg)] offset-distance:50%" note="Places the dot halfway along a horizontal ray.">
        <div style={motionStage}>
          <div className="offset-path:[ray(0deg)] offset-distance:50%" style={dot} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OffsetRotateDemo() {
  return (
    <DemoCanvas title="offset-rotate" intro="The element's rotation as it follows the path: auto (tangent), reverse, a fixed angle, or auto plus an angle offset.">
      <DemoSection label="offset-path:[ray(0deg)] offset-distance:50% offset-rotate:90deg" note="Forces a fixed 90° rotation regardless of the path tangent.">
        <div style={motionStage}>
          <div className="offset-path:[ray(0deg)] offset-distance:50% offset-rotate:90deg" style={{ ...dot, width: 28, height: 12 }} />
        </div>
      </DemoSection>
      <DemoSection label="offset-rotate:[auto_90deg]" note="auto tangent plus a 90° offset, combined via [a_b].">
        <div style={motionStage}>
          <div className="offset-path:[ray(0deg)] offset-distance:50% offset-rotate:[auto_90deg]" style={{ ...dot, width: 28, height: 12 }} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OffsetAnchorDemo() {
  return (
    <DemoCanvas title="offset-anchor" intro="Which point of the element is placed on the path: auto (the transform-origin) or an explicit position.">
      <DemoSection label="offset-anchor:[top_left]" note="Anchors the element by its top-left corner to the path point.">
        <div style={motionStage}>
          <div className="offset-path:[ray(0deg)] offset-distance:50% offset-anchor:[top_left]" style={dot} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OffsetPositionDemo() {
  return (
    <DemoCanvas title="offset-position" intro="The starting position of a path that begins at the element itself (normal | auto | a position) — used when offset-path is a bare ray or shape without an origin.">
      <DemoSection label="offset-position:[top_left]" note="Starts the implicit path origin at the top-left of the containing box.">
        <div style={motionStage}>
          <div className="offset-position:[top_left] offset-path:[ray(0deg)] offset-distance:30%" style={dot} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
