import type { Rule } from "@teacss/core";
import { colorHandler } from "../helpers";
import type { Theme } from "../types";

/**
 * Color rules (#13): `c:` → `color`, `bg:` → `background-color`.
 *
 * The shared color grammar (palette `name-NN`, arbitrary `[…]`, `$x` css-var,
 * `current` alias, raw passthrough, `/NN` opacity) lives in `helpers/color.ts`
 * via {@link colorHandler}, reused by `accent:` / `caret:` etc.
 */
export const colorRules: Rule<Theme>[] = [
  [/^c:([^-].*)$/, colorHandler("color"), { autocomplete: ["c:$colors", "c:<color>"] }],
  [/^bg:([^-].*)$/, colorHandler("background-color"), { autocomplete: ["bg:$colors", "bg:<color>"] }],
];
