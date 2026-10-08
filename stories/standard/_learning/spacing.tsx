import { type LearningArgs, type LearningDefinition, type LearningParameter } from "@teacss/storybooks/learning";
import { type CSSProperties } from "react";

const values = [0, 2, 4, 8];
const valueParameter: LearningParameter = { label: "Spacing value", options: values };
const physicalEdges = ["t", "r", "b", "l"];
const logicalEdges = ["inline", "block", "s", "e", "u", "n"];
const logicalLabels = { inline: "Inline axis", block: "Block axis", s: "Inline start · s", e: "Inline end · e", u: "Block start · u", n: "Block end · n" };
const contextParameters = { direction: { label: "Text direction", options: ["ltr", "rtl"], labels: { ltr: "Left to right", rtl: "Right to left" } }, writingMode: { label: "Writing mode", options: ["horizontal-tb", "vertical-rl"], labels: { "horizontal-tb": "Horizontal", "vertical-rl": "Vertical · right to left" } } };

export const spacingCandidates = [
  "p:0",
  "p:2",
  "p:4",
  "p:8",
  "m:0",
  "m:2",
  "m:4",
  "m:8",
  "m:-4",
  "m:-2",
  "m-inline:auto",
  "m-inline:0",
  ...["p-t", "p-r", "p-b", "p-l", "p-inline", "p-block", "p-s", "p-e", "p-u", "p-n", "m-inline", "m-block", "m-s", "m-e", "m-u", "m-n"].flatMap((prefix) => values.map((value) => `${prefix}:${value}`)),
];

function spacingToken(property: string, args: LearningArgs) {
  if (args.scene === "centering") return args.centered ? "m-inline:auto" : "m-inline:0";
  const prefix = property === "padding" ? "p" : "m";
  const token = args.scene === "physical" || args.scene === "logical" ? `${prefix}-${args.edge}:${args.value}` : `${prefix}:${args.value}`;
  if (!spacingCandidates.includes(token)) throw new Error(`Unsupported spacing example ${token}`);
  return token;
}

function spacingSample(property: string, args: LearningArgs, active = true) {
  const padding = property === "padding";
  const style: CSSProperties = { boxSizing: "border-box", maxWidth: "100%", padding: 12, border: "1px dashed var(--color-neutral-500)", borderRadius: 4, background: "var(--color-neutral-100)", writingMode: (args.writingMode as CSSProperties["writingMode"]) ?? "horizontal-tb" };
  return (
    <div dir={String(args.direction ?? "ltr")} style={style}>
      <div style={{ padding: padding ? 0 : 16, minHeight: 112 }}>
        <div
          className={spacingToken(property, args)}
          data-learning-target={active ? "" : undefined}
          style={{ display: "block", width: args.scene === "centering" ? "60%" : 200, maxWidth: "100%", border: "2px solid var(--color-primary-700)", background: "repeating-linear-gradient(135deg,var(--color-primary-300) 0 3px,var(--color-primary-150) 3px 6px)" }}
        >
          <span style={{ display: "block", background: "var(--color-primary-900)", color: "var(--color-primary-100)", padding: 8 }}>Content</span>
        </div>
      </div>
    </div>
  );
}

export function spacingDefinition(property: string, rules: Record<string, string> = {}): LearningDefinition {
  const padding = property === "padding";
  const render = (args: LearningArgs) => spacingSample(property, args);
  const baseline = (args: LearningArgs) => spacingSample(property, { ...args, value: 0, centered: false }, false);
  const tokens = (args: LearningArgs) => [spacingToken(property, args)];
  const defaultScene = padding ? "all" : "outside";
  const definition: LearningDefinition = {
    id: `standard-spacing--${property}`,
    defaultScene,
    rules,
    scenes: {
      [defaultScene]: {
        label: padding ? "All sides" : "Outside spacing",
        note: padding ? "The hatched area is padding; the solid outline is the element’s border. Both examples share the same border-box width." : "Margin sits outside the target’s border. The container’s padding stays fixed as you change margin.",
        defaults: { value: 4 },
        parameters: { value: valueParameter },
        render,
        tokens,
      },
      ...(padding
        ? {
            physical: {
              label: "Physical edge",
              note: "Top, right, bottom and left stay fixed when text direction changes.",
              defaults: { edge: "t", value: 4 },
              parameters: { edge: { label: "Physical edge", options: physicalEdges, labels: { t: "Top · t", r: "Right · r", b: "Bottom · b", l: "Left · l" } }, value: valueParameter },
              render,
              tokens,
            },
          }
        : {
            centering: { label: "Center a block", note: "Auto inline margins center a block whose inline size is smaller than its container.", defaults: { centered: true }, parameters: { centered: { label: "Centered", options: [true, false] } }, render, tokens },
            negative: { label: "Negative margin", note: "Negative margins change the target’s real layout position. This example does not use a transform.", defaults: { value: -4 }, parameters: { value: { label: "Spacing value", options: [-4, -2, 0] } }, render, tokens },
          }),
      logical: {
        label: "Logical edge or axis",
        note: "s/e are inline-start/end; u/n are block-start/end. Direction and writing mode determine where those edges appear.",
        defaults: { edge: "s", value: 4, direction: "ltr", writingMode: "horizontal-tb" },
        parameters: { edge: { label: "Logical edge", options: logicalEdges, labels: logicalLabels }, value: valueParameter, ...contextParameters },
        render,
        tokens,
      },
    },
    applyToken(token): LearningArgs | null {
      if (!spacingCandidates.includes(token)) return null;
      if (token === "m-inline:auto") return { scene: "centering", centered: true };
      const match = /^(p|m)(?:-(t|r|b|l|inline|block|s|e|u|n))?:(-?\d+)$/.exec(token);
      if (!match || (padding ? match[1] !== "p" : match[1] !== "m")) return null;
      const edge = match[2];
      const value = Number(match[3]);
      if (value < 0) return { scene: "negative", value };
      if (!edge) return { scene: defaultScene, value };
      if (physicalEdges.includes(edge)) return padding ? { scene: "physical", edge, value } : null;
      return { scene: "logical", edge, value, direction: "ltr", writingMode: "horizontal-tb" };
    },
  };
  for (const scene of Object.values(definition.scenes)) {
    scene.baseline = baseline;
    scene.properties = (args) => {
      if (args.scene === "centering") return ["margin-inline-start", "margin-inline-end"];
      const edge = String(args.edge ?? "");
      const suffix = ({ t: "top", r: "right", b: "bottom", l: "left", s: "inline-start", e: "inline-end", u: "block-start", n: "block-end", inline: "inline", block: "block" } as Record<string, string>)[edge];
      return [`${property}${suffix ? `-${suffix}` : ""}`];
    };
  }
  return definition;
}
