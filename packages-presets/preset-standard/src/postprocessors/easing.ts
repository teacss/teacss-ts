import { type Postprocessor, VirtualKey } from "@teacss/core";
import { consumeCssEscape } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { normalizedCssIdentifier } from "@teacss/rule-helpers/css-value-syntax";
import { prepareEasingOutput } from "@teacss/rule-helpers/internal/easing";

const easingProperties = new Set(["animation", "animation-timing-function", "transition", "transition-timing-function"]);

// Keyframes store raw blocks in a virtual entry. Only inspect declarations in
// those blocks: custom properties can contain arbitrary nested token streams.
function prepareKeyframes(body: string): string {
  const closings: string[] = [];
  const chunks: string[] = [];
  let quote: string | undefined;
  let declarationStart = 0;
  let start = 0;
  for (let index = 0; index < body.length; index++) {
    const char = body[index];
    if (char === "\\") {
      index = (consumeCssEscape(body, index) ?? index + 2) - 1;
      continue;
    }
    if (quote != null) {
      if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "/" && body[index + 1] === "*") {
      const close = body.indexOf("*/", index + 2);
      if (close < 0) break;
      index = close + 1;
      continue;
    }
    if (closings.length === 1 && closings[0] === "}" && (char === ";" || char === "}")) {
      const declaration = body.slice(declarationStart, index);
      const colon = findFirstTopLevelDelimiter(declaration, ":");
      const property = declaration
        .slice(0, colon)
        .replace(/\/\*[\s\S]*?\*\//g, " ")
        .trim();
      if (colon >= 0 && easingProperties.has(normalizedCssIdentifier(property))) {
        const value = declaration.slice(colon + 1);
        const prepared = prepareEasingOutput(value);
        if (prepared !== value) {
          const valueStart = declarationStart + colon + 1;
          chunks.push(body.slice(start, valueStart), prepared);
          start = index;
        }
      }
      declarationStart = index + 1;
    }
    if (char === "{" || char === "(" || char === "[") {
      if (char === "{" && closings.length === 0) declarationStart = index + 1;
      closings.push(char === "{" ? "}" : char === "(" ? ")" : "]");
    } else if (char === "}" || char === ")" || char === "]") {
      if (closings.at(-1) !== char) break;
      closings.pop();
    }
  }
  return chunks.length ? chunks.join("") + body.slice(start) : body;
}

export const postprocessEasing: Postprocessor = (util) => {
  for (const entry of util.entries) {
    if (typeof entry[1] !== "string") continue;
    if (typeof entry[0] === "string" && easingProperties.has(normalizedCssIdentifier(entry[0]))) entry[1] = prepareEasingOutput(entry[1]);
    else if (entry[0] === VirtualKey && util.selector.startsWith("@keyframes ")) entry[1] = prepareKeyframes(entry[1]);
  }
};
