import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial, shortcuts } from "../src/index";
import baseline from "./fixtures/shortcut-baseline.json";

// docs/specs/official-state-looks.md §6: recomposing Official from the
// looks keeps every surviving shortcut's CSS byte-identical to the baseline
// in tests/fixtures/shortcut-baseline.json.
const generatorPromise = createGenerator({ presets: [presetStandard(), presetOfficial()] } as never);
const css = async (input: string) => (await (await generatorPromise).generate(input, { preflights: false, minify: true })).css;
const removed = new Set(["control-disabled", "field-disabled", "press-scale"]);

describe("Official state looks", () => {
  it("keeps every surviving shortcut byte-identical to the baseline", async () => {
    const changed: string[] = [];
    for (const [name, expected] of Object.entries(baseline as Record<string, string>)) {
      if (removed.has(name)) continue;
      if ((await css(name)) !== expected) changed.push(name);
    }
    expect(changed).toEqual([]);
  });

  it("adds only the looks to the registry", () => {
    const before = new Set(Object.keys(baseline));
    const added = shortcuts.flatMap(([name]) => (typeof name === "string" && !before.has(name) ? [name] : []));
    expect(added).toEqual(["look-dimmed", "look-pressed", "look-faded", "look-faded-down"]);
  });

  it("expands each look", async () => {
    expect(await css("look-dimmed")).toEqual(".look-dimmed{opacity:64%;}");
    expect(await css("look-faded")).toEqual(".look-faded{opacity:0%;}");
    expect(await css("look-faded-down")).toContain(".look-faded-down{opacity:0%;--T-translate-y:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);}");
    expect(await css("look-pressed")).toEqual(".look-pressed{scale:96%;}@media (prefers-reduced-motion: reduce){.look-pressed{scale:none;}}");
  });

  it("nests a look's guard under the consumer trigger", async () => {
    expect(await css("look-dimmed@data-disabled")).toEqual(".look-dimmed\\@data-disabled[data-disabled]{opacity:64%;}");
    expect(await css("look-pressed@data-pressed")).toEqual(".look-pressed\\@data-pressed[data-pressed]{scale:96%;}@media (prefers-reduced-motion: reduce){.look-pressed\\@data-pressed[data-pressed]{scale:none;}}");
  });

  it("keeps one pseudo-element chain for a stacked backdrop look", async () => {
    const output = await css("look-faded@open@starting@::backdrop");
    expect(output).toEqual("@starting-style{.look-faded\\@open\\@starting\\@\\:\\:backdrop[open]::backdrop{opacity:0%;}}");
  });
});
