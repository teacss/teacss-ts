import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetOfficial, shortcuts } from "../src/index";
import baseline from "./fixtures/shortcut-baseline.json";

// Every Official shortcut's CSS is pinned in tests/fixtures/shortcut-baseline.json.
// A refactor keeps a name byte-identical; a change must be named below with the
// spec section that makes it intentional.
const removed = new Set<string>([
  // teacss-rs #863: the state looks drop their look- prefix.
  "look-dimmed",
  "look-pressed",
  "look-faded",
  "look-faded-down",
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
  // Geist alignment §3–§8: roles, materials, buttons and motion.
  "prose",
  "prose-hans",
  "prose-hant",
  "surface-card",
  "surface-overlay",
  "surface-popup",
  "text-1x",
  "text-2x",
  "text-3x",
  "text-4x",
  "text-5x",
  "text-6x",
  "text-7x",
  "text-8x",
  "text-9x",
  "text-body",
  "text-caption",
  "text-control",
  "text-dense",
  "text-description",
  "text-eyebrow",
  "text-field",
  "text-label",
]);
const changed = new Set<string>([
  // teacss-rs #900–#918: square corners, states, overlays, tracks and layout.
  "kbd-group",
  "list-media--image",
  "list-row",
  "listbox",
  "listbox-group",
  "menu-item",
  "table-caption",
  "tree-row",
  "tree-summary",
  "range",
  "join--block",
  "otp-separator",
  "badge--link",
  "collapse-title",
  "divider--block",
  "fab",
  "hero-content",
  "hero-actions",
  "loading-shell",
  "meter-track",
  "progress",
  "progress-indicator",
  "progress-indicator--indeterminate",
  "step-group--vertical",
  "toast",
  "toast-list",
  "tooltip",
  "tooltip-content--top",
  "tooltip-content--bottom",
  "tooltip-content--inline-start",
  "tooltip-content--inline-end",
  // teacss-rs #949: the compact density reaches the pagination ellipsis.
  "pagination-ellipsis",
  // teacss-rs: rule lines take the panel edge colour.
  "join-separator",
  "timeline-item",
  "menu-submenu",
  "menu-separator",
  "mockup-code-header",
  "site-section",
  "site-content",
  "site-rule",
  "step-marker",
  "step-connector",
  "toolbar-separator",
  "tree-branch",
  // teacss-rs #891: default edges, tighter spacing.
  "checkable-base",
  "card-header",
  "card-body",
  "card-footer",
  "field",
  "field-group",
  "sheet--safe-area",
  "table-row",
  "table-footer",
  // teacss-rs #831: the chevron also turns inside a treegrid toggle.
  "tree-chevron",
  "icon-crossfade",
  "sheet-motion",
  "sheet--block-start",
  "sheet--block-end",
  "sheet--top",
  "sheet--right",
  "sheet--bottom",
  "sheet--left",
  "stat-value",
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
  // v10 §2: popup rows are 4px controls; square circles use rd:50%.
  "menu-action",
  "listbox-option",
  "select--customizable",
  "radio",
  "status",
  // Geist alignment §3–§8: roles, materials, buttons and motion.
  "alert",
  "badge",
  "calendar",
  "calendar-day",
  "calendar-weekday",
  "card",
  "chat-footer",
  "chat-header",
  "dock-label",
  "dropzone-content",
  "empty-content",
  "empty-description",
  "field-error",
  "field-hint",
  "field-label",
  "field-legend",
  "field-row",
  "file-input",
  "heading-1x",
  "heading-2x",
  "heading-3x",
  "heading-4x",
  "heading-5x",
  "heading-6x",
  "heading-7x",
  "heading-8x",
  "heading-9x",
  "join-text",
  "list",
  "listbox-empty",
  "menu",
  "menu-label",
  "menu-shortcut",
  "meter-value",
  "mockup-code",
  "mockup-code-language",
  "modal--motion",
  "navbar-brand",
  "popover-description",
  "site-grid",
  "site-cell",
  "stat-description",
  "stat-group",
  "stat-title",
  "timeline-box",
  "toolbar",
  // teacss-rs #613: divider sets its own height, so it stays visible on <hr>.
  "divider",
  // teacss-rs #632: the grid shell's input and affixes follow compact density.
  "input-shell--grid",
  // teacss-rs #638: the sticky footer paints the dialog surface, pinned rows sit
  // above cell components, and the step scroller is capped by its container.
  "modal-footer",
  "table--pin-rows",
  "step-group",
  // teacss-rs #649: the fixed dock sits at the fab layer, the color input keeps a
  // forced-colors border, and scrolling regions print their whole content.
  "dock",
  "color-input",
  "frame-side",
  "table-scroll",
  "tab-list",
  "mockup-code-body",
  // teacss-rs #652, #663: one stacking scale across content parts, pinned table
  // cells, sticky footers, the dock and overlays; collapse motion keeps a child's
  // ring; logical sheet sides follow the writing mode.
  "tooltip-content",
  "table--pin-cols",
  "avatar",
  "join",
  "collapse-motion",
  "sheet-motion",
  "sheet--block-start",
  "sheet--inline-end",
  "sheet--block-end",
  "sheet--inline-start",
  // teacss-rs #673, #682: scrollers pad both axes without negative margins.
  "carousel",
  "carousel--vertical",
  // teacss-rs #690: the card clips without becoming a scroll container.
  "card",
  // teacss-rs #699, #700, #702: icon slots also take Icons glyphs.
  "control-icon",
  "alert",
  "alert-title",
  "badge",
  "dock-item",
  "kbd",
  "list-media--icon",
  "menu-indicator",
  // teacss-rs #858: the old surface-panel name returns as the hairline panel surface.
  "surface-panel", // teacss-rs #865: an empty span centers its chevron on the line.
  "chevron-up",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "collapse-chevron",
  // teacss-rs #866: a span-wrapped spinner centers in running text.
  "loading",
  // teacss-rs #867 (v35.1): ARIA checkboxes carry forced-color fills, OTP is one
  // input over decorative slots, and unselected stars are neutral-600.
  "checkbox",
  "otp",
  "rating",
  // teacss-rs#868 (v35.2): type roles for titles, the recipes carry selection,
  // the toolbar's pressed buttons, and swap and meter change values only.
  "card-title",
  "empty-title",
  "filter",
  "footer-title",
  "meter-indicator",
  "modal-title",
  "popover-title",
  "step-title",
  "swap--active",
  "swap--rotate",
  "swap--scale",
  "toolbar-group",
]);
const added: string[] = [
  // teacss-rs #929: edge modifiers dock a toolbar to a pane's edge, like sheet.
  "toolbar--block-start",
  "toolbar--block-end",
  "toolbar--inline-start",
  "toolbar--inline-end",
  // teacss-rs#868 (v35.2): the dialog backdrop.
  "scrim",
  // teacss-rs #867 (v35.1): one OTP input over its slots, and a selected-row bar.
  "otp-input",
  "otp-slots",
  "table-row--selected",
  // teacss-rs #864: everyday commons (control-wrap was removed again in #867).
  "hoverable",
  "outlined",
  "stack-wrap",
  // teacss-rs #863: the state looks drop their look- prefix.
  "dimmed",
  "pressed",
  "faded",
  "faded-down",
  // teacss-rs #831: enterprise recipes.
  "alert--general",
  "alert--success",
  "alert--warning",
  "alert--failure",
  "carousel--paged",
  "carousel-nav",
  "carousel-position",
  "comfortable",
  "hit-area",
  "link",
  "loading--delayed",
  "treegrid-label",
  "treegrid-toggle",
  // v31.1: opt-in enterprise layouts and message visibility.
  "table-cell--pinned",
  "toolbar--wrap",
  // v08 §2.1
  "ring",
  "ring-flat",
  "ring-inset",
  "ring-solid",
  "ring-shadow",
  "ring-shadow-flat",
  // v08 §2.2, in registry order
  "checkbox--checked",
  "checkbox--mixed",
  "collapse--open",
  "collapse-content--open",
  "collapse-chevron--open",
  "filter-choice--collapsed",
  "radio--checked",
  "toggle--checked",
  // v08 §2.1, §3, in registry order
  "shown",
  "offscreen-block-start",
  "offscreen-block-end",
  "offscreen-inline-start",
  "offscreen-inline-end",
  "transition-overlay",
  "toast--shown",
  // v08 §5
  "compact",
  // v09 §4, §5
  "field-group--inline",
  "table-sort",
  "table-sort--ascending",
  "table-sort--descending",
  // Geist alignment §3–§8: roles, materials, buttons and motion.
  "article",
  "article-hans",
  "article-hant",
  "btn--failure",
  "btn--general",
  "btn--large",
  "btn--minimal",
  "btn--neutral",
  "btn--outline",
  "btn--primary",
  "btn--success",
  "btn--warning",
  "btn-spinner",
  "heading-1x-mono",
  "heading-2x-mono",
  "heading-3x-mono",
  "heading-4x-mono",
  "heading-5x-mono",
  "heading-6x-mono",
  "heading-7x-mono",
  "heading-8x-mono",
  "heading-9x-mono",
  "label-1x",
  "label-1x-mono",
  "label-2x",
  "label-2x-mono",
  "label-3x",
  "label-3x-mono",
  "label-4x",
  "label-4x-mono",
  "label-5x",
  "label-5x-mono",
  "label-6x",
  "label-6x-mono",
  "label-7x",
  "label-7x-mono",
  "label-8x",
  "label-8x-mono",
  "label-9x",
  "label-9x-mono",
  "surface-dialog",
  "surface-fullscreen",
  "surface-menu",
  "surface-sunken",
  "surface-tooltip",
  "prose-1x",
  "prose-1x-mono",
  "prose-2x",
  "prose-2x-mono",
  "prose-3x",
  "prose-3x-mono",
  "prose-4x",
  "prose-4x-mono",
  "prose-5x",
  "prose-5x-mono",
  "prose-6x",
  "prose-6x-mono",
  "prose-7x",
  "prose-7x-mono",
  "prose-8x",
  "prose-8x-mono",
  "prose-9x",
  "prose-9x-mono",
  "site-cross",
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
