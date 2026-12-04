import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const css = async (tokens: string[]) => (await generator.generate(tokens, { preflights: false, minify: true })).css;

it("three everyday commons generate their declarations (teacss-rs#864)", async () => {
  expect(await css(["outlined"])).toContain(".outlined{border-width:1px;border-color:var(--color-neutral-500);}");
  expect(await css(["stack-wrap"])).toContain(".stack-wrap{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;}");
  expect(await css(["hoverable"])).toContain("@media (hover: hover){@media not (forced-colors: active){.hoverable:hover:where(:not(:disabled,[aria-disabled=true])){background-color:var(--color-neutral-300);}}}");
});

it("controls wrap a label that does not fit, and buttons stay within their container (teacss-rs#867)", async () => {
  for (const name of ["control-base", "btn", "tab", "menu-action", "pagination-link"]) {
    const sheet = await css([name]);
    expect(sheet).toMatch(new RegExp(`\\.${name}\\{[^}]*white-space:normal;`, "u"));
    expect(sheet).not.toContain("white-space:nowrap");
  }
  expect(await css(["control-base"])).toMatch(/\.control-base\{[^}]*max-width:100%;/u);
  expect(await css(["control-wrap"])).toEqual("");
});

it("the busy-button spinner centers its child, and an empty span centers its chevron (teacss-rs#865)", async () => {
  expect(await css(["btn-spinner"])).toMatch(/\.btn-spinner\{[^}]*display:flex;/u);
  expect(await css(["btn-spinner"])).toMatch(/\.btn-spinner\{[^}]*justify-content:center;align-items:center;/u);
  const chevron = await css(["chevron-down"]);
  expect(chevron).toContain(":where(span.chevron-down:empty){display:inline-block;}");
  expect(chevron).toContain("@supports (height:1lh){.chevron-down:where(span:empty)::after{margin-block:calc((1lh - var(--spacing) * 2) / 2);vertical-align:top;}}");
});
