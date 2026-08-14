import type { Rule, RuleContext } from "@teacss/core";
import { h, hyphenToSpace, makeGlobalRules } from "@teacss/rule-helpers";
import { isCssColorValue, isCssTimeValue, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { isValidOpacityModifier, resolveKeyword, splitOpacity } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { colorHandler } from "../helpers";
import type { Theme } from "../types";

const appearanceValues = new Set(constants.appearanceValues);
const cursorValues: ReadonlySet<string> = new Set(constants.cursorValues);
const fieldSizingValues = new Set(constants.fieldSizingValues);
const pointerEventsValues = new Set(constants.pointerEventsValues);
const resizeValues = new Set(constants.resizeValues);
const userSelectValues = new Set(constants.userSelectValues);
const caretAnimationValues = new Set(constants.caretAnimationValues);
const interactivityValues = new Set(constants.interactivityValues);
const windowDragValues = new Set(constants.windowDragValues);
const forcedColorAdjustValues = new Set(constants.forcedColorAdjustValues);
const caretShapeValues = new Set(constants.caretShapeValues);
const printColorAdjustValues = new Set(constants.printColorAdjustValues);

function resolveColorScheme(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  // Raw escape hatch: structural checks only (space-separated list grammar).
  return h.bracket(value) ?? undefined;
}

function resolveCursor(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks only (comma-separated list grammar).
  if (arbitrary != null) return arbitrary;
  return cursorValues.has(value) ? value : undefined;
}

function resolveTouchAction(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the native component budget
  // (pan-x/pan-y/pinch-zoom combine to at most three components).
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length <= 3 ? arbitrary : undefined;
  if (value === "auto" || value === "none" || value === "manipulation") return value;
  const components = splitTopLevelWhitespace(value);
  const horizontal = new Set(["pan-x", "pan-left", "pan-right"]);
  const vertical = new Set(["pan-y", "pan-up", "pan-down"]);
  const horizontalCount = components.filter((component) => horizontal.has(component)).length;
  const verticalCount = components.filter((component) => vertical.has(component)).length;
  const valid = components.length > 0 && components.every((component) => horizontal.has(component) || vertical.has(component) || component === "pinch-zoom") && horizontalCount <= 1 && verticalCount <= 1 && new Set(components).size === components.length;
  return valid ? value : undefined;
}

function resolveInterestDelay(value: string): string | number | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length === 1 && components.every((component) => component === "normal" || isCssTimeValue(component)) ? arbitrary : undefined;
  }
  return value === "normal" ? value : h.time(value);
}

function validatedColorHandler(property: "accent-color" | "caret-color") {
  // Both properties take `auto` beside a <color>.
  const handleColor = colorHandler(property, new Set(["auto"]));
  return (match: RegExpMatchArray, context: RuleContext<Theme>) => {
    const [, value] = match;
    const [color, opacity] = splitOpacity(value);
    if (opacity != null && !isValidOpacityModifier(opacity)) return;

    const arbitrary = h.bracket(color);
    if (arbitrary != null) {
      const components = splitTopLevelWhitespace(arbitrary);
      if (property === "accent-color") {
        if (components.length !== 1 || (h.global(arbitrary) == null && !isCssColorValue(arbitrary))) return;
      } else {
        const first = components[0];
        const second = components[1];
        const validFirst = first != null && isCssColorValue(first);
        const validSecond = second == null || second === "auto" || isCssColorValue(second);
        if (h.global(arbitrary) == null && (components.length > 2 || !validFirst || !validSecond)) return;
      }
    }

    return handleColor(match, context);
  };
}

export const adjustments: Rule<Theme>[] = [
  // Static enum rules first; dynamic arbitrary-value fallbacks follow below.
  ...makeGlobalRules("appearance", constants.appearanceValues),
  ...makeGlobalRules("color-scheme", constants.colorSchemeValues, { valueMap: hyphenToSpace(["light-dark", "dark-light", "only-dark", "only-light"]) }),
  ...makeGlobalRules("cursor", constants.cursorValues),
  ...makeGlobalRules("field-sizing", constants.fieldSizingValues),
  ...makeGlobalRules("pointer-events", constants.pointerEventsValues),
  ...makeGlobalRules("resize", constants.resizeValues),
  ...makeGlobalRules("touch-action", constants.touchActionValues),
  ...makeGlobalRules("user-select", constants.userSelectValues),
  ...makeGlobalRules("caret-shape", constants.caretShapeValues),
  ...makeGlobalRules("caret-animation", constants.caretAnimationValues),
  ...makeGlobalRules("interactivity", constants.interactivityValues),
  ...makeGlobalRules("window-drag", constants.windowDragValues),
  ...makeGlobalRules("forced-color-adjust", constants.forcedColorAdjustValues),
  ...makeGlobalRules("print-color-adjust", constants.printColorAdjustValues),

  // Dynamic arbitrary-value / css-var fallbacks. Static enums above win first
  [/^appearance:(.+)$/, ([, v]) => ({ appearance: resolveKeyword(v, appearanceValues) }), { autocomplete: "appearance:[]" }],
  [/^color-scheme:(.+)$/, ([, v]) => ({ "color-scheme": resolveColorScheme(v) }), { autocomplete: ["color-scheme:[]"] }],
  [/^cursor:(.+)$/, ([, v]) => ({ cursor: resolveCursor(v) }), { autocomplete: "cursor:[]" }],
  [/^field-sizing:(.+)$/, ([, v]) => ({ "field-sizing": resolveKeyword(v, fieldSizingValues) }), { autocomplete: "field-sizing:[]" }],
  [/^pointer-events:(.+)$/, ([, v]) => ({ "pointer-events": resolveKeyword(v, pointerEventsValues) }), { autocomplete: "pointer-events:[]" }],
  [/^resize:(.+)$/, ([, v]) => ({ resize: resolveKeyword(v, resizeValues) }), { autocomplete: "resize:[]" }],
  [/^touch-action:(.+)$/, ([, v]) => ({ "touch-action": resolveTouchAction(v) }), { autocomplete: "touch-action:[]" }],
  [/^user-select:(.+)$/, ([, v]) => ({ "user-select": resolveKeyword(v, userSelectValues) }), { autocomplete: "user-select:[]" }],
  [/^caret-animation:(.+)$/, ([, v]) => ({ "caret-animation": resolveKeyword(v, caretAnimationValues) }), { autocomplete: "caret-animation:[]" }],
  [/^interactivity:(.+)$/, ([, v]) => ({ interactivity: resolveKeyword(v, interactivityValues) }), { autocomplete: "interactivity:[]" }],
  [/^interest-delay-start:(.+)$/, ([, v]) => ({ "interest-delay-start": resolveInterestDelay(v) }), { autocomplete: ["interest-delay-start:<ms>", "interest-delay-start:normal"] }],
  [/^interest-delay-end:(.+)$/, ([, v]) => ({ "interest-delay-end": resolveInterestDelay(v) }), { autocomplete: ["interest-delay-end:<ms>", "interest-delay-end:normal"] }],
  [/^window-drag:(.+)$/, ([, v]) => ({ "window-drag": resolveKeyword(v, windowDragValues) }), { autocomplete: "window-drag:[]" }],
  [/^forced-color-adjust:(.+)$/, ([, v]) => ({ "forced-color-adjust": resolveKeyword(v, forcedColorAdjustValues) }), { autocomplete: "forced-color-adjust:[]" }],
  [/^accent-color:([^-].*)$/, validatedColorHandler("accent-color"), { autocomplete: ["accent-color:$colors", "accent-color:auto"] }],
  [/^caret-color:([^-].*)$/, validatedColorHandler("caret-color"), { autocomplete: ["caret-color:$colors", "caret-color:auto"] }],
  [/^caret-shape:(.+)$/, ([, v]) => ({ "caret-shape": resolveKeyword(v, caretShapeValues) }), { autocomplete: "caret-shape:[]" }],
  [/^print-color-adjust:(.+)$/, ([, v]) => ({ "print-color-adjust": resolveKeyword(v, printColorAdjustValues) }), { autocomplete: "print-color-adjust:[]" }],
];
