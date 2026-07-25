import { cssLengthUnitRESource } from "./constants";
import { isCssColorValue } from "./css-color-syntax";
import { isCssLengthValue } from "./css-numeric-syntax";
import { splitTopLevelCommas, splitTopLevelWhitespace } from "./css-syntax";

const directLengthRe = new RegExp(`^([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?)${cssLengthUnitRESource}$`, "i");

type DropShadowComponent = { kind: "color" } | { kind: "length"; negative: boolean } | { kind: "unknown" };

function isDefinitelyNegativeLength(value: string): boolean {
  const match = value.match(directLengthRe);
  return match != null && Number(match[1]) < 0;
}

function splitComponents(value: string): string[] | undefined {
  if (splitTopLevelCommas(value).length !== 1) return;
  const components = splitTopLevelWhitespace(value);
  return components.length > 0 ? components : undefined;
}

function classifyComponent(value: string): DropShadowComponent | undefined {
  const length = isCssLengthValue(value);
  const color = isCssColorValue(value);
  if (length && color) return { kind: "unknown" };
  if (length) return { kind: "length", negative: isDefinitelyNegativeLength(value) };
  if (color) return { kind: "color" };
}

function matchesDropShadowGrammar(components: readonly DropShadowComponent[]): boolean {
  // Each state encodes (length count, has color) as two low-cardinality fields.
  // Deduplication caps the scan at eight states per component.
  let states = new Set<number>([0]);

  for (const component of components) {
    const nextStates = new Set<number>();
    for (const state of states) {
      const lengthCount = state >> 1;
      const colorBit = state & 1;

      if (component.kind === "length") {
        if (lengthCount < 3 && !(lengthCount === 2 && component.negative)) nextStates.add(((lengthCount + 1) << 1) | colorBit);
        continue;
      }
      if (component.kind === "color") {
        if (colorBit === 0) nextStates.add(state | 1);
        continue;
      }

      for (let nextLengthCount = lengthCount; nextLengthCount <= 3; nextLengthCount++) {
        const expanded = (nextLengthCount << 1) | colorBit;
        nextStates.add(expanded);
        if (colorBit === 0) nextStates.add(expanded | 1);
      }
    }

    if (nextStates.size === 0) return false;
    states = nextStates;
  }

  for (const state of states) if (state >> 1 >= 2) return true;
  return false;
}

/** Validate the decoded argument of Filter Effects 1 `drop-shadow()`. */
export function isValidDropShadowArgument(value: string): boolean {
  const rawComponents = splitComponents(value.trim());
  if (rawComponents == null) return false;
  if (rawComponents.some((component) => /^(?:inset|none)$/i.test(component))) return false;
  const components = rawComponents.map(classifyComponent);
  if (components.length === 1 && components[0]?.kind === "unknown") return true;
  return components.every((component) => component != null) && matchesDropShadowGrammar(components as DropShadowComponent[]);
}
