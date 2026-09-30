import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

async function css(input: string) {
  const gen = await createGenerator({ presets: [presetStandard()] });
  return (await gen.generate(input, { preflights: false, minify: true })).css;
}

describe("!important utility suffix", () => {
  assertRule('content:["!important"]!@::before', String.raw`.content\:\[\"\!important\"\]\!\@\:\:before::before{content:"!important" !important;}`);
  assertRule('content:[var(--content,"!important")]!@::before', String.raw`.content\:\[var\(--content\,\"\!important\"\)\]\!\@\:\:before::before{content:var(--content,"!important") !important;}`);
  assertRule('font-family:["!important"]!', String.raw`.font-family\:\[\"\!important\"\]\!{font-family:"!important" !important;}`);
  assertRule(String.raw`$literal:[\!important]!`, String.raw`.\$literal\:\[\\\!important\]\!{--literal:\!important !important;}`);

  test("preserves existing top-level priorities, including CSS trivia and identifier escapes", async () => {
    for (const value of ["red !important", "red !IMPORTANT", "red ! /*before*/ important /*after*/", String.raw`red !\69mportant`]) {
      const gen = await createGenerator({ presets: [presetStandard()], rules: [["custom:priority", { color: value }]] });
      expect((await gen.generate(["custom:priority!"], { preflights: false, minify: true })).css).toEqual(`.custom\\:priority\\!{color:${value};}`);
    }
  });

  test("scale value: p:4! → padding !important", async () => {
    expect(await css("p:4!")).toBe(".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  });

  test("palette color: bg-color:red-500! → resolves var + !important", async () => {
    expect(await css("bg-color:red-500!")).toBe(".bg-color\\:red-500\\!{background-color:var(--color-red-500) !important;}");
  });

  test("with a condition: text-color:red-500!@hover → !important under :hover", async () => {
    expect(await css("text-color:red-500!@hover")).toBe(".text-color\\:red-500\\!\\@hover:hover{color:var(--color-red-500) !important;}");
  });

  test("with a breakpoint: p:4!@md → !important inside the media query", async () => {
    expect(await css("p:4!@md")).toBe("@media (min-width: 1024px){.p\\:4\\!\\@md{padding:calc(var(--spacing) * 4) !important;}}");
  });

  test("without `!`, output is unchanged (no regression)", async () => {
    expect(await css("p:4")).toBe(".p\\:4{padding:calc(var(--spacing) * 4);}");
  });
});
