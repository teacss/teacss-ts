import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createGenerator, type Preset, type StaticShortcut } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { accessibilityShortcuts } from "../src/commons/accessibility";
import { backgroundPatternShortcuts } from "../src/commons/background-pattern";
import { chevronShortcuts } from "../src/commons/chevron";
import { svgOrIconGlyph } from "../src/commons/control";
import { layoutShortcuts } from "../src/commons/layout";
import { resetShortcuts } from "../src/commons/reset";
import { skeletonShortcuts } from "../src/commons/skeleton";
import { transitionShortcuts } from "../src/commons/transition";
import { typographyShortcuts } from "../src/commons/typography";
import { componentsShortcuts } from "../src/components";
import { presetOfficial, shortcuts as shortcutEntries } from "../src/index";
import type { CustomShortcut } from "../src/types";

const SRC = resolve(import.meta.dir, "../src");
const ROOT = resolve(SRC, "../../..");
const STORIES = resolve(ROOT, "stories/official");

test("overlay reading paragraphs use the foreground role", () => {
  expect(readFileSync(join(STORIES, "components/modal.stories.tsx"), "utf8").includes(`className={\`prose-2x m:0 \${tone.text}\`}`)).toEqual(true);
  expect(readFileSync(join(STORIES, "components/popover.stories.tsx"), "utf8").includes(`className={\`popover-description \${tone.text}\`}`)).toEqual(true);
  expect(readFileSync(join(STORIES, "components/sheet.stories.tsx"), "utf8").includes(`className={\`prose-2x m:0 \${tone.text}\`}`)).toEqual(true);
});

test("avatar context keeps the complete identity readable beside fixed media", () => {
  const source = readFileSync(join(STORIES, "components/avatar.stories.tsx"), "utf8");
  expect(source.includes("stack-row flex-wrap:wrap gap:2 w:[16rem]")).toEqual(true);
  expect(source.includes('className="label-1x flex:[1_1_12ch] min-w:0 overflow-wrap:anywhere">grace.hopper@example.com')).toEqual(true);
});

test("kbd context wraps its action label without splitting the chord", () => {
  const source = readFileSync(join(STORIES, "components/kbd.stories.tsx"), "utf8");
  expect(source.includes("stack-row flex-wrap:wrap gap:2 w:[16rem]")).toEqual(true);
  expect(source.includes('className="label-1x flex:[1_1_12ch] min-w:0 overflow-wrap:anywhere">Duplicate this deployment')).toEqual(true);
  expect(/<span className="kbd-group">\s*<kbd className=\{`kbd \$\{CAP\}`\}>⌘<\/kbd>\s*<kbd className=\{`kbd \$\{CAP\}`\}>D<\/kbd>\s*<\/span>/u.test(source)).toEqual(true);
});

test("phone mockup content remains safely centered and keyboard scrollable", () => {
  const source = readFileSync(join(STORIES, "components/mockup.stories.tsx"), "utf8");
  expect(source.includes('aria-label="Phone display content"')).toEqual(true);
  expect(source.includes("juc:safe-center")).toEqual(true);
  expect(source.includes("scroll-y ring-inset@focus-visible rd:inherit")).toEqual(true);
});

test("Arabic specimens declare language independently of direction", () => {
  expect(readFileSync(join(STORIES, "components/breadcrumb.stories.tsx"), "utf8").includes('<ol className="breadcrumb-list" lang="ar">')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/color-input.stories.tsx"), "utf8").includes('dir="rtl" lang="ar"')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/toolbar.stories.tsx"), "utf8").includes('lang={rtl ? "ar" : "en"}')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/tree.stories.tsx"), "utf8").includes('dir="rtl" lang="ar"')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/avatar.stories.tsx"), "utf8").includes('dir="rtl" lang="ar"')).toEqual(true);
  expect(/lang="ar">\s*افتراضي/u.test(readFileSync(join(STORIES, "components/indicator.stories.tsx"), "utf8"))).toEqual(true);
  expect(/lang="ar">\s*وسط/u.test(readFileSync(join(STORIES, "components/indicator.stories.tsx"), "utf8"))).toEqual(true);
  expect(readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8").includes('dir="rtl" lang="ar"')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8").includes('<option value="one" lang="ar">')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8").includes('<option value="two" lang="ar">')).toEqual(true);
  expect(/lang="ar">\s*ابدأ/u.test(readFileSync(join(STORIES, "components/field.stories.tsx"), "utf8"))).toEqual(true);
  expect(/lang="ar">\s*نهاية/u.test(readFileSync(join(STORIES, "components/field.stories.tsx"), "utf8"))).toEqual(true);
  expect(readFileSync(join(STORIES, "components/field.stories.tsx"), "utf8").includes('aria-label="حقل النص" lang="ar"')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8").includes("lang={labelLang}")).toEqual(true);
  expect(readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8").includes('label: "فوق", labelLang: "ar"')).toEqual(true);
  expect(readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8").includes('label: "قبل", labelLang: "ar"')).toEqual(true);
});

/** One rung under the engine's cap of 5, so a consumer can wrap any name once. */
const MAX_NESTING = 4;

const COMMON_SHORTCUT_NAMES = [
  "reset-fieldset",
  "reset-heading",
  "reset-list",
  "reset-button",
  "reset-select",
  "reset-textarea",
  "reset-input",
  "reset-checkbox",
  "reset-radio",
  "stack-row",
  "stack-column",
  "center-flex",
  "center-flex-inline",
  "sr-only",
  "sr-visible",
  "transition-none",
  "transition-all",
  "transition-colors",
  "transition-opacity",
  "transition-shadow",
  "transition-transform",
  "icon-crossfade",
  "text-truncate",
  "skeleton",
  "chevron-up",
  "chevron-down",
  "chevron-left",
  "chevron-right",
] as const;

const REMOVED_TRIANGLE_SHORTCUTS = ["triangle-up", "triangle-down", "triangle-left", "triangle-right"];
const BACKGROUND_PATTERN_NAMES = [
  "bg-pattern-checkerboard",
  "bg-pattern-checkerboard-grid",
  "bg-pattern-crosshatch-art",
  "bg-pattern-diagonal-stripes",
  "bg-pattern-dense-hatch",
  "bg-pattern-diagonal",
  "bg-pattern-dot-grid",
  "bg-pattern-fine-grain",
  "bg-pattern-graph-paper",
  "bg-pattern-line-grid",
  "bg-pattern-sparse-grain",
  "bg-pattern-reverse-diagonal",
];
const REMOVED_BUTTON_MODIFIERS = ["btn-icon", "btn-toggle", "btn-group", "btn-block", "btn-wide", "btn-circle"];

const COMPONENT_MODIFIER_RENAMES = {
  "badge-link": "badge--link",
  "card-side": "card--side",
  "carousel-vertical": "carousel--vertical",
  "carousel-control-start": "carousel-control--start",
  "carousel-control-end": "carousel-control--end",
  "chat-start": "chat--start",
  "chat-end": "chat--end",
  "divider-block": "divider--block",
  "dropdown-end": "dropdown--end",
  "dropdown-top": "dropdown--top",
  "footer-center": "footer--center",
  "indicator-start": "indicator-item--start",
  "indicator-center": "indicator-item--center",
  "indicator-end": "indicator-item--end",
  "indicator-top": "indicator-item--top",
  "indicator-middle": "indicator-item--middle",
  "indicator-bottom": "indicator-item--bottom",
  "join-block": "join--block",
  "list-media-icon": "list-media--icon",
  "list-media-image": "list-media--image",
  "menu-horizontal": "menu--horizontal",
  "modal-backdrop-motion": "modal--backdrop-motion",
  "modal-motion": "modal--motion",
  "popover-content-block-start": "popover-content--block-start",
  "popover-content-block-start-inline-start": "popover-content--block-start-inline-start",
  "popover-content-block-start-inline-end": "popover-content--block-start-inline-end",
  "popover-content-inline-end": "popover-content--inline-end",
  "popover-content-inline-end-block-start": "popover-content--inline-end-block-start",
  "popover-content-inline-end-block-end": "popover-content--inline-end-block-end",
  "popover-content-block-end": "popover-content--block-end",
  "popover-content-block-end-inline-start": "popover-content--block-end-inline-start",
  "popover-content-block-end-inline-end": "popover-content--block-end-inline-end",
  "popover-content-inline-start": "popover-content--inline-start",
  "popover-content-inline-start-block-start": "popover-content--inline-start-block-start",
  "popover-content-inline-start-block-end": "popover-content--inline-start-block-end",
  "progress-indeterminate": "progress-indicator--indeterminate",
  "range-vertical": "range--vertical",
  "stats-vertical": "stat-group--vertical",
  "stats-horizontal": "stat-group--horizontal",
  "steps-vertical": "step-group--vertical",
  "sheet-block-start": "sheet--block-start",
  "sheet-inline-end": "sheet--inline-end",
  "sheet-block-end": "sheet--block-end",
  "sheet-inline-start": "sheet--inline-start",
  "swap-active": "swap--active",
  "swap-rotate": "swap--rotate",
  "swap-scale": "swap--scale",
  "table-pin-rows": "table--pin-rows",
  "table-pin-cols": "table--pin-cols",
  "tab-list-vertical": "tab-list--vertical",
  "timeline-vertical": "timeline--vertical",
  "tooltip-top": "tooltip-content--top",
  "tooltip-bottom": "tooltip-content--bottom",
  "tooltip-inline-start": "tooltip-content--inline-start",
  "tooltip-inline-end": "tooltip-content--inline-end",
  "tooltip-motion": "tooltip-content--motion",
  "textarea-autosize": "textarea--autosize",
} as const;

const COMMON_SHORTCUT_FILES = {
  "accessibility.ts": { entries: accessibilityShortcuts, expected: ["sr-only", "sr-visible"] },
  "chevron.ts": { entries: chevronShortcuts, expected: ["chevron-up", "chevron-down", "chevron-left", "chevron-right"] },
  "layout.ts": { entries: layoutShortcuts, expected: ["stack-row", "stack-column", "center-flex", "center-flex-inline"] },
  "reset.ts": { entries: resetShortcuts, expected: ["reset-fieldset", "reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio"] },
  "skeleton.ts": { entries: skeletonShortcuts, expected: ["skeleton"] },
  "transition.ts": { entries: transitionShortcuts, expected: ["icon-crossfade", "transition-none", "transition-all", "transition-colors", "transition-opacity", "transition-shadow", "transition-transform"] },
  "typography.ts": { entries: typographyShortcuts, expected: ["text-truncate"] },
} as const;

/** Colour is out of scope by design — see the README's scope table. */
const COLOUR = /(?:^|-)color:|^fill:|^stroke:/u;

function staticShortcutMap(entries: CustomShortcut[]): Record<string, string> {
  return Object.fromEntries(
    entries.flatMap((entry) => {
      if (typeof entry[0] !== "string") return [];
      const [matcher, expansion] = entry as StaticShortcut;
      const values = typeof expansion === "string" ? [expansion] : expansion;
      const body = values
        .filter((value): value is string => typeof value === "string")
        .flatMap((value) => value.split(/\s+/u))
        .filter(Boolean)
        .join(" ");
      return [[matcher, body]];
    }),
  );
}

function storySources(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".stories.tsx")) out.push(readFileSync(path, "utf8"));
    }
  };
  walk(STORIES);
  return out;
}

function canonicalCommonsUses(body: string, _paragraph = false): string[] {
  const tokens = new Set(body.split(/\s+/u));
  const uses: string[] = [];

  if (["field-disabled", "appearance:none", "box-sizing:border-box", "d:inline-block", "pos:relative", "vertical-align:middle", "flex-shrink:0", "cursor:pointer"].every((token) => tokens.has(token))) uses.push("checkable-base");
  if (["min-w:0", "overflow-x:auto", "overscroll-behavior-x:contain"].every((token) => tokens.has(token))) uses.push("scroll-x");
  if (["min-h:0", "overflow-y:auto", "overscroll-behavior-y:contain"].every((token) => tokens.has(token))) uses.push("scroll-y");
  if (tokens.has("text-wrap:balance") && tokens.has("overflow-wrap:anywhere")) uses.push("text-balance");
  if (tokens.has("text-wrap:pretty") && tokens.has("overflow-wrap:anywhere")) uses.push("text-pretty");

  if (tokens.has("d:flex") && tokens.has("flex-direction:column")) uses.push("stack-column");
  else if (tokens.has("d:flex") && tokens.has("ali:center") && tokens.has("juc:center")) uses.push("center-flex");
  else if (tokens.has("d:flex") && tokens.has("flex-direction:row") && tokens.has("ali:center")) uses.push("stack-row");

  if (tokens.has("d:inline-flex") && tokens.has("ali:center") && tokens.has("juc:center")) uses.push("center-flex-inline");
  else if (tokens.has("d:inline-flex") && tokens.has("flex-direction:row") && tokens.has("ali:center")) uses.push("stack-row-inline");

  if (["overflow:hidden", "text-overflow:ellipsis", "white-space:nowrap"].every((token) => tokens.has(token))) uses.push("text-truncate");
  if (tokens.has("transition-property:opacity") && tokens.has("transition-duration:150") && ![...tokens].some((token) => /^transition-timing:[^@]+$/u.test(token) && token !== "transition-timing:ease")) {
    uses.push("transition-opacity");
  }

  return uses;
}

test("canonical layout suggestions require complete, equally scoped leaves", () => {
  expect(canonicalCommonsUses("d:flex ali:center")).toEqual([]);
  expect(canonicalCommonsUses("d:inline-flex ali:center")).toEqual([]);
  expect(canonicalCommonsUses("d:flex flex-direction:row@md ali:center")).toEqual([]);
  expect(canonicalCommonsUses("d:flex flex-direction:row ali:center")).toEqual(["stack-row"]);
  expect(canonicalCommonsUses("d:inline-flex flex-direction:row ali:center")).toEqual(["stack-row-inline"]);
  expect(canonicalCommonsUses("min-inline-size:0 overflow-x:auto overscroll-behavior-x:contain")).toEqual([]);
  expect(canonicalCommonsUses("min-block-size:0 overflow-y:auto overscroll-behavior-y:contain")).toEqual([]);
  expect(canonicalCommonsUses("min-w:0 overflow-x:auto overscroll-behavior-x:contain")).toEqual(["scroll-x"]);
  expect(canonicalCommonsUses("min-h:0 overflow-y:auto overscroll-behavior-y:contain")).toEqual(["scroll-y"]);
});

const shortcutPreset = presetOfficial();
const shortcuts = staticShortcutMap(shortcutEntries);
const libraryConfig = { presets: [presetStandard(), shortcutPreset] };
const names = Object.keys(shortcuts);

describe("catalogue boundaries", () => {
  test("sizes stay consumer-owned instead of registered or catalogued variants", () => {
    const sizeShortcuts = names.filter((name) => /-(?:xs|sm|md|lg|xl)$/u.test(name));
    const stories = storySources();
    // Scene identities are metadata, not consumer class names.
    const staleStoryClasses = stories.flatMap((source) => [...source.slice(0, source.indexOf("const meta =")).matchAll(/(?<![$@])\b(?!radius-)([\w-]+-(?:xs|sm|md|lg|xl))\b/gu)].map((match) => match[1]));
    const preservedStorySizes = stories.flatMap((source) => [...source.matchAll(/storySize|story-sizes|specimenRow\("size"/gu)].map((match) => match[0]));

    expect(sizeShortcuts).toEqual([]);
    expect(staleStoryClasses).toEqual([]);
    expect(preservedStorySizes).toEqual([]);
  });

  test("button presentation stays consumer-owned instead of named as modifiers", () => {
    const registered = names.filter((name) => REMOVED_BUTTON_MODIFIERS.includes(name));
    const composed = Object.entries(shortcuts)
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token: token.split("@")[0] ?? "" })))
      .filter(({ token }) => REMOVED_BUTTON_MODIFIERS.includes(token));
    const documented = [...storySources(), readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8")].flatMap((source) => REMOVED_BUTTON_MODIFIERS.filter((name) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u").test(source)));

    expect(registered).toEqual([]);
    expect(composed).toEqual([]);
    expect(documented).toEqual([]);
  });

  test("redundant layout aliases stay removed", () => {
    const removed = new Set(["spacer", "stack-tight", "stack", "stack-loose", "row-tight", "row", "row-loose", "row-wrap"]);
    const registered = names.filter((name) => removed.has(name));
    const composed = Object.entries(shortcuts)
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token: token.split("@")[0] ?? "" })))
      .filter(({ token }) => removed.has(token));
    const storyReferences = storySources().flatMap((source) =>
      [...source.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/gu)].flatMap((attribute) => [...(attribute[1] ?? attribute[2] ?? "").matchAll(/(?<![\w-])(spacer|stack-tight|stack|stack-loose|row-tight|row|row-loose|row-wrap)(?![\w-])/gu)].map((match) => match[1])),
    );

    expect(registered).toEqual([]);
    expect(composed).toEqual([]);
    expect(storyReferences).toEqual([]);
  });
});

describe("commons shortcut ownership", () => {
  test("background patterns admit only the twelve approved image primitives", () => {
    const patterns = staticShortcutMap(backgroundPatternShortcuts);
    expect(Object.keys(patterns)).toEqual(BACKGROUND_PATTERN_NAMES);
    expect(names.filter((name) => name.startsWith("bg-pattern-"))).toEqual(BACKGROUND_PATTERN_NAMES);
    const imageOnly = ["bg-pattern-crosshatch-art", "bg-pattern-diagonal-stripes", "bg-pattern-dense-hatch", "bg-pattern-diagonal", "bg-pattern-reverse-diagonal"];
    for (const [name, body] of Object.entries(patterns)) {
      const leaves = body.split(/\s+/u);
      expect(leaves).toHaveLength(imageOnly.includes(name) ? 1 : 2);
      expect(leaves[0]).toMatch(/^bg-image:\[/u);
      expect(leaves[0]).toContain("var(--bg-pattern-primary-color,currentColor)");
      if (!imageOnly.includes(name)) expect(leaves[1]).toMatch(/^bg-size:\[/u);
    }
    const story = readFileSync(join(STORIES, "commons/background-pattern.stories.tsx"), "utf8");
    for (const name of BACKGROUND_PATTERN_NAMES) expect(story).toContain(`className={\`${name} `);
  });

  test("the preset owns commons as internal TypeScript source data", () => {
    expect(shortcutPreset.name).toEqual("@teacss/preset-official");
    const files = readdirSync(join(SRC, "commons"));
    for (const file of Object.keys(COMMON_SHORTCUT_FILES)) expect(files.includes(file)).toEqual(true);
    expect(files).not.toContain("shortcuts.ts");
  });

  test("locally owns every shortcut migrating out of Standard", () => {
    const owned = names.filter((name) => COMMON_SHORTCUT_NAMES.includes(name as (typeof COMMON_SHORTCUT_NAMES)[number]));

    expect(owned.sort()).toEqual([...COMMON_SHORTCUT_NAMES].sort());
  });

  test("groups commons shortcuts by responsibility", () => {
    const commons = join(SRC, "commons");

    expect(readdirSync(commons)).not.toContain("shortcuts.ts");
    for (const { entries, expected } of Object.values(COMMON_SHORTCUT_FILES)) {
      const owned = Object.keys(staticShortcutMap([...entries])).filter((name) => COMMON_SHORTCUT_NAMES.includes(name as (typeof COMMON_SHORTCUT_NAMES)[number]));

      expect(owned).toEqual([...expected]);
    }
  });

  test("registers stack-row-inline as a documented layout primitive", () => {
    const story = readFileSync(join(STORIES, "commons", "layout.stories.tsx"), "utf8");

    expect(shortcuts["stack-row-inline"]).toBe(`d:inline-flex flex-direction:row ali:center`);
    expect(story).toContain("stack-row-inline");
  });

  test("owns repeated cross-component foundations under commons", () => {
    const expected = {
      "checkable-base": `dimmed@disabled cursor:not-allowed@disabled dimmed@aria-disabled cursor:not-allowed@aria-disabled appearance:none box-sizing:border-box border-color:neutral-800 border-color:neutral-850@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true],:user-invalid,[aria-invalid]:not([aria-invalid=false])))] ring-solid@[:where(&:focus-visible)] d:inline-block pos:relative vertical-align:middle flex-shrink:0 cursor:pointer`,
      "scroll-x": "min-w:0 overflow-x:auto overscroll-behavior-x:contain",
      "scroll-y": "min-h:0 overflow-y:auto overscroll-behavior-y:contain",
      "text-balance": "text-wrap:balance overflow-wrap:anywhere",
      "text-pretty": "text-wrap:pretty overflow-wrap:anywhere",
    };
    const stories = {
      "checkable-base": "control.stories.tsx",
      "scroll-x": "layout.stories.tsx",
      "scroll-y": "layout.stories.tsx",
      "text-balance": "typography.stories.tsx",
      "text-pretty": "typography.stories.tsx",
    };
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    for (const [name, body] of Object.entries(expected)) {
      expect(shortcuts[name]).toBe(body);
      expect(readFileSync(join(STORIES, "commons", stories[name as keyof typeof stories]), "utf8")).toContain(`specimenRow("${name}"`);
      expect(readme).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u"));
    }

    for (const name of ["absolute-fill", "hidden-state", "horizontal-scroll", "text-small"]) expect(shortcuts[name]).toBeUndefined();
  });

  test("component shortcuts reuse canonical commons fragments", () => {
    const componentNames = new Set(Object.keys(staticShortcutMap(componentsShortcuts)));
    const redundant: { name: string; use: string }[] = [];

    for (const [name, body] of Object.entries(shortcuts)) {
      if (!componentNames.has(name)) continue;
      for (const use of canonicalCommonsUses(body)) redundant.push({ name, use });
    }

    expect(redundant).toEqual([]);
  });

  test("component stories demonstrate canonical commons fragments", () => {
    const redundant: { file: string; use: string }[] = [];

    for (const file of readdirSync(join(STORIES, "components")).filter((name) => name.endsWith(".stories.tsx"))) {
      const source = readFileSync(join(STORIES, "components", file), "utf8");
      const classNames = [...source.matchAll(/<([a-z][\w-]*)\b[^>]*\bclassName=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\})/gu)].map((match) => ({ body: match[2] ?? match[3] ?? match[4] ?? "", paragraph: match[1] === "p" }));
      const constants = [...source.matchAll(/^const\s+[A-Z][A-Z0-9_]*\s*=\s*"([^"]*)";/gmu)].map((match) => match[1] ?? "");

      for (const { body, paragraph } of classNames) {
        for (const use of canonicalCommonsUses(body, paragraph)) redundant.push({ file, use });
      }
      for (const body of constants) for (const use of canonicalCommonsUses(body)) redundant.push({ file, use });
    }

    expect(redundant).toEqual([]);
  });

  test("keeps typography helpers and their stories under typography", () => {
    const commons = join(SRC, "commons");
    const helpers = ["plain-list", "heading-inherit"];
    const typographySource = readFileSync(join(commons, "typography.ts"), "utf8");
    const layoutSource = readFileSync(join(commons, "layout.ts"), "utf8");
    const typographyStory = readFileSync(join(STORIES, "commons", "typography.stories.tsx"), "utf8");
    const layoutStory = readFileSync(join(STORIES, "commons", "layout.stories.tsx"), "utf8");
    const documentation = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    for (const helper of helpers) {
      expect(typographySource).toContain(`"${helper}"`);
      expect(layoutSource).not.toContain(`"${helper}"`);
      expect(typographyStory).toContain(`specimenRow("${helper}"`);
      expect(layoutStory).not.toContain(`specimenRow("${helper}"`);
    }

    expect(typographyStory).toContain('title: "official/commons"');
    expect(documentation).toContain("typography.ts");
    expect(documentation).not.toMatch(/\btype\.ts\b/u);

    expect(names).not.toContain("slotted-heading");
    expect(Object.values(shortcuts).some((body) => body.split(/\s+/u).includes("slotted-heading"))).toBe(false);
    expect(storySources().some((source) => source.includes("slotted-heading"))).toBe(false);
  });

  test("triangle shortcuts stay removed", () => {
    const registered = names.filter((name) => REMOVED_TRIANGLE_SHORTCUTS.includes(name));
    const stories = storySources().join("\n");
    const documented = REMOVED_TRIANGLE_SHORTCUTS.filter((name) => stories.includes(name));

    expect(registered).toEqual([]);
    expect(documented).toEqual([]);
  });

  test("generates all commons shortcuts when Standard supplies no shortcuts", async () => {
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator({ presets: [{ ...presetStandard(), shortcuts: [] }, shortcutPreset] } as never);
    const generated = await generator.generate([...COMMON_SHORTCUT_NAMES], { preflights: false });
    const css = generated.getLayers() ?? "";

    for (const name of COMMON_SHORTCUT_NAMES) expect(css).toContain(`.${name}`);
    expect(generated.getLayer("shortcuts")).toContain(".reset-button");
    expect(generated.getLayer("resets")).not.toContain(".reset-button");
  });
});

describe("catalogue documentation", () => {
  test("the package ships a preset entry instead of exposing its CSS sources", () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, "packages-presets/preset-official/package.json"), "utf8")) as { files?: string[]; name?: string };
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    expect(manifest.name).toEqual("@teacss/preset-official");
    expect(manifest.files).not.toContain("src/**/*.css");
    expect(readme).toContain('@presets "standard,icons,official";');
    expect(readme).not.toContain("@import");
  });

  test("stories use the shared CSF factory authoring pattern", () => {
    const stories = storySources();

    expect(stories).toHaveLength(72);
    expect(stories.every((source) => source.includes('import preview from "#.storybook/preview";'))).toBe(true);
    expect(stories.every((source) => source.includes("const rows = [") && source.includes("preview.meta({") && /officialStory\(\s*"official-[^"]+",\s*rows,/u.test(source) && source.includes("meta.story({"))).toBe(true);
    expect(stories.every((source) => !source.includes("args: { rows"))).toBe(true);
    expect(stories.every((source) => !source.includes("StoryObj") && !source.includes("satisfies Meta") && !source.includes("export default meta"))).toBe(true);
  });

  test("general foundations keep matching TypeScript and Storybook groups under commons", () => {
    const rootFoundations = readdirSync(SRC, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^(?:control|layout|type|typography)\./u.test(entry.name))
      .map((entry) => entry.name);
    const commonFiles = readdirSync(join(SRC, "commons")).sort();
    const commonStoryFiles = readdirSync(join(STORIES, "commons"))
      .filter((file) => file.endsWith(".stories.tsx"))
      .sort();
    const commonTitles = commonStoryFiles.map((file) => /title:\s*"([^"]+)"/u.exec(readFileSync(join(STORIES, "commons", file), "utf8"))?.[1]).sort();

    expect(rootFoundations).toEqual([]);
    expect(commonFiles).toEqual(["accessibility.ts", "background-pattern.ts", "chevron.ts", "content.ts", "control.ts", "index.ts", "layout.ts", "look.ts", "media.ts", "overlay.ts", "reset.ts", "skeleton.ts", "surface.ts", "transition.ts", "typography.ts"]);
    expect(commonStoryFiles).toEqual([
      "accessibility.stories.tsx",
      "background-pattern.stories.tsx",
      "chevron.stories.tsx",
      "content.stories.tsx",
      "control.stories.tsx",
      "layout.stories.tsx",
      "look.stories.tsx",
      "media.stories.tsx",
      "overlay.stories.tsx",
      "reset.stories.tsx",
      "skeleton.stories.tsx",
      "surface.stories.tsx",
      "transition.stories.tsx",
      "typography.stories.tsx",
    ]);
    expect(commonTitles).toEqual(Array(commonStoryFiles.length).fill("official/commons"));
  });

  test("Storybook groups commons and components below official", () => {
    const preview = readFileSync(join(ROOT, ".storybook/preview.tsx"), "utf8");
    const titles = storySources().map((source) => /title:\s*"([^"]+)"/u.exec(source)?.[1]);

    expect(preview).toMatch(/"official",\s*\[\s*"commons",\s*"components",\s*"\*"\s*\]/u);
    expect(titles.filter((title) => title === "official/commons")).toHaveLength(14);
    expect(titles.filter((title) => title === "official/components")).toHaveLength(58);
    expect(titles.every((title) => title?.startsWith("official/"))).toBe(true);
  });

  test("Storybook initializes its appearance, palette and radius selectors with the default design", () => {
    const preview = readFileSync(join(ROOT, ".storybook/preview.tsx"), "utf8");

    expect(preview).toContain('initialGlobals: { theme: "light", primary: "ink", neutral: "gray", radius: "medium" }');
  });

  test("package documentation uses the current Storybook groups", () => {
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    expect(readme).toContain("`official/commons/*`");
    expect(readme).toContain("`official/components/*`");
    expect(readme).not.toContain("`commons/*` and `components/*`");
    expect(readme).not.toContain("`styles/*`");
  });

  test("every shortcut appears in a story", () => {
    // "Complete Storybook coverage" is only a claim until something checks it.
    const stories = storySources().join("\n");
    const undocumented = names.filter((name) => !new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u").test(stories));

    expect(undocumented).toEqual([]);
  });
});

describe("catalogue correctness", () => {
  test("skeleton examples separate decorative sizing content from loading text", () => {
    const story = readFileSync(join(STORIES, "commons/skeleton.stories.tsx"), "utf8");
    expect(story).toMatch(/<span aria-hidden="true" className=\{[^>]+\}>\s*<span>Placeholder dimensions<\/span>/u);
    expect(story.includes("outline-style:solid@forced-colors")).toEqual(true);
    expect(story.includes("bg-color:neutral-150")).toEqual(true);
    expect(story.includes("Loading preview…")).toEqual(true);
  });

  test("control specimens reflow without relying on colour alone for checked state", () => {
    const story = readFileSync(join(STORIES, "commons/control.stories.tsx"), "utf8");
    expect(story.includes("control-base min-h:9 min-h:8@sm overflow-wrap:anywhere")).toEqual(true);
    expect(story.includes("reset-fieldset stack-row flex-wrap:wrap max-w:100% gap:2")).toEqual(true);
    expect(story.includes("p-x:3 p-x:1@!sm")).toEqual(true);
    expect(story.includes('checked ? "Checked" : "Unchecked"')).toEqual(true);
    expect(story.includes('className="stack-row flex-wrap:wrap max-w:100% overflow-wrap:anywhere')).toEqual(true);
  });

  test("the ARIA-disabled label-2x font-family:inherit specimen prevents editing without removing focus", () => {
    const story = readFileSync(join(STORIES, "commons/control.stories.tsx"), "utf8");
    expect(/<input\b[^>]*aria-disabled="true"[^>]*readOnly[^>]*\/>/u.test(story)).toEqual(true);
  });

  test("ARIA-disabled range and select specimens keep keyboard navigation available", () => {
    const range = readFileSync(join(STORIES, "components/range.stories.tsx"), "utf8");
    const select = readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8");
    expect(range.includes("onKeyDown={blockActivation}")).toEqual(false);
    expect(select.includes("onKeyDown={blockActivation}")).toEqual(false);
    expect(range.includes('["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)')).toEqual(true);
    expect(select.includes('event.key.length === 1 || ["Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)')).toEqual(true);
  });

  test("breadcrumb uses singular component family names", () => {
    expect(shortcuts.breadcrumb).toEqual("min-inline-size:0 max-w:100%");
    expect(shortcuts["breadcrumb-list"] === undefined).toEqual(false);
    expect(shortcuts["breadcrumb-item"] === undefined).toEqual(false);
    expect(shortcuts["breadcrumb-link"] === undefined).toEqual(false);
    expect(shortcuts["breadcrumb-current"] === undefined).toEqual(false);
    expect(shortcuts.breadcrumbs === undefined).toEqual(true);
    expect(shortcuts["breadcrumbs-list"] === undefined).toEqual(true);
    expect(shortcuts["breadcrumbs-item"] === undefined).toEqual(true);
    expect(shortcuts["breadcrumbs-link"] === undefined).toEqual(true);
    expect(shortcuts["breadcrumbs-current"] === undefined).toEqual(true);
  });

  test("listbox owns selection primitives outside menu", () => {
    const listbox = readFileSync(join(SRC, "components/listbox.ts"), "utf8");
    const listboxStory = readFileSync(join(STORIES, "components/listbox.stories.tsx"), "utf8");
    const menu = readFileSync(join(SRC, "components/menu.ts"), "utf8");
    const menuStory = readFileSync(join(STORIES, "components/menu.stories.tsx"), "utf8");

    for (const name of ["listbox", "listbox-option", "listbox-group", "listbox-empty"]) {
      expect(listbox).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u"));
      expect(listboxStory).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u"));
    }
    expect(menu).not.toContain('"listbox-');
    expect(menuStory).not.toContain("ListboxDemo");
    expect(listboxStory).toContain('role="listbox"');
    expect(listboxStory).toContain('role="option"');
  });

  test("new extraction families expose structure-only component contracts", () => {
    const expected = {
      empty: ["empty", "empty-header", "empty-media", "empty-title", "empty-description", "empty-content"],
      pagination: ["pagination", "pagination-list", "pagination-item", "pagination-link", "pagination-ellipsis", "pagination-ellipsis-label"],
      popover: ["popover", "popover-content", "popover-header", "popover-title", "popover-description"],
      article: ["article", "article-hans", "article-hant"],
      sheet: ["sheet", "sheet--block-start", "sheet--inline-end", "sheet--block-end", "sheet--inline-start"],
    } as const;

    for (const [file, family] of Object.entries(expected)) {
      const source = readFileSync(join(SRC, "components", `${file}.ts`), "utf8");
      const story = readFileSync(join(STORIES, "components", `${file === "article" ? "prose" : file}.stories.tsx`), "utf8");
      for (const name of family) {
        expect(shortcuts[name]).toBeDefined();
        expect(source).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u"));
        expect(story).toMatch(new RegExp(`(?<![\\w-])${name}(?![\\w-])`, "u"));
      }
    }
  });

  test("new component stories preserve native interaction semantics", () => {
    const popover = readFileSync(join(STORIES, "components/popover.stories.tsx"), "utf8");
    const sheet = readFileSync(join(STORIES, "components/sheet.stories.tsx"), "utf8");
    const pagination = readFileSync(join(STORIES, "components/pagination.stories.tsx"), "utf8");
    const empty = readFileSync(join(STORIES, "components/empty.stories.tsx"), "utf8");
    const article = readFileSync(join(STORIES, "components/prose.stories.tsx"), "utf8");

    expect(popover).toContain('popover="auto"');
    expect(popover).toContain('popoverTarget="popover-demo"');
    expect(popover).toContain('popoverTargetAction="hide"');
    expect(popover).toContain('aria-labelledby="popover-demo-title"');
    expect(popover.includes('aria-describedby="popover-demo-description"')).toEqual(true);
    expect(popover.includes('id="popover-demo-description"')).toEqual(true);
    expect(popover.includes('if (event.newState === "open") closeButton.current?.focus();')).toEqual(true);
    expect(/<button\b[^>]*popoverTargetAction="hide"[^>]*ref=\{closeButton\}/u.test(popover)).toEqual(true);
    expect(sheet).toContain("showModal()");
    expect(sheet).toMatch(/<form[^>]*method="dialog"/u);
    expect(pagination).toContain('aria-label="Search result pages"');
    expect(pagination).toContain('aria-current="page"');
    expect(pagination).toMatch(/<button[^>]*disabled/u);
    expect(empty).toContain('<h2 className="empty-title">');
    expect(article).toContain('<article className="article border-color:neutral-500@_:is(hr,th,td,blockquote)">');
  });

  test("component modifiers use the global double-hyphen convention", async () => {
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);
    const modifiers = [
      ...Object.values(COMPONENT_MODIFIER_RENAMES),
      "table-cell--pinned",
      "toolbar--wrap",
      "input-shell--grid",
      "input-affix--inline-start",
      "input-affix--inline-end",
      "input-affix--block-start",
      "input-affix--block-end",
      "select--customizable",
      "avatar-group--ring",
      "toolbar--vertical",
      // teacss-rs #929: toolbar edges.
      "toolbar--block-start",
      "toolbar--block-end",
      "toolbar--inline-start",
      "toolbar--inline-end",
      "sheet--safe-area",
      "sheet--top",
      "sheet--right",
      "sheet--bottom",
      "sheet--left",
      "dropdown-panel--popover",
      "dropdown-panel--floating",
      // teacss-rs #831: enterprise recipes.
      "alert--general",
      "alert--success",
      "alert--warning",
      "alert--failure",
      "carousel--paged",
      "loading--delayed",
      // v08 §2.2: component state looks.
      "checkbox--checked",
      "checkbox--mixed",
      "collapse--open",
      "collapse-content--open",
      "collapse-chevron--open",
      "filter-choice--collapsed",
      "radio--checked",
      "toast--shown",
      "toggle--checked",
      // v09
      "field-group--inline",
      "table-sort--ascending",
      "table-sort--descending",
      // v35.1
      "table-row--selected",
    ].sort();
    const generated = await generator.generate(new Set(modifiers), { preflights: false });
    const css = generated.getLayers() ?? "";
    const componentSources = readdirSync(join(SRC, "components"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => readFileSync(join(SRC, "components", file), "utf8"))
      .join("\n");
    const stories = storySources().join("\n");
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    expect(names.filter((name) => name.includes("--")).sort()).toEqual([...modifiers, "btn--primary", "btn--outline", "btn--neutral", "btn--minimal", "btn--general", "btn--success", "btn--warning", "btn--failure", "btn--large"].sort());
    for (const [oldName, modifier] of Object.entries(COMPONENT_MODIFIER_RENAMES)) {
      const base = modifier.split("--", 1)[0] ?? "";
      const oldPattern = new RegExp(`(?<![\\w-])${oldName}(?![\\w-])`, "u");

      expect(shortcuts[base]).toBeDefined();
      expect(shortcuts[modifier]).toBeDefined();
      expect(shortcuts[oldName]).toBeUndefined();
      expect(css).toContain(`.${modifier}`);
      expect(stories).toContain(modifier);
      expect(componentSources).not.toMatch(oldPattern);
      expect(readme).not.toMatch(oldPattern);
    }
  });

  test("avatar-group replaces the plural collection name in current examples", () => {
    const story = readFileSync(join(STORIES, "components/avatar.stories.tsx"), "utf8");
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    expect(shortcuts["avatar-group"]).toContain("stack-row-inline");
    expect(shortcuts.avatars).toBeUndefined();
    expect(story).toMatch(/className="avatar-group"/u);
    expect(story).toContain("shadow-outline-color:neutral-100@[&_>_.avatar]");
    expect(story).not.toMatch(/\bavatars\b/u);
    expect(readme).toMatch(/avatar avatar-image avatar-fallback avatar-group avatar-group--ring/u);
    expect(readme).not.toMatch(/\bavatars\b/u);
  });

  test("loaded avatars hide covered fallback initials from assistive technology", () => {
    const story = readFileSync(join(STORIES, "components/avatar.stories.tsx"), "utf8");

    expect(story).toMatch(/<span aria-hidden="true" className=\{`avatar-fallback \$\{INITIALS\}`\}>\s*AL\s*<\/span>/u);
  });

  test("card specimens use headings for visible card titles", () => {
    const story = readFileSync(join(STORIES, "components/card.stories.tsx"), "utf8");

    expect(story).not.toMatch(/<p className="card-title">/u);
  });

  test("alert direction modifiers stay removed", () => {
    const base = shortcuts.alert ?? "";
    const story = readFileSync(join(STORIES, "components/alert.stories.tsx"), "utf8");
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");

    expect(shortcuts["alert-vertical"]).toBeUndefined();
    expect(shortcuts["alert-responsive"]).toBeUndefined();
    expect(base).not.toMatch(/alert-(?:vertical|responsive)/u);
    expect(story).not.toMatch(/alert-(?:vertical|responsive)/u);
    expect(readme).not.toMatch(/alert-(?:vertical|responsive)/u);
  });

  test("alert actions keep a trailing column in the base grid", () => {
    const base = shortcuts.alert ?? "";
    const title = shortcuts["alert-title"] ?? "";

    expect(base).toContain("grid-columns:[max-content_minmax(0,1fr)_auto]");
    expect(base).toContain(`@[&:has(>${svgOrIconGlyph}):has(>:is(button,a))]`);
    expect(base).toContain("grid-column:[1/-1]@[:where(&)>:is(button,a)]@!sm");
    expect(base).not.toContain(">*:not(svg)");
    expect(base).not.toContain("grid-column-start:");
    expect(title).toContain("m:0");
  });

  test("alert actions stay outside live status regions", () => {
    const story = readFileSync(join(STORIES, "components/alert.stories.tsx"), "utf8");

    expect(story).not.toMatch(/className=\{`alert[^`]*`\} role="status"/u);
    expect(story).toMatch(/<div role="status">[\s\S]*?<\/div>[\s\S]*?<button/u);
  });

  test("alert specimens use one base-owned icon size", () => {
    const body = shortcuts.alert ?? "";
    const story = readFileSync(join(STORIES, "components/alert.stories.tsx"), "utf8");

    expect(body).toContain("w:4@[:where(&)>svg]");
    expect(body).toContain("h:4@[:where(&)>svg]");
    expect(story).not.toMatch(/<(?:CircleCheckIcon|InfoIcon|TriangleAlertIcon)[^>]*className="[^"]*(?:w:5|h:5)/u);
  });

  test("every shortcut generates CSS, with no unmatched token in any body", async () => {
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);

    const warnings: string[] = [];
    const warn = console.warn;
    console.warn = (...args: unknown[]) => void warnings.push(args.join(" "));

    const empty: string[] = [];
    try {
      for (const name of names) {
        const generated = await generator.generate(new Set([name]), { preflights: false });
        if (!(generated.getLayers() ?? "").includes("{")) empty.push(name);
      }
    } finally {
      console.warn = warn;
    }

    expect(empty).toEqual([]);
    expect(warnings.filter((w) => /unmatched/iu.test(w))).toEqual([]);
  });

  test("every animated shortcut stops under reduced motion", () => {
    const animated = Object.entries(shortcuts).filter(([, body]) => body.split(/\s+/u).some((token) => /^animation:(?!none)/u.test(token)));

    expect(animated.length).toBeGreaterThan(0);
    for (const [, body] of animated) {
      expect(body).toMatch(/animation:(?:none|pulse)!?@motion-reduce/u);
      expect(body).not.toMatch(/animation-duration:[^\s]*@motion-reduce/u);
    }
  });

  test("loading status semantics stay outside the rotating glyph", () => {
    const story = readFileSync(join(STORIES, "components/loading.stories.tsx"), "utf8");

    expect(story).not.toContain('aria-label="Loading"');
    expect(story.match(/<span className="loading-shell" role="status">/gu)?.length).toBe(3);
    expect(story).not.toMatch(/className=\{`loading[^`]*`\} role="status"/u);
    expect(story.match(/<span className="loading-shell" role="status">\s*<(?:LoaderCircleIcon|span) aria-hidden="true"[\s\S]*?<span className="label-2x[^"]*">Loading [^<]+<\/span>\s*<\/span>/gu)?.length).toBe(3);
  });

  test("list titles use headings inside flow containers", () => {
    const story = readFileSync(join(STORIES, "components/list.stories.tsx"), "utf8");

    expect(story).not.toContain('<span className="list-content">');
    expect(story).not.toContain('<span className="list-title">');
    expect(story.match(/<h3 className="list-title">/gu)?.length).toBe(3);
    expect(story).not.toContain("function Action");
    expect(story).not.toMatch(/<Action\b/u);
    expect(story).toContain('aria-label="More actions for Ada Kim"');
    expect(story).toContain('aria-label="More actions for Bo Nguyen"');
  });

  test("list row separators flatten only the shared top edge", () => {
    const story = readFileSync(join(STORIES, "components/list.stories.tsx"), "utf8");
    const separator = story.match(/const RULE = "([^"]+)";/u)?.[1]?.split(" ");

    expect(separator).toEqual(["border-t-width:1", "border-color:neutral-500"]);
    expect(shortcuts["list-row"]?.includes("rd:3x")).toEqual(true);
  });

  test("navigation menus expose current pages and valid decorative separators", () => {
    const story = readFileSync(join(STORIES, "components/menu.stories.tsx"), "utf8");

    // teacss-rs#868: menu-action carries the current page itself.
    expect(story).toContain('const SELECTED = "white-space:normal flex-wrap:wrap@!sm";');
    expect(shortcuts["menu-action"]).toContain("bg-color:primary-200@aria-[current=page]");
    expect(story).toMatch(/<a aria-current="page"[^>]*href="#menu-drafts"/u);
    expect(story).toMatch(/<a aria-current="page"[^>]*href="#menu-overview"/u);
    expect(story).not.toMatch(/<ul[^>]*>[\s\S]*?<hr className=\{`menu-separator/u);
    expect(story).toMatch(/<li aria-hidden="true" className=\{`menu-separator \$\{tone\.line\}`\} \/>/u);
  });

  test("code mockup actions navigate to a real target", () => {
    const story = readFileSync(join(STORIES, "components/mockup.stories.tsx"), "utf8");

    expect(story).toContain('href="#mockup-install-command"');
    expect(story).toContain('id="mockup-install-command"');
    expect(story).toContain('data-prefix="1" id="mockup-install-command"');
    expect(story).toMatch(/<pre[^>]*data-prefix="2"[^>]*>\s*<code>bun add -d teacss<\/code>/u);
    expect(story).not.toMatch(/<button[^>]*>\s*Copy\s*<\/button>/u);
  });

  test("destructive modal specimens require explicit confirmation", () => {
    const story = readFileSync(join(STORIES, "components/modal.stories.tsx"), "utf8");

    expect(story.match(/<form[^>]*method="dialog"/gu)?.length).toBe(2);
    expect(story.match(/pattern="Acme"/gu)?.length).toBe(2);
    expect(story.match(/required/gu)?.length).toBe(2);
    expect(story.match(/>\s*Delete workspace\s*</gu)?.length).toBeGreaterThanOrEqual(2);
    expect(story).not.toMatch(/>\s*Delete\s*</u);
    expect(story.includes("white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.match(/modal-footer pos:static@!sm bg-color:neutral-100/gu)?.length).toEqual(3);
  });

  test("sheet specimens keep tall actions in flow and preserve sheet footer spacing", () => {
    const story = readFileSync(join(STORIES, "components/sheet.stories.tsx"), "utf8");
    expect(story.includes("white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes("modal-footer pos:static")).toEqual(true);
    for (const token of ["i-n:auto", "i-n:auto@sm", "m-n:0", "m-n:0@sm", "p-n:0", "p-n:0@sm"]) expect(story).toContain(token);
  });

  test("dropdown specimens constrain disclosure roots and allow long labels to wrap", () => {
    const story = readFileSync(join(STORIES, "components/dropdown.stories.tsx"), "utf8");
    expect(story.includes("btn max-w:100% min-inline-size:0 white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes('const ROOT = "dropdown max-w:100% min-inline-size:0"')).toEqual(true);
    expect(story.includes("max-inline-size:100% overflow-wrap:anywhere")).toEqual(true);
  });

  test("card specimens adapt actions and media to their container width", () => {
    const story = readFileSync(join(STORIES, "components/card.stories.tsx"), "utf8");
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("card--side@container-min-[24rem]")).toEqual(true);
    expect(story.includes("pos:static pos:absolute@container-min-[20rem]")).toEqual(true);
    expect(story.includes("grid-row-end:auto grid-row-end:[span_2]@container-min-[20rem]")).toEqual(true);
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
  });

  test("empty specimen keeps its primary action readable at narrow widths", () => {
    const story = readFileSync(join(STORIES, "components/empty.stories.tsx"), "utf8");
    expect(story.includes("empty p-x:2@!sm")).toEqual(true);
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
  });

  test("tooltip diagrams expose keyboard scrolling while the live trigger reflows", () => {
    const story = readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8");
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes("min-w:[24rem]")).toEqual(true);
    expect(story.includes('className="scroll-x w:100% max-w:100% container-type:inline-size"')).toEqual(true);
    expect(story.includes("max-w:[min(16rem,calc(100cqi_-_2rem))]")).toEqual(true);
    expect(story.includes("tabIndex={0}")).toEqual(true);
    expect(story.includes("aria-label={`Tooltip placement:")).toEqual(true);
  });

  test("state action specimens keep persistent labels readable in narrow containers", () => {
    const loading = readFileSync(join(STORIES, "components/loading.stories.tsx"), "utf8");
    const progress = readFileSync(join(STORIES, "components/progress.stories.tsx"), "utf8");
    const select = readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8");
    expect(loading.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(progress.match(/max-w:100% white-space:normal h:auto h:auto@sm/gu)?.length).toEqual(2);
    expect(select.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
  });

  test("join specimens preserve input space and welded edges in narrow containers", () => {
    const story = readFileSync(join(STORIES, "components/join.stories.tsx"), "utf8");
    expect(story.includes("join--block@container-max-[14rem]")).toEqual(true);
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes("w:100%@container-max-[14rem]")).toEqual(true);
  });

  test("menu specimens bound panels and allow action text to reflow", () => {
    const story = readFileSync(join(STORIES, "components/menu.stories.tsx"), "utf8");
    expect(story.includes("max-w:100% overflow-wrap:anywhere")).toEqual(true);
    expect(story.match(/white-space:normal/gu)?.length).toEqual(2);
    expect(story.includes("flex-wrap:wrap@!sm")).toEqual(true);
  });

  test("hero specimens bound actions and let media rows wrap", () => {
    const story = readFileSync(join(STORIES, "components/hero.stories.tsx"), "utf8");
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes("hero-actions max-w:100%")).toEqual(true);
    expect(story.includes("hero-content flex-wrap:wrap")).toEqual(true);
    expect(story.match(/p:2@!sm/gu)?.length).toEqual(4);
    expect(story.includes("p-x:2@!sm")).toEqual(true);
  });

  test("navbar specimens use named navigation and explicit destinations", () => {
    const story = readFileSync(join(STORIES, "components/navbar.stories.tsx"), "utf8");
    expect(story.includes("flex-direction:column flex-direction:row@container-min-[30rem]")).toEqual(true);
    expect(story.includes("w:100% w:50%@container-min-[30rem]")).toEqual(true);
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);

    expect(story).toContain('<nav aria-label="Primary"');
    expect(story).toContain('<nav aria-label="Account"');
    expect(story).not.toContain('<nav className="navbar-center">');
    expect(story).toMatch(/<a aria-current="page"[^>]*href="#navbar-docs"/u);
    expect(story).not.toContain('aria-label="Open menu"');
    expect(story.match(/<a className=\{`\$\{ACTION\}[^`]*`\} href="#navbar-sign-in">/gu)?.length).toEqual(2);
  });

  test("otp keeps one labelled input and hides the decorative slots", () => {
    const body = shortcuts["otp-slot"] ?? "";
    const story = readFileSync(join(STORIES, "components/otp.stories.tsx"), "utf8");

    expect(body).not.toContain("user-select:none");
    expect(story).not.toContain("<fieldset");
    expect(story).toContain('<label className="label-2x font-weight:5x" htmlFor="otp-code">');
    expect(story).toContain('autoComplete="one-time-code" className="otp-input"');
    expect(story.match(/<div aria-hidden="true" className=\{?[`"]otp-slots/gu)?.length).toBeGreaterThanOrEqual(4);
  });

  test("six-digit OTP specimens fit narrow content without changing default cell sizes", () => {
    const story = readFileSync(join(STORIES, "components/otp.stories.tsx"), "utf8");
    expect(story.includes('className="otp-slots gap:1px gap:2@sm"')).toEqual(true);
    expect(story.includes('const CELL = "otp-slot min-w:[24px] flex-shrink:1"')).toEqual(true);
    expect(story.includes(`\${CELL} w:7 h:7 w:8@sm h:8@sm`)).toEqual(true);
    expect(shortcuts["otp-slot"]?.includes("w:[var(--teacss-official-control-size,calc(var(--spacing)*9))] h:[var(--teacss-official-control-size,calc(var(--spacing)*9))] w:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm h:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm")).toEqual(true);
  });

  test("dropdown specimens constrain panels and wrap long option labels", () => {
    const story = readFileSync(join(STORIES, "components/dropdown.stories.tsx"), "utf8");
    expect(story.includes("max-inline-size:100%")).toEqual(true);
    expect(story.includes("white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm")).toEqual(true);
  });

  test("keyboard-selected tabs explicitly scroll into view", () => {
    const story = readFileSync(join(STORIES, "components/tabs.stories.tsx"), "utf8");
    expect(story.includes('scrollIntoView({ block: "nearest", inline: "nearest" })')).toEqual(true);
    expect(story.includes("overflow-wrap:anywhere p:2@!sm")).toEqual(true);
    expect(story.includes('const STATE_TAB = "max-w:100% white-space:normal overflow-wrap:anywhere"')).toEqual(true);
    expect(story.includes('className="tab-list flex-wrap:wrap"')).toEqual(true);
  });

  test("live progress uses descriptive controls and announces its value", () => {
    const story = readFileSync(join(STORIES, "components/progress.stories.tsx"), "utf8");

    expect(story).toContain('id="upload-progress"');
    expect(story).toContain('aria-live="polite"');
    expect(story).toContain('htmlFor="upload-progress"');
    expect(story).toContain("font-variant-numeric:tabular-nums");
    expect(story).toContain("Decrease progress by 30%");
    expect(story).toContain("Increase progress by 30%");
    expect(story).not.toMatch(/>\s*(?:Back|Forward) 30\s*</u);
  });

  test("frame specimens avoid duplicate page landmarks and expose disclosure state", () => {
    const story = readFileSync(join(STORIES, "components/frame.stories.tsx"), "utf8");
    expect(story.includes("max-w:100% border-e-width:1")).toEqual(true);
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes('aria-label="Wide report content"')).toEqual(true);
    expect(story.includes("tabIndex={0}")).toEqual(true);
    expect(story.includes("hidden={!open}")).toEqual(true);
    expect(story.match(/frame-main flex:\[1_1_14rem\] p:4 p:3@!sm/gu)?.length).toEqual(4);

    expect(story).not.toContain("<main");
    expect(story).toContain('aria-controls="frame-sections"');
    expect(story).toContain("aria-expanded={open}");
    expect(story).toContain('id="frame-sections"');
    expect(story).toMatch(/<a aria-current="page"[^>]*href="#frame-inbox"/u);
    expect(story).toContain('aria-label="Workspace sections"');
    expect(story).toContain('aria-label="Report sections"');
  });

  test("range specimens align their stated scale and disabled behavior", () => {
    const story = readFileSync(join(STORIES, "components/range.stories.tsx"), "utf8");

    expect(story).toMatch(/defaultValue=\{3\}[^>]*id="range-rating"[^>]*max=\{5\}[^>]*min=\{1\}[^>]*step=\{1\}/u);
    expect(story.includes(`d:flex w:100% juc:space-between \${TICK}`)).toEqual(true);
    expect(story).toContain('<div aria-hidden="true"');
    expect(story.includes("onPointerDown={blockActivation}")).toEqual(true);
  });

  test("rating targets remain at least 24px and support boundary keys", () => {
    const body = shortcuts.rating ?? "";
    const story = readFileSync(join(STORIES, "components/rating.stories.tsx"), "utf8");

    expect(body).not.toMatch(/[wh]:5@/u);
    expect(story).toContain("const SCORES = [1, 2, 3, 4, 5] as const;");
    expect(story).toContain('event.key === "Home"');
    expect(story).toContain('event.key === "End"');
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("clamp(24px,calc((100cqi_-_0.5rem)/5),1.5rem)")).toEqual(true);
    expect(story.includes("clamp(32px,calc((100cqi_-_0.5rem)/5),2rem)")).toEqual(true);
  });

  test("stat specimens use description-list semantics", () => {
    const story = readFileSync(join(STORIES, "components/stat.stories.tsx"), "utf8");

    expect(story).toContain("<dl");
    expect(story).toContain("<dt");
    expect(story).toContain("<dd");
    expect(story).not.toMatch(/<p className=\{?`?stat-(?:title|value|desc)/u);
    expect(story.match(/<dl aria-label=/gu)?.length).toEqual(8);
    expect(story.match(/tabIndex=\{0\}/gu)?.length).toEqual(8);
    expect(story.match(/btn p-x:2@!sm/gu)?.length).toEqual(2);
    // Two live handlers plus their two portable consumer-code expressions.
    expect(story.match(/scrollIntoView\(\{ block: "nearest", inline: "nearest" \}\)/gu)?.length).toEqual(4);
  });

  test("step specimens expose consumer-ready markup", () => {
    const story = readFileSync(join(STORIES, "components/steps.stories.tsx"), "utf8");

    expect(story).not.toContain("function Step");
    expect(story).not.toMatch(/<Step\b/u);
    expect(story).toContain('aria-current={current ? "step" : undefined}');
    expect(story.includes('{current && <span className="label-1x font-weight:4x">({currentLabel})</span>}')).toEqual(true);
    expect(story.includes('currentLabel = "Current"')).toEqual(true);
    expect(story.includes('currentLabel: "الحالية"')).toEqual(true);
    expect(story.includes('dir="rtl" lang="ar"')).toEqual(true);
    expect(story).toContain('<span aria-hidden="true" className={CONNECTOR} />');
  });

  test("layout specimens wrap foundations and name keyboard scroll regions", () => {
    const story = readFileSync(join(STORIES, "commons/layout.stories.tsx"), "utf8");
    expect(story.includes("stack-row flex-wrap:wrap gap:2")).toEqual(true);
    expect(story.includes("stack-row-inline flex-wrap:wrap gap:2")).toEqual(true);
    expect(story.includes("max-w:100% overflow-wrap:anywhere text-align:center")).toEqual(true);
    expect(story.includes('aria-label="Horizontal layout example"')).toEqual(true);
    expect(story.includes('aria-label="Vertical layout example"')).toEqual(true);
    expect(story.includes('aria-label="Inline scroll"')).toEqual(true);
    expect(story.includes('aria-label="Block scroll"')).toEqual(true);
    expect(story.match(/tabIndex=\{0\}/gu)?.length).toEqual(4);
  });

  test("typography examples describe the current reset with readable notes", () => {
    const story = readFileSync(join(STORIES, "commons/typography.stories.tsx"), "utf8");
    expect(story.includes("font-size:1x line-height:1.5")).toEqual(true);
    expect(story.includes('className="prose-2x m:0"')).toEqual(true);
    expect(story.includes("the user-agent 2em, bold")).toEqual(false);
    expect(story.includes("measurably changes nothing")).toEqual(false);
    expect(story.includes("Standard preflight also inherits heading metrics")).toEqual(true);
  });

  test("site examples adapt nested insets to their container", () => {
    const story = readFileSync(join(STORIES, "components/site.stories.tsx"), "utf8");
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("$site-gutter:[min(1rem,4cqi)]")).toEqual(true);
    expect(story.includes("p-x:1@container-max-[18rem]")).toEqual(true);
    expect(story.includes("font-size:3x line-height:1.5 font-size:4x@container-min-[10rem] font-size:6x@container-min-[18rem]")).toEqual(true);
  });

  test("enabled dropzone uses a control boundary instead of a decorative line", () => {
    const story = readFileSync(join(STORIES, "components/file-input.stories.tsx"), "utf8");
    expect(story.includes("dropzone border-style:solid@data-dragover border-color:neutral-900 bg-color:neutral-100")).toEqual(true);
  });

  test("swap faces stay out of the accessibility tree", () => {
    const story = readFileSync(join(STORIES, "components/swap.stories.tsx"), "utf8");
    const faces = story.match(/className="swap-(?:off|on|indeterminate)[^"]*"/gu) ?? [];
    const hiddenFaces = story.match(/aria-hidden="true" className="swap-(?:off|on|indeterminate)[^"]*"/gu) ?? [];

    expect(faces.length).toBeGreaterThan(0);
    expect(hiddenFaces).toHaveLength(faces.length);
    expect(story).toContain('<button aria-label="Sort: oldest first"');
    expect(story).toContain('<button aria-label="Sort: newest first" className={`swap swap--active');
    expect(story).toContain("input.indeterminate = true");
  });

  test("table specimens identify numeric columns and keyboard-scroll regions", () => {
    const story = readFileSync(join(STORIES, "components/table.stories.tsx"), "utf8");

    expect(story.match(/aria-label="Scrollable [^"]+ table"/gu)?.length).toBe(3);
    expect(story.match(/<section aria-label="Scrollable [^"]+ table"[^>]*tabIndex=\{0\}/gu)?.length).toBe(3);
    expect(story.match(/<caption/gu)?.length).toBe(3);
    expect(story).toMatch(/<th className=\{SEPARATOR\} scope="col">\s*Name/u);
    expect(story).toMatch(/<th className=\{`table-numeric \$\{SEPARATOR\}`\} scope="col">\s*Seats/u);
    expect(story).toMatch(/<th className=\{SEPARATOR\} colSpan=\{2\} scope="row">\s*Total/u);
  });

  test("filter does not animate layout-affecting collapse properties", () => {
    const body = shortcuts.filter ?? "";
    const transition = /transition:\[([^\]]+)\]/u.exec(body)?.[1] ?? "";

    expect(transition).toEqual("opacity_150ms_ease-out,visibility_150ms_ease-out");
    expect(transition).not.toMatch(/(?:width|margin|padding|border-width)_/u);
  });

  test("toggle moves its thumb with a compositor-only transition", () => {
    const body = shortcuts.toggle ?? "";
    const story = readFileSync(join(STORIES, "components/toggle.stories.tsx"), "utf8");

    expect(body).toContain("w:10.5 h:6");
    expect(body).not.toContain("i-s:[calc(100%_-_0.125rem)]");
    expect(body).toContain("transition:[translate_150ms_ease-out]@::before");
    expect(body).not.toMatch(/transition:\[[^\]]*inset-inline-start/u);
    expect(story).not.toContain("Without the fill utility");
    expect(story).toContain('specimenRow("ARIA switch", [');
  });

  test("mark-based controls only demonstrate complete consumer compositions", () => {
    for (const name of ["checkbox", "radio", "toggle"]) {
      const story = readFileSync(join(STORIES, `components/${name}.stories.tsx`), "utf8");
      expect(story).not.toContain("Without the fill utility");
    }
  });

  test("every tab specimen demonstrates the complete interaction contract", () => {
    const story = readFileSync(join(STORIES, "components/tabs.stories.tsx"), "utf8");
    const content = shortcuts["tab-content"] ?? "";

    expect(story).not.toContain("aria-pressed");
    expect(story).toContain("function TabsDemo");
    expect(story).not.toContain("function tabsExample");
    expect(story).toContain("<TabsDemo");
    expect(story).toContain('vertical ? "ArrowDown"');
    expect(story).toContain('vertical ? "ArrowUp"');
    expect(story).not.toContain("panelFirst");
    expect(story).toContain('aria-orientation={vertical ? "vertical" : undefined}');
    expect(story).toContain('role="tablist"');
    expect(story).toContain('role="tab"');
    expect(story).toContain('role="tabpanel"');
    expect(story).toContain("aria-controls=");
    expect(content).not.toContain("order:");
  });

  test("timeline specimens use ordered lists and decorative connectors", () => {
    const story = readFileSync(join(STORIES, "components/timeline.stories.tsx"), "utf8");
    const connectors = story.match(/<hr\b/gu) ?? [];
    const presentationalConnectors = story.match(/<hr className=\{RULE\} role="presentation"/gu) ?? [];

    expect(story).not.toContain("<ul");
    expect(story).toContain("<ol");
    expect(connectors.length).toBeGreaterThan(0);
    expect(presentationalConnectors).toHaveLength(connectors.length);
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("grid-columns:[auto_minmax(0,1fr)]@container-max-[18rem]")).toEqual(true);
    expect(story.includes("overflow-wrap:anywhere")).toEqual(true);
  });

  test("toast dismissal restores focus to its trigger", () => {
    const story = readFileSync(join(STORIES, "components/toast.stories.tsx"), "utf8");

    expect(story).toContain("const trigger = useRef<HTMLButtonElement>(null);");
    expect(story).toContain("trigger.current?.focus();");
    expect(story).toContain("ref={trigger}");
  });

  test("floating labels move without animating layout", () => {
    const body = shortcuts["floating-label"] ?? "";
    const transition = /transition:\[([^\]]+)\]/u.exec(body)?.[1] ?? "";

    expect(transition).toContain("translate_100ms_ease-out");
    expect(transition).not.toContain("scale_");
    expect(transition).not.toContain("top_");
    expect(body).not.toMatch(/i-t:[^\s]+@\[&:is\(/u);
  });

  test("closed tooltips leave both the visual and accessibility trees", () => {
    const body = shortcuts["tooltip-content--motion"] ?? "";
    const transition = /transition:\[([^\]]+)\]/u.exec(body)?.[1] ?? "";

    expect(body).toContain("vis:hidden");
    expect(body).toContain("shown@open");
    expect(body).not.toContain("data-open");
    expect(transition).toContain("visibility_150ms_ease-out");
  });

  test("the tooltip specimen keeps hover, focus and Escape on one state", () => {
    const story = readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8");

    expect(story).toContain('if (!event.currentTarget.matches(":focus-within")) setOpen(false);');
    expect(story).toContain('if (event.key === "Escape") setOpen(false);');
  });

  test("static tooltip specimens use a named render helper and neutral associated anchors", () => {
    const story = readFileSync(join(STORIES, "components/tooltip.stories.tsx"), "utf8");

    expect(story).toContain("function renderStaticTooltip");
    expect(story).not.toContain("function staticTooltip");
    expect(story).toContain("aria-describedby={hidden ? undefined : id}");
    expect(story).not.toMatch(/<span className=\{`btn/u);
  });

  test("closed toasts cannot be perceived or operated", () => {
    const body = shortcuts["toast-motion"] ?? "";
    const transition = /transition:\[([^\]]+)\]/u.exec(body)?.[1] ?? "";

    expect(body).toContain("vis:hidden");
    expect(body).toContain("pointer-events:none");
    // No native open state: the consumer attaches toast--shown to its trigger.
    expect(body).not.toContain("@data-");
    expect(shortcuts["toast--shown"]).toBe("vis:visible opacity:100 translate:none pointer-events:auto");
    expect(transition).toContain("visibility_150ms_ease-out");
  });

  test("toast actions stay outside live status regions", () => {
    const story = readFileSync(join(STORIES, "components/toast.stories.tsx"), "utf8");

    expect(story).not.toMatch(/className=\{`alert[^`]*`\} role="status"/u);
    expect(story).toContain('<span className="sr-only" role="status">');
    expect(story).toContain('{shown ? TOAST_MESSAGE : ""}');
    expect(story).toContain('<span aria-hidden="true">{TOAST_MESSAGE}</span>');
    expect(story).not.toMatch(/<span role="status">[^<]+<\/span>[\s\S]*?<button/u);
  });

  test("the ARIA switch specimen uses native button activation", () => {
    const story = readFileSync(join(STORIES, "components/toggle.stories.tsx"), "utf8");

    expect(story).not.toContain('<span aria-checked="true" aria-label="Aria-checked"');
    expect(story).toMatch(/<button[\s\S]*?aria-checked=\{checked\}[\s\S]*?role="switch"[\s\S]*?type="button"/u);
  });

  test("ARIA checked-state specimens do not contradict native inputs", () => {
    const checkbox = readFileSync(join(STORIES, "components/checkbox.stories.tsx"), "utf8");
    const radio = readFileSync(join(STORIES, "components/radio.stories.tsx"), "utf8");

    expect(checkbox).not.toMatch(/<input[^>]*aria-checked/u);
    expect(checkbox).toContain("<button aria-checked={checked}");
    expect(checkbox).toContain('role="checkbox" type="button"');
    expect(radio).not.toMatch(/<input[^>]*aria-checked/u);
    expect(radio).toContain("<button aria-checked={selected === index}");
    expect(radio).toContain('role="radio" tabIndex={selected === index ? 0 : -1} type="button"');
  });

  test("native forced-colour fallbacks do not erase custom checked states", () => {
    const checkboxStory = readFileSync(join(STORIES, "components/checkbox.stories.tsx"), "utf8");
    const radioStory = readFileSync(join(STORIES, "components/radio.stories.tsx"), "utf8");
    expect(checkboxStory.includes("bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after")).toEqual(true);
    expect(radioStory.includes("bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::before")).toEqual(true);
    for (const name of ["checkbox", "radio"]) {
      const body = shortcuts[name] ?? "";

      expect(body).toContain("appearance:auto@forced-colors@[&:is(input)]");
      expect(body).toContain("d:none@forced-colors@[&:is(input)]@::");
      expect(body).not.toMatch(/(?:^|\s)appearance:auto@forced-colors(?:\s|$)/u);
    }
  });

  test("the custom meter exposes its value and label", () => {
    const story = readFileSync(join(STORIES, "components/meter.stories.tsx"), "utf8");
    expect(story.includes("bg-color:Canvas@forced-colors border-width:1@forced-colors border-color:CanvasText@forced-colors")).toEqual(true);
    expect(story.includes("bg-color:CanvasText@forced-colors")).toEqual(true);

    expect(story).toContain("aria-labelledby={labelId}");
    expect(story).toContain("aria-valuenow={64}");
    expect(story).toContain('role="meter"');
  });

  test("progress examples retain system-colour tracks and values", () => {
    const story = readFileSync(join(STORIES, "components/progress.stories.tsx"), "utf8");
    expect(story.includes("bg-color:Canvas@[&::-webkit-progress-bar]@forced-colors")).toEqual(true);
    expect(story.includes("bg-color:CanvasText@[&::-webkit-progress-value]@forced-colors")).toEqual(true);
    expect(story.includes("bg-color:CanvasText@[&::-moz-progress-bar]@forced-colors")).toEqual(true);
    expect(story.includes("progress-indicator--indeterminate bg-color:primary-900 bg-color:CanvasText@forced-colors")).toEqual(true);
  });

  test("status examples pair coloured marks with visible state text", () => {
    const story = readFileSync(join(STORIES, "components/status.stories.tsx"), "utf8");
    expect(story.includes('<StatusLabel label="Operational"')).toEqual(true);
    expect(story.includes('<StatusLabel label="Degraded"')).toEqual(true);
    expect(story.includes('<StatusLabel label="Down"')).toEqual(true);
    expect(story.includes('<StatusLabel label="Unknown"')).toEqual(true);
    expect(story.includes('role="img"')).toEqual(false);
  });

  test("ARIA-disabled control specimens keep their native button semantics", () => {
    const stories = ["menu", "tabs"].map((name) => readFileSync(join(STORIES, `components/${name}.stories.tsx`), "utf8"));

    for (const story of stories) {
      expect(story).not.toMatch(/<span aria-disabled="true" className=\{`(?:menu-action|tab)/u);
      expect(story).toMatch(/<button(?=[^>]*aria-disabled="true")(?=[^>]*className=\{`(?:menu-action|tab)[^`]*`\})(?=[^>]*type="button")[^>]*>/u);
    }
  });

  test("ARIA-disabled specimens gate their native activation paths", () => {
    for (const name of ["btn", "checkbox", "dock", "file-input", "menu", "tabs"]) {
      const story = readFileSync(join(STORIES, `components/${name}.stories.tsx`), "utf8");
      expect(story).toContain("blockActivation");
      expect(story).toMatch(/aria-disabled="true"[^>]*onClick=\{blockActivation\}/u);
    }

    const select = readFileSync(join(STORIES, "components/select.stories.tsx"), "utf8");
    expect(select.includes("onPointerDown={blockActivation}")).toEqual(true);
  });

  test("dock navigation specimens use named landmarks and links", () => {
    const story = readFileSync(join(STORIES, "components/dock.stories.tsx"), "utf8");
    const item = shortcuts["dock-item"] ?? "";

    expect(story).toContain('<nav aria-label="Primary"');
    expect(story).toContain('<nav aria-label="Dock anatomy"');
    expect(story).toContain('<nav aria-label="Project tools"');
    expect(story.match(/aria-describedby="dock-unavailable-reason"/gu)?.length).toEqual(2);
    expect(story).toContain('id="dock-unavailable-reason"');
    expect(story).toMatch(/<a aria-current="page"[^>]*href="#dock-home"/u);
    expect(story).not.toMatch(/<button aria-current="page"/u);
    expect(item).toContain("w:5@[:where(&)>svg]");
    expect(item).toContain("h:5@[:where(&)>svg]");
    expect(story.includes("new ResizeObserver(reserveDockSpace)")).toEqual(true);
    expect(story.includes("content.style.paddingBlockEnd")).toEqual(true);
    expect(story.includes('aria-label="Dock page content"')).toEqual(true);
  });

  test("all interactive dropdown disclosures close on Escape and restore trigger focus", () => {
    const story = readFileSync(join(STORIES, "components/dropdown.stories.tsx"), "utf8");
    expect(story.match(/<details\b/g)?.length).toEqual(6);
    expect(story.match(/<details\b[^>]*onKeyDown=\{closeDropdownOnEscape\}/g)?.length).toEqual(6);

    expect(story).toContain("function closeDropdownOnEscape");
    expect(story).toContain('if (event.key !== "Escape") return;');
    expect(story).toContain("details.open = false;");
    expect(story).toContain('details.querySelector("summary")?.focus();');
    expect(story).toContain("onKeyDown={closeDropdownOnEscape}");
  });

  test("floating panel Escape handling includes its trigger", () => {
    const story = readFileSync(join(STORIES, "components/dropdown.stories.tsx"), "utf8");
    expect(story.includes('className="stack-column gap:2 max-w:100%"\n      onKeyDown=')).toEqual(true);
    expect(story.includes('if (open && event.key === "Escape")')).toEqual(true);
  });

  test("the live FAB exposes and restores its action group", () => {
    const story = readFileSync(join(STORIES, "components/fab.stories.tsx"), "utf8");

    expect(story).toContain("const actionsId = useId();");
    expect(story).toContain("const trigger = useRef<HTMLButtonElement>(null);");
    expect(story).toContain("trigger.current?.focus();");
    expect(story).toContain("aria-controls={actionsId}");
    expect(story).toContain("aria-expanded={shown}");
    expect(story).toContain("<fieldset");
    expect(story).toContain('<legend className="sr-only">Quick actions</legend>');
    expect(story).toContain("hidden={!shown}");
    expect(story.includes("max-w:100% white-space:normal h:auto h:auto@sm")).toEqual(true);
    expect(story.includes('aria-label="FAB pointer interaction diagram"')).toEqual(true);
    expect(story.includes("scroll-x w:100% max-w:100% container-type:inline-size ring@focus-visible")).toEqual(true);
    expect(story.includes("max-w:100cqi")).toEqual(true);
    expect(story.includes('scrollIntoView({ block: "nearest", inline: "nearest" })')).toEqual(true);
  });

  test("file upload specimens align visible labels and picker constraints", () => {
    const story = readFileSync(join(STORIES, "components/file-input.stories.tsx"), "utf8");

    expect(story).toContain('accept="image/png,image/jpeg"');
    expect(story.includes("onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name ?? null)}")).toEqual(true);
    expect(story.includes('{fileName ?? "No file selected"}')).toEqual(true);
    expect(story.includes("release-notes.pdf")).toEqual(false);
    expect(story).toContain('<input aria-describedby="dropzone-disabled-reason" className="dropzone-input" disabled type="file" />');
    expect(story).toContain('id="dropzone-disabled-reason"');
    expect(story).not.toMatch(/<input aria-label="(?:Upload release artifact|Disabled upload)" className="dropzone-input"/u);
  });

  test("identity field specimens expose autofill-ready semantics", () => {
    const story = readFileSync(join(STORIES, "components/field.stories.tsx"), "utf8");

    expect(story.match(/autoComplete="email"/gu)?.length).toBe(4);
    expect(story.match(/name="email"/gu)?.length).toBe(4);
    expect(story.match(/spellCheck=\{false\}/gu)?.length).toBe(4);
    expect(story.match(/type="email"/gu)?.length).toBe(4);
    expect(story).toContain('autoComplete="given-name"');
    expect(story).toContain('name="givenName"');
    expect(story).toContain('autoComplete="family-name"');
    expect(story).toContain('name="familyName"');
    expect(story).not.toMatch(/>\s*(?:Valid|Invalid)\s*</u);
  });

  test("base controls use ordinary display and filter groups are named", async () => {
    const control = shortcuts["control-base"] ?? "";
    const story = readFileSync(join(STORIES, "components/filter.stories.tsx"), "utf8");

    expect(control).not.toContain("d:none@[[hidden]]");
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
    const { css } = await generator.generate("control-base", { preflights: false });
    expect(css).toMatch(/\.control-base\{[^}]*display:inline-flex;/u);
    expect(story.match(/<fieldset/gu)?.length).toBe(6);
    expect(story).toContain('<legend className="sr-only">Framework button filter</legend>');
    expect(story).toContain('<legend className="sr-only">Sort order</legend>');
    expect(story).toContain('<legend className="sr-only">Framework multi-select</legend>');
  });

  test("every footer navigation landmark has a name", () => {
    const story = readFileSync(join(STORIES, "components/footer.stories.tsx"), "utf8");
    expect(story.includes("grid-auto-flow:column@container-min-[26rem]")).toEqual(true);
    expect(story.includes("stack-row flex-wrap:wrap juc:center max-w:100%")).toEqual(true);
    expect(story.includes("p:3@!sm overflow-wrap:anywhere")).toEqual(true);
    const navigationTags = [...story.matchAll(/<nav\b[^>]*>/gu)].map(([tag]) => tag);

    expect(navigationTags.length).toBeGreaterThan(0);
    for (const tag of navigationTags) expect(tag).toMatch(/aria-(?:label|labelledby)=/u);
  });

  test("hero navigation calls to action use links with real targets", () => {
    const story = readFileSync(join(STORIES, "components/hero.stories.tsx"), "utf8");

    expect(story).toContain('href="#hero-layout"');
    expect(story).toContain('href="#hero-directions"');
    expect(story).toContain('id="hero-layout"');
    expect(story).toContain('id="hero-directions"');
    expect(story).not.toMatch(/<button className=\{CTA\}/u);
  });

  test("indicator specimens associate visible status with their targets", () => {
    const story = readFileSync(join(STORIES, "components/indicator.stories.tsx"), "utf8");
    expect(story.includes("max-w:[calc(100%_-_1.5rem)] m-x:3 m-y:2")).toEqual(true);
    expect(story.includes("w:max max-w:[3.5rem] p-x:0.5 white-space:normal overflow-wrap:anywhere")).toEqual(true);
    expect(story.includes("h:auto h:auto@sm min-h:5.5 min-h:4.5@sm")).toEqual(true);
    expect(story.includes("p-x:2 p-t:4 p-b:2")).toEqual(true);
    expect(story.includes('className="stack-row flex-wrap:wrap max-w:100% gap:4" dir="rtl"')).toEqual(true);

    expect(story).toContain("const POSITIONS =");
    expect(story).not.toContain("CORNERS");
    expect(story).toContain('aria-label="Inbox, 12 unread messages"');
    expect(story).toContain('aria-label="Notifications, new items"');
    expect(story).toMatch(/<span aria-hidden="true" className=\{`indicator-item badge/u);
  });

  test("joined choice and field specimens expose state and visible labels", () => {
    const story = readFileSync(join(STORIES, "components/join.stories.tsx"), "utf8");

    expect(story).toContain("function ViewSwitcher");
    expect(story).toContain('<legend className="sr-only">Time range</legend>');
    expect(story).toContain("aria-pressed={selected === option}");
    expect(story).toContain('htmlFor="join-project-search"');
    expect(story).toContain('htmlFor="join-amount"');
    expect(story).toContain('htmlFor="join-project-name"');
    expect(story).not.toMatch(/>\s*Go\s*</u);
    expect(story).not.toMatch(/>\s*(?:Archive|Delete)\s*</u);
  });

  test("carousel control specimens operate their scroll track", () => {
    const story = readFileSync(join(STORIES, "components/carousel.stories.tsx"), "utf8");

    expect(story).toContain("function CarouselDemo");
    expect(story).toContain("aria-controls={trackId}");
    expect(story).toContain('aria-roledescription="carousel"');
    expect(story).toContain("id={trackId}");
    expect(story).toContain("node.scrollBy");
    expect(story).toContain("onClick={() => scroll(-1)}");
    expect(story).toContain("onClick={() => scroll(1)}");
    expect(story.includes("container-type:inline-size")).toEqual(true);
    expect(story.includes("pos:static@container-max-[18rem]")).toEqual(true);
    expect(story.includes("grid-row-start:2@container-max-[18rem]")).toEqual(true);
    expect(story.includes(`aria-label={label} className={\`carousel \${TRACK} \${className}\`} tabIndex={0}`)).toEqual(true);
  });

  test("vertical article has an explicitly named keyboard scroll region", () => {
    const story = readFileSync(join(STORIES, "_prose/ProseChineseDemo.tsx"), "utf8");
    expect(story.includes(`aria-label={\`Vertical \${script} Chinese passage\`}`)).toEqual(true);
    expect(story.includes("overflow-x:auto ring@focus-visible`} tabIndex={0}")).toEqual(true);
    expect(story.includes('<section dir="rtl" aria-label=')).toEqual(true);
    expect(story.includes('<article dir="ltr" lang=')).toEqual(true);
  });

  test("horizontal step specimens expose keyboard scrolling at large text sizes", () => {
    const story = readFileSync(join(STORIES, "components/steps.stories.tsx"), "utf8");
    expect(story.includes('aria-label="Checkout steps" className="step-group ring@focus-visible" tabIndex={0}')).toEqual(true);
    expect(story.includes('aria-label="Step connector example" className="step-group ring@focus-visible" tabIndex={0}')).toEqual(true);
  });

  test("chat conversation specimens expose list semantics", () => {
    const story = readFileSync(join(STORIES, "components/chat.stories.tsx"), "utf8");

    expect(story).toContain('<ol aria-label="Conversation" className="stack-column plain-list');
    expect(story).toContain('<li className="chat chat--start">');
    expect(story).toContain('<li className="chat chat--end">');
  });

  test("custom collapses associate their trigger, panel and state icon", async () => {
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);
    const generated = await generator.generate(new Set(["collapse-icon", "rotate:180@data-open"]), { preflights: false });
    const css = generated.getLayers() ?? "";
    const story = readFileSync(join(STORIES, "components/collapse.stories.tsx"), "utf8");
    const readme = readFileSync(join(ROOT, "packages-presets/preset-official/README.md"), "utf8");
    const icon = shortcuts["collapse-icon"] ?? "";

    expect(story).toContain("aria-controls={contentId}");
    expect(story).toContain("id={contentId}");
    expect(story).toContain('className="collapse-icon chevron-down"');
    expect(icon).toContain("transition:none@motion-reduce");
    expect(css).toContain("[open] > .collapse-title > .collapse-icon");
    expect(css).toContain(".rotate\\:180\\@data-open[data-open]");
    expect(icon).not.toContain("data-open");
    expect(readme).toMatch(/collapse\s+collapse collapse-title collapse-icon collapse-content collapse-folds/u);
  });

  test("divider specimens use native separators for structural rules", () => {
    const story = readFileSync(join(STORIES, "components/divider.stories.tsx"), "utf8");
    const divider = shortcuts.divider ?? "";
    expect(story.includes("min-inline-size:0 overflow-wrap:anywhere text-align:center")).toEqual(true);
    expect(story.match(/white-space:normal overflow-wrap:anywhere/gu)?.length).toEqual(2);
    expect(story.includes("gap:2 min-w:2@::before min-w:2@::after")).toEqual(true);

    expect(divider).toContain("border-width:0");
    expect(story).toMatch(/<hr className="divider" \/>/u);
    expect(story).toMatch(/<hr aria-orientation="vertical" className="divider divider--block" \/>/u);
  });

  test("aria-disabled styling does not create pointer-only disabling", () => {
    const body = shortcuts["control-base"] ?? "";

    expect(body).toContain("pointer-events:none@disabled");
    expect(body).toContain("dimmed@aria-disabled");
    expect(body).not.toContain("pointer-events:none@aria-disabled");
  });

  test("otp-slot centers native input values", async () => {
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);
    const generated = await generator.generate(new Set(["otp-slot"]), { preflights: false });
    const css = generated.getLayers() ?? "";

    expect(css).toMatch(/\.otp-slot\s*\{[^}]*text-align:\s*center/u);
  });

  test("select owns a logical arrow with native fallbacks", () => {
    const body = shortcuts.select ?? "";

    expect(body).toContain("appearance:none");
    expect(body).toContain("p-e:10");
    expect(body).toContain("bg-image:[linear-gradient");
    expect(body).toContain("bg-repeat:no-repeat");
    expect(body).toMatch(/bg-position:\[[^\]]+\]@\[:where\(:dir\(rtl\)\)\]/u);
    expect(body).toContain("appearance:auto@forced-colors");
    expect(body).toContain("bg-image:none@forced-colors");
    expect(body).toContain("appearance:auto@[[multiple]]");
    expect(body).toContain("bg-image:none@[[multiple]]");
    expect(body).toContain("appearance:auto@[[size]]");
    expect(body).toContain("bg-image:none@[[size]]");
  });

  test("Official colors use role steps or CSS context colors, never physical palettes", () => {
    const allowed = /:(?:(?:primary|neutral|focused|success|warning|failure|general)-[0-9]{3}|transparent|current|inherit|Canvas|CanvasText|GrayText|Highlight|HighlightText|\[(?:Highlight|ButtonBorder)\])!?(?:@|$)/u;
    const offenders = Object.entries(shortcuts)
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token })))
      .filter(({ token }) => COLOUR.test(token) && !allowed.test(token))
      // teacss-rs#868: the backdrop scrim is a fixed translucent black in both modes.
      .filter(({ name, token }) => !(name === "scrim" && token === "bg-color:black/60"));
    expect(offenders).toEqual([]);
  });

  test("no body uses group syntax, which the engine drops silently", () => {
    const offenders = Object.entries(shortcuts)
      .filter(([, body]) => /\{[^{}]*;[^{}]*\}/u.test(body))
      .map(([name]) => name);

    expect(offenders).toEqual([]);
  });

  test("nesting stays a rung under the engine's cap", () => {
    // Standard owns no shortcuts. The catalogue must therefore account for
    // every composition rung locally, including migrated commons like stack-row.
    expect(shortcuts["stack-row"]).toBeDefined();

    const bodyOf = (name: string) => shortcuts[name];
    const depth = (name: string, seen: Set<string>): number => {
      const body = bodyOf(name);
      if (body === undefined || seen.has(name)) return 0;
      const next = new Set(seen).add(name);
      const rungs = body
        .split(/\s+/u)
        .filter((token) => bodyOf(token.split("@")[0] as string) !== undefined)
        .map((token) => depth(token.split("@")[0] as string, next));
      return 1 + Math.max(0, ...rungs);
    };

    const tooDeep = names.map((name) => ({ name, depth: depth(name, new Set()) })).filter((r) => r.depth > MAX_NESTING);

    expect(tooDeep).toEqual([]);
  });

  test("an override of a ramped property is re-asserted at every breakpoint the base ramps", async () => {
    // `field-base` ramps its block minimum at sm. Textarea retains its own
    // twenty-unit floor there, while auto block sizing lets rows/field-sizing
    // grow beyond it. A base-only minimum override loses to the media rule.
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);
    const generated = await generator.generate(new Set(["textarea"]), { preflights: false });
    const css = generated.getLayers() ?? "";

    const media = /@media[^{]*\(min-width:\s*768px\)\s*\{([\s\S]*?)\n\}/u.exec(css)?.[1] ?? "";
    const minimums = [...media.matchAll(/min-block-size:\s*([^;}]+)/gu)].map((m) => m[1]?.trim());

    expect(minimums.at(-1)).toBe("calc(var(--spacing) * 20)");
    expect(css).toContain("block-size:auto;");
    expect(css).not.toMatch(/(?:^|[;{\s])height:/u);
  });

  test("only opt-in shadow focus and the input-shell ring replace an outline, each with a fallback", () => {
    // Existing controls retain their focus outline. The two shadow-ring looks
    // may suppress it (forced colors restore a system outline), and input-shell
    // removes its inner control's outline because the shell draws the ring.
    const optIn = new Set(["ring-shadow", "ring-shadow-flat"]);
    const SUPPRESSES = /^outline(?:-style)?:none!?$/u;

    const offenders = Object.entries(shortcuts)
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token })))
      .filter(({ name, token }) => SUPPRESSES.test(token.split("@")[0] ?? "") && !optIn.has(name))
      .filter(({ name, token }) => !(name === "input-shell" && token === "outline-style:none@[:where(&)_>_:is(input,textarea)]"));

    expect(offenders).toEqual([]);
    expect(shortcuts["input-shell"]).toContain("ring-solid@[:where(&:has(>:is(input,textarea):focus-visible))]");
    for (const name of optIn) {
      const body = shortcuts[name] ?? "";
      expect(body.split(/\s+/u).filter((token) => SUPPRESSES.test(token.split("@")[0] ?? ""))).toEqual(["outline-style:none"]);
      expect(body).toContain("shadow-outline-width:2");
      expect(body).toContain("outline-style:solid@forced-colors");
      expect(body).toContain("outline-color:[Highlight]@forced-colors");
    }
  });

  test("no arbitrary selector puts an underscore inside a functional pseudo-class", () => {
    // `_` decodes to a space only at the TOP level of an arbitrary selector.
    // Inside `:has()`, `:is()`, `:not()` or `:where()` parens it survives as a
    // literal underscore, so `:has(>_input:focus-visible)` compiles to a
    // selector that can never match — silently, with valid CSS on both sides.
    // Write `>input` instead, or lift the combinator out of the parens.
    const offenders: { name: string; selector: string }[] = [];
    for (const [name, body] of Object.entries(shortcuts)) {
      for (const token of body.split(/\s+/u)) {
        for (const [, selector] of token.matchAll(/@\[([^\]]*)\]/gu)) {
          for (const [, inner] of (selector ?? "").matchAll(/:(?:has|is|not|where)\(([^()]*)\)/gu)) {
            if ((inner ?? "").includes("_")) offenders.push({ name, selector: selector ?? "" });
          }
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  test("component bodies prefer logical horizontal properties", () => {
    // This vocabulary guard does not prove RTL behavior: physical translations
    // and self/nested dir attributes need emitted-CSS and browser regressions.
    const PHYSICAL = /^(?:m|p|i|border|rd)-(?:l|r|tl|tr|bl|br)[:-]|^(?:left|right):|^text-align:(?:left|right)$/u;

    // The four physical sheet edges are fixed viewport geometry by design;
    // their logical counterparts (`sheet--block-start` etc.) stay logical.
    const PHYSICAL_SHEETS = new Set(["sheet--top", "sheet--right", "sheet--bottom", "sheet--left"]);
    const offenders = Object.entries(shortcuts)
      .filter(([name]) => !COMMON_SHORTCUT_NAMES.includes(name as (typeof COMMON_SHORTCUT_NAMES)[number]) && !PHYSICAL_SHEETS.has(name))
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token })))
      .filter(({ token }) => PHYSICAL.test(token));

    // Device safe-area insets refer to physical screen edges, independent of dir.
    expect(offenders).toEqual([
      // `.otp` is direction:ltr, so the code input pads its digits physically.
      { name: "otp-input", token: "p-l:[calc(0.75rem_+_0.25em)]" },
      { name: "otp-input", token: "p-r:[calc(0.75rem_-_0.25em)]" },
      { name: "sheet--safe-area", token: "p-r:[max(1.5rem,env(safe-area-inset-right))]@[.sheet&]" },
      { name: "sheet--safe-area", token: "p-l:[max(1.5rem,env(safe-area-inset-left))]@[.sheet&]" },
    ]);
  });

  test("an override of a ramped property is re-asserted at every breakpoint the base ramps", () => {
    // The general form of the `textarea` defect. A shortcut that overrides a
    // property unconditionally while composing a base that ramps that same
    // property at `@sm` loses above the breakpoint: the base's media rule ties
    // on specificity and wins on order. Measured before the fix: a textarea
    // with rows={6} rendered at 64px instead of 138px on every viewport at or
    // above 768px.
    const propertyOf = (token: string) => token.split("@")[0]?.split(":")[0] ?? "";
    const bare = (token: string) => token.split("@")[0] ?? "";
    // A ramp that carries an arbitrary selector targets a DESCENDANT, not the
    // element — `control-icon`'s `w:4@[:where(&)_svg]@sm` sizes an svg, and
    // does not compete with a `w:` on the element itself.
    const isRamped = (token: string) => /@sm(?:$|@)/u.test(token) && !token.includes("@[");

    const composed = (name: string, seen: Set<string>): string[] => {
      const body = shortcuts[name];
      if (body === undefined || seen.has(name)) return [];
      const next = new Set(seen).add(name);
      return body.split(/\s+/u).flatMap((token) => {
        const target = bare(token);
        return shortcuts[target] !== undefined ? [...composed(target, next), ...(shortcuts[target] ?? "").split(/\s+/u)] : [];
      });
    };

    const offenders: { name: string; property: string }[] = [];
    for (const [name, body] of Object.entries(shortcuts)) {
      const own = body.split(/\s+/u).filter(Boolean);
      const ownUnconditional = new Set(own.filter((t) => !t.includes("@")).map(propertyOf));
      const ownRamped = new Set(own.filter(isRamped).map(propertyOf));
      const inheritedRamped = new Set(composed(name, new Set()).filter(isRamped).map(propertyOf));

      for (const property of ownUnconditional) {
        if (!property) continue;
        if (inheritedRamped.has(property) && !ownRamped.has(property)) offenders.push({ name, property });
      }
    }

    expect(offenders).toEqual([]);
  });

  test("a modifier that redeclares its base's property actually wins", async () => {
    // The general form of the `stat-group--vertical` defect. `.stat-group--vertical` and
    // `.stat-group` both sat at (0,1,0), and the emitted CSS groups rules by
    // declaration rather than by class name, so "the modifier sorts after its
    // base" is not a rule that can be relied on — `.stat-group--vertical` was
    // emitted first and the base won. This resolves the cascade the way a
    // browser does instead of reasoning about order.
    const { createGenerator } = await import("@teacss/core");
    const generator = await createGenerator(libraryConfig as never);

    const specificity = (selector: string) => {
      const inWhere = selector.replace(/:where\([^)]*\)/gu, "");
      const ids = (inWhere.match(/#[\w-]+/gu) ?? []).length;
      const classes = (inWhere.match(/\.[\w\\:@%.[\]-]+|\[[^\]]*\]|:(?!:)[\w-]+/gu) ?? []).length;
      const elements = (inWhere.match(/(?:^|[\s>+~])[a-z][\w-]*/gu) ?? []).length;
      return ids * 10000 + classes * 100 + elements;
    };

    // Ground truth for "these two land on one element" is the stories, not the
    // name. `dock-item` starts with `dock-` and is a PART, worn by a child; it
    // never competes with its base and must not be checked as if it did.
    const stories = storySources().join("\n");
    const constants = new Map([...stories.matchAll(/^const\s+([A-Z][A-Z0-9_]*)\s*=\s*"([^"]*)";$/gmu)].map((m) => [m[1] ?? "", m[2] ?? ""]));
    const together = new Set<string>();
    for (const m of stories.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\})/gu)) {
      const raw = (m[1] ?? m[2] ?? m[3] ?? "").replace(/\$\{(\w+)\}/gu, (_, k: string) => constants.get(k) ?? " ");
      const worn = raw.split(/\s+/u).filter((t) => shortcuts[t] !== undefined);
      for (const a of worn) for (const b of worn) if (a !== b && b.startsWith(`${a}-`)) together.add(`${a} ${b}`);
    }

    const declarations = (name: string) =>
      new Map(
        (shortcuts[name] ?? "")
          .split(/\s+/u)
          .filter((t) => t && !t.includes("@"))
          .map((t) => [t.split(":")[0] ?? "", t.slice((t.split(":")[0] ?? "").length + 1)] as const),
      );

    const pairs = [...together]
      .map((key) => {
        const [base = "", modifier = ""] = key.split(" ");
        const b = declarations(base);
        const m = declarations(modifier);
        return { base, modifier, contested: [...m.keys()].filter((k) => b.has(k) && b.get(k) !== m.get(k)) };
      })
      .filter((p) => p.contested.length > 0);

    const losers: { pair: string; property: string; winner: string }[] = [];
    for (const { base, modifier, contested } of pairs) {
      const css = (await generator.generate(new Set([base, modifier]), { preflights: false })).getLayers() ?? "";
      const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/gu)].map((m, index) => ({ selector: (m[1] ?? "").trim(), body: m[2] ?? "", index }));

      for (const property of contested) {
        const applies = rules.filter((r) => new RegExp(`(?:^|;|\\s)${property.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\\s*:`, "u").test(r.body) && r.selector.split(",").some((sel) => sel.includes(`.${modifier}`) || (sel.includes(`.${base}`) && !sel.includes("-"))));
        if (applies.length < 2) continue;
        const best = applies.reduce((a, b2) => {
          const sa = Math.max(...a.selector.split(",").map(specificity));
          const sb = Math.max(...b2.selector.split(",").map(specificity));
          return sb > sa || (sb === sa && b2.index > a.index) ? b2 : a;
        });
        if (!best.selector.includes(`.${modifier}`)) losers.push({ pair: `${base} + ${modifier}`, property, winner: best.selector.slice(0, 60) });
      }
    }

    expect(losers).toEqual([]);
  });

  test("no body removes the native-disabled pointer and then writes a native-disabled cursor", () => {
    // `pointer-events:none@disabled` removes a natively disabled element as a pointer
    // target, so a `cursor:*@disabled` on that element can never render — the
    // cursor shown is whatever the parent carries, which inside a `field-row`
    // is `pointer`. Form controls write `cursor:not-allowed@disabled` instead,
    // which keeps the pointer and shows `not-allowed`. `checkbox`, `radio` and
    // `toggle` shipped the dead pairing before this guard existed.
    const removesDisabledPointer = (name: string, seen: Set<string>): boolean => {
      const body = shortcuts[name];
      if (body === undefined || seen.has(name)) return false;
      const next = new Set(seen).add(name);
      return body.split(/\s+/u).some((token) => {
        const target = token.split("@")[0] ?? "";
        return token === "pointer-events:none@disabled" || (shortcuts[target] !== undefined && removesDisabledPointer(target, next));
      });
    };

    const offenders = Object.entries(shortcuts)
      .filter(([name, body]) => removesDisabledPointer(name, new Set()) && /(?:^|\s)cursor:[^\s@]+@disabled(?:\s|$)/u.test(body))
      .map(([name]) => name);

    expect(offenders).toEqual([]);
  });

  test("every body spells a value the preset names the way the preset names it", () => {
    // TeaCSS's vocabulary is closed and explicit: a bracket is for a value the
    // prefix has no form for, not a second spelling of one it has. Each row is
    // a spelling that compiled and was shipped before review found the named
    // or native form beside it — byte-identical output, two names for one
    // thing. The canonical column follows the preset's established spelling.
    const CANONICAL: [RegExp, string][] = [
      [/rd(?:-[a-z]{1,2})?:\[calc\(infinity/u, "rd:9999px"],
      [/rd(?:-[a-z]{1,2})?:\[(?:50|100)%\]/u, "rd:50%"],
      [/(?:^|-)(?:w|h):\[(?:max|min|fit)-content\]/u, "w:max / w:min / w:fit"],
      [/content:\[''\]/u, "content:empty"],
      [/aspect-ratio:1(?:$|@)/u, "aspect-ratio:square"],
      [/grid-(?:row|column):\[span_(\d+)\/span_\1\]/u, "grid-row-span:N / grid-column-span:N"],
      [/transition-property:\[(?:none|all|colors|opacity|shadow|transform)\]/u, "transition-property:<name>"],
      [/scroll-snap-type:\[(?:x|y|both|block|inline)_(?:mandatory|proximity)\]/u, "scroll-snap-type:x-mandatory"],
      [/translate-[xyz]:\[-?\d+(?:\.\d+)?%\]/u, "translate-x:-50%"],
      [/(?:^|[^\w-])(?:m|p|i|gap|w|h|max-w|max-h|min-w|min-inline-size|min-h|rd|border-width|letter-spacing|animation-duration|transition-duration)(?:-[a-z]{1,2})?:\[-?\d+(?:\.\d+)?(?:px|rem|em|ch|%|dvh|dvw|vh|vw)?\]/u, "the bare length or percentage"],
      [/gap:\[var\(--spacing-\dx\)_var\(--spacing-\dx\)\]/u, "gap-row:N gap-column:N"],
      [/@\[\[dir=rtl\]_&(?::not\(:root\))?\]/u, "@rtl"],
      // :dir(rtl) is deliberately not canonicalized to @rtl: the latter
      // matches dir ancestors, not the subject's resolved direction.
      [/place-(?:self|items|content):\[[^\]]*flex-(?:start|end)/u, "start / end"],
    ];

    const offenders: { name: string; token: string; canonical: string }[] = [];
    for (const [name, body] of Object.entries(shortcuts)) {
      for (const token of body.split(/\s+/u)) {
        for (const [pattern, canonical] of CANONICAL) if (pattern.test(token)) offenders.push({ name, token, canonical });
      }
    }

    expect(offenders).toEqual([]);
  });

  test("no body reaches for the spacing theme scale where the catalogue writes the numeric one", () => {
    // `p:6x` and `p:8` are both 2rem, and the catalogue writes the second
    // everywhere; one shortcut carried the first. Radius (`rd:6x`), type
    // (`font-size:3x`) and container (`max-w:3c`) scales are their own
    // vocabularies and are not spacing.
    const SPACING = /^(?:p|m|i|gap|w|h|min-w|min-inline-size|min-h|max-w|max-h|space|scroll-m|scroll-p)(?:-[a-z]{1,2})?:-?\dx(?:$|@)/u;

    const offenders = Object.entries(shortcuts)
      .filter(([name]) => !COMMON_SHORTCUT_NAMES.includes(name as (typeof COMMON_SHORTCUT_NAMES)[number]))
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token })))
      .filter(({ token }) => SPACING.test(token));

    expect(offenders).toEqual([]);
  });

  test("the inline-axis shrink reset is spelled the way astra spells it", () => {
    // Byte-identical to `min-w:0` in every mode this catalogue renders in —
    // `writing-mode` appears once across astra and aster (slider's vertical
    // variant, on a childless <input type=range>) and never in reactsim. This is
    // the canon guard one property over: astra names the idiom
    // `min-inline-size:0` in 56 recipe sites and pins it by name in nine tests.
    // Two spellings for one idiom also blind the cascade guard below, which
    // reads a property as `token.split(":")[0]`.
    //
    // The block-axis partner stays physical `min-h:0`, and non-zero inline
    // minimums stay physical too; only the zero reset is the named idiom.
    // `carousel-item` is exempt because its flex axis changes in the vertical
    // variant, matching astra's physical-axis marquee exception.
    const AXIS_IS_A_VARIANT = new Set(["carousel-item", "divider--block", "scroll-x"]);

    const offenders = Object.entries(shortcuts)
      .filter(([name]) => !AXIS_IS_A_VARIANT.has(name))
      .flatMap(([name, body]) => body.split(/\s+/u).map((token) => ({ name, token })))
      .filter(({ token }) => /^min-w:0(?:$|@)/u.test(token));

    expect(offenders).toEqual([]);
  });

  test("no body pairs an inclusive @max-<name> with the same @<name>", () => {
    const offenders = Object.entries(shortcuts)
      .filter(([, body]) => /@max-(?:xs|sm|md|lg|xl)\b/u.test(body))
      .map(([name]) => name);

    expect(offenders).toEqual([]);
  });
});
