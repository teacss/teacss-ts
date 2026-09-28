import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "./index";
import type { PresetStandardOptions } from "./types";

function commaFallbackBlocklist() {
  const block = presetStandard().blocklist?.[0];
  if (typeof block !== "function") throw new TypeError("Expected the comma fallback blocklist function");
  return block;
}

describe("presetStandard", () => {
  it("does not provide preset-owned shortcuts", async () => {
    const preset = presetStandard();
    const generator = await createGenerator({ presets: [preset] });
    const result = await generator.generate("stack-row text-truncate skeleton sr-only transition-all chevron-up reset-button", { preflights: false });

    expect(preset.shortcuts).toEqual(undefined);
    expect(result.matched).toEqual(new Set());
  });

  it("does not mutate the caller's options", () => {
    const options: PresetStandardOptions = {};

    presetStandard(options);

    expect(options).toEqual({});
  });

  it("checks comma CSS-variable fallbacks in linear time", () => {
    const block = commaFallbackBlocklist();
    const input = ":$".repeat(8_000);
    const started = performance.now();

    expect(block(input)).toEqual(false);
    expect(performance.now() - started < 250).toEqual(true);
  });

  it("keeps comma CSS-variable fallback boundaries", () => {
    const block = commaFallbackBlocklist();

    expect(block("text-color:$value,red")).toEqual(true);
    expect(block("text-color:$value|red")).toEqual(false);
    expect(block("[content:$value,red]")).toEqual(false);
  });
});
