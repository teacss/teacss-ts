import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("keeps readable labels on muted specimen surfaces in foreground ink", () => {
  const indicator = readFileSync(new URL("./components/indicator.stories.tsx", import.meta.url), "utf8");
  const mockup = readFileSync(new URL("./components/mockup.stories.tsx", import.meta.url), "utf8");
  const frame = readFileSync(new URL("./components/frame.stories.tsx", import.meta.url), "utf8");
  expect(indicator.includes("bg-color:$color-muted text-color:$color-foreground")).toEqual(true);
  expect(mockup.includes('const LANGUAGE = "bg-color:$color-muted text-color:$color-foreground"')).toEqual(true);
  expect(frame.includes("bg-color:$color-muted text-color:$color-foreground")).toEqual(true);
});

test("lets hero descriptions inherit the band's readable foreground", () => {
  const hero = readFileSync(new URL("./components/hero.stories.tsx", import.meta.url), "utf8");
  expect(hero.includes('className="text-description max-w:[28rem]"')).toEqual(true);
  expect(hero.includes("tone.muted")).toEqual(false);
});
