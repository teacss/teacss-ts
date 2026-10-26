import { describe, expect, it } from "bun:test";
import { createGenerator, escapeSelector } from "@teacss/core";
import { presetStandard } from "../src/index";
import { assertMerge, assertRule } from "./testers";

const families = [
  ["dimensions", "w", "h", "width", "height"],
  ["min-dimensions", "min-w", "min-h", "min-width", "min-height"],
  ["max-dimensions", "max-w", "max-h", "max-width", "max-height"],
  ["size", "inline-size", "block-size", "inline-size", "block-size"],
  ["min-size", "min-inline-size", "min-block-size", "min-inline-size", "min-block-size"],
  ["max-size", "max-inline-size", "max-block-size", "max-inline-size", "max-block-size"],
] as const;

for (const [combined, first, second, firstProperty, secondProperty] of families) {
  describe(`${combined} value and merge contract`, () => {
    for (const [value, cssValue] of [
      ["4x", "var(--spacing-4x)"],
      ["1c", "var(--container-1c)"],
      ["0.5", "calc(var(--spacing) * 0.5)"],
      ["24px", "24px"],
      ["1/2", "50%"],
      ["50%", "50%"],
      ["dvh", "100dvh"],
      ["inherit", "inherit"],
      ["$a|4", "var(--a, 4)"],
      ["$a|auto", "var(--a, auto)"],
      ["$a|none", "var(--a, none)"],
      ["[calc(100%_-_2rem)]", "calc(100% - 2rem)"],
    ]) {
      const token = `${combined}:${value}`;
      assertRule(token, `.${escapeSelector(token)}{${firstProperty}:${cssValue};${secondProperty}:${cssValue};}`);
    }
    for (const value of ["", "[]", "-4", "[-4px]", "[10px_20px]", "1/0", ...(combined.startsWith("max-") ? ["auto", "[auto]"] : ["none", "[none]"])]) assertRule(`${combined}:${value}`, "");
    const keyword = combined.startsWith("max-") ? "none" : "auto";
    assertRule(`${combined}:[${keyword}]`, `.${escapeSelector(`${combined}:[${keyword}]`)}{${firstProperty}:${keyword};${secondProperty}:${keyword};}`);
    assertRule(`${combined}:24px!`, `.${escapeSelector(`${combined}:24px!`)}{${firstProperty}:24px !important;${secondProperty}:24px !important;}`);
    const screen = combined.includes("dimensions") ? ["100vw", "100vh"] : ["100vi", "100vb"];
    assertRule(`${combined}:screen`, `.${escapeSelector(`${combined}:screen`)}{${firstProperty}:${screen[0]};${secondProperty}:${screen[1]};}`);

    assertMerge([`${combined}:4x`, `${first}:8`, `${second}:10`], `${first}:8 ${second}:10`);
    assertMerge([`${combined}:4x`, `${first}:8`, "d:flex", `${second}:10`], `${first}:8 d:flex ${second}:10`);
    assertMerge([`${combined}:4x`, `${first}:8`, `${combined}:6x`, `${second}:10`], `${combined}:6x ${second}:10`);
    assertMerge([`${first}:8`, `${second}:10`, `${combined}:4x`], `${combined}:4x`);
    assertMerge([`${combined}:4x`, `${first}:8`], `${combined}:4x ${first}:8`);
    assertMerge([`${combined}:4x`, `${second}:10`], `${combined}:4x ${second}:10`);
    assertMerge([`${combined}:4x!`, `${first}:8`, `${second}:10`], `${combined}:4x!`);
    assertMerge([`${combined}:4x!`, `${first}:8!`, `${second}:10!`], `${first}:8! ${second}:10!`);
    assertMerge([`${combined}:4x!`, `${first}:8`, `${second}:10!`], `${combined}:4x! ${second}:10!`);
    assertMerge([`${first}:8!`, `${combined}:4x`, `${second}:10`], `${first}:8! ${second}:10`);
    assertMerge([`${combined}:4x@hover@focus`, `${first}:8@focus@hover`, `${second}:10@hover@focus`], `${combined}:4x@hover@focus ${first}:8@focus@hover ${second}:10@hover@focus`);
    assertMerge([`${combined}:4x@lang-zh-HK`, `${first}:8@lang-ZH-hk`, `${second}:10@lang-zh-hk`], `${first}:8@lang-ZH-hk ${second}:10@lang-zh-hk`);
    assertMerge([`{${combined}:$a;${first}:[24px];${second}:$b}@md`], `${first}:[24px]@md ${second}:$b@md`);
    assertMerge([`${combined}:4x`, `${combined}:`], `${combined}:`);
    assertMerge([`${combined}:4x`, `${first}:invalid`, `${second}:`], `${first}:invalid ${second}:`);
    assertMerge([combined, `${combined}:4x`, `${first}:8`, `${second}:10`], `${combined} ${first}:8 ${second}:10`);
  });
}

// Autocomplete reads a TypeScript generator's rule maps synchronously; tooling runs on TS.
it("keeps complex sizing tokens intact in HTML and JSX extraction", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  for (const [combined] of families) {
    for (const value of ["[var(--a,'x')]", "[calc(1px_/*;*/+_2px)]", "[var(--a,'x:y@z')]"]) {
      const token = `${combined}:${value}`;
      const direct = await generator.generate([token], { minify: true, preflights: false });
      expect(direct.matched.has(token)).toBe(true);
      for (const source of [`<div class="${token}"></div>`, `const classes = ["${token}"];`, `const classes = {["${token}"]: true};`]) {
        const extracted = await generator.applyExtractors(source, source.startsWith("<") ? "sizing.html" : "sizing.tsx");
        const scanned = await generator.generate(extracted, { minify: true, preflights: false });
        expect(scanned.getLayer("utilities")).toEqual(direct.getLayer("utilities"));
      }
    }
  }
});

it("sorts paired sizing before its axes in either token order and CSS layer mode", async () => {
  for (const outputToCssLayers of [false, true]) {
    const generator = await createGenerator({ presets: [presetStandard()], outputToCssLayers });
    for (const [combined, first, second, firstProperty, secondProperty] of families) {
      for (const important of ["", "!"]) {
        for (const condition of ["", "@md"]) {
          const tokens = [`${combined}:24px${important}${condition}`, `${first}:32px${important}${condition}`, `${second}:40px${important}${condition}`];
          const generated = await generator.generate(tokens, { minify: true, preflights: false });
          const reversed = await generator.generate([...tokens].reverse(), { minify: true, preflights: false });
          expect(reversed.css).toEqual(generated.css);
          const css = generated.getLayer("utilities")!;
          expect(css.indexOf(`${firstProperty}:24px`)).toBeLessThan(css.indexOf(`${firstProperty}:32px`));
          expect(css.indexOf(`${secondProperty}:24px`)).toBeLessThan(css.indexOf(`${secondProperty}:40px`));
        }
      }
    }
  }
});
