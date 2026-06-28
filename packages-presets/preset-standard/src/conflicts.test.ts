import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { conflicts, presetStandard } from "./index";

describe("preset conflicts → built-in merger", () => {
  it("the preset declares its conflict metadata", () => {
    expect(conflicts.keywords.flex).toBe("display");
    expect(conflicts.overlaps.p).toContain("pad-l");
  });

  it("presetStandard() carries conflicts in the preset object", () => {
    expect(presetStandard().conflicts).toBe(conflicts);
  });

  it("generator.merge merges using the preset's resolved conflicts", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    expect(tea.merge("p:4 flex", "p:8")).toBe("flex p:8"); // overlap-aware
    expect(tea.merge("p:4", "px:8")).toBe("p:4 px:8"); // asymmetric-precise
    expect(tea.merge("flex", "hidden")).toBe("hidden"); // keyword (display)
    expect(tea.merge("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });
});
