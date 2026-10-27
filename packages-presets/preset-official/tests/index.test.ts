import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { commonsShortcuts } from "../src/commons";
import { componentsShortcuts } from "../src/components";
import { presetOfficial, shortcuts } from "../src/index";

// Match preset-standard's cross-file tests by sharing generator construction
// when assertions vary only by input.
const generatorPromise = createGenerator({
  presets: [presetStandard(), presetOfficial()],
} as never);

describe("presetOfficial", () => {
  it("emits the article scope first in the shortcuts layer", async () => {
    const generator = await generatorPromise;
    const layer = (await generator.generate("btn article", { preflights: false })).getLayer("shortcuts");
    expect(layer?.split("\n")[1]).toStartWith(".article{overflow-wrap:anywhere;");
  });

  it("registers every authored shortcut group exactly once", () => {
    const preset = presetOfficial();

    expect(preset.name).toEqual("@teacss/preset-official");
    expect(preset.shortcuts).toEqual(shortcuts);
    expect(shortcuts).toEqual([...commonsShortcuts, ...componentsShortcuts]);
    expect(new Set(shortcuts.map(([name]) => name)).size).toEqual(shortcuts.length);
    expect(shortcuts.length > 40).toEqual(true);
  });

  it("generates registered shortcuts on demand", async () => {
    const generator = await generatorPromise;
    const generated = await generator.generate("stack-row card unknown-shortcut", { preflights: false });

    expect(generated.matched).toEqual(new Set(["stack-row", "card"]));
    expect(generated.getLayer("shortcuts")?.includes(".stack-row")).toEqual(true);
    expect(generated.getLayer("shortcuts")?.includes(".card")).toEqual(true);
  });

  it("emits no shortcut CSS for an empty consumer", async () => {
    const generator = await generatorPromise;
    const generated = await generator.generate(new Set(), { preflights: false });

    expect(generated.getLayer("shortcuts")).toEqual("");
    expect(generated.matched).toEqual(new Set());
  });

  it("registers frame parts without retaining the replaced rail names", async () => {
    const generator = await generatorPromise;
    const generated = await generator.generate("frame frame-side frame-main rail rail-side rail-main", { preflights: false });

    expect(generated.matched).toEqual(new Set(["frame", "frame-side", "frame-main"]));
  });
});
