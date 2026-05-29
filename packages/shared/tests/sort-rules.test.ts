import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { describe, expect, it } from "bun:test";
import { sortRules } from "../src/sort-rules";

describe("sort rules", async () => {
  const uno = await createGenerator({
    presets: [presetStandard()],
  });

  async function sort(tokens: string) {
    return await sortRules(tokens, uno);
  }

  it("basic", async () => {
    expect(await sort("pt-2 p-4 foo")).toMatchInlineSnapshot('"foo p-4 pt-2"');
  });
});
