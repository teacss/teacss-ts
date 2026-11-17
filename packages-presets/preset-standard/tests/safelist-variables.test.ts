import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import type { PresetStandardOptions } from "../src/types";

async function css(safelistEntries: string[], options: { safelist?: boolean; preflight?: PresetStandardOptions["preflight"] } = {}): Promise<string> {
  const generator = await createGenerator({
    presets: [presetStandard(options.preflight === undefined ? {} : { preflight: options.preflight })],
    safelist: safelistEntries,
  });
  return (await generator.generate("p:4", { minify: true, safelist: options.safelist ?? true })).css;
}

const defines = (output: string, variable: string) => output.includes(`${variable}:`);
const count = (output: string, text: string) => output.split(text).length - 1;

describe("safelist variable entries", () => {
  it("keeps one variable for an exact entry, with what it refers to and its mode values", async () => {
    const kept = await css(["--color-primary-900"]);

    expect(kept).toContain("--color-primary-900:var(--color-ink-900)");
    expect(count(kept, "--color-ink-900:")).toBe(2);
    expect(defines(kept, "--color-primary-800")).toBe(false);
    expect(kept).not.toContain("color\\:");
  });

  it("keeps the whole scale for a -* entry without generating rules", async () => {
    const kept = await css(["--color-red-*"]);
    const plain = await css([]);

    for (const step of ["100", "500", "950"]) expect(defines(kept, `--color-red-${step}`)).toBe(true);
    expect(defines(kept, "--color-blue-500")).toBe(false);
    expect(defines(plain, "--color-red-500")).toBe(false);
    expect(count(kept, ".p\\:4")).toBe(count(plain, ".p\\:4"));
    expect(kept).not.toContain("--color-red-\\*");
  });

  it("trims an entry before matching it", async () => {
    expect(defines(await css([" --color-red-500 "]), "--color-red-500")).toBe(true);
  });

  it("drops kept variables when generate turns the safelist off", async () => {
    const entries = ["--color-red-*", "m:2"];
    const on = await css(entries);

    expect(await css(entries, { safelist: false })).toBe(await css([]));
    expect(defines(on, "--color-red-500")).toBe(true);
    expect(on).toContain(".m\\:2");
  });

  it("changes nothing for an entry that keeps no variable", async () => {
    const reference = await css([]);

    expect(await css(["--color-nope-*", "--nope", "--color-*x", "--color-red-5*", "--color-ink-9*", "--color-red"])).toBe(reference);
  });

  it("splits a group in the option before reading its entries", async () => {
    const entries = ["{--color-red-500;m:2}"];
    const kept = await css(entries);
    const off = await css(entries, { safelist: false });

    expect(defines(kept, "--color-red-500")).toBe(true);
    expect(kept).toContain(".m\\:2");
    expect(defines(off, "--color-red-500")).toBe(false);
    expect(off).not.toContain(".m\\:2");
  });

  it("leaves full and disabled preflight output unchanged", async () => {
    for (const preflight of [true, false]) {
      expect(await css(["--color-red-*"], { preflight })).toBe(await css([], { preflight }));
    }
  });
});
