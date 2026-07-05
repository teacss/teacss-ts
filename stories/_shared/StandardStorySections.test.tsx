import { describe, expect, it } from "bun:test";
import { coreExampleGroupsCss } from "./StandardStorySections";

describe("coreExampleGroupsCss", () => {
  it("keeps the core sample area wider than the guidance column", () => {
    const css = coreExampleGroupsCss("data-standard-example-row");

    expect(css.includes("grid-template-columns: minmax(168px, 0.55fr) minmax(300px, 1.45fr);")).toEqual(true);
  });
});
