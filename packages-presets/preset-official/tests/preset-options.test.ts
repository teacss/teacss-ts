import { expect, it } from "bun:test";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial } from "../src/index";

const STANDARD = Symbol.for("@teacss/preset-standard/options");
const OFFICIAL = Symbol.for("@teacss/preset-official/options");

it("presetStandard carries the raw factory options", () => {
  expect((presetStandard({ preflight: true }) as any)[STANDARD]).toEqual({ preflight: true });
  expect((presetStandard() as any)[STANDARD]).toEqual({});
  expect(Object.keys(presetStandard({ preflight: true }))).not.toContain(STANDARD as any);
  expect(Object.getOwnPropertyDescriptor(presetStandard(), STANDARD)?.enumerable).toBe(false);
});

it("presetOfficial carries an empty options tag", () => {
  const preset = presetOfficial();
  expect((preset as any)[OFFICIAL]).toEqual({});
  expect(Object.keys(preset)).toEqual(["name", "rules", "shortcuts"]);
});
