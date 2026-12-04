import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("progress tracks and values inherit a root radius override", async () => {
  const { css, matched } = await generator.generate("progress progress-indicator rd:0 rd:4x", { preflights: false });
  expect(matched.size).toEqual(4);
  expect(css).toContain(".progress{border-width:0px;border-radius:9999px;}");
  expect(css).toContain(".progress::-webkit-progress-bar{border-radius:inherit;}");
  expect(css).toContain(".progress::-webkit-progress-value{border-radius:inherit;}");
  expect(css).toContain(".progress::-moz-progress-bar{border-radius:inherit;}");
  expect(css).toContain(".progress-indicator{border-radius:inherit;}");
  expect(css).toContain(".rd\\:0{border-radius:0;}");
  expect(css).toContain(".rd\\:4x{border-radius:var(--radius-4x);}");
});

test("avatar image and fallback use the same radius, while hidden siblings do not shift a default group", async () => {
  const { css, matched } = await generator.generate("avatar avatar-image avatar-fallback avatar-group avatar-group--ring m-s:0", { preflights: false });
  expect(matched.size).toEqual(6);
  expect(css).toContain(".avatar{border-radius:50%;}");
  expect(css).toMatch(/\.avatar-fallback,\s*\.avatar-image\{border-radius:inherit;\}/u);
  expect(css).toContain(".avatar-group > :where(:not([hidden])) ~ :where(:not([hidden])){margin-inline-start:calc(var(--spacing) * -2);}");
  expect(css).toContain(".avatar-group.avatar-group--ring > .avatar:not([hidden]) ~ .avatar:not([hidden]){margin-inline-start:calc(var(--spacing) * -2);}");
  expect(css.indexOf(".m-s\\:0{margin-inline-start:0;}")).toBeGreaterThan(css.indexOf(".avatar-group > :where(:not([hidden]))"));
});

test("breadcrumb suppresses the final visible item's separator without hiding earlier ones", async () => {
  const { css, matched } = await generator.generate("breadcrumb-item d:block@::after", { preflights: false });
  expect(matched.size).toEqual(2);
  const visible = ".breadcrumb-item::after{display:block;}";
  const final = ".breadcrumb-item:where(:not(:has(~.breadcrumb-item:not([hidden]))))::after{display:none;}";
  const override = ".d\\:block\\@\\:\\:after::after{display:block;}";
  expect(css).toContain(visible);
  expect(css).toContain(final);
  expect(css.indexOf(final)).toBeGreaterThan(css.indexOf(visible));
  expect(css.indexOf(override)).toBeGreaterThan(css.indexOf(final));
});
