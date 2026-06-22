import { describe, it } from "bun:test";
import { escapeSelector } from "@teacss/core";
import { PseudoClasses, PseudoClassesColon, PseudoClassesMulti, PseudoClassFunctions } from "../helpers";
import { tester } from "../../tests/testers";

const utility = "cursor:pointer";
const declaration = "{cursor:pointer;}";

function selectorFor(input: string) {
  return `.${escapeSelector(input)}`;
}

function assertPseudoRule(input: string, selectors: string | string[]) {
  it(input, async () => {
    const selector = Array.isArray(selectors) ? [...selectors].sort().join(",") : selectors;
    await tester.assertRule(input, `${selector}${declaration}`);
  });
}

const parameterizedPseudoCases = [
  ["nth-2", ":nth-child(2)"],
  ["nth-[2n+1]", ":nth-child(2n+1)"],
  ["nth-last-2", ":nth-last-child(2)"],
  ["nth-last-[2n+1]", ":nth-last-child(2n+1)"],
  ["nth-of-type-2", ":nth-of-type(2)"],
  ["nth-of-type-[2n+1]", ":nth-of-type(2n+1)"],
  ["nth-last-of-type-2", ":nth-last-of-type(2)"],
  ["nth-last-of-type-[2n+1]", ":nth-last-of-type(2n+1)"],
] as const;

const taggedVariantCases = [
  { tag: "group", parent: ".group", combinator: " " },
  { tag: "peer", parent: ".peer", combinator: "~" },
  { tag: "parent", parent: ".parent", combinator: ">" },
  { tag: "previous", parent: ".previous", combinator: "+" },
] as const;

describe("pseudo classes and elements", () => {
  for (const [name, pseudo] of Object.entries(PseudoClasses)) {
    if (pseudo.includes("__pseudo_placeholder__")) continue;
    const input = `${name}:${utility}`;
    assertPseudoRule(input, `${selectorFor(input)}${pseudo}`);
  }

  for (const [name, pseudo] of Object.entries(PseudoClassesColon)) {
    const input = `${name}:${utility}`;
    assertPseudoRule(input, `${selectorFor(input)}${pseudo}`);
  }

  for (const [name, pseudos] of Object.entries(PseudoClassesMulti)) {
    const input = `${name}:${utility}`;
    assertPseudoRule(
      input,
      pseudos.map((pseudo) => `${selectorFor(input)}${pseudo}`),
    );
  }

  for (const [name, pseudo] of parameterizedPseudoCases) {
    const input = `${name}:${utility}`;
    assertPseudoRule(input, `${selectorFor(input)}${pseudo}`);
  }
});

describe("pseudo class functions", () => {
  for (const fn of PseudoClassFunctions) {
    const pseudoInput = `${fn}-hover:${utility}`;
    assertPseudoRule(pseudoInput, `${selectorFor(pseudoInput)}:${fn}(:hover)`);

    const arbitraryInput = `${fn}-[.active]:${utility}`;
    assertPseudoRule(arbitraryInput, `${selectorFor(arbitraryInput)}:${fn}(.active)`);
  }
});

describe("tagged pseudo classes", () => {
  for (const { tag, parent, combinator } of taggedVariantCases) {
    const pseudoInput = `${tag}-hover:${utility}`;
    assertPseudoRule(pseudoInput, `${parent}:hover${combinator}${selectorFor(pseudoInput)}`);

    const functionInput = `${tag}-has-hover:${utility}`;
    assertPseudoRule(functionInput, `${parent}:has(:hover)${combinator}${selectorFor(functionInput)}`);

    const labelledInput = `${tag}-hover/card:${utility}`;
    assertPseudoRule(labelledInput, `${parent}${escapeSelector("/card")}:hover${combinator}${selectorFor(labelledInput)}`);

    const arbitraryInput = `${tag}-[.is-open]:${utility}`;
    assertPseudoRule(arbitraryInput, `${parent}.is-open${combinator}${selectorFor(arbitraryInput)}`);
  }
});

describe("part pseudo classes", () => {
  assertPseudoRule("part-[header]:cursor:pointer", `${selectorFor("part-[header]:cursor:pointer")}::part(header)`);
  assertPseudoRule("part-[header-icon]:cursor:pointer", `${selectorFor("part-[header-icon]:cursor:pointer")}::part(header-icon)`);
});
