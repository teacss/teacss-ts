import { expect, it } from "bun:test";
import { getColorString, parseColorToRGBA } from "../src/utils/color";

it("extracts modern color functions and named colors", () => {
  expect(getColorString(".a{color:oklab(60% 0.1 0.1);}")).toEqual("oklab(60% 0.1 0.1)");
  expect(getColorString(".a{color:lab(60% 20 10);}")).toEqual("lab(60% 20 10)");
  expect(getColorString(".a{color:lch(60% 20 30);}")).toEqual("lch(60% 20 30)");
  expect(getColorString(".a{color:hwb(120 10% 20% / 50%);}")).toEqual("hwb(120 10% 20% / 50%)");
  expect(getColorString(".a{color:device-cmyk(0 1 1 0 / 0.25);}")).toEqual("device-cmyk(0 1 1 0 / 0.25)");
  expect(getColorString(".a{color:color(display-p3 1 0 0);}")).toEqual("color(display-p3 1 0 0)");
  expect(getColorString(".a{color:rebeccapurple;}")).toEqual("rebeccapurple");
});

it("resolves a custom color property at the end of a rule", () => {
  expect(getColorString(".a { color: var(--brand); --brand : rebeccapurple }")).toEqual("rebeccapurple");
});

it("resolves consecutive custom properties", () => {
  expect(getColorString(".a { --unused: black; --brand: rebeccapurple; color: var(--brand); }")).toEqual("rebeccapurple");
});

it("does not loop on cyclic custom properties", () => {
  expect(getColorString(".a { --a: var(--b); --b: var(--a); color: var(--a); }")).toEqual(undefined);
  expect(getColorString(".a { --a: var(--b); --b: var(--a); color: var(--a, rebeccapurple); }")).toEqual("rebeccapurple");
});

it("converts the extracted modern colors to LSP RGBA values", () => {
  expect(parseColorToRGBA("lab(60% 20 10)")?.alpha).toEqual(1);
  expect(parseColorToRGBA("lch(60% 20 30)")?.alpha).toEqual(1);
  expect(parseColorToRGBA("hwb(120 10% 20% / 50%)")?.alpha).toEqual(0.5);
  expect(parseColorToRGBA("device-cmyk(0 1 1 0 / 0.25)")?.alpha).toEqual(0.25);
  expect(parseColorToRGBA("color(display-p3 1 0 0)")?.alpha).toEqual(1);
  expect(parseColorToRGBA("rebeccapurple")?.alpha).toEqual(1);
});
