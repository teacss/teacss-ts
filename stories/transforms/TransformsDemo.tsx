import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 80, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 96, outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

// Per-property demos: each renders above its property's reference table.

export function RotateDemo() {
  return (
    <DemoCanvas title="rotate" intro="Rotates the element by an angle (the rotate property). Pair with transition + @hover to animate it.">
      <DemoSection label="rotate:12" note="Rotates 12 degrees (the rotate property).">
        <div style={stage}><div className="rotate:12" style={box}>rotate</div></div>
      </DemoSection>

      <DemoSection label="transition rotate:180@hover" note="Hover to see the rotation animate.">
        <div style={stage}><div className="transition rotate:180@hover" style={{ ...box, cursor: "pointer" }}>hover</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleDemo() {
  return (
    <DemoCanvas title="scale" intro="Scales both axes by a percentage. Pair with transition + @hover to grow on hover.">
      <DemoSection label="scale:125" note="Scales both axes up to 125%.">
        <div style={stage}><div className="scale:125" style={box}>scale</div></div>
      </DemoSection>

      <DemoSection label="transition scale:140@hover" note="Hover to grow smoothly.">
        <div style={stage}><div className="transition scale:140@hover" style={{ ...box, cursor: "pointer" }}>hover</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TranslateDemo() {
  return (
    <DemoCanvas title="translate" intro="Moves the element along the x and y axes.">
      <DemoSection label="translate:[8px,4px]" note="Moves the element right and down.">
        <div style={stage}><div className="translate:[8px,4px]" style={box}>move</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformDemo() {
  return (
    <DemoCanvas title="transform" intro="The individual transform utilities compose into a single transform on one element.">
      <DemoSection label="rotate:12 scale:110 translate:[6px,0]" note="Individual transforms compose on one element.">
        <div style={stage}><div className="rotate:12 scale:110 translate:[6px,0]" style={box}>combo</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransformOriginDemo() {
  return (
    <DemoCanvas title="transform-origin" intro="transform-origin moves the pivot the transform rotates and scales around.">
      <DemoSection label="rotate:45 transform-origin:top-left" note="transform-origin moves the pivot to the top-left corner.">
        <div style={stage}><div className="rotate:45 transform-origin:top-left" style={box}>origin</div></div>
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
            <div className="rotate-y:40" style={box}>3d</div>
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
        <div style={stage}><div className="skew-x:12" style={box}>skew</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RotateXDemo() {
  return (
    <DemoCanvas title="rotate-x" intro="3D rotation about the x axis — needs perspective on the stage to read as depth.">
      <DemoSection label="rotate-x:45" note="3D rotation about the x axis — needs perspective on the stage to read as depth.">
        <div style={{ ...stage, perspective: 300 }}><div className="rotate-x:45" style={box}>rot-x</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ScaleXDemo() {
  return (
    <DemoCanvas title="scale-x" intro="Scales the x axis only.">
      <DemoSection label="scale-x:150" note="Scales the x axis only.">
        <div style={stage}><div className="scale-x:150" style={box}>scale-x</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ZoomDemo() {
  return (
    <DemoCanvas title="zoom" intro="zoom magnifies the box and its layout footprint.">
      <DemoSection label="zoom:150" note="zoom magnifies the box and its layout footprint.">
        <div style={stage}><div className="zoom:150" style={box}>zoom</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}
