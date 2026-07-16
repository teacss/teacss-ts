import { describe, expect, it } from "bun:test";
import { presetStandard } from "./index";
import type { PresetStandardOptions } from "./types";

describe("presetStandard", () => {
  it("does not mutate the caller's options", () => {
    const options: PresetStandardOptions = {};

    presetStandard(options);

    expect(options).toEqual({});
  });
});
