import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("calendar supplies month geometry without inheriting data-table cell styling", async () => {
  const { css, matched } = await generator.generate("calendar calendar-header calendar-grid calendar-weekday calendar-cell calendar-day", { preflights: false });
  expect([...matched].sort()).toEqual(["calendar", "calendar-cell", "calendar-day", "calendar-grid", "calendar-header", "calendar-weekday"]);
  expect(css.includes("display:inline-flex")).toEqual(true);
  expect(css.includes("table-layout:fixed")).toEqual(true);
  expect(css.includes("border-collapse:collapse")).toEqual(true);
  expect(css.includes("font-variant-numeric:tabular-nums")).toEqual(true);
  expect(css.includes("text-align:center")).toEqual(true);
  expect(css.includes("width:calc(var(--spacing) * 9)")).toEqual(true);
  expect(css.includes("width:calc(var(--spacing) * 8)")).toEqual(true);
  expect(css.includes(".calendar-day:disabled")).toEqual(true);
  expect(css.includes("outline:none")).toEqual(false);
  expect(css.includes("data-selected")).toEqual(false);
  expect(css.includes("data-today")).toEqual(false);
  expect(css).toContain("background-color:var(--color-neutral-100)");
  expect(css).toContain("border-color:var(--color-neutral-500)");
});
