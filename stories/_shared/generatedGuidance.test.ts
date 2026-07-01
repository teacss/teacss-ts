import { expect, test } from "bun:test";
import { cascadeGuidance, rowsForGeneratedGuidance, tokenValue } from "./generatedGuidance";

test("tokenValue extracts the value side of a TeaCSS class", () => {
  expect(tokenValue("font-size:3x")).toBe("3x");
  expect(tokenValue("sr:only")).toBe("only");
  expect(tokenValue("transition")).toBe("transition");
});

test("cascadeGuidance explains global CSS keywords consistently", () => {
  expect(cascadeGuidance("font-stretch", "inherit")).toContain("parent element");
  expect(cascadeGuidance("font-stretch", "initial")).toContain("initial value");
  expect(cascadeGuidance("font-stretch", "custom")).toBe("");
});

test("rowsForGeneratedGuidance builds tooltip-ready rows from generated vocab", () => {
  const rows = rowsForGeneratedGuidance(
    {
      "font-size": [{ class: "font-size:3x", css: "font-size:var(--font-size-3x);" }],
    },
    "font-size",
    (value) => `step ${value}`,
  );

  expect(rows).toEqual([{ className: "font-size:3x", css: "font-size:var(--font-size-3x);", guidance: "step 3x", value: "3x" }]);
});
