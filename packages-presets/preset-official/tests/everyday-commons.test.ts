import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const css = async (tokens: string[]) => (await generator.generate(tokens, { preflights: false, minify: true })).css;

it("the four everyday commons generate their declarations (teacss-rs#864)", async () => {
  expect(await css(["outlined"])).toContain(".outlined{border-width:1px;border-color:var(--color-neutral-500);}");
  expect(await css(["stack-wrap"])).toContain(".stack-wrap{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;}");
  expect(await css(["hoverable"])).toContain("@media (hover: hover){.hoverable:hover:where(:not(:disabled,[aria-disabled=true])){background-color:var(--color-neutral-300);}}");
  const wrap = await css(["control-wrap"]);
  expect(wrap).toContain(".control-wrap{white-space:normal;}");
  expect(wrap).toContain(":where(.control-wrap){min-block-size:var(--teacss-official-control-size,calc(var(--spacing) * 9));}");
});

it("controls set white-space:nowrap at zero specificity, so control-wrap wins", async () => {
  for (const name of ["control-base", "btn", "tab", "menu-action", "pagination-link"]) {
    const sheet = await css([name]);
    expect(sheet).toContain(`:where(.${name}){white-space:nowrap;}`);
    expect(sheet).not.toMatch(new RegExp(`(?<!:where\\()\\.${name}\\{[^}]*white-space:nowrap`, "u"));
  }
});

it("the busy-button spinner centers its child, and an empty span centers its chevron (teacss-rs#865)", async () => {
  expect(await css(["btn-spinner"])).toMatch(/\.btn-spinner\{[^}]*display:flex;/u);
  expect(await css(["btn-spinner"])).toMatch(/\.btn-spinner\{[^}]*justify-content:center;align-items:center;/u);
  const chevron = await css(["chevron-down"]);
  expect(chevron).toContain(":where(span.chevron-down:empty){display:inline-block;}");
  expect(chevron).toContain("@supports (height:1lh){.chevron-down:where(span:empty)::after{margin-block:calc((1lh - var(--spacing) * 2) / 2);vertical-align:top;}}");
});
