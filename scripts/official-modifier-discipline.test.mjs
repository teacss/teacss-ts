import { describe, expect, it } from "bun:test";
import { shortcuts } from "../packages-presets/preset-official/src/index.ts";
import { componentLooks } from "./official-look-names.mjs";

// Official modifiers describe shape: direction, position, mode or part
// structure (teacss-rs docs/specs/v22.1-official-looks-modifiers-density.md §1.3, §4).
// The approved button and alert variants carry role steps; runtime state attributes handed to
// consumers stay out of Official, and a modifier that is only a few plain root
// utilities needs an approved positioning contract.
// Configuration and content attributes (data-prefix, data-filter-mode) remain.
const colorRole = /^(?:bg-color|text-color|border-color|outline-color|fill|stroke|shadow-color|shadow-outline-color|decoration-color):(?:primary|neutral|success|warning|failure|general|focused)-/u;
const roleVariants = new Set(["btn--primary", "btn--outline", "btn--neutral", "btn--minimal", "btn--general", "btn--success", "btn--warning", "btn--failure", "alert--general", "alert--success", "alert--warning", "alert--failure"]);
const positionFamilies = ["indicator-item--", "tooltip-content--", "popover-content--", "sheet--", "carousel-control--", "dropdown--"];
const smallLimit = 3;
const stateAttributes = /data-(?:avatar-hidden|active|dragover|open|state|starting-style|ending-style|checked|disabled|highlighted|pressed)\b/u;
// teacss-rs#867 (v35.1): the otp script already sets data-active on the caret's
// slot, and the focus ring follows it from the one input.
const ownedFocusRings = new Set(["otp: ring-solid@[&[data-ready]:has(>.otp-input:focus-visible):not(:has(.otp-slot[data-active]))]", "otp-slot: ring-solid@[.otp[data-ready]:has(>.otp-input:focus-visible)_&[data-active]]"]);

const tokens = (body) => (Array.isArray(body) ? body.flatMap(tokens) : typeof body === "string" ? body.split(/\s+/u).filter(Boolean) : []);
const entries = shortcuts.filter(([name]) => typeof name === "string");
const modifiers = entries.filter(([name]) => name.includes("--") && !componentLooks.includes(name));

export function colorViolations(list) {
  return list.flatMap(([name, body]) =>
    tokens(body)
      .filter((token) => colorRole.test(token.split("@")[0] ?? "") && !roleVariants.has(name))
      .map((token) => `${name}: ${token}`),
  );
}

export function inventedTriggers(list) {
  return list.flatMap(([name, body]) =>
    tokens(body)
      .filter((token) =>
        token
          .split("@")
          .slice(1)
          .some((condition) => stateAttributes.test(condition)),
      )
      .map((token) => `${name}: ${token}`)
      .filter((entry) => !ownedFocusRings.has(entry)),
  );
}

export function smallModifiers(list) {
  return list
    .filter(([name, body]) => {
      // v31.1 gives a chosen cell a logical sticky offset and the shared pinned layer.
      if (name === "table-cell--pinned" || positionFamilies.some((family) => name.startsWith(family))) return false;
      const parts = tokens(body);
      const objectBody = Array.isArray(body) && body.some((part) => typeof part === "object" && part !== null);
      return !objectBody && parts.length <= smallLimit && parts.every((token) => !token.includes("@"));
    })
    .map(([name]) => name);
}

describe("Official modifier discipline", () => {
  it("limits role colors to the approved button and alert variants", () => {
    expect(colorViolations(modifiers)).toEqual([]);
  });

  it("leaves runtime state attributes to the consumer", () => {
    expect(inventedTriggers(entries)).toEqual([]);
  });

  it("reserves small modifiers for positional contracts", () => {
    expect(smallModifiers(modifiers)).toEqual([]);
  });

  it("rejects a color, an invented trigger and a small unnamed modifier", () => {
    expect(colorViolations([["x--y", ["bg-color:primary-900", "p:2"]]])).toEqual(["x--y: bg-color:primary-900"]);
    expect(inventedTriggers([["x", ["d:none@data-avatar-hidden", "opacity:0@[[data-open]_&]", "p:2@open", "w:8@[pre[data-prefix]]"]]])).toEqual(["x: d:none@data-avatar-hidden", "x: opacity:0@[[data-open]_&]"]);
    expect(
      smallModifiers([
        ["x--small", ["i-t:0", "i-b:auto"]],
        ["sheet--z", ["i-t:0"]],
        ["x--big", ["a:1", "b:2", "c:3", "d:4"]],
      ]),
    ).toEqual(["x--small"]);
  });
});
