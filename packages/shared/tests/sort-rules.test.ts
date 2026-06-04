import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { sortRules } from "../src/sort-rules";

describe("sort rules", async () => {
  const uno = await createGenerator({
    presets: [presetStandard()],
  });

  async function sort(tokens: string) {
    return await sortRules(tokens, uno);
  }

  it("basic", async () => {
    // teacss uses a colon separator (`p:4`), not Tailwind's dash (`p-4`).
    // `foo` is not a known utility, so it is kept untouched at the front.
    expect(await sort("pt:2 p:4 foo")).toMatchInlineSnapshot('"foo p:4 pt:2"');
  });
});
