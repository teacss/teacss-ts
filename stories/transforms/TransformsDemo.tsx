import type { CSSProperties } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 80, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 96, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table.
// Transforms are statically visible, so each shows several representative
// values side by side. Where it clarifies the effect, a dashed "ghost" marks
// the element's original (untransformed) footprint behind the transformed box.

// A faint dashed outline pinned to the cell, sized like the box, marking where
// the element sat before the transform. The transformed box overlaps it.
const ghost: CSSProperties = {
  position: "absolute",
  width: 80,
  height: 56,
  borderRadius: 6,
  border: "1px dashed color-mix(in oklab, currentColor 35%, transparent)",
};
const overlayStage: CSSProperties = { ...stage, position: "relative" };

// A horizontal row of independent stages, one per representative value.
const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 12 };
const cellStage: CSSProperties = { ...stage, position: "relative", flex: "1 1 130px", minWidth: 130 };

export function RotateDemo() {
  return (
    <DemoCanvas title="rotate" intro="Rotates the element in the 2D plane by an angle (the rotate property). The dashed ghost marks the original orientation.">
      <DemoSection label="rotate:45 / rotate:90 / rotate:180" note="Three representative positive angles; each box rotates around its center over its ghost.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:45" style={box}>
              45
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:90" style={box}>
              90
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate:180" style={box}>
              180
            </div>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="rotate:-45" note="A negative angle rotates counter-clockwise.">
        <div style={overlayStage}>
          <div style={ghost} />
          <div className="rotate:-45" style={box}>
            -45
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleDemo() {
  return (
    <DemoCanvas title="scale" intro="Scales both axes by a percentage of the original size. The dashed ghost marks the original 100% footprint.">
      <DemoSection label="scale:50 / scale:100 / scale:150" note="Half size, original, and one-and-a-half times — each grows or shrinks around its center.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale:50" style={box}>
              50
            </div>
          </div>
          <div style={cellStage}>
            <div className="scale:100" style={box}>
              100
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale:150" style={box}>
              150
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateDemo() {
  return (
    <DemoCanvas title="translate" intro="Moves the element along the x and y axes without affecting layout. The dashed ghost marks the original position.">
      <DemoSection label="translate:[8px,4px] / translate:[14px,6px]" note="Both x and y offsets at once; the box shifts right and down off its ghost.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate:[8px,4px]" style={box}>
              8,4
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate:[14px,6px]" style={box}>
              14,6
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformDemo() {
  return (
    <DemoCanvas title="transform" intro="The individual transform utilities compose into a single transform on one element.">
      <DemoSection label="rotate:12 scale:110 translate:[6px,0]" note="Rotate, scale, and translate combine on one element over its original footprint.">
        <div style={overlayStage}>
          <div style={ghost} />
          <div className="rotate:12 scale:110 translate:[6px,0]" style={box}>
            combo
          </div>
        </div>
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
      <DemoSection label="skew-x:6 / skew-x:12 / skew-x:45" note="Increasing horizontal slant; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-x:6" style={box}>
              6
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-x:12" style={box}>
              12
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-x:45" style={box}>
              45
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateXDemo() {
  return (
    <DemoCanvas title="rotate-x" intro="3D rotation about the horizontal x axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-x:45 / rotate-x:90" note="Tipping the box backward; at 90 degrees it turns edge-on to the viewer.">
        <div style={row}>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="rotate-x:45" style={box}>
              45
            </div>
          </div>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="rotate-x:90" style={box}>
              90
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleXDemo() {
  return (
    <DemoCanvas title="scale-x" intro="Scales the x axis only, stretching or squashing the element horizontally.">
      <DemoSection label="scale-x:50 / scale-x:150" note="Half width then one-and-a-half width; height is unchanged. Ghost marks the original width.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale-x:50" style={box}>
              50
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale-x:150" style={box}>
              150
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ZoomDemo() {
  return (
    <DemoCanvas title="zoom" intro="zoom magnifies the box and its layout footprint (unlike scale, it affects surrounding layout).">
      <DemoSection label="zoom:100 / zoom:150 / zoom:200" note="Original, 1.5x, and 2x — each enlarges the box and the space it occupies.">
        <div style={row}>
          <div style={cellStage}>
            <div className="zoom:100" style={box}>
              100
            </div>
          </div>
          <div style={cellStage}>
            <div className="zoom:150" style={box}>
              150
            </div>
          </div>
          <div style={cellStage}>
            <div className="zoom:200" style={box}>
              200
            </div>
          </div>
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
      <DemoSection label="skew:6 / skew:12" note="Slants on both x and y; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew:6" style={box}>
              6
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew:12" style={box}>
              12
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewYDemo() {
  return (
    <DemoCanvas title="skew-y" intro="Skews the element along the y axis, slanting it vertically (composes via transform).">
      <DemoSection label="skew-y:6 / skew-y:12 / skew-y:45" note="Increasing vertical slant; the dashed ghost marks the unskewed box.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-y:6" style={box}>
              6
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-y:12" style={box}>
              12
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="skew-y:45" style={box}>
              45
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateYDemo() {
  return (
    <DemoCanvas title="rotate-y" intro="3D rotation about the vertical y axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-y:45 / rotate-y:90" note="Turning the box like a door; at 90 degrees it faces edge-on to the viewer.">
        <div style={row}>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="rotate-y:45" style={box}>
              45
            </div>
          </div>
          <div style={{ ...cellStage, perspective: 300 }}>
            <div className="rotate-y:90" style={box}>
              90
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateZDemo() {
  return (
    <DemoCanvas title="rotate-z" intro="Rotation about the z axis — the same plane as a 2D rotate.">
      <DemoSection label="rotate-z:45 / rotate-z:90" note="In-plane rotation; identical to 2D rotate. The ghost marks the original orientation.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate-z:45" style={box}>
              45
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="rotate-z:90" style={box}>
              90
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleYDemo() {
  return (
    <DemoCanvas title="scale-y" intro="Scales the y axis only, stretching or squashing the element vertically.">
      <DemoSection label="scale-y:50 / scale-y:125" note="Half height then 1.25x height; width is unchanged. Ghost marks the original height.">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale-y:50" style={box}>
              50
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="scale-y:125" style={box}>
              125
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleZDemo() {
  return (
    <DemoCanvas title="scale-z" intro="Scales the z axis — only visible once children sit in a 3D space (perspective + preserve-3d).">
      <DemoSection label="perspective:300 transform-style:3d scale-z:125" note="Scales depth along the z axis inside a 3D parent; paired with rotate-y so the depth is visible.">
        <div style={stage}>
          <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
            <div className="scale-z:125 rotate-y:45" style={box}>
              scale-z
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateXDemo() {
  return (
    <DemoCanvas title="translate-x" intro="Moves the element along the x axis only.">
      <DemoSection label="translate-x:2 / translate-x:4 / translate-x:8" note="Increasing rightward shift off the original position (the ghost).">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-x:2" style={box}>
              2
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-x:4" style={box}>
              4
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-x:8" style={box}>
              8
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateYDemo() {
  return (
    <DemoCanvas title="translate-y" intro="Moves the element along the y axis only.">
      <DemoSection label="translate-y:2 / translate-y:4 / translate-y:8" note="Increasing downward shift off the original position (the ghost).">
        <div style={row}>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-y:2" style={box}>
              2
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-y:4" style={box}>
              4
            </div>
          </div>
          <div style={cellStage}>
            <div style={ghost} />
            <div className="translate-y:8" style={box}>
              8
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateZDemo() {
  return (
    <DemoCanvas title="translate-z" intro="Moves the element toward or away from the viewer along the z axis — needs perspective to read.">
      <DemoSection label="perspective:300 transform-style:3d translate-z:4 / translate-z:8" note="Pushing the box toward the viewer makes it appear larger at the closer z offset.">
        <div style={row}>
          <div style={cellStage}>
            <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
              <div className="translate-z:4" style={box}>
                4
              </div>
            </div>
          </div>
          <div style={cellStage}>
            <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
              <div className="translate-z:8" style={box}>
                8
              </div>
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

// CSS Motion Path (offset-*): a dot rides along an offset-path. A small keyframe
// animation drives offset-distance from 0% → 100% so the motion is actually visible.
const motionStage = { display: "grid", placeItems: "center", height: 120, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;
const dot = { width: 16, height: 16, borderRadius: "50%", background: "#7c3aed" } as const;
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
          <div className="offset-path:[ray(0deg)] offset-distance:50% offset-rotate:90deg" style={{ ...dot, width: 28, height: 12, borderRadius: 4 }} />
        </div>
      </DemoSection>
      <DemoSection label="offset-rotate:[auto_90deg]" note="auto tangent plus a 90° offset, combined via [a_b].">
        <div style={motionStage}>
          <div className="offset-path:[ray(0deg)] offset-distance:50% offset-rotate:[auto_90deg]" style={{ ...dot, width: 28, height: 12, borderRadius: 4 }} />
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
