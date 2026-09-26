import { getOwn } from "@teacss/rule-helpers";
import { COLOR_ROLES, validateRolePalettes } from "./role-palettes";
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
  if (Object.hasOwn(theme, "themes")) throw new TypeError("Theme.themes was removed; use rolePalettes and data-css-<role> selectors");
  validateRolePalettes(theme);
}

const attr = (name: ColorRole | "mode", value: string) => `[data-css-${name}=${cssContextString(value)}]`;
const any = (selectors: string[]) => (selectors.length ? `:is(${selectors.join(",")})` : ":not(*)");

export function regionBoundary(selectors?: ModeSelectors): string {
  return any(["[data-css-mode]", ...COLOR_ROLES.map((role) => `[data-css-${role}]`), ...[getOwn(selectors, "dark"), getOwn(selectors, "light")].filter((value): value is string => !!value)]);
}

export function omittedMode(selectors?: ModeSelectors): string {
  const aliases = [getOwn(selectors, "dark"), getOwn(selectors, "light")].filter((value): value is string => !!value);
  return `:not([data-css-mode])${aliases.length ? `:not(${aliases.join(",")})` : ""}`;
}

export function ownMode(mode: string | null, modes: readonly string[], selectors?: ModeSelectors): string {
  const dark = getOwn(selectors, "dark");
  const light = getOwn(selectors, "light");
  if (mode === null) {
    const neutral = `[data-css-mode]:not(${modes.map((name) => attr("mode", name)).join(",")})`;
    return dark && light ? any([neutral, `:not([data-css-mode]):is(${dark}):is(${light})`]) : neutral;
  }
  const alias = mode === "dark" ? dark : mode === "light" ? light : undefined;
  const other = mode === "dark" ? light : dark;
  return alias ? any([attr("mode", mode), `:not([data-css-mode]):is(${alias})${other ? `:not(${other})` : ""}`]) : attr("mode", mode);
}

export function modeRegionSelector(mode: "dark" | "light", selectors?: ModeSelectors): string {
  const own = ownMode(mode, ["dark", "light"], selectors);
  return `${own},html${own} :not(html)${regionBoundary(selectors)}${omittedMode(selectors)}`;
}

export function regionScope(roots: string, selectors?: ModeSelectors, includeScopeRoot = false): string {
  // An explicitly scope-aware start can include the enclosing scope's root.
  // Shadow templates also nest inside mode scopes with that very same root.
  return `@scope (:where(${roots})${includeScopeRoot ? ":where(:scope,*)" : ""}) to (:scope :where(${regionBoundary(selectors)}))`;
}

/** Every region resolves its own mode, then HTML, then the base mode. */
export function baseRegionSelector(mode: string | null, modes: readonly string[], selectors?: ModeSelectors): string {
  const own = ownMode(mode, modes, selectors);
  const missing = omittedMode(selectors);
  const root = mode === null ? any([own, missing]) : own;
  return [`html${root}`, `:not(html)${own}`, `html${root} :not(html)${regionBoundary(selectors)}${missing}`].join(",");
}

export function roleRegionSelector(role: ColorRole, palette: string, selectors?: ModeSelectors): string {
  const own = attr(role, palette);
  return `${own},html${own} :not(html)${regionBoundary(selectors)}:not([data-css-${role}])`;
}
