import { describe, expect, it } from "bun:test";
import { MTrim } from "./publishing.stories";

describe("publishing stories", () => {
  it("labels the margin-trim story with the full CSS property name", () => {
    expect(MTrim.name).toEqual("margin-trim");
  });
});
