import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";
import { preflightReset, resetPreflightCSS } from "./reset";

describe("preflightReset", () => {
  it("emits only the foundational universal reset", async () => {
    const css =
      (await preflightReset().getCSS({
        theme: {},
        generator: {} as never,
      })) ?? "";

    expect(css).toEqual(":where(*), :where(*)::before, :where(*)::after { box-sizing: border-box; } :where(*) { margin: 0; padding: 0; border: 0 solid; }");
  });

  it("stays enabled for on-demand theme variables and is disabled with all preflights", async () => {
    const onDemandGenerator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
    });
    const disabledGenerator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
    });

    const onDemand = await onDemandGenerator.generate("", { preflights: true, minify: true, safelist: false });
    const disabled = await disabledGenerator.generate("", { preflights: true, minify: true, safelist: false });

    expect(onDemand.getLayer("preflights")).toEqual(resetPreflightCSS);
    expect(disabled.getLayer("preflights")).toEqual("");
  });
});
