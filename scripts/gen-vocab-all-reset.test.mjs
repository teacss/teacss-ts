import { describe, expect, it } from "bun:test";
import { toEscapedSelector } from "@teacss/core";
import { buildAllResetLookup, isFullySupersededByAll, isStandardStaticRuleOutput, renderAllResetLookup } from "./gen-vocab-all-reset.mjs";

const paddingRule = [7, ".p\\:4", "padding:1rem;", null, { __index: 7 }, null, null];
const animationRule = [3519, ".animation\\:spin", "animation:spin 1s infinite;", null, { __index: 3519 }, null, null];

describe("CSS all reset proof", () => {
  it("accepts same-element utility declarations emitted after all", () => {
    expect(isFullySupersededByAll("p:4", [paddingRule], 4)).toEqual(true);
  });

  it("rejects declarations with embedded important and rules ordered before all", () => {
    const importantRule = [3519, ".animation\\:flip-in-x", "animation:flip-in-x 1s;backface-visibility:visible !important;", null, { __index: 3519 }, null, null];
    const compactImportantRule = [3519, ".animation\\:flip-in-y", "animation:flip-in-y 1s;backface-visibility:visible!important;", null, { __index: 3519 }, null, null];
    const commentedImportantRule = [3519, toEscapedSelector("d:[block!/**/important]"), "display:block!/**/important;", null, { __index: 3519 }, null, null];
    const trailingCommentRule = [3519, toEscapedSelector("d:[block!important/**/]"), "display:block!important/**/;", null, { __index: 3519 }, null, null];
    const earlyRule = [3, ".p\\:4", "padding:1rem;", null, { __index: 3 }, null, null];

    expect(isFullySupersededByAll("animation:flip-in-x", [importantRule], 4)).toEqual(false);
    expect(isFullySupersededByAll("animation:flip-in-y", [compactImportantRule], 4)).toEqual(false);
    expect(isFullySupersededByAll("d:[block!/**/important]", [commentedImportantRule], 4)).toEqual(false);
    expect(isFullySupersededByAll("d:[block!important/**/]", [trailingCommentRule], 4)).toEqual(false);
    expect(isFullySupersededByAll("p:4", [earlyRule], 4)).toEqual(false);
  });

  it("rejects every attached property or keyframes resource", () => {
    const property = [7, "@property --T-padding", 'syntax:"*";inherits:false;', null, { __index: 7, noMerge: true, layer: "properties" }, null, null];
    const keyframes = [3519, "@keyframes spin", "from{transform:rotate(0deg)}to{transform:rotate(360deg)}", null, { __index: 3519, noMerge: true, noScope: true, sort: -1 }, null, null];

    expect(isFullySupersededByAll("p:4", [paddingRule, property], 4)).toEqual(false);
    expect(isFullySupersededByAll("animation:spin", [animationRule, keyframes], 4)).toEqual(false);
  });

  it("rejects unclassified or unrelated resources", () => {
    const fontFace = [7, "@font-face", "font-family:test;", null, { __index: 7, noMerge: true }, null, null];
    const unrelatedProperty = [8, "@property --T-padding", 'syntax:"*";inherits:false;', null, { __index: 8, noMerge: true, layer: "properties" }, null, null];

    expect(isFullySupersededByAll("p:4", [paddingRule, fontFace], 4)).toEqual(false);
    expect(isFullySupersededByAll("p:4", [paddingRule, unrelatedProperty], 4)).toEqual(false);
  });

  it("rejects declarations outside the CSS all property boundary", () => {
    const customProperty = [7, ".p\\:4", "--padding:1rem;", null, { __index: 7 }, null, null];
    const commentedCustomProperty = [7, ".p\\:4", "/* declaration:boundary; */--padding:1rem;", null, { __index: 7 }, null, null];
    const direction = [7, ".p\\:4", "direction:rtl;", null, { __index: 7 }, null, null];
    const descendant = [7, ".p\\:4>*", "padding:1rem;", null, { __index: 7 }, null, null];

    expect(isFullySupersededByAll("p:4", [customProperty], 4)).toEqual(false);
    expect(isFullySupersededByAll("p:4", [commentedCustomProperty], 4)).toEqual(false);
    expect(isFullySupersededByAll("p:4", [direction], 4)).toEqual(false);
    expect(isFullySupersededByAll("p:4", [descendant], 4)).toEqual(false);
  });

  it("accepts only standard-owned exact static rules without shortcut expansion", () => {
    const staticRule = ["d:block", { display: "block" }];
    const otherStaticRule = ["d:block", { display: "block" }];
    const dynamicRule = [/^d:(.+)$/, () => ({ display: "block" })];
    const standardStaticRules = new Set([staticRule]);
    const output = (rules, shortcuts) => [[7, ".d\\:block", "display:block;", null, { __index: 7 }, { rules, shortcuts }, null]];

    expect(isStandardStaticRuleOutput(output([staticRule]), standardStaticRules)).toEqual(true);
    expect(isStandardStaticRuleOutput(output([dynamicRule]), standardStaticRules)).toEqual(false);
    expect(isStandardStaticRuleOutput(output([otherStaticRule]), standardStaticRules)).toEqual(false);
    expect(isStandardStaticRuleOutput(output([staticRule], [["shortcut", "d:block"]]), standardStaticRules)).toEqual(false);
    expect(isStandardStaticRuleOutput(output([staticRule, staticRule]), standardStaticRules)).toEqual(false);
    expect(isStandardStaticRuleOutput([[7, ".d\\:block", "display:block;", null, { __index: 7 }, null, null]], standardStaticRules)).toEqual(false);
  });

  it("keeps finite observations exact instead of promoting value kinds", () => {
    const lookup = buildAllResetLookup([
      { cls: "p:4", publish: true, retain: true, safe: true },
      { cls: "p:$__probe", publish: false, safe: true },
      { cls: "p:[inherit]", publish: false, safe: true },
      { cls: "p:unknown", publish: true, safe: false },
      { cls: "float:left", publish: true, safe: true },
    ]);
    const source = renderAllResetLookup(lookup);

    expect(lookup.valueGroups).toEqual([
      { prefixes: ["float"], valueIds: [1] },
      { prefixes: ["p"], valueIds: [0] },
    ]);
    expect(lookup.valueDictionary).toEqual(["4", "left"]);
    expect(source.includes("$__probe")).toEqual(false);
    expect(source.includes("PrefixKinds")).toEqual(false);
    expect(source.includes("p:unknown")).toEqual(false);
  });

  it("encodes complete expensive families without introducing approximate membership", () => {
    const lookup = buildAllResetLookup([
      { cls: "animation:fade-in", publish: true, retain: true, safe: true },
      { cls: "animation:spin", publish: true, safe: true },
    ]);

    expect(lookup.acceptedTokenCount).toEqual(2);
    expect(lookup.exactTokens).toEqual([]);
    expect(lookup.valueDictionary).toEqual(["fade-in", "spin"]);
    expect(lookup.valueGroups).toEqual([{ prefixes: ["animation"], valueIds: [0, 1] }]);
  });
});
