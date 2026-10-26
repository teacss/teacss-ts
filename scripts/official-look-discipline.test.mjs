import { describe, expect, it } from "bun:test";
import { shortcuts } from "../packages-presets/preset-official/src/index.ts";
import { componentLooks } from "./official-look-names.mjs";

// Official looks describe a state's appearance without its trigger
// (teacss-rs notes/specs/v22.1-official-looks-modifiers-density.md §1.1): consumers attach the
// trigger. A look may carry accessibility guards and target conditions (where
// to paint: a pseudo-element, a part, a direction), never a state condition,
// and never pointer, cursor or color policy.
const guards = new Set(["motion-reduce", "motion-safe", "forced-colors"]);
// A shown look may restore pointer-events:auto; removing the pointer is
// disabled policy that stays with the consumer or the native composition.
const policyPrefixes = ["pointer-events:none", "cursor:", "bg-color:", "text-color:", "border-color:"];
// A state is a pseudo-class or attribute that changes at runtime. Structural
// targets such as :where(), :is(), :dir() and part selectors are allowed.
const statePattern = /:(?:hover|focus|focus-visible|focus-within|active|checked|indeterminate|disabled|enabled|open|popover-open|target|visited|placeholder-shown|user-invalid|invalid)\b|\[(?:aria-|data-|open|disabled|hidden)/u;
const removed = ["control-disabled", "field-disabled", "press-scale", "focus-ring", "focus-ring--flat", "focus-ring--inset", "focus-shadow", "focus-shadow-flat", "focus-shadow-within", "focus-proxy"];

const tokens = (body) => (Array.isArray(body) ? body.flatMap(tokens) : typeof body === "string" ? body.split(/\s+/u).filter(Boolean) : []);
const isLook = (name) => typeof name === "string" && (name.startsWith("look-") || componentLooks.includes(name));
const looks = shortcuts.filter(([name]) => isLook(name));

const isTarget = (condition) => condition.startsWith("::") || condition.startsWith(">") || (condition.startsWith("[") && !statePattern.test(condition));

export function lookViolations(entries) {
  return entries.flatMap(([name, body]) =>
    tokens(body)
      .filter((token) => {
        const [base, ...conditions] = token.split("@");
        return conditions.some((condition) => !guards.has(condition) && !isTarget(condition)) || policyPrefixes.some((prefix) => base.startsWith(prefix));
      })
      .map((token) => `${name}: ${token}`),
  );
}

describe("Official look discipline", () => {
  it("registers every listed look", () => {
    const names = new Set(looks.map(([name]) => name));
    expect(componentLooks.filter((name) => !names.has(name))).toEqual([]);
    expect([...names].filter((name) => name.startsWith("look-")).length).toEqual(14);
  });

  it("keeps triggers and policy out of every look", () => {
    expect(lookViolations(looks)).toEqual([]);
  });

  it("allows guards and targets and rejects a trigger, a pointer policy and a color", () => {
    const allowed = [["look-x", ["scale:none@motion-reduce", "rotate:225@::after", "translate:[0]@[&:dir(rtl)]@::before", "w:4@[:where(&)_svg]"]]];
    expect(lookViolations(allowed)).toEqual([]);
    const rejected = [["look-x", ["opacity:64@hover", "cursor:not-allowed", "bg-color:neutral-200", "rotate:180@[[open]_>_&]", "scale:100@data-checked"]]];
    expect(lookViolations(rejected)).toEqual(["look-x: opacity:64@hover", "look-x: cursor:not-allowed", "look-x: bg-color:neutral-200", "look-x: rotate:180@[[open]_>_&]", "look-x: scale:100@data-checked"]);
  });

  it("removes the trigger-bound names the looks replace", () => {
    const names = new Set(shortcuts.map(([name]) => name));
    expect(removed.filter((name) => names.has(name))).toEqual([]);
  });
});
