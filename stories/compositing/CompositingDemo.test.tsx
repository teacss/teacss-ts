import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ColorInterpolationFiltersDemo, FloodColorDemo, FloodOpacityDemo, LightingColorDemo } from "../filters/FiltersDemo";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const compositingTable = tables.compositing as Record<string, VocabRow[]>;
const filterTable = tables.filters as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => compositingTable[property]?.map((row) => row.class) ?? [];

const compositingDemos: [string, ComponentType][] = [
  ["isolation", IsolationDemo],
  ["mix-blend-mode", MixBlendModeDemo],
  ["background-blend-mode", BackgroundBlendModeDemo],
  ["opacity", OpacityDemo],
  ["color-interpolation-filters", ColorInterpolationFiltersDemo],
  ["flood-color", FloodColorDemo],
  ["flood-opacity", FloodOpacityDemo],
  ["lighting-color", LightingColorDemo],
];

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compositingSubjectTags = (html: string) => [...html.matchAll(/<[^>]+data-compositing-subject="([^"]+)"[^>]*>/g)].map((match) => ({ token: match[1] ?? "", tag: match[0] }));

const opacityTokens = ["opacity:0", "opacity:5", "opacity:10", "opacity:20", "opacity:25", "opacity:30", "opacity:40", "opacity:50", "opacity:60", "opacity:70", "opacity:75", "opacity:80", "opacity:90", "opacity:95", "opacity:100"] as const;
const mixBlendTokens = [
  "mix-blend-mode:normal",
  "mix-blend-mode:multiply",
  "mix-blend-mode:screen",
  "mix-blend-mode:overlay",
  "mix-blend-mode:darken",
  "mix-blend-mode:lighten",
  "mix-blend-mode:color-dodge",
  "mix-blend-mode:color-burn",
  "mix-blend-mode:hard-light",
  "mix-blend-mode:soft-light",
  "mix-blend-mode:difference",
  "mix-blend-mode:exclusion",
  "mix-blend-mode:hue",
  "mix-blend-mode:saturation",
  "mix-blend-mode:color",
  "mix-blend-mode:luminosity",
  "mix-blend-mode:plus-darker",
  "mix-blend-mode:plus-lighter",
] as const;
const backgroundBlendTokens = mixBlendTokens.filter((token) => token !== "mix-blend-mode:plus-darker" && token !== "mix-blend-mode:plus-lighter").map((token) => token.replace("mix-blend-mode:", "bg-blend-mode:"));

test.each(compositingDemos)("%s demo teaches every generated compositing token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
  expect(html).toContain('aria-label="Description"');
});

test("opacity demo teaches the full generated opacity ramp", () => {
  const html = renderToStaticMarkup(<OpacityDemo />);

  expectTokens(html, opacityTokens);
  expect(html).toContain("whole element");
});

test("mix-blend demo teaches every generated blend mode", () => {
  const html = renderToStaticMarkup(<MixBlendModeDemo />);

  expectTokens(html, mixBlendTokens);
  expect(html).toContain("backdrop");
  expect(html).toContain("separable");
  expect(html).toContain("component");
});

test("background-blend demo teaches every generated background blend mode", () => {
  const html = renderToStaticMarkup(<BackgroundBlendModeDemo />);

  expectTokens(html, backgroundBlendTokens);
  expect(html).toContain("background layers");
});

test("isolation demo teaches normal, isolated, and cascade reset values", () => {
  const html = renderToStaticMarkup(<IsolationDemo />);

  expectTokens(html, ["isolation:auto", "isolation:isolate", "isolation:inherit", "isolation:initial", "isolation:revert", "isolation:revert-layer", "isolation:unset"]);
  expect(html).toContain("stacking context");
});

test("SVG filter color primitives belong to compositing", () => {
  for (const property of ["color-interpolation-filters", "flood-color", "flood-opacity", "lighting-color"]) {
    expect(compositingTable[property]?.length).toBeGreaterThan(0);
    expect(filterTable[property]).toBeUndefined();
  }
});

const liveCompositingSamples: [string, ComponentType, string][] = [
  ["opacity", OpacityDemo, "opacity"],
  ["mix-blend-mode", MixBlendModeDemo, "mix-blend-mode"],
  ["background-blend-mode", BackgroundBlendModeDemo, "background-blend-mode"],
  ["isolation", IsolationDemo, "isolation"],
];

test.each(liveCompositingSamples)("%s live samples use the target class without inline target CSS", (_, Demo, targetProperty) => {
  const subjects = compositingSubjectTags(renderToStaticMarkup(<Demo />));

  expect(subjects.length).toBeGreaterThan(0);
  for (const { token, tag } of subjects) {
    expect(tag).toMatch(new RegExp(`\\bclass="[^"]*${escapeRegExp(token)}(?:\\s|")`));
    expect(tag.match(/\sstyle="([^"]*)"/)?.[1] ?? "").not.toContain(`${targetProperty}:`);
  }
});
