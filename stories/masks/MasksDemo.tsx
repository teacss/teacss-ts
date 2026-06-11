import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const filled = { width: 120, height: 120, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;

export function MasksDemo() {
  return (
    <DemoCanvas title="Masks" intro="clip-path and mask-image utilities that cut an element to a shape.">
      <DemoSection label="clip-path:[circle(50%)]" note="Clips the box to a circle.">
        <div className="clip-path:[circle(50%)]" style={filled} />
      </DemoSection>

      <DemoSection label="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" note="Masks the box to a soft disc.">
        <div className="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" style={filled} />
      </DemoSection>

      <DemoSection label="mask-size:cover mask-repeat:no-repeat" note="Controls how the mask image is sized and tiled.">
        <div
          className="mask-size:cover mask-repeat:no-repeat mask-image:[radial-gradient(circle,black_50%,transparent_60%)]"
          style={filled}
        />
      </DemoSection>
    </DemoCanvas>
  );
}
