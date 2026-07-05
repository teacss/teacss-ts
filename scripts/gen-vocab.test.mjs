import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("gen-vocab script", () => {
  it("keeps per-token generation on the no-preflight path", () => {
    const source = readFileSync("scripts/gen-vocab.mjs", "utf8");

    expect(/gen\.generate\(cls,\s*\{\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
  });
});
