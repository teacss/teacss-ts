import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial } from "../src/index";

// teacss-rs notes/specs/v21.1-official-state-looks.md §6: each look's own output and how a
// consumer trigger wraps it. Byte identity of the rest lives in baseline.test.ts.
const generatorPromise = createGenerator({ presets: [presetStandard(), presetOfficial()] } as never);
const css = async (input: string) => (await (await generatorPromise).generate(input, { preflights: false, minify: true })).css;

describe("Official state looks", () => {
  it("expands each look", async () => {
    expect(await css("look-dimmed")).toEqual(".look-dimmed{opacity:64%;}");
    expect(await css("look-faded")).toEqual(".look-faded{opacity:0%;}");
    expect(await css("look-faded-down")).toContain(".look-faded-down{opacity:0%;--T-translate-y:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);}");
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
