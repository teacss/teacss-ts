import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { commonsShortcuts } from "../src/commons";
import { componentsShortcuts } from "../src/components";
import * as presetEntry from "../src/index";
import { presetShortcut, shortcuts } from "../src/index";

// Match preset-standard's cross-file tests by sharing generator construction
// when assertions vary only by input.
const generatorPromise = createGenerator({
  presets: [presetStandard(), presetShortcut()],
} as never);

describe("presetShortcut", () => {
  it("exports the singular factory while keeping the plural catalogue array", () => {
    expect(presetEntry.default).toEqual(presetShortcut);
    expect("presetShortcuts" in presetEntry).toEqual(false);
    expect(presetEntry.shortcuts).toEqual(shortcuts);
  });

  it("registers every authored shortcut group exactly once", () => {
    const preset = presetShortcut();

    expect(preset.name).toEqual("@teacss/preset-shortcut");
    expect(preset.shortcuts).toEqual(shortcuts);
    expect(shortcuts).toEqual([...commonsShortcuts, ...componentsShortcuts]);
    expect(new Set(shortcuts.map(([name]) => name)).size).toEqual(shortcuts.length);
    expect(shortcuts.length > 40).toEqual(true);
  });

  it("generates registered shortcuts on demand", async () => {
    const generator = await generatorPromise;
    const generated = await generator.generate("hstack card unknown-shortcut", { preflights: false });

    expect(generated.matched).toEqual(new Set(["hstack", "card"]));
    expect(generated.getLayer("shortcuts")?.includes(".hstack")).toEqual(true);
    expect(generated.getLayer("shortcuts")?.includes(".card")).toEqual(true);
  });

  it("emits no shortcut CSS for an empty consumer", async () => {
    const generator = await generatorPromise;
    const generated = await generator.generate(new Set(), { preflights: false });

    expect(generated.getLayer("shortcuts")).toEqual("");
    expect(generated.matched).toEqual(new Set());
  });
});
