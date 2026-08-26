import type { Rule } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import type { Theme } from "../types";

export const themes: Rule<Theme>[] = [
  // `theme-<name>` activates a declared `@custom theme` variant. The variant's
  // variables come from the theme preflight (`:where(.theme-<name>)`); the
  // utility itself emits only the internal `--T-theme` indicator, which keeps
  // the token matched (no unmatched noise) and shows the active variant in
  // devtools. An undeclared name matches nothing. No template here: the theme
  // names live in config, so `@teacss/config` assembles the concrete
  // `theme-(<names>)` autocomplete template from the entry declarations.
  [/^theme-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)$/, ([, name], { theme }) => (getOwn(theme.themes ?? {}, name) ? { "--T-theme": name } : undefined)],
];
