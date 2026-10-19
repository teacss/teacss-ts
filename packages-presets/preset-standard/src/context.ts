import { getOwn } from "@teacss/rule-helpers";
import type { ColorRole, ModeSelectors, Theme } from "./types";

/** Values are literal DOM strings, not selector fragments or token lists. */
export function isContextName(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 0) return false;
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(++i);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
    } else if (code >= 0xdc00 && code <= 0xdfff) return false;
  }
  return true;
}

export function cssContextString(value: string): string {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: CSS strings require escaped control characters.
  return `"${value.replace(/["\\\x00-\x1f\x7f]/g, (char) => (char === '"' || char === "\\" ? `\\${char}` : `\\${char.charCodeAt(0).toString(16)} `))}"`;
}

export function validateContextNames(theme: Theme): void {
  const check = (value: string) => {
    if (!value || !isContextName(value)) throw new TypeError(`[Teacss] invalid mode name ${JSON.stringify(value)}`);
  };
  const defaultMode = getOwn(theme, "defaultMode");
  if (defaultMode !== undefined) check(defaultMode);
  for (const mode of Object.keys(getOwn(theme, "modes") ?? {})) check(mode);
  if (Object.hasOwn(theme, "themes")) throw new TypeError("Theme.themes was removed; use CSS role candidate lists and data-css-<role> on html");
}

const attr = (name: ColorRole | "appearance", value: string) => `[data-css-${name}=${cssContextString(value)}]`;

/** Aliases select the html element itself and never override a present appearance. */
export function rootModeSelector(mode: string, selectors?: ModeSelectors): string {
  const alias = mode === "dark" || mode === "light" ? getOwn(selectors, mode) : undefined;
  if (!alias) return `html${attr("appearance", mode)}`;
  const other = getOwn(selectors, mode === "dark" ? "light" : "dark");
  return `html:is(${attr("appearance", mode)},:not([data-css-appearance]):is(${alias})${other ? `:not(${other})` : ""})`;
}

export function rootRoleSelector(role: ColorRole, palette: string): string {
  return `html${attr(role, palette)}`;
}

/** Applies to html and descendants, always adding exactly 0,1,0 specificity. */
export function modeConditionSuffix(mode: "dark" | "light", selectors?: ModeSelectors): string {
  const root = rootModeSelector(mode, selectors);
  return `:is(:root:where(${root}),:where(${root}) *)`;
}

export function surfaceConditionSuffix(surface: "surface-hairline" | "surface-layered"): string {
  const root = surface === "surface-layered" ? 'html[data-css-surface="layered"]' : 'html:not([data-css-surface="layered"])';
  return `:is(:root:where(${root}),:where(${root}) *)`;
}
