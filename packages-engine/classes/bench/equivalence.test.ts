import { describe, expect, test } from "bun:test";
import { expandClassGroups } from "../../core/src/group";
import { compareHistoricalOutputs, projectHistoricalOutput } from "./equivalence";

describe("historical icon contract projection", () => {
  test("only removes superseded icon declarations and keeps the raw winner", () => {
    expect(projectHistoricalOutput("p:2 icon:other content:['a b'] icon:bad")).toBe("p:2 content:['a b'] icon:bad");
    expect(projectHistoricalOutput("icon:bad! icon:lucide-check")).toBe("icon:bad!");
    expect(projectHistoricalOutput("icon:bad! icon:other! icon:lucide-check")).toBe("icon:other!");
    expect(projectHistoricalOutput("icon! icon icon:bad")).toBe("icon! icon:bad");
  });

  test("respects ordered condition identities after group expansion", () => {
    const expanded = expandClassGroups("{icon:bad;icon:other}@hover icon:bad@focus icon:lucide-check@hover@focus icon:other@focus@hover");
    expect(projectHistoricalOutput(expanded)).toBe("icon:other@hover icon:bad@focus icon:lucide-check@hover@focus icon:other@focus@hover");
    expect(projectHistoricalOutput("icon:bad@lang-zh-HK icon:other@lang-zh-hk")).toBe("icon:bad@lang-zh-HK icon:other@lang-zh-hk");
  });

  test("preserves unrelated tokens and array-shaped recipe output", () => {
    expect(projectHistoricalOutput("p:1  custom:2")).toBe("p:1  custom:2");
    expect(projectHistoricalOutput("custom:1 custom:2 iconish:bad iconish:other")).toBe("custom:1 custom:2 iconish:bad iconish:other");
    expect(projectHistoricalOutput(["p:1", "icon:bad icon:other"])).toEqual(["p:1", "icon:other"]);
  });

  test("records only approved deltas and still rejects unrelated changes or missing outputs", () => {
    const historical = ["p:1 icon:bad icon:other", "m:2"];
    expect(compareHistoricalOutputs(historical, ["p:1 icon:other", "m:2"])).toEqual({ expected: ["p:1 icon:other", "m:2"], deltas: [{ index: 0, historical: historical[0], expected: "p:1 icon:other" }], mismatch: -1, equal: true });
    expect(compareHistoricalOutputs(historical, ["p:2 icon:other", "m:2"]).equal).toBe(false);
    expect(compareHistoricalOutputs(historical, ["p:1 icon:other"]).equal).toBe(false);
    expect(compareHistoricalOutputs(historical, ["p:1 icon:other", "m:2"], false).equal).toBe(false);
    expect(compareHistoricalOutputs(historical, historical, false).equal).toBe(true);
  });

  test("uses reviewed language fixtures without projecting historical survivors", () => {
    const original = "filter:none!@lang-ZH blur:2!@lang-zh";
    const current = "brightness:50@lang-ZH blur:2!@lang-zh";
    const fixtures = [["filter:none!@lang-ZH brightness:50@lang-ZH blur:2!@lang-zh", current, original]] as const;
    expect(projectHistoricalOutput(original)).toBe(original);
    expect(compareHistoricalOutputs([original], [current], true, fixtures).equal).toBe(true);
    expect(compareHistoricalOutputs([original], [original], true, fixtures).equal).toBe(false);
    expect(compareHistoricalOutputs([original], [current], false, fixtures).equal).toBe(false);
    expect(() => compareHistoricalOutputs(["changed historical output"], [current], true, fixtures)).toThrow("Historical fixture drift");
    expect(compareHistoricalOutputs([original, "p:1@lang-ZH p:2@lang-zh"], [current, "p:2@lang-zh"], true, fixtures).equal).toBe(false);
  });
});
