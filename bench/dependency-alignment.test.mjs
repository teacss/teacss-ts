import { describe, expect, it } from "bun:test";
import { assertLightningCssAlignment } from "./dependency-alignment.mjs";

function captureErrorMessage(callback) {
  try {
    callback();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return null;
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
});
