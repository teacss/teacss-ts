import { describe, expect, it } from "bun:test";
import { renderDemo } from "@teacss/storybooks/testing";
import { colors } from "../../../packages-presets/preset-standard/src/themes/colors";
import { ROLE_DEFAULTS } from "../../../packages-presets/preset-standard/src/themes/roles";
import { DensityPage } from "./DensityPage";

const families = Object.keys(colors).filter((name) => !Object.hasOwn(ROLE_DEFAULTS, name));
const familyToken = new RegExp(`(?<![\\w-])[a-z-]+:(${families.join("|")})-\\d{3}`, "g");

describe("DensityPage", () => {
  const html = renderDemo(DensityPage);
  const chartStart = html.indexOf("data-chart=");
  const chart = html.slice(chartStart);

  it("shows every layer and row state from the profile", () => {
    for (const layer of ["page", "toolbar", "panel", "sunken", "overlay"]) expect(html).toContain(`data-density-layer="${layer}"`);
    for (const row of ["default", "striped", "selected"]) expect(html).toContain(`data-density-row="${row}"`);
    expect(html).toContain("bg-color:primary-200 bg-color:primary-300@hover");
    expect(html).not.toContain("primary-400");
    expect(html).toContain("bg-color:primary-800 bg-color:primary-850@hover text-color:primary-000");
    expect(html).toContain("bg-color:primary-900 bg-color:primary-950@hover text-color:neutral-100");
    expect(html).toContain("bg-color:failure-900 bg-color:failure-950@hover text-color:neutral-100");
    expect((html.match(/bg-color:primary-800 /g) ?? []).length).toEqual(1);
    expect(html).toContain('aria-label="Filter assets"');
    expect(html).toContain('class="table border-color:neutral-500');
    expect(html).toContain("table border-color:neutral-500");
    expect(html).toMatch(/class="[^"]*\bcompact\b/u);
    expect(html).not.toContain("p-y:0@");
    expect(html).toContain('lang="zh-CN"');
    expect(html).not.toMatch(/\brd:[0-9]x\b[^"]*"[^>]*class="[^"]*\bbtn\b/);
    expect(html).toContain("border-color:neutral-600 border-color:neutral-700@hover");
    expect(html).toContain("bg-color:neutral-100 shadow:4x");
    expect(html).toContain("bg-color:primary-200");
    expect(html).toContain("bg-color:neutral-300@hover");
    for (const state of ["success", "warning", "failure", "general"]) {
      expect(html).toContain(`bg-color:${state}-200 text-color:${state}-950`);
      expect(html).toContain(`bg-color:${state}-900 text-color:neutral-100`);
    }
  });

  it("writes shared dictionary meanings and separates vacancy from judgement states", () => {
    expect(chartStart).toBeGreaterThan(0);
    expect([...html.matchAll(familyToken)]).toEqual([]);
    for (const name of ["office", "retail", "residential", "industrial", "other"]) expect(html).toContain(`data-meaning="${name}-900"`);
    for (const step of [300, 500, 700, 800, 900]) expect(chart).toContain(`bg-color:occupancy-${step}`);
    for (const name of ["up", "down"]) expect(chart).toContain(`bg-color:${name}-900`);
    expect(html).toMatch(/bg-color:neutral-200 text-color:neutral-950[^>]*>Vacant/);
    expect(html).toContain("Occupancy %");
    expect(html).toContain("Category");
  });
});
