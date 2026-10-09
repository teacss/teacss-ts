import { mergeDeep } from "@teacss/core";
import { COLOR_STEPS } from "./color-steps";
import type { EntrySourceRange } from "./customAlias";
import { type CustomToThemeResult, customToTheme, scaleThemeKeys } from "./customToTheme";
import { EntryConfigError, type EntryDiagnostic, ROLE_DIRECTIVES } from "./entry-lists";
import type { EntryCustomBlock } from "./parseEntry";

/** @internal Preset identity stays separate from mutable application values. */
export interface CustomThemeBaseline {
  theme: Record<string, any>;
  physicalPalettes?: readonly string[];
  aliases?: readonly string[];
}

function own(record: any, key: string): any {
  return record != null && Object.hasOwn(record, key) ? record[key] : undefined;
}

function complete(colors: any, name: string): boolean {
  const palette = own(colors, name);
  return COLOR_STEPS.filter((step) => step !== "000").every((step) => {
    const value = own(palette, step);
    return typeof value === "string" && !!value.trim() && value !== "initial";
  });
}

/** Pure semantic compiler shared by entry resolution and temporary editor configs. */
export function resolveCustomTheme(blocks: EntryCustomBlock[], baseline: CustomThemeBaseline): CustomToThemeResult & { aliases: readonly string[] } {
  const keys = scaleThemeKeys(baseline.theme);
  const explicit = blocks.filter((block) => !block.alias);
  const targets: Record<string, any> = mergeDeep(mergeDeep({}, baseline.theme), customToTheme(explicit, keys).theme);
  const aliases = new Set([...(baseline.aliases ?? []), ...blocks.flatMap((block) => (block.alias ? [block.alias.name] : []))]);
  const occupied = new Set(baseline.aliases);
  const physical = new Set(baseline.physicalPalettes);
  const roles = new Set<string>([...ROLE_DIRECTIVES, "focused"]);
  const prior: EntryCustomBlock[] = [];
  const diagnostics: EntryDiagnostic[] = [];
  const report = (range: EntrySourceRange, message: string) => diagnostics.push({ ...range, message: `@custom: ${message}` });
  for (const block of blocks) {
    const alias = block.alias;
    if (!alias) {
      prior.push(block);
      continue;
    }
    const { name, family } = alias;
    const priorTheme: Record<string, any> = mergeDeep(mergeDeep({}, baseline.theme), customToTheme(prior, keys).theme);
    if (!roles.has(name) && (physical.has(name) || occupied.has(name) || complete(priorTheme.colors, name))) report(alias.nameRange, `${name} is already a palette or alias`);
    occupied.add(name);
    // This exception must survive primary/neutral's own role rebinding.
    if (name === "focused" && (family === "primary" || family === "neutral")) continue;
    if (roles.has(family)) report(alias.familyRange, `role ${family} cannot be a target (only focused may follow primary or neutral)`);
    else if (aliases.has(family)) report(alias.familyRange, `${family} is an alias and cannot be a target`);
    else if (!complete(targets.colors, family) || Object.values(targets.modes ?? {}).some((mode) => !complete(mergeDeep(mergeDeep({}, targets.colors ?? {}), own(mode, "colors") ?? {}), family))) report(alias.familyRange, `${family} must provide all 12 steps in every mode`);
  }
  if (diagnostics.length) throw new EntryConfigError(diagnostics);
  return { ...customToTheme(blocks, keys), aliases: Object.freeze([...aliases]) };
}
