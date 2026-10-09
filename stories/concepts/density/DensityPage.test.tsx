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
    expect(html).toContain("p-y:0@[:where(&amp;)&gt;td]");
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

  it("writes roles outside the chart and palette families only inside it", () => {
    expect(chartStart).toBeGreaterThan(0);
    expect([...html.slice(0, chartStart).matchAll(familyToken)]).toEqual([]);
    const chartFamilies = new Set([...chart.matchAll(familyToken)].map((match) => match[1]));
    expect([...chartFamilies].sort()).toEqual(["brown", "crimson", "gold", "grass", "indigo", "plum", "sky", "teal"]);
    for (const reserved of ["lime", "jade", "amber", "red", "blue"]) expect(chartFamilies.has(reserved)).toBe(false);
  });
});
