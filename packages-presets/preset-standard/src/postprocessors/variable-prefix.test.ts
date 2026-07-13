import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";

async function generateFilterCSS(variablePrefix?: string): Promise<string> {
  const generator = await createGenerator({
    presets: [presetStandard(variablePrefix == null ? {} : { variablePrefix })],
  });
  return (await generator.generate("blur:2", { preflights: false, minify: true })).css;
}

describe("preset variablePrefix", () => {
  it("rewrites internal utility variables and @property registrations", async () => {
    const css = await generateFilterCSS("my-");

    expect(css.includes("@property --my-blur{")).toEqual(true);
    expect(css.includes("--my-blur:blur(2px)")).toEqual(true);
    expect(css.includes("filter:var(--my-blur,) var(--my-brightness,)")).toEqual(true);
    expect(css.includes("--T-")).toEqual(false);
  });

  it("keeps the default T- internal namespace", async () => {
    const css = await generateFilterCSS();

    expect(css.includes("@property --T-blur{")).toEqual(true);
    expect(css.includes("--T-blur:blur(2px)")).toEqual(true);
  });

  it("rewrites custom-property definitions and nested references inside theme keyframes", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false, variablePrefix: "my-" })],
      theme: {
        animation: {
          keyframes: {
            probe: "{from{--T-phase:0}to{opacity:var(--T-phase,var(--T-fallback,1))}}",
          },
        },
      },
    });
    const css = (await generator.generate("animation:probe", { preflights: false, minify: true })).css;

    expect(css.includes("@keyframes probe{from{--my-phase:0}to{opacity:var(--my-phase,var(--my-fallback,1))}}")).toEqual(true);
    expect(css.includes("--T-")).toEqual(false);
  });

  it("does not rewrite internal-prefix text inside strings, comments, or URLs", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false, variablePrefix: "my-" })],
      theme: {
        animation: {
          keyframes: {
            probe: '{from{content:"--T-literal";background-image:url(#--T-filter);/* --T-comment */--T-phase:0}to{opacity:var(--T-phase)}}',
          },
        },
      },
    });
    const css = (await generator.generate("animation:probe", { preflights: false, minify: true })).css;

    expect(css.includes('content:"--T-literal"')).toEqual(true);
    expect(css.includes("url(#--T-filter)")).toEqual(true);
    expect(css.includes("/* --T-comment */")).toEqual(true);
    expect(css.includes("--my-phase:0")).toEqual(true);
    expect(css.includes("var(--my-phase)")).toEqual(true);
  });
});
