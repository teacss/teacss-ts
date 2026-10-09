import { describe, expect, it } from "bun:test";
import { shortcuts } from "../packages-presets/preset-official/src/index.ts";

// Official looks describe a state's appearance without its trigger
// (docs/specs/official-state-looks.md §2.2): consumers attach the trigger,
// so a look may carry only accessibility guards, never a state condition,
// and never pointer, cursor or color policy.
const guards = new Set(["motion-reduce", "motion-safe", "forced-colors"]);
const policyPrefixes = ["pointer-events:", "cursor:", "bg-color:", "text-color:", "border-color:"];
const removed = ["control-disabled", "field-disabled", "press-scale"];

const tokens = (body) => (Array.isArray(body) ? body.flatMap(tokens) : typeof body === "string" ? body.split(/\s+/u).filter(Boolean) : []);
const looks = shortcuts.filter(([name]) => typeof name === "string" && name.startsWith("look-"));

export function lookViolations(entries) {
  return entries.flatMap(([name, body]) =>
    tokens(body)
      .filter((token) => {
        const [base, ...conditions] = token.split("@");
        return conditions.some((condition) => !guards.has(condition)) || policyPrefixes.some((prefix) => base.startsWith(prefix));
      })
      .map((token) => `${name}: ${token}`),
  );
}

describe("Official look discipline", () => {
  it("registers the looks", () => {
    expect(looks.map(([name]) => name)).toEqual(["look-dimmed", "look-pressed", "look-faded", "look-faded-down"]);
  });

  it("keeps triggers and policy out of every look", () => {
    expect(lookViolations(looks)).toEqual([]);
  });

  it("rejects a trigger, a pointer policy and a color", () => {
    expect(lookViolations([["look-x", ["opacity:64@hover", "cursor:not-allowed", "bg-color:neutral-200", "scale:none@motion-reduce"]]])).toEqual(["look-x: opacity:64@hover", "look-x: cursor:not-allowed", "look-x: bg-color:neutral-200"]);
  });

  it("removes the trigger-bound commons the looks replace", () => {
    const names = new Set(shortcuts.map(([name]) => name));
    expect(removed.filter((name) => names.has(name))).toEqual([]);
  });
});
