import { expect, it } from "bun:test";
import { diagnoseUnmatchedToken } from "./unmatched-diagnostics";

const config: Parameters<typeof diagnoseUnmatchedToken>[1] = {
  rulesStaticMap: {
    "flex:1": ["flex:1", [["flex", "1 1 0%"]]],
    "justify-content:center": ["justify-content:center", [["justify-content", "center"]]],
  },
  rulesDynamic: [],
};

it("uses a relaxed prefix gate only when tooling confirms TeaCSS intent", () => {
  expect(diagnoseUnmatchedToken("flexx:1", config)).toEqual(undefined);
  expect(diagnoseUnmatchedToken("flexx:1", config, { confirmedIntent: true })).toEqual(["flex:1"]);
});
