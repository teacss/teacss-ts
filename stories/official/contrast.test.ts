import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("uses body ink for site paragraphs and article reading notes", () => {
  const site = readFileSync(new URL("./components/site.stories.tsx", import.meta.url), "utf8");
  const article = readFileSync(new URL("./_prose/ProseChineseDemo.tsx", import.meta.url), "utf8");
  expect(site.includes('const COPY = "prose-2x m:0 text-color:neutral-950')).toEqual(true);
  expect(article.includes('line-height:[1.5] text-color:neutral-950"')).toEqual(true);
});

test("keeps inline article references in body ink with a non-color link cue", () => {
  const article = readFileSync(new URL("./_prose/ProseDemo.tsx", import.meta.url), "utf8");
  const chinese = readFileSync(new URL("./_prose/ProseChineseDemo.tsx", import.meta.url), "utf8");
  expect(article.includes('className="text-color:neutral-950 decoration-line:underline"')).toEqual(true);
  expect(chinese.match(/className="text-color:neutral-950 decoration-line:underline"/g)?.length).toEqual(2);
});

test("keeps readable labels on muted specimen surfaces in foreground ink", () => {
  const indicator = readFileSync(new URL("./components/indicator.stories.tsx", import.meta.url), "utf8");
  const mockup = readFileSync(new URL("./components/mockup.stories.tsx", import.meta.url), "utf8");
  const frame = readFileSync(new URL("./components/frame.stories.tsx", import.meta.url), "utf8");
  expect(indicator.includes("bg-color:neutral-150 text-color:neutral-950")).toEqual(true);
  expect(mockup.includes('const LANGUAGE = "bg-color:neutral-150 text-color:neutral-950"')).toEqual(true);
  expect(frame.includes("bg-color:neutral-150 text-color:neutral-950")).toEqual(true);
});

test("lets hero descriptions inherit the band's readable foreground", () => {
  const hero = readFileSync(new URL("./components/hero.stories.tsx", import.meta.url), "utf8");
  expect(hero.includes('className="prose-2x m:0 max-w:[28rem]"')).toEqual(true);
  expect(hero.includes("tone.muted")).toEqual(false);
});
