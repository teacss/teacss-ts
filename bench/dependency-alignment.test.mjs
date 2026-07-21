import { describe, expect, it } from "bun:test";
import { transform } from "lightningcss";
import { assertLightningCssAlignment, validateInstalledLightningCssAlignment } from "./dependency-alignment.mjs";

function captureErrorMessage(callback) {
  try {
    callback();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return null;
}

function minify(css) {
  return Buffer.from(transform({ code: Buffer.from(css), filename: "dependency-alignment.css", minify: true }).code).toString();
}

describe("benchmark Lightning CSS alignment", () => {
  it("requires an exact benchmark dependency pin", () => {
    expect(
      captureErrorMessage(() =>
        assertLightningCssAlignment({
          benchmarkRequirement: "^1.32.0",
          benchmarkVersion: "1.32.0",
          tailwindVersion: "1.32.0",
          viteVersion: "1.32.0",
        }),
      ),
    ).toEqual("benchmark lightningcss must use an exact version, received ^1.32.0");
  });

  it("rejects a canonicalizer version that differs from either build pipeline", () => {
    expect(
      captureErrorMessage(() =>
        assertLightningCssAlignment({
          benchmarkRequirement: "1.33.0",
          benchmarkVersion: "1.33.0",
          tailwindVersion: "1.32.0",
          viteVersion: "1.32.0",
        }),
      ),
    ).toEqual("benchmark lightningcss 1.33.0 must match Tailwind 1.32.0 and Vite 1.32.0");
  });

  it("keeps the installed benchmark, Tailwind, and Vite canonicalizers aligned", async () => {
    expect(await validateInstalledLightningCssAlignment()).toEqual({
      benchmark: "1.32.0",
      tailwind: "1.32.0",
      vite: "1.32.0",
    });
  });

  it("keeps infinity canonicalization stable across build and validation passes", () => {
    const once = minify(".x{border-radius:calc(infinity * 1px)}");

    expect(minify(once)).toEqual(once);
  });
});
