import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial, shortcuts } from "../src/index";
import baseline from "./fixtures/shortcut-baseline.json";

// Every Official shortcut's CSS is pinned in tests/fixtures/shortcut-baseline.json.
// A refactor keeps a name byte-identical; a change must be named below with the
// spec section that makes it intentional.
const removed = new Set<string>([
  // v08 §2.4: focus rings become looks.
  "focus-ring",
  "focus-ring--flat",
  "focus-ring--inset",
  "focus-shadow",
  "focus-shadow-flat",
  "focus-shadow-within",
  "focus-proxy",
  // v08 §2.4: small modifiers become utilities.
  "carousel-control--top",
  "carousel-control--bottom",
  "toast--top",
  "toast--middle",
  "toast--bottom",
  // v08 §5: density is the compact context, not a modifier.
  "btn--compact",
  "input--compact",
  "input-shell--compact",
  "select--compact",
  "tab--compact",
  "pagination-link--compact",
]);
const changed = new Set<string>([
  // v08 §2.1: the focus proxy now draws look-ring, which adds outline-width:2.
  "dropzone",
  "swap",
  "toggle",
  // v08 §2.2–2.3: preset triggers removed; the consumer attaches a state look.
  "avatar",
  "avatar-fallback",
  "avatar-image",
  "breadcrumb-link",
  "checkbox-indicator",
  "checkbox-indicator-mixed",
  "choice-marker",
  "collapse",
  "collapse-content",
  "collapse-icon",
  "dock-item",
  "menu-indicator",
  "otp-slot",
  // v08 §3: modal and sheet hide only a closed native dialog; toast and tooltip
  // drop their preset open triggers.
  "modal",
  "sheet",
  "toast-motion",
  "tooltip-content--motion",
  // v08 §3: the RTL starting rule reads :where(:dir(rtl))[open] instead of
  // [open]:where(:dir(rtl)): same elements, same specificity.
  "sheet--inline-end",
  "sheet--inline-start",
  // v08 §5: control geometry reads the density properties, falling back to the
  // same values; the CSS text changes, the rendering is proven in the browser.
  "control-base",
  "field-base",
  "btn",
  "input",
  "textarea",
  "input-shell",
  "input-affix",
  "pagination-link",
  "select",
  "tab",
  // v09 §1: cells floor at 32px plus the line with 4px padding, so text rows
  // and 24px-control rows are equally tall.
  "table",
  // v09 §2: floating surfaces compose their elevation (modal and sheet are listed above).
  "dropdown-panel",
  "dropdown-content",
  "popover-content",
  "tooltip-content",
  // v09 §3: Standard wraps every outer shadow layer in the mode's ambient color.
  "skeleton",
  "surface-popup",
  "surface-overlay",
  // v10 §2: popup rows are 4px controls; square circles use rd:50%.
  "menu-action",
  "listbox-option",
  "select--customizable",
  "radio",
  "status",
]);
const added: string[] = [
  // v08 §2.1
  "look-ring",
  "look-ring-flat",
  "look-ring-inset",
  "look-ring-shadow",
  "look-ring-shadow-flat",
  // v08 §2.2, in registry order
  "breadcrumb-link--current",
  "checkbox--checked",
  "checkbox--mixed",
  "collapse--open",
  "collapse-content--open",
  "collapse-icon--open",
  "collapse-chevron--open",
  "dock-item--current",
  "dropzone--active",
  "filter-choice--collapsed",
  "radio--checked",
  "toggle--checked",
  "tree-chevron--open",
  // v08 §2.1, §3, in registry order
  "look-shown",
  "look-offscreen-block-start",
  "look-offscreen-block-end",
  "look-offscreen-inline-start",
  "look-offscreen-inline-end",
  "transition-overlay",
  "toast--shown",
  // v08 §5
  "compact",
  // v09 §4, §5
  "field-group--inline",
  "table-sort",
  "table-sort--ascending",
  "table-sort--descending",
];

const generatorPromise = createGenerator({ presets: [presetStandard(), presetOfficial()] } as never);
const css = async (input: string) => (await (await generatorPromise).generate(input, { preflights: false, minify: true })).css;

describe("Official shortcut baseline", () => {
  it("keeps every unchanged shortcut byte-identical", async () => {
    const drifted: string[] = [];
    for (const [name, expected] of Object.entries(baseline as Record<string, string>)) {
      if (removed.has(name) || changed.has(name)) continue;
      if ((await css(name)) !== expected) drifted.push(name);
    }
    expect(drifted).toEqual([]);
  });

  it("changes exactly the named shortcuts", async () => {
    const same: string[] = [];
    for (const name of changed) if ((await css(name)) === (baseline as Record<string, string>)[name]) same.push(name);
    expect(same).toEqual([]);
  });

  it("registers exactly the expected names", () => {
    const names = shortcuts.flatMap(([name]) => (typeof name === "string" ? [name] : []));
    const before = Object.keys(baseline);
    expect(names.filter((name) => !before.includes(name)).sort()).toEqual([...added].sort());
    expect(before.filter((name) => !names.includes(name)).sort()).toEqual([...removed].sort());
  });
});
