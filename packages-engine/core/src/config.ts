import { DEFAULT_LAYERS } from "./constants";
import { extractorSplit } from "./extractors";
import type { ContentOptions, DynamicRule, FilterPattern, Preset, PresetFactory, PresetFactoryAwaitable, PresetOrFactoryAwaitable, ResolvedConfig, Rule, Shortcut, ToArray, UserConfig, UserConfigDefaults, UserShortcuts } from "./types";
import { clone, isStaticRule, mergeDeep, normalizeVariant, toArray, uniq } from "./utils";

function uniqueNamed<T extends { readonly name: string }>(entries: readonly T[]): T[] {
  const names = new Set<string>();
  const unique: T[] = [];
  for (const entry of entries) {
    const name = entry.name;
    if (names.has(name)) continue;
    names.add(name);
    unique.push(entry);
  }
  return unique;
}

function mergeDefinedConfig<Theme extends object>(defaults: UserConfigDefaults<Theme>, userConfig: UserConfig<Theme>): UserConfig<Theme> {
  const merged = { ...defaults } as UserConfig<Theme>;
  for (const key of Reflect.ownKeys(userConfig)) {
    const descriptor = Object.getOwnPropertyDescriptor(userConfig, key);
    if (!descriptor?.enumerable) continue;
    const value = Reflect.get(userConfig, key);
    if (value === undefined) continue;
    Object.defineProperty(merged, key, { value, configurable: true, enumerable: true, writable: true });
  }
  return merged;
}

export function resolveShortcuts<Theme extends object = object>(shortcuts: UserShortcuts<Theme>): Shortcut<Theme>[] {
  return toArray(shortcuts).flatMap((s) => {
    if (Array.isArray(s)) return [s];
    return Object.entries(s);
  });
}

function cloneEntry<T extends Rule<any> | Shortcut<any>>(entry: T): T {
  const cloned: unknown[] = [entry[0], entry[1]];
  if (entry[2] !== undefined) cloned[2] = { ...entry[2] };
  return cloned as unknown as T;
}

function indexRules<Theme extends object>(rules: Rule<Theme>[]) {
  const rulesStaticMap: ResolvedConfig<Theme>["rulesStaticMap"] = Object.create(null);
  const rulesDynamic: DynamicRule<Theme>[] = [];

  for (const [index, rule] of rules.entries()) {
    const meta = rule[2] ?? (rule[2] = {});
    meta.__index = index;

    if (isStaticRule(rule)) {
      const prefixes = toArray(meta.prefix ?? "");
      prefixes.forEach((prefix) => {
        rulesStaticMap[prefix + rule[0]] = rule;
      });
    } else {
      rulesDynamic.unshift(rule);
    }
  }

  return { rulesSize: rules.length, rulesDynamic, rulesStaticMap };
}

const resolvedPresets = new WeakSet<object>();

/**
 * Resolve a single preset, nested presets are ignored
 */
export async function resolvePreset<Theme extends object = object>(presetInput: PresetOrFactoryAwaitable<Theme>): Promise<Preset<Theme>> {
  let preset = typeof presetInput === "function" ? await presetInput() : await presetInput;

  if (preset == null || typeof preset !== "object" || Array.isArray(preset)) {
    const received = preset === null ? "null" : Array.isArray(preset) ? "array" : typeof preset;
    throw new TypeError(`Invalid TeaCSS preset: expected an object, received ${received}.`);
  }
  if (typeof preset.name !== "string" || preset.name.trim() === "") {
    throw new TypeError("Invalid TeaCSS preset: expected a non-empty string name.");
  }

  if (resolvedPresets.has(preset)) return preset;

  preset = { ...preset };
  resolvedPresets.add(preset);

  const shortcuts = preset.shortcuts ? resolveShortcuts(preset.shortcuts).map(cloneEntry) : undefined;
  preset.shortcuts = shortcuts as any;
  preset.rules = preset.rules?.map(cloneEntry);

  if (preset.prefix || preset.layer) {
    const apply = (i: Rule<Theme> | Shortcut) => {
      if (!i[2]) i[2] = {};
      const meta = i[2];
      if (meta.prefix == null && preset.prefix) meta.prefix = toArray(preset.prefix);
      if (meta.layer == null && preset.layer) meta.layer = preset.layer;
    };
    shortcuts?.forEach(apply);
    preset.rules?.forEach(apply);
  }

  return preset;
}

/**
 * Resolve presets with nested presets
 */
export async function resolvePresets<Theme extends object = object>(preset: PresetOrFactoryAwaitable<Theme>): Promise<Preset<Theme>[]> {
  return resolvePresetsWithin(preset, new Set());
}

async function resolvePresetsWithin<Theme extends object>(preset: PresetOrFactoryAwaitable<Theme>, ancestors: ReadonlySet<unknown>): Promise<Preset<Theme>[]> {
  if (ancestors.has(preset)) throw new TypeError("Circular TeaCSS preset reference detected.");

  const nextAncestors = new Set(ancestors);
  nextAncestors.add(preset);
  const root = await resolvePreset(preset);
  if (!root.presets) return [root];
  const nested = (await Promise.all((root.presets || []).flatMap(toArray).map((child) => resolvePresetsWithin(child, nextAncestors)))).flat();
  return [root, ...nested];
}

// merge ContentOptions array
function mergeContentOptions(optionsArray: ContentOptions[]): ContentOptions {
  if (optionsArray.length === 0) {
    return {};
  }

  const pipelineIncludes: FilterPattern[] = [];
  const pipelineExcludes: FilterPattern[] = [];
  let pipelineDisabled = false;
  let pipelineConfigured = false;
  const filesystem: ContentOptions["filesystem"][] = [];
  const inline: ContentOptions["inline"][] = [];

  for (const options of optionsArray) {
    if (options.pipeline === false) {
      pipelineConfigured = true;
      pipelineDisabled = true;
    } else if (!pipelineDisabled) {
      if (options.pipeline !== undefined) pipelineConfigured = true;
      if (options.pipeline?.include) {
        pipelineIncludes.push(options.pipeline.include);
      }
      if (options.pipeline?.exclude) {
        pipelineExcludes.push(options.pipeline.exclude);
      }
    }

    if (options.filesystem) {
      filesystem.push(options.filesystem);
    }
    if (options.inline) {
      inline.push(options.inline);
    }
  }

  const mergedContent: ContentOptions = {};
  if (pipelineDisabled) {
    mergedContent.pipeline = false;
  } else if (pipelineConfigured) {
    mergedContent.pipeline = {};
    if (pipelineIncludes.length) mergedContent.pipeline.include = uniq(mergeFilterPatterns(...pipelineIncludes));
    if (pipelineExcludes.length) mergedContent.pipeline.exclude = uniq(mergeFilterPatterns(...pipelineExcludes));
  }
  if (filesystem.length) {
    mergedContent.filesystem = uniq(filesystem.flat()) as ContentOptions["filesystem"];
  }
  if (inline.length) {
    mergedContent.inline = uniq(inline.flat()) as ContentOptions["inline"];
  }

  return mergedContent;
}

export async function resolveConfig<Theme extends object = object>(userConfig: UserConfig<Theme> = {}, defaults: UserConfigDefaults<Theme> = {}): Promise<ResolvedConfig<Theme>> {
  const config = mergeDefinedConfig(defaults, userConfig);
  const rawPresets = uniqueNamed((await Promise.all((config.presets || []).flatMap(toArray).flatMap(resolvePresets))).flat());

  const sortedPresets = [...rawPresets.filter((p) => p.enforce === "pre"), ...rawPresets.filter((p) => !p.enforce), ...rawPresets.filter((p) => p.enforce === "post")];

  const sources = [...sortedPresets, config];
  const sourcesReversed = [...sources].reverse();

  const layers = sources.reduce<Record<string, number>>((result, source) => ({ ...result, ...source.layers }), { ...DEFAULT_LAYERS });

  function getMerged<T extends "rules" | "blocklist" | "variants" | "extractors" | "shortcuts" | "preflights" | "preprocess" | "postprocess" | "extendTheme" | "safelist" | "separators" | "content" | "transformers">(key: T): ToArray<Required<UserConfig<Theme>>[T]> {
    return uniq(sources.flatMap((p) => toArray(p[key] || []) as any[])) as any;
  }

  const extractors = getMerged("extractors");
  let extractorDefault = sourcesReversed.find((i) => i.extractorDefault !== undefined)?.extractorDefault;
  if (extractorDefault === undefined) extractorDefault = extractorSplit;
  if (extractorDefault && !extractors.includes(extractorDefault)) extractors.unshift(extractorDefault);

  extractors.sort((a, b) => (a.order || 0) - (b.order || 0));

  const rules = getMerged("rules").map(cloneEntry);
  const { rulesSize, rulesStaticMap, rulesDynamic } = indexRules(rules);

  const autocomplete = {
    templates: uniq(sources.flatMap((p) => toArray(p.autocomplete?.templates))),
    extractors: sources.flatMap((p) => toArray(p.autocomplete?.extractors)).sort((a, b) => (a.order || 0) - (b.order || 0)),
    shorthands: mergeAutocompleteShorthands(sources.map((p) => p.autocomplete?.shorthands || {})),
  };

  let separators = getMerged("separators");
  if (!separators.length) separators = [":", "-"];

  const contents = getMerged("content");
  const content = mergeContentOptions(contents);

  const resolved: ResolvedConfig<Theme> = {
    ...config,
    mergeSelectors: config.mergeSelectors ?? true,
    warn: config.warn ?? true,
    sortLayers: config.sortLayers ?? ((layers) => layers),
    blocklist: getMerged("blocklist"),
    presets: sortedPresets,
    envMode: config.envMode || "build",
    shortcutsLayer: config.shortcutsLayer || "shortcuts",
    layers,
    theme: mergeThemes(sources.map((p) => p.theme)),
    rules,
    rulesSize,
    rulesDynamic,
    rulesStaticMap,
    preprocess: getMerged("preprocess"),
    postprocess: getMerged("postprocess"),
    preflights: getMerged("preflights"),
    autocomplete,
    variants: getMerged("variants")
      .map(normalizeVariant)
      .sort((a, b) => (a.order || 0) - (b.order || 0)),
    shortcuts: resolveShortcuts(getMerged("shortcuts")).reverse(),
    extractors,
    safelist: getMerged("safelist"),
    separators,
    details: config.details ?? config.envMode === "dev",
    content,
    transformers: uniqueNamed(getMerged("transformers")),
  };

  const extendThemes = getMerged("extendTheme");
  for (const extendTheme of extendThemes) resolved.theme = extendTheme(resolved.theme, resolved) || resolved.theme;

  let hasConfigResolvedHooks = false;
  for (const source of sources) {
    const hook = source.configResolved;
    if (hook == null) continue;
    hasConfigResolvedHooks = true;
    hook(resolved);
  }

  // `configResolved` is explicitly allowed to modify the resolved config. Rules
  // have derived lookup tables, so refresh them after all hooks have run and clone
  // the final entries to keep hook-owned tuples/meta isolated from internal indexes.
  if (hasConfigResolvedHooks) {
    const refreshedRules = resolved.rules.map(cloneEntry);
    const refreshedIndex = indexRules(refreshedRules);
    resolved.rules = refreshedRules;
    resolved.rulesSize = refreshedIndex.rulesSize;
    resolved.rulesStaticMap = refreshedIndex.rulesStaticMap;
    resolved.rulesDynamic = refreshedIndex.rulesDynamic;
  }

  return resolved;
}

/**
 * Merge multiple configs into one, later ones have higher priority
 */
export function mergeConfigs<Theme extends object = object>(configs: UserConfig<Theme>[]): UserConfig<Theme> {
  const maybeArrays = ["shortcuts", "preprocess", "postprocess"];
  const config = configs
    .map((config) =>
      Object.entries(config).reduce<UserConfig<Theme>>(
        (acc, [key, value]) => ({
          ...acc,
          [key]: maybeArrays.includes(key) ? toArray(value) : value,
        }),
        {},
      ),
    )
    .reduce<UserConfig<Theme>>(({ theme: themeA, content: contentA, ...a }, { theme: themeB, content: contentB, ...b }) => {
      const c = mergeDeep<UserConfig<Theme>>(a, b, true);

      if (themeA || themeB) c.theme = mergeThemes([themeA, themeB]);

      if (contentA || contentB) c.content = mergeContentOptions([contentA || {}, contentB || {}]);

      return c;
    }, {});
  return config;
}

function mergeThemes<Theme extends object = object>(themes: (Theme | undefined)[]): Theme {
  return themes.map((theme) => (theme ? clone(theme) : {})).reduce<Theme>((a, b) => mergeDeep(a, b), {} as Theme);
}

function mergeAutocompleteShorthands(shorthands: Record<string, string | string[]>[]) {
  return shorthands.reduce<Record<string, string>>((a, b) => {
    const rs: Record<string, string> = Object.create(null);
    for (const key of Object.keys(b)) {
      const value = b[key];
      if (Array.isArray(value)) rs[key] = value.length === 1 ? (value[0] ?? "") : `(${value.join("|")})`;
      else rs[key] = value;
    }
    return {
      ...a,
      ...rs,
    };
  }, {});
}

function mergeFilterPatterns(...filterPatterns: FilterPattern[]): Array<string | RegExp> {
  return filterPatterns.flatMap(flattenFilterPattern);
}

function flattenFilterPattern(pattern?: FilterPattern): Array<string | RegExp> {
  return Array.isArray(pattern) ? pattern : pattern ? ([pattern] as Array<string | RegExp>) : [];
}

export function definePreset<Options extends object | undefined = undefined, Theme extends object = object>(preset: PresetFactory<Theme, Options>): PresetFactory<Theme, Options>;
export function definePreset<Options extends object | undefined = undefined, Theme extends object = object>(preset: PresetFactoryAwaitable<Theme, Options>): PresetFactoryAwaitable<Theme, Options>;
export function definePreset<Theme extends object = object>(preset: Preset<Theme>): Preset<Theme>;
export function definePreset(preset: any) {
  return preset;
}
