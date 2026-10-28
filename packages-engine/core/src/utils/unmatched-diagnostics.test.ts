import { expect, it } from "bun:test";
import type { StaticRule } from "../types";
import { diagnoseUnmatchedToken } from "./unmatched-diagnostics";

const config: Parameters<typeof diagnoseUnmatchedToken>[1] = {
  rulesStaticMap: {
    "flex:1": ["flex:1", [["flex", "1 1 0%"]]],
    "juc:center": ["juc:center", [["justify-content", "center"]]],
  },
  rulesDynamic: [],
};

it("uses a relaxed prefix gate only when tooling confirms TeaCSS intent", () => {
  expect(diagnoseUnmatchedToken("flexx:1", config)).toEqual(undefined);
  expect(diagnoseUnmatchedToken("flexx:1", config, { confirmedIntent: true })).toEqual(["flex:1"]);
});

it("keeps the written importance and conditions and offers only suggestions that compile", () => {
  expect(diagnoseUnmatchedToken("juc:centr!@md", config)).toEqual(["juc:center!@md"]);
  expect(diagnoseUnmatchedToken("juc:centr!@md", config, { compiles: (suggestion) => suggestion !== "juc:center!@md" })).toEqual([]);
});

it("does not suggest static entries whose rule is absent", () => {
  const source: Parameters<typeof diagnoseUnmatchedToken>[1] = {
    rulesStaticMap: { "color:blue": undefined },
    rulesDynamic: [],
  };

  expect(diagnoseUnmatchedToken("color:bleu", source)).toEqual(undefined);
  expect(diagnoseUnmatchedToken("colorr:blue", source, { confirmedIntent: true })).toEqual(undefined);
});

it("uses one captured static rule map for index contents and cache identity", () => {
  const rulesStaticMap: Parameters<typeof diagnoseUnmatchedToken>[1]["rulesStaticMap"] = {
    "color:blue": ["color:blue", { color: "blue" }],
  };
  let reads = 0;
  const source = {
    get rulesStaticMap() {
      reads++;
      return reads === 1 ? rulesStaticMap : {};
    },
    rulesDynamic: [],
  };

  expect(diagnoseUnmatchedToken("color:bleu", source)).toEqual(["color:blue"]);
  expect(reads).toEqual(1);
});

it("ignores inherited dynamic rules when building the prefix index", () => {
  const rulesDynamic: Parameters<typeof diagnoseUnmatchedToken>[1]["rulesDynamic"] = new Array(1);
  Object.setPrototypeOf(rulesDynamic, [[/^color:/]]);
  const source = { rulesStaticMap: {}, rulesDynamic };

  expect(diagnoseUnmatchedToken("color:bleu", source)).toEqual(undefined);
});

it("ignores static entries deleted by an earlier rule getter", () => {
  const rulesStaticMap: Parameters<typeof diagnoseUnmatchedToken>[1]["rulesStaticMap"] = {
    get "keep:yes"(): StaticRule {
      delete rulesStaticMap["color:blue"];
      return ["keep:yes", { display: "block" }];
    },
    "color:blue": ["color:blue", { color: "blue" }],
  };
  Object.setPrototypeOf(rulesStaticMap, { "color:blue": ["color:blue", { color: "blue" }] });

  expect(diagnoseUnmatchedToken("color:bleu", { rulesStaticMap, rulesDynamic: [] })).toEqual(undefined);
});

it("ignores inherited dynamic rules when probing nonliteral prefixes", () => {
  const rulesDynamic: Parameters<typeof diagnoseUnmatchedToken>[1]["rulesDynamic"] = new Array(1);
  Object.setPrototypeOf(rulesDynamic, [[/^(?:color|background):/]]);
  const source = { rulesStaticMap: {}, rulesDynamic };

  expect(diagnoseUnmatchedToken("color:bleu", source)).toEqual(undefined);
});

it("ignores inherited metadata prefixes exposed by an earlier getter", () => {
  const prefixes = ["safe-", "removed-"];
  Object.setPrototypeOf(prefixes, ["safe-", "inherited-"]);
  Object.defineProperty(prefixes, "0", {
    get() {
      delete prefixes[1];
      return "safe-";
    },
  });
  const source: Parameters<typeof diagnoseUnmatchedToken>[1] = {
    rulesStaticMap: {},
    rulesDynamic: [[/^color:/, () => undefined, { prefix: prefixes }]],
  };

  expect(diagnoseUnmatchedToken("inherited-color:bleu", source)).toEqual(undefined);
});
