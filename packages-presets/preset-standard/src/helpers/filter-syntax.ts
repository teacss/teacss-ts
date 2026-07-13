import { isCssColorValue, isCssLengthValue, splitTopLevelCommas, splitTopLevelWhitespace } from "./css-value-syntax";

const directLengthRe = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:px|pt|pc|in|cm|mm|q|r?(?:em|ex|cap|ch|ic|lh)|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$/i;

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

function matchesDropShadowGrammar(components: DropShadowComponent[], index = 0, lengths: boolean[] = [], colorCount = 0): boolean {
  if (lengths.length > 3 || colorCount > 1) return false;
  if (index === components.length) return lengths.length >= 2 && lengths.length <= 3 && colorCount <= 1 && lengths[2] !== true;

  const component = components[index];
  if (component.kind === "length") return matchesDropShadowGrammar(components, index + 1, [...lengths, component.negative], colorCount);
  if (component.kind === "color") return matchesDropShadowGrammar(components, index + 1, lengths, colorCount + 1);
  const lengthExpansions = [lengths, [...lengths, false], [...lengths, false, false], [...lengths, false, false, false]];
  return lengthExpansions.some((expanded) => matchesDropShadowGrammar(components, index + 1, expanded, colorCount) || (colorCount === 0 && matchesDropShadowGrammar(components, index + 1, expanded, 1)));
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
