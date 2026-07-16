import { generate, parse, walk } from "css-tree";
import { transform } from "lightningcss";
import { decodeCssIdentifier } from "./output-metrics.mjs";

function declarationList(node, side, token) {
  const children = [...node.block.children].filter((child) => child.type !== "Comment");
  if (children.length === 0 || children.some((child) => child.type !== "Declaration")) {
    throw new Error(`${side} built CSS emitted an invalid declaration block for ${token}`);
  }
  const standard = children.filter((child) => !child.property.startsWith("-"));
  return {
    all: children.map((child) => generate(child)).join(";"),
    standard: standard.map((child) => generate(child)).join(";"),
  };
}

function extractTargetDeclarations(css, targets, side) {
  const rules = new Map();
  const stylesheet = parse(css, { context: "stylesheet" });
  const atRules = [];
  walk(stylesheet, {
    enter(node) {
      if (node.type === "Atrule") {
        atRules.push(node.name);
        return;
      }
      if (node.type !== "Rule" || node.prelude.type !== "SelectorList") return;
      for (const selector of node.prelude.children) {
        const classSelectors = [];
        walk(selector, (part) => {
          if (part.type === "ClassSelector") classSelectors.push(part);
        });
        const targetSelectors = classSelectors.filter((part) => targets.has(decodeCssIdentifier(part.name)));
        if (targetSelectors.length === 0) continue;
        const conditional = atRules.find((name) => name !== "layer");
        if (conditional) throw new Error(`${side} built CSS placed benchmark targets inside a conditional at-rule: @${conditional}`);
        const parts = [...selector.children];
        if (targetSelectors.length !== 1 || parts.length !== 1 || parts[0] !== targetSelectors[0]) {
          throw new Error(`${side} built CSS emitted a compound selector for ${targetSelectors.map((part) => decodeCssIdentifier(part.name)).join(", ")}`);
        }
        const token = decodeCssIdentifier(targetSelectors[0].name);
        if (rules.has(token)) throw new Error(`${side} built CSS emitted duplicate rules for ${token}`);
        rules.set(token, declarationList(node, side, token));
      }
    },
    leave(node) {
      if (node.type === "Atrule") atRules.pop();
    },
  });
  return rules;
}

function canonicalExpectedDeclarations(pairs) {
  const css = pairs.map((pair, index) => `.expected-${index}{${pair.declaration}}`).join("");
  const canonical = canonicalCss(css);
  const targets = new Set(pairs.map((_pair, index) => `expected-${index}`));
  return extractTargetDeclarations(canonical, targets, "expected");
}

function canonicalCss(css) {
  return Buffer.from(transform({ code: Buffer.from(css), filename: "built-css-parity.css", minify: true }).code).toString();
}

export function validateBuiltCssDeclarations({ cssSources, pairs, side }) {
  if (side !== "teacss" && side !== "tailwind") throw new TypeError(`side must be teacss or tailwind; received ${side}`);
  if (!Array.isArray(cssSources) || cssSources.length === 0) throw new TypeError("cssSources must contain built CSS");
  const tokens = pairs.map((pair) => pair[side === "teacss" ? "tea" : "tailwind"]);
  const actual = extractTargetDeclarations(canonicalCss(cssSources.join("\n")), new Set(tokens), side);
  const expected = canonicalExpectedDeclarations(pairs);
  const failures = [];

  for (const [index, token] of tokens.entries()) {
    const received = actual.get(token);
    const wanted = expected.get(`expected-${index}`);
    if (received === undefined) failures.push(`${side} missing ${token}`);
    else {
      const expectedDeclaration = wanted.standard || wanted.all;
      const receivedDeclaration = wanted.standard ? received.standard : received.all;
      if (receivedDeclaration !== expectedDeclaration) failures.push(`${side} declaration mismatch for ${token}: expected ${expectedDeclaration}, received ${receivedDeclaration}`);
    }
  }
  if (failures.length > 0) throw new Error(`built CSS declaration parity failed (${failures.length}):\n${failures.slice(0, 20).join("\n")}`);
  return { declarations: actual.size };
}
