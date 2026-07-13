import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";

async function css(input: string, important?: boolean) {
  const gen = await createGenerator({ presets: [presetStandard(important == null ? {} : { important })] });
  return (await gen.generate(input, { preflights: false, minify: true })).css;
}

describe("preset important option (force-all)", () => {
  test("important: true → every declaration gets !important", async () => {
    expect(await css("p:4", true)).toBe(".p\\:4{padding:calc(var(--spacing) * 4) !important;}");
    expect(await css("bg-color:red-500", true)).toBe(".bg-color\\:red-500{background-color:var(--color-red-500) !important;}");
  });

  test("important: true → multi-declaration rule marks each declaration", async () => {
    // sr:only emits several declarations; all must be important.
    const out = await css("sr:only", true);
    expect(out).toContain("position:absolute !important");
    expect(out).toContain("overflow:hidden !important");
  });

  test("important: true → applies through the @ condition axis", async () => {
    expect(await css("text-color:red-500@hover", true)).toBe(".text-color\\:red-500\\@hover:hover{color:var(--color-red-500) !important;}");
  });

  test("important: false / unset → no !important added", async () => {
    expect(await css("p:4", false)).toBe(".p\\:4{padding:calc(var(--spacing) * 4);}");
    expect(await css("p:4")).toBe(".p\\:4{padding:calc(var(--spacing) * 4);}");
  });

  test("does not double-append when a value is already !important", async () => {
    // the token-level `!` suffix already produced !important; force-all must not double it.
    expect(await css("p:4!", true)).toBe(".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  });

  test("keeps generated keyframe bodies valid", async () => {
    expect(await css("animation:spin", true)).toEqual("@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:spin 1s infinite !important;}");
  });

  test("keeps @property descriptors valid", async () => {
    const out = await css("blur:2", true);

    expect(out.includes('@property --T-blur{syntax:"*";inherits:false;}')).toEqual(true);
    expect(out.includes('syntax:"*" !important')).toEqual(false);
    expect(out.includes("--T-blur:blur(2px) !important")).toEqual(true);
  });
});
