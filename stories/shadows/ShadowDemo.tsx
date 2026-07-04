import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const box = { width: 140, height: 56, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;
// Rings draw outside the box, so give them margin to keep the ring off neighbors.
const ringBox = { ...box, margin: 6 } as const;
// Inset shadows read best on a slightly recessed surface.
const wellBox = { ...box, background: "#f4f4f5" } as const;
const textBox = { minWidth: 116, minHeight: 56, display: "grid", placeItems: "center", fontSize: 28, fontWeight: 800, color: "#0f766e" } as const;
const shadowsTable = tables.shadows as GeneratedVocabTable;

type ShadowSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function shadowColorTarget(property: string) {
  if (property === "box-shadow-color") return "CSS box-shadow longhand";
  if (property === "shadow-color") return "outer box shadow";
  if (property === "inset-shadow-color") return "inset shadow";
  if (property === "text-shadow-color") return "glyph shadow";
  if (property === "ring-color") return "outside ring";
  if (property === "inset-ring-color") return "inside ring";
  if (property === "ring-offset-color") return "ring offset gap";
  return "";
}

function shadowColorGuidance(target: string, value: string) {
  if (value.startsWith("[")) return `Sets a custom comma-separated color list for the ${target}.`;
  if (value.startsWith("$")) return `Reads the ${target} color list from a CSS variable.`;
  if (value === "transparent") return `Makes the ${target} transparent while keeping the layer available for composition.`;
  if (value === "current") return `Uses currentColor so the ${target} follows the element's text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for the ${target}.`;
  return `Uses the ${value} palette color for the ${target}.`;
}

function ShadowSamples({ samples, sampleStyle = box }: { samples: readonly ShadowSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children ?? tokenValue(sample.className)}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function shadowGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  const colorTarget = shadowColorTarget(property);
  if (colorTarget) return shadowColorGuidance(colorTarget, value);

  if (property === "box-shadow") {
    if (value === "none") return "Removes the outer box shadow layer.";
    return value === "6x" ? "Uses elevation step 6x, the strongest generated outer shadow." : `Uses elevation step ${value} for an outer shadow.`;
  }
  if (property === "inset-shadow") {
    if (value === "none") return "Removes the inset shadow layer.";
    return `Uses inset shadow step ${value}, casting shade inside the box edge.`;
  }
  if (property === "text-shadow") {
    if (value === "none") return "Removes the text shadow layer.";
    return `Uses text shadow step ${value}, casting shade behind glyphs.`;
  }
  if (property === "box-shadow-offset") {
    if (value === "none") return "Suppresses that shadow layer; the matching color, blur, spread, and position entries have no visible effect.";
    if (value.startsWith("[")) return "Sets a custom offset list, usually horizontal and vertical lengths per shadow layer.";
    if (value.startsWith("$")) return "Reads the shadow offset list from a CSS variable.";
    if (value.startsWith("-")) return `Offsets both axes by ${value}px, pulling the shadow left and upward.`;
    if (value === "0") return "Keeps the shadow centered on the box edge.";
    return `Offsets both axes by ${value}px; use brackets for separate horizontal and vertical lengths.`;
  }
  if (property === "box-shadow-blur") {
    if (value.startsWith("[")) return "Sets a custom comma-separated blur-radius list for layered shadows.";
    if (value.startsWith("$")) return "Reads the blur-radius list from a CSS variable.";
    if (value === "0") return "Leaves the shadow edge sharp.";
    return `Blurs the shadow edge with a ${value}px radius.`;
  }
  if (property === "box-shadow-spread") {
    if (value.startsWith("[")) return "Sets a custom comma-separated spread-distance list for layered shadows.";
    if (value.startsWith("$")) return "Reads the spread-distance list from a CSS variable.";
    if (value.startsWith("-")) return `Contracts the shadow shape by ${value.slice(1)}px.`;
    if (value === "0") return "Keeps the shadow at the offset shape with no spread adjustment.";
    return `Expands the shadow shape by ${value}px before blur is applied.`;
  }
  if (property === "box-shadow-position") {
    if (value === "outset") return "Draws an outer box shadow, as if the box is lifted from the canvas.";
    if (value === "inset") return "Draws an inner shadow, as if the box is recessed into the canvas.";
    if (value.startsWith("[")) return "Sets a custom comma-separated position list for layered outer and inner shadows.";
    if (value.startsWith("$")) return "Reads the shadow position list from a CSS variable.";
  }
  if (property === "ring") return "Bare ring applies the default 1px outside ring. Add ring-color and ring-offset tokens when the ring needs explicit color or separation.";
  if (property === "ring-width") {
    if (className === "ring") return "Bare ring applies the default 1px outside ring.";
    if (value === "px") return "Draws a 1px outside ring.";
    if (value === "0") return "Removes the outside ring width.";
    return `Draws an outside ring ${value}px wide.`;
  }
  if (property === "inset-ring") return "Bare inset-ring applies the default 1px inside ring. Add inset-ring-color when the inner line needs an explicit color.";
  if (property === "inset-ring-width") {
    if (className === "inset-ring") return "Bare inset-ring applies the default 1px inside ring.";
    if (value === "px") return "Draws a 1px inside ring.";
    if (value === "0") return "Removes the inside ring width.";
    return `Draws an inside ring ${value}px wide.`;
  }
  if (property === "ring-offset") {
    if (value === "px") return "Creates a 1px gap between the box and the ring.";
    if (value === "0") return "Removes the gap between the box and the ring.";
    return `Creates a ${value}px gap between the box and the ring.`;
  }
  return `Sets ${property} to ${value}.`;
}

function GuidedShadowSection({ property, label, note, children }: { property: string; label: string; note: ReactNode; children: ReactNode }) {
  return (
    <GeneratedRuleGuidanceSection table={shadowsTable} property={property} label={label} note={note} guidance={(value, className) => shadowGuidance(property, value, className)} anchorPrefix={`shadows-${property}`}>
      {children}
    </GeneratedRuleGuidanceSection>
  );
}

function ShadowColorProofNote({ token }: { token: string }) {
  return <BrowserGatedNote>Computed-style reference: {token} writes a TeaCSS custom property consumed by a generated shadow token; inspect the emitted CSS variables if the browser serializes the composed shadow with fallback colors.</BrowserGatedNote>;
}

const boxShadowSamples = [{ className: "box-shadow:none" }, { className: "box-shadow:1x" }, { className: "box-shadow:2x" }, { className: "box-shadow:3x" }, { className: "box-shadow:4x" }, { className: "box-shadow:5x" }, { className: "box-shadow:6x" }] as const;

const boxShadowColorSamples = [
  { className: "box-shadow-color:red-800", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-spread:0 box-shadow-color:red-800", children: "red" },
  { className: "box-shadow-color:blue-800", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-spread:0 box-shadow-color:blue-800", children: "blue" },
  { className: "box-shadow-color:[red,_blue]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[12px,_12px] box-shadow-spread:0 box-shadow-color:[red,_blue]", children: "layers" },
] as const;

const boxShadowOffsetSamples = [
  { className: "box-shadow-offset:none", sampleClassName: "box-shadow-offset:none box-shadow-blur:12 box-shadow-color:black/35", children: "none" },
  { className: "box-shadow-offset:2", sampleClassName: "box-shadow-offset:2 box-shadow-blur:12 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-offset:-1", sampleClassName: "box-shadow-offset:-1 box-shadow-blur:12 box-shadow-color:black/35", children: "-1" },
  { className: "box-shadow-offset:[12px_6px]", sampleClassName: "box-shadow-offset:[12px_6px] box-shadow-blur:12 box-shadow-color:black/35", children: "x y" },
] as const;

const boxShadowBlurSamples = [
  { className: "box-shadow-blur:0", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:0 box-shadow-color:black/35", children: "sharp" },
  { className: "box-shadow-blur:2", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:2 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-blur:4", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:4 box-shadow-color:black/35", children: "4" },
  { className: "box-shadow-blur:[4px,_8px]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[4px,_8px] box-shadow-color:[red,_blue]", children: "list" },
] as const;

const boxShadowSpreadSamples = [
  { className: "box-shadow-spread:0", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:0 box-shadow-color:black/35", children: "0" },
  { className: "box-shadow-spread:2", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:2 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-spread:-1", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:-1 box-shadow-color:black/35", children: "-1" },
  { className: "box-shadow-spread:[2px,_-1px]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[10px,_10px] box-shadow-spread:[2px,_-1px] box-shadow-color:[red,_blue]", children: "list" },
] as const;

const boxShadowPositionSamples = [
  { className: "box-shadow-position:outset", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-color:black/35 box-shadow-position:outset", children: "outset" },
  { className: "box-shadow-position:inset", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-color:black/35 box-shadow-position:inset", children: "inset" },
  { className: "box-shadow-position:[outset,_inset]", sampleClassName: "box-shadow-offset:[8px_8px,_8px_8px] box-shadow-blur:[12px,_12px] box-shadow-color:[black,_red] box-shadow-position:[outset,_inset]", children: "both" },
] as const;

const insetShadowSamples = [
  { className: "inset-shadow:none", sampleClassName: "inset-shadow:none" },
  { className: "inset-shadow:1x", sampleClassName: "inset-shadow:1x" },
  { className: "inset-shadow:2x", sampleClassName: "inset-shadow:2x" },
  { className: "inset-shadow:3x", sampleClassName: "inset-shadow:3x" },
] as const;

const textShadowSamples = [
  { className: "text-shadow:none", children: "none" },
  { className: "text-shadow:1x", children: "1x" },
  { className: "text-shadow:2x", children: "2x" },
  { className: "text-shadow:3x", children: "3x" },
  { className: "text-shadow:4x", children: "4x" },
  { className: "text-shadow:5x", children: "5x" },
] as const;

const ringWidthSamples = [
  { className: "ring", sampleClassName: "ring ring-color:teal-500" },
  { className: "ring-width:px", sampleClassName: "ring-width:px ring-color:teal-500" },
  { className: "ring-width:0", sampleClassName: "ring-width:0 ring-color:teal-500" },
  { className: "ring-width:1", sampleClassName: "ring-width:1 ring-color:teal-500" },
  { className: "ring-width:2", sampleClassName: "ring-width:2 ring-color:teal-500" },
  { className: "ring-width:3", sampleClassName: "ring-width:3 ring-color:teal-500" },
  { className: "ring-width:4", sampleClassName: "ring-width:4 ring-color:teal-500" },
  { className: "ring-width:5", sampleClassName: "ring-width:5 ring-color:teal-500" },
  { className: "ring-width:6", sampleClassName: "ring-width:6 ring-color:teal-500" },
  { className: "ring-width:7", sampleClassName: "ring-width:7 ring-color:teal-500" },
  { className: "ring-width:8", sampleClassName: "ring-width:8 ring-color:teal-500" },
  { className: "ring-width:9", sampleClassName: "ring-width:9 ring-color:teal-500" },
] as const;

const insetRingWidthSamples = [
  { className: "inset-ring", sampleClassName: "inset-ring inset-ring-color:pink-500" },
  { className: "inset-ring-width:px", sampleClassName: "inset-ring-width:px inset-ring-color:pink-500" },
  { className: "inset-ring-width:0", sampleClassName: "inset-ring-width:0 inset-ring-color:pink-500" },
  { className: "inset-ring-width:1", sampleClassName: "inset-ring-width:1 inset-ring-color:pink-500" },
  { className: "inset-ring-width:2", sampleClassName: "inset-ring-width:2 inset-ring-color:pink-500" },
  { className: "inset-ring-width:3", sampleClassName: "inset-ring-width:3 inset-ring-color:pink-500" },
  { className: "inset-ring-width:4", sampleClassName: "inset-ring-width:4 inset-ring-color:pink-500" },
  { className: "inset-ring-width:5", sampleClassName: "inset-ring-width:5 inset-ring-color:pink-500" },
  { className: "inset-ring-width:6", sampleClassName: "inset-ring-width:6 inset-ring-color:pink-500" },
  { className: "inset-ring-width:7", sampleClassName: "inset-ring-width:7 inset-ring-color:pink-500" },
  { className: "inset-ring-width:8", sampleClassName: "inset-ring-width:8 inset-ring-color:pink-500" },
  { className: "inset-ring-width:9", sampleClassName: "inset-ring-width:9 inset-ring-color:pink-500" },
] as const;

const ringOffsetSamples = [
  { className: "ring-offset:px", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:px ring-offset-color:amber-400" },
  { className: "ring-offset:0", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:0 ring-offset-color:amber-400" },
  { className: "ring-offset:1", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:1 ring-offset-color:amber-400" },
  { className: "ring-offset:2", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:2 ring-offset-color:amber-400" },
  { className: "ring-offset:3", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400" },
  { className: "ring-offset:4", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:4 ring-offset-color:amber-400" },
  { className: "ring-offset:5", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:5 ring-offset-color:amber-400" },
  { className: "ring-offset:6", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:6 ring-offset-color:amber-400" },
  { className: "ring-offset:7", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:7 ring-offset-color:amber-400" },
  { className: "ring-offset:8", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:8 ring-offset-color:amber-400" },
  { className: "ring-offset:9", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:9 ring-offset-color:amber-400" },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values along the scale.

export function BoxShadowDemo() {
  return (
    <DemoCanvas title="box-shadow" intro="Box shadows draw outside the box. The generated scale runs from none through 1x-6x, and larger steps make the element read as more elevated. Shadow layers compose, so a box-shadow can stack with a ring or inset shadow.">
      <GuidedShadowSection property="box-shadow" label="box-shadow:" note="Every generated elevation token is shown as a real box so the scale can be compared at a glance.">
        <ShadowSamples samples={boxShadowSamples} />
      </GuidedShadowSection>

      <DemoSection label="box-shadow:4x shadow-color:teal-700" note="A colored shadow — shadow-color tints the themed layer.">
        <div className="box-shadow:4x shadow-color:teal-700" style={box}>
          tinted
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BoxShadowColorDemo() {
  return (
    <DemoCanvas title="box-shadow-color" intro="box-shadow-color is the real CSS longhand for the color list inside box-shadow. It is separate from TeaCSS shadow-color, which only tints the generated theme shadow layer.">
      <GuidedShadowSection property="box-shadow-color" label="box-shadow-color:" note="Use this longhand when you are teaching or composing CSS Borders 4 shadow parts directly. Comma lists line up with the other box-shadow longhands.">
        <BrowserGatedCssNote property="box-shadow-color" value="red" effect="a guaranteed live CSS box-shadow longhand rendering" />
        <ShadowSamples samples={boxShadowColorSamples} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function BoxShadowOffsetDemo() {
  return (
    <DemoCanvas title="box-shadow-offset" intro="box-shadow-offset sets the horizontal and vertical distance for each CSS box-shadow layer. A single length applies to both axes; bracket values can express separate axes or comma-separated layers.">
      <GuidedShadowSection property="box-shadow-offset" label="box-shadow-offset:" note="The offset longhand accepts none, one length, two lengths, or a comma-separated list of those layer entries.">
        <BrowserGatedCssNote property="box-shadow-offset" value="8px 8px" effect="a guaranteed live CSS box-shadow longhand rendering" />
        <ShadowSamples samples={boxShadowOffsetSamples} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function BoxShadowBlurDemo() {
  return (
    <DemoCanvas title="box-shadow-blur" intro="box-shadow-blur sets the blur radius for each CSS box-shadow layer. Zero stays sharp, and larger non-negative values soften the edge.">
      <GuidedShadowSection property="box-shadow-blur" label="box-shadow-blur:" note="Bare numbers become px. Negative bare values are rejected because CSS Borders 4 marks negative blur radii invalid.">
        <BrowserGatedCssNote property="box-shadow-blur" value="12px" effect="a guaranteed live CSS box-shadow longhand rendering" />
        <ShadowSamples samples={boxShadowBlurSamples} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function BoxShadowSpreadDemo() {
  return (
    <DemoCanvas title="box-shadow-spread" intro="box-shadow-spread grows or shrinks the shadow shape before blur is applied. Positive values expand the shadow; negative values contract it.">
      <GuidedShadowSection property="box-shadow-spread" label="box-shadow-spread:" note="Spread can be negative, and comma-list arbitrary values let layered shadows use different spread distances.">
        <BrowserGatedCssNote property="box-shadow-spread" value="2px" effect="a guaranteed live CSS box-shadow longhand rendering" />
        <ShadowSamples samples={boxShadowSpreadSamples} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function BoxShadowPositionDemo() {
  return (
    <DemoCanvas title="box-shadow-position" intro="box-shadow-position chooses whether each CSS box-shadow layer is outside the box or inset inside it. The W3C keywords are outset and inset.">
      <GuidedShadowSection property="box-shadow-position" label="box-shadow-position:" note="Use comma lists when one shadow stack mixes outer and inner layers.">
        <BrowserGatedCssNote property="box-shadow-position" value="inset" effect="a guaranteed live CSS box-shadow longhand rendering" />
        <ShadowSamples samples={boxShadowPositionSamples} sampleStyle={wellBox} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function InsetShadowDemo() {
  return (
    <DemoCanvas title="inset-shadow" intro="Inset shadows are cast inside the box edge. They carve a recessed well and can compose with the outer box-shadow layer on the same element.">
      <GuidedShadowSection property="inset-shadow" label="inset-shadow:" note="The full generated inset scale is shown here, including none for clearing the inset layer.">
        <ShadowSamples samples={insetShadowSamples} sampleStyle={wellBox} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function TextShadowDemo() {
  return (
    <DemoCanvas title="text-shadow" intro="Text shadow applies to text glyphs, not the element's rectangle. The generated scale runs from none through 1x-5x.">
      <GuidedShadowSection property="text-shadow" label="text-shadow:" note="Each token is shown on the same word weight so the glyph shadow strength is easy to compare.">
        <ShadowSamples samples={textShadowSamples} sampleStyle={textBox} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function RingDemo() {
  return (
    <DemoCanvas title="ring" intro="Bare ring draws the default 1px outside ring. It is a fast visible focus-ring primitive that composes with ring-color, ring-width, and ring-offset.">
      <GuidedShadowSection property="ring" label="ring" note="The bare token writes the default outside ring width; the examples show it alone and combined with the rest of the ring family.">
        <DemoSection label="ring" note="Default 1px outside ring using the current ring color.">
          <div className="ring" style={ringBox}>
            ring
          </div>
        </DemoSection>

        <DemoSection label="ring ring-color:teal-500" note="Color the outside ring without changing its default width.">
          <div className="ring ring-color:teal-500" style={ringBox}>
            color
          </div>
        </DemoSection>

        <DemoSection label="ring ring-color:teal-500 ring-offset:2 ring-offset-color:white" note="Offset creates a visible gap between the element and the outside ring.">
          <div className="ring ring-color:teal-500 ring-offset:2 ring-offset-color:white" style={{ ...ringBox, margin: 14 }}>
            offset
          </div>
        </DemoSection>
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function RingWidthDemo() {
  return (
    <DemoCanvas title="ring-width" intro="A ring is drawn outside the box through the box-shadow stack. Bare ring is the 1px default, while ring-width: sets an explicit width.">
      <GuidedShadowSection property="ring-width" label="ring / ring-width:" note="Bare ring applies the default 1px outside ring. The samples pair each width with ring-color so the outside ring remains visible, including the zero-width reset.">
        <ShadowSamples samples={ringWidthSamples} sampleStyle={ringBox} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function InsetRingWidthDemo() {
  return (
    <DemoCanvas title="inset-ring-width" intro="Inset ring is drawn inside the box edge. Bare inset-ring is the 1px default, while inset-ring-width: sets an explicit inner width.">
      <GuidedShadowSection property="inset-ring-width" label="inset-ring / inset-ring-width:" note="The samples pair each width with inset-ring-color so the inside ring remains visible.">
        <ShadowSamples samples={insetRingWidthSamples} sampleStyle={box} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function InsetRingDemo() {
  return (
    <DemoCanvas title="inset-ring" intro="Bare inset-ring draws the default 1px ring inside the box edge. It is useful when an outside ring would collide with nearby layout.">
      <GuidedShadowSection property="inset-ring" label="inset-ring" note="The bare token writes the default inside ring width; pair it with inset-ring-color for explicit color.">
        <DemoSection label="inset-ring" note="Default 1px inside ring.">
          <div className="inset-ring" style={box}>
            inset
          </div>
        </DemoSection>

        <DemoSection label="inset-ring inset-ring-color:pink-500" note="Color the inner ring while keeping the default width.">
          <div className="inset-ring inset-ring-color:pink-500" style={box}>
            color
          </div>
        </DemoSection>

        <DemoSection label="inset-ring inset-ring-width:4 inset-ring-color:pink-500" note="Use inset-ring-width when the inner ring should be stronger than the bare default.">
          <div className="inset-ring inset-ring-width:4 inset-ring-color:pink-500" style={box}>
            width
          </div>
        </DemoSection>
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function RingOffsetDemo() {
  return (
    <DemoCanvas title="ring-offset" intro="Ring offset creates a gap between the box and the ring. The gap is filled by ring-offset-color, while the ring itself keeps its own ring-color.">
      <GuidedShadowSection property="ring-offset" label="ring-offset:" note="Each sample keeps the same ring width and color so only the offset gap changes across the generated scale.">
        <ShadowSamples samples={ringOffsetSamples} sampleStyle={{ ...ringBox, margin: 14 }} />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function RingColorDemo() {
  return (
    <DemoCanvas title="ring-color" intro="ring-color tints the ring layer — and shadow layers compose, so a drop shadow and a colored ring can render at once.">
      <GuidedShadowSection property="ring-color" label="ring-color:" note="Use ring-color to tint the outside ring independently from the box fill and shadow layers.">
        <ShadowSamples
          samples={[
            { className: "ring-color:teal-500", sampleClassName: "ring-width:2 ring-color:teal-500", children: "teal" },
            { className: "ring-color:sky-500", sampleClassName: "ring-width:2 ring-color:sky-500", children: "sky" },
            { className: "box-shadow:4x", sampleClassName: "box-shadow:4x ring-width:2 ring-color:teal-500", children: "shadow + ring", style: { margin: 10 } },
          ]}
          sampleStyle={ringBox}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function ShadowColorDemo() {
  return (
    <DemoCanvas title="shadow-color" intro="shadow-color recolors the themed box-shadow layer.">
      <GuidedShadowSection property="shadow-color" label="shadow-color:" note="Use shadow-color with a box-shadow scale token; the color changes the shadow layer, not the box fill.">
        <ShadowColorProofNote token="shadow-color:*" />
        <ShadowSamples
          samples={[
            { className: "shadow-color:teal-700", sampleClassName: "box-shadow:4x shadow-color:teal-700", children: "teal" },
            { className: "shadow-color:sky-600", sampleClassName: "box-shadow:4x shadow-color:sky-600", children: "sky" },
          ]}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function InsetShadowColorDemo() {
  return (
    <DemoCanvas title="inset-shadow-color" intro="inset-shadow-color recolors the inward-cast inset shadow layer.">
      <GuidedShadowSection property="inset-shadow-color" label="inset-shadow-color:" note="Use inset-shadow-color with an inset-shadow scale token; the color is cast inward from the edge.">
        <ShadowColorProofNote token="inset-shadow-color:*" />
        <ShadowSamples
          samples={[
            { className: "inset-shadow-color:teal-500", sampleClassName: "inset-shadow:3x inset-shadow-color:teal-500", children: "teal" },
            { className: "inset-shadow-color:pink-500", sampleClassName: "inset-shadow:3x inset-shadow-color:pink-500", children: "pink" },
          ]}
          sampleStyle={wellBox}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function TextShadowColorDemo() {
  return (
    <DemoCanvas title="text-shadow-color" intro="text-shadow-color recolors the text-shadow layer on glyphs.">
      <GuidedShadowSection property="text-shadow-color" label="text-shadow-color:" note="Use text-shadow-color with a text-shadow scale token; the color follows the glyph shadow, not the text fill.">
        <ShadowColorProofNote token="text-shadow-color:*" />
        <ShadowSamples
          samples={[
            { className: "text-shadow-color:pink-500", sampleClassName: "text-shadow:4x text-shadow-color:pink-500", children: "pink" },
            { className: "text-shadow-color:teal-500", sampleClassName: "text-shadow:4x text-shadow-color:teal-500", children: "teal" },
          ]}
          sampleStyle={textBox}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function InsetRingColorDemo() {
  return (
    <DemoCanvas title="inset-ring-color" intro="inset-ring-color tints the inset-ring layer drawn inside the edge.">
      <GuidedShadowSection property="inset-ring-color" label="inset-ring-color:" note="Use inset-ring-color to tint the inside ring independently from outside rings and shadows.">
        <ShadowSamples
          samples={[
            { className: "inset-ring-color:teal-500", sampleClassName: "inset-ring-width:3 inset-ring-color:teal-500", children: "teal" },
            { className: "inset-ring-color:jade-500", sampleClassName: "inset-ring-width:3 inset-ring-color:jade-500", children: "jade" },
          ]}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}

export function RingOffsetColorDemo() {
  return (
    <DemoCanvas title="ring-offset-color" intro="ring-offset-color fills the offset gap between the box and its ring.">
      <GuidedShadowSection property="ring-offset-color" label="ring-offset-color:" note="Use ring-offset-color with ring-offset; it fills only the gap between the box and the outside ring.">
        <ShadowSamples
          samples={[
            { className: "ring-offset-color:amber-400", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400", children: "amber gap" },
            { className: "ring-offset-color:sky-300", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:sky-300", children: "sky gap" },
          ]}
          sampleStyle={{ ...ringBox, margin: 10 }}
        />
      </GuidedShadowSection>
    </DemoCanvas>
  );
}
