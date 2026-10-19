import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../index";

test("default reset delivers both Geist families with two subsets and measured fallbacks", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const { css } = await generator.generate(new Set(["font-family:sans"]));
  expect(css.match(/teacss=v1-/g)).toHaveLength(4);
  expect(css).toContain('font-family:"Geist Sans"');
  expect(css).toContain('font-family:"Geist Mono"');
  expect(css.match(/font-display:swap/g)).toHaveLength(4);
  expect(css.match(/unicode-range:/g)).toHaveLength(4);
  expect(css).toContain("ascent-override:");
  expect(css).toContain("size-adjust:");
});

test("family demand follows variable aliases and survives font overrides", async () => {
  const { fontDemand } = await import("./fonts");
  const blocks = [
    {
      selector: "html",
      entries: [
        ["--font-family-ui", "var(--font-family-sans)"],
        ["--font-family-sans", "Arial"],
        ["--font-family-mono", "Courier New"],
      ] as [string, string][],
    },
  ];
  expect([...fontDemand(["a{font-family:var(--font-family-ui)}"], blocks, "T-")]).toEqual(["sans"]);
  expect([...fontDemand(["a{font-family:var(--font-family-mono)}"], blocks, "T-")]).toEqual(["mono"]);
  expect([...fontDemand(["a{color:red}"], blocks, "T-")]).toEqual([]);
  const generator = await createGenerator({ presets: [presetStandard()], theme: { fontFamily: { sans: "Arial", mono: "Courier New" } } });
  expect((await generator.generate(new Set(["font-family:sans"]))).css.match(/teacss=v1-/g)).toHaveLength(4);
});

test("custom preflight lists deliver only the generated family's fonts without the reset", async () => {
  const { getResetCSS } = await import("./reset");
  const base = presetStandard();
  const generator = await createGenerator({ presets: [{ ...base, preflights: base.preflights?.filter((preflight) => preflight.getCSS !== getResetCSS) }] });
  const sans = await generator.generate(new Set(["font-family:sans"]));
  expect(sans.css.match(/teacss=v1-/g)).toHaveLength(2);
  expect(sans.css).toContain('font-family:"Geist Sans"');
  expect(sans.css).not.toContain('font-family:"Geist Mono"');
  const mono = await generator.generate(new Set(["font-family:mono"]));
  expect(mono.css.match(/teacss=v1-/g)).toHaveLength(2);
  expect(mono.css).not.toContain('font-family:"Geist Sans"');
  expect(mono.css).toContain('font-family:"Geist Mono"');
  expect((await generator.generate(new Set(["p:4"]))).css).not.toContain("font-face");
  expect((await generator.generate(new Set(["font-family:sans"]), { preflights: false })).css).not.toContain("font-face");
});

test("generated font demand follows escaped aliases with a custom variable prefix", async () => {
  const { getResetCSS } = await import("./reset");
  const base = presetStandard({ variablePrefix: "App-" });
  const generator = await createGenerator({
    presets: [{ ...base, preflights: base.preflights?.filter((preflight) => preflight.getCSS !== getResetCSS) }],
    theme: { fontFamily: { ui: "var(--T-ui)" }, preflightBase: { "--T-ui": "var(--font-family-s\\61 ns)" } },
  });
  const { css } = await generator.generate(new Set(["font-family:ui"]));
  expect(css).toContain("--App-ui:");
  expect(css.match(/teacss=v1-/g)).toHaveLength(2);
  expect(css).toContain('font-family:"Geist Sans"');
  expect(css).not.toContain('font-family:"Geist Mono"');
});
