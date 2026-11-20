import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { shortcuts } from "../../packages-presets/preset-official/src/index";

test("keeps the selected calendar date distinct when forced colors reveal every border", () => {
  const source = readFileSync(new URL("./components/calendar.stories.tsx", import.meta.url), "utf8");
  const day = JSON.stringify(shortcuts.find(([key]) => key === "calendar-day")?.[1] ?? []);
  expect(day).toContain("decoration-line:underline@aria-pressed@forced-colors");
  expect(source.includes("aria-pressed={selected === iso}")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("keeps oversized calendar grids in a named keyboard scroll region", () => {
  const source = readFileSync(new URL("./components/calendar.stories.tsx", import.meta.url), "utf8");
  expect(source.includes('className="stack-column gap:2 min-w:0 max-w:100%"')).toEqual(true);
  expect(source.includes('<section aria-label="Scrollable calendar" className="scroll-x max-w:100%" tabIndex={0}>')).toEqual(true);
  expect(source.includes('scrollIntoView({ block: "nearest", inline: "nearest" })')).toEqual(true);
  expect(source.includes("calendar-day scroll-m:1 ")).toEqual(true);
});
