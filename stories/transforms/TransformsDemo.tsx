import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 80, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 96, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table.

export function RotateDemo() {
  return (
    <DemoCanvas title="rotate" intro="Rotates the element by an angle (the rotate property). Pair with transition + @hover to animate it.">
      <DemoSection label="rotate:12" note="Rotates 12 degrees (the rotate property).">
        <div style={stage}>
          <div className="rotate:12" style={box}>
            rotate
          </div>
        </div>
      </DemoSection>

      <DemoSection label="transition rotate:180@hover" note="Hover to see the rotation animate.">
        <div style={stage}>
          <div className="transition rotate:180@hover" style={{ ...box, cursor: "pointer" }}>
            hover
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleDemo() {
  return (
    <DemoCanvas title="scale" intro="Scales both axes by a percentage. Pair with transition + @hover to grow on hover.">
      <DemoSection label="scale:125" note="Scales both axes up to 125%.">
        <div style={stage}>
          <div className="scale:125" style={box}>
            scale
          </div>
        </div>
      </DemoSection>

      <DemoSection label="transition scale:140@hover" note="Hover to grow smoothly.">
        <div style={stage}>
          <div className="transition scale:140@hover" style={{ ...box, cursor: "pointer" }}>
            hover
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateDemo() {
  return (
    <DemoCanvas title="translate" intro="Moves the element along the x and y axes.">
      <DemoSection label="translate:[8px,4px]" note="Moves the element right and down.">
        <div style={stage}>
          <div className="translate:[8px,4px]" style={box}>
            move
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformDemo() {
  return (
    <DemoCanvas title="transform" intro="The individual transform utilities compose into a single transform on one element.">
      <DemoSection label="rotate:12 scale:110 translate:[6px,0]" note="Individual transforms compose on one element.">
        <div style={stage}>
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
    <DemoCanvas title="transform-origin" intro="transform-origin moves the pivot the transform rotates and scales around.">
      <DemoSection label="rotate:45 transform-origin:top-left" note="transform-origin moves the pivot to the top-left corner.">
        <div style={stage}>
          <div className="rotate:45 transform-origin:top-left" style={box}>
            origin
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PerspectiveDemo() {
  return (
    <DemoCanvas title="perspective" intro="perspective on the parent (with preserve-3d) gives child rotations real depth.">
      <DemoSection label="perspective:300 transform-style:3d rotate-y:40" note="perspective + preserve-3d on the parent give child rotation real depth.">
        <div style={stage}>
          <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
            <div className="rotate-y:40" style={box}>
              3d
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewXDemo() {
  return (
    <DemoCanvas title="skew-x" intro="Skews the element along the x axis (composes via transform).">
      <DemoSection label="skew-x:12" note="Skews along the x axis (composes via transform).">
        <div style={stage}>
          <div className="skew-x:12" style={box}>
            skew
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateXDemo() {
  return (
    <DemoCanvas title="rotate-x" intro="3D rotation about the x axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-x:45" note="3D rotation about the x axis — needs perspective on the stage to read as depth.">
        <div style={{ ...stage, perspective: 300 }}>
          <div className="rotate-x:45" style={box}>
            rot-x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleXDemo() {
  return (
    <DemoCanvas title="scale-x" intro="Scales the x axis only.">
      <DemoSection label="scale-x:150" note="Scales the x axis only.">
        <div style={stage}>
          <div className="scale-x:150" style={box}>
            scale-x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ZoomDemo() {
  return (
    <DemoCanvas title="zoom" intro="zoom magnifies the box and its layout footprint.">
      <DemoSection label="zoom:150" note="zoom magnifies the box and its layout footprint.">
        <div style={stage}>
          <div className="zoom:150" style={box}>
            zoom
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformBoxDemo() {
  return (
    <DemoCanvas title="transform-box" intro="transform-box sets which box a transform's reference frame is taken from.">
      <DemoSection label="transform-box:border rotate:12" note="The transform's reference box is the border box.">
        <div style={stage}>
          <div className="transform-box:border rotate:12" style={box}>
            box
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformStyleDemo() {
  return (
    <DemoCanvas title="transform-style" intro="transform-style:3d keeps children in their own 3D space so depth reads through.">
      <DemoSection label="perspective:300 transform-style:3d rotate-y:45" note="preserve-3d on the parent lets the child rotation show real depth.">
        <div style={stage}>
          <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
            <div className="rotate-y:45" style={box}>
              3d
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
      <DemoSection label="perspective-origin:top-left rotate-y:45" note="The vanishing point shifts to the top-left of the stage.">
        <div style={{ ...stage, perspective: 300 }}>
          <div className="perspective-origin:top-left" style={{ display: "grid", placeItems: "center" }}>
            <div className="rotate-y:45" style={box}>
              origin
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackfaceVisibilityDemo() {
  return (
    <DemoCanvas title="backface-visibility" intro="backface-visibility:hidden hides the element once its back faces the viewer.">
      <DemoSection label="backface-vis:hidden rotate-y:180" note="Flipped 180deg, the hidden backface is not painted.">
        <div style={{ ...stage, perspective: 300 }}>
          <div className="backface-vis:hidden rotate-y:180" style={box}>
            back
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewDemo() {
  return (
    <DemoCanvas title="skew" intro="Skews the element on both axes (composes via transform).">
      <DemoSection label="skew:12" note="Skews on both axes by 12 degrees.">
        <div style={stage}>
          <div className="skew:12" style={box}>
            skew
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SkewYDemo() {
  return (
    <DemoCanvas title="skew-y" intro="Skews the element along the y axis (composes via transform).">
      <DemoSection label="skew-y:12" note="Skews along the y axis (composes via transform).">
        <div style={stage}>
          <div className="skew-y:12" style={box}>
            skew-y
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateYDemo() {
  return (
    <DemoCanvas title="rotate-y" intro="3D rotation about the y axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-y:45" note="3D rotation about the y axis — needs perspective on the stage to read as depth.">
        <div style={{ ...stage, perspective: 300 }}>
          <div className="rotate-y:45" style={box}>
            rot-y
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateZDemo() {
  return (
    <DemoCanvas title="rotate-z" intro="Rotation about the z axis — the same plane as a 2D rotate.">
      <DemoSection label="rotate-z:45" note="Rotates 45 degrees about the z axis.">
        <div style={stage}>
          <div className="rotate-z:45" style={box}>
            rot-z
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleYDemo() {
  return (
    <DemoCanvas title="scale-y" intro="Scales the y axis only.">
      <DemoSection label="scale-y:125" note="Scales the y axis only.">
        <div style={stage}>
          <div className="scale-y:125" style={box}>
            scale-y
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleZDemo() {
  return (
    <DemoCanvas title="scale-z" intro="Scales the z axis — visible once children sit in a 3D space.">
      <DemoSection label="perspective:300 transform-style:3d scale-z:125" note="Scales along the z axis inside a 3D parent.">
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
      <DemoSection label="translate-x:4" note="Shifts the element to the right along the x axis.">
        <div style={stage}>
          <div className="translate-x:4" style={box}>
            move-x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateYDemo() {
  return (
    <DemoCanvas title="translate-y" intro="Moves the element along the y axis only.">
      <DemoSection label="translate-y:4" note="Shifts the element downward along the y axis.">
        <div style={stage}>
          <div className="translate-y:4" style={box}>
            move-y
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateZDemo() {
  return (
    <DemoCanvas title="translate-z" intro="Moves the element toward the viewer along the z axis — needs perspective to read.">
      <DemoSection label="perspective:300 transform-style:3d translate-z:8" note="Pushes the element toward the viewer along the z axis.">
        <div style={stage}>
          <div className="perspective:300 transform-style:3d" style={{ display: "grid", placeItems: "center" }}>
            <div className="translate-z:8" style={box}>
              move-z
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
