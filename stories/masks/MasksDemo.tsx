import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const filled = { width: 140, height: 140, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;
// A small tiled disc mask so repeat / size / position have something to act on.
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";

export function MasksDemo() {
  return (
    <DemoCanvas
      title="Masks"
      intro="static mask properties — clip, origin, repeat, type, mode, composite, size, position, the raw mask-image, and clip-path — that shape or tile how an element is cut out."
    >
      <DemoSection label="clip-path:[circle(50%)]" note="Clips the box to a circle (no mask image involved).">
        <div className="clip-path:[circle(50%)]" style={filled} />
      </DemoSection>

      <DemoSection label="clip-path:[polygon(50%_0,100%_100%,0_100%)]" note="Clips to an arbitrary polygon (a triangle).">
        <div className="clip-path:[polygon(50%_0,100%_100%,0_100%)]" style={filled} />
      </DemoSection>

      <DemoSection label="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" note="A raw mask image cuts the box down to a soft disc.">
        <div className="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" style={filled} />
      </DemoSection>

      <DemoSection label={`mask-repeat:space mask-size:[40px_40px] ${tile}`} note="Tiles the disc mask across the box with even spacing.">
        <div className={`mask-repeat:space mask-size:[40px_40px] ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-repeat:no-repeat mask-size:cover ${tile}`} note="Single disc stretched to cover the box.">
        <div className={`mask-repeat:no-repeat mask-size:cover ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} note="Mask sized to contain and anchored to the top-left.">
        <div className={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} note="Mask centered with an explicit size.">
        <div className={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-clip:content-box mask-origin:content-box ${tile}`} note="Clip and origin boxes both confine the mask to the content box.">
        <div className={`mask-clip:content-box mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />
      </DemoSection>

      <DemoSection label={`mask-mode:luminance ${tile}`} note="Luminance mode uses the mask's brightness (not alpha) as the cut.">
        <div className={`mask-mode:luminance ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-type:alpha ${tile}`} note="mask-type applies to SVG <mask> elements — alpha vs luminance interpretation.">
        <div className={`mask-type:alpha ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection
        label="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%)] mask-image:[linear-gradient(black,black)]"
        note="Composite controls how stacked mask layers combine (here, exclude punches a hole)."
      >
        <div className="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}
