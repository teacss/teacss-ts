import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { COLOR_STEPS, ROLE_DEFAULTS } from "../packages-presets/preset-standard/src/themes/roles.ts";

// Official specimens and the Storybook shell follow the data-dense color
// profile (teacss-rs notes/specs/v19.1-data-dense-color-profile.md §2.1–2.3): components write
// roles, never palette names, and each signal role appears only in its
// allowed forms. Neutral builds structure with every step; primary has the
// brand face (800/850 + 000), the value (900), selection (200, 300 hovered, 950 on it)
// and the standard face hover (950); states have the value (900), the soft
// tint (200 + 950) and the standard face (900 + neutral-100, 950 hovered).
const roots = ["stories/official", "packages-integrations/storybooks/src"];
const families = Object.keys(colors)
  .filter((name) => !Object.hasOwn(ROLE_DEFAULTS, name))
  .join("|");
const allowedSteps = {
  primary: ["000", "200", "300", "800", "850", "900", "950"],
  success: ["200", "900", "950"],
  warning: ["200", "900", "950"],
  failure: ["200", "900", "950"],
  general: ["200", "900", "950"],
  focused: ["900"],
};
const stepPattern = (role, steps) => new RegExp(`(?<![\\w-])(?:[a-z-]+:|\\$color-|--color-)${role}-(?:${steps.join("|")})(?![\\d])`, "g");
const excludedSteps = Object.entries(allowedSteps).map(([role, steps]) => [
  role,
  stepPattern(
    role,
    COLOR_STEPS.filter((step) => !steps.includes(step)),
  ),
]);

// Syntax highlighting colors data (token kinds), like a chart; it is not interface color.
const familyNameAllowed = new Set(["packages-integrations/storybooks/src/highlight.ts"]);

const familyName = new RegExp(`(?<![\\w-])(?:[a-z-]+:|\\$color-|--color-)(?:${families})-(?:${COLOR_STEPS.join("|")})(?![\\d])`, "g");

function sources() {
  const files = [];
  for (const root of roots) {
    for (const path of new Bun.Glob("**/*.{ts,tsx}").scanSync(root)) {
      if (path.includes(".test.") || path.includes(".generated") || path.includes("rules.generated/")) continue;
      files.push(`${root}/${path}`);
    }
  }
  return files.sort();
}

function scan(pattern, skip = new Set()) {
  const findings = [];
  for (const file of sources()) {
    if (skip.has(file)) continue;
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, index) => {
        for (const match of line.matchAll(pattern)) findings.push(`${file}:${index + 1} ${match[0]}`);
      });
  }
  return findings;
}

describe("Official color discipline", () => {
  it("scans the Official stories and the Storybook shell", () => {
    expect(sources().length > 100).toEqual(true);
  });

  it("writes roles instead of palette names", () => {
    expect(scan(familyName, familyNameAllowed)).toEqual([]);
  });

  it("keeps every signal role to its allowed forms", () => {
    for (const [role, pattern] of excludedSteps) expect({ role, findings: scan(pattern) }).toEqual({ role, findings: [] });
  });

  it("rejects excluded steps in every token form and allows the vocabulary", () => {
    const sample = "bg-color:primary-100 border-color:primary-500 bg-color:primary-400@hover text-color:success-000 bg-color:failure-800 $color-warning-150 var(--color-general-400) outline-color:focused-500";
    const findings = excludedSteps.flatMap(([, pattern]) => [...sample.matchAll(pattern)].map((match) => match[0]));
    expect(findings).toEqual(["bg-color:primary-100", "border-color:primary-500", "bg-color:primary-400", "text-color:success-000", "$color-warning-150", "bg-color:failure-800", "--color-general-400", "outline-color:focused-500"]);
    const allowed =
      "bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover text-color:primary-900 bg-color:primary-200 bg-color:primary-300@hover text-color:primary-950 bg-color:failure-900 text-color:neutral-100 bg-color:failure-950@hover bg-color:warning-200 text-color:warning-950 outline-color:focused-900 bg-color:neutral-400";
    expect(excludedSteps.flatMap(([, pattern]) => [...allowed.matchAll(pattern)])).toEqual([]);
  });

  it("rejects palette names in every token form and allows every role step", () => {
    const sample = "bg-color:lime-800 text-color:lime-000 $color-blue-900 var(--color-red-200) border-color:jade-500/50";
    expect([...sample.matchAll(familyName)].map((match) => match[0])).toEqual(["bg-color:lime-800", "text-color:lime-000", "$color-blue-900", "--color-red-200", "border-color:jade-500"]);
    const allowed = COLOR_STEPS.map((step) => `bg-color:primary-${step} text-color:failure-${step} border-color:neutral-${step}`).join(" ");
    expect([...allowed.matchAll(familyName)]).toEqual([]);
  });
});
