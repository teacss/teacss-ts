import { DEFAULT_LAYERS } from "./constants";
import { extractorSplit } from "./extractors";
import { cloneRuleEntry, indexRules, refreshRuleIndex } from "./rule-index";
import type { AutoCompleteExtractor, AutoCompleteFunction, AutoCompleteTemplate, ContentOptions, FilterPattern, Preset, PresetFactory, PresetFactoryAwaitable, PresetOrFactoryAwaitable, ResolvedConfig, Rule, Shortcut, ToArray, UserConfig, UserConfigDefaults, UserShortcuts } from "./types";
import { clone, isObject, mergeDeep, normalizeVariant, RESET_KEY, toArray, uniq } from "./utils";

function ownValue<T>(source: object | null | undefined, key: PropertyKey): T | undefined {
  return source != null && Object.hasOwn(source, key) ? (Reflect.get(source, key) as T) : undefined;
}

function extensionValue<T>(source: object, key: PropertyKey): T | undefined {
  let owner: object | null = source;
  while (owner !== null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(source, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

function appendOwn<T>(target: T[], value: T): void {
  Object.defineProperty(target, target.length, { configurable: true, enumerable: true, value, writable: true });
}

function prependOwn<T>(target: T[], value: T): void {
  for (let index = target.length; index > 0; index--) {
    Object.defineProperty(target, index, { configurable: true, enumerable: true, value: target[index - 1], writable: true });
  }
  Object.defineProperty(target, 0, { configurable: true, enumerable: true, value, writable: true });
}

function uniqueNamed<T extends { readonly name: string }>(entries: readonly T[]): T[] {
  const names = new Set<string>();
  const unique: T[] = [];
  for (const entry of entries) {
    const name = entry.name;
    if (names.has(name)) continue;
    names.add(name);
    appendOwn(unique, entry);
  }
  return unique;
}

function sortByExtensionOrder<T extends object>(entries: readonly T[]): T[] {
  return Array.from(entries, (value, index) => ({
    index,
    order: extensionValue<number>(value, "order") || 0,
    value,
  }))
    .sort((left, right) => left.order - right.order || left.index - right.index)
    .map(({ value }) => value);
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

const resolvedPresets = new WeakSet<object>();

function clonePresetWithName<Theme extends object>(preset: Preset<Theme>, name: string): Preset<Theme> {
  const cloned = {} as Preset<Theme>;
  for (const key of Reflect.ownKeys(preset)) {
    if (key === "name") continue;
    const descriptor = Object.getOwnPropertyDescriptor(preset, key);
    if (!descriptor?.enumerable) continue;
    const value = Reflect.get(preset, key);
    defineOwnValue(cloned, key, key === "prefix" && Array.isArray(value) ? [...toArray(value)] : value);
  }
  defineOwnValue(cloned, "name", name);
  return cloned;
}

/**
 * Resolve a single preset, nested presets are ignored
 */
export async function resolvePreset<Theme extends object = object>(presetInput: PresetOrFactoryAwaitable<Theme>): Promise<Preset<Theme>> {
  return resolvePresetWithTracking(presetInput);
}

async function resolvePresetWithTracking<Theme extends object>(presetInput: PresetOrFactoryAwaitable<Theme>, track?: (preset: unknown) => void): Promise<Preset<Theme>> {
  let preset = typeof presetInput === "function" ? await presetInput() : await presetInput;

  if (preset == null || typeof preset !== "object" || Array.isArray(preset)) {
    const received = preset === null ? "null" : Array.isArray(preset) ? "array" : typeof preset;
    throw new TypeError(`Invalid TeaCSS preset: expected an object, received ${received}.`);
  }
  track?.(preset);
  const name = Object.hasOwn(preset, "name") ? Reflect.get(preset, "name") : undefined;
  if (typeof name !== "string" || name.trim() === "") {
    throw new TypeError("Invalid TeaCSS preset: expected a non-empty string name.");
  }

  if (resolvedPresets.has(preset)) return preset;

  preset = clonePresetWithName(preset, name);
  resolvedPresets.add(preset);

  const presetShortcuts = ownValue<UserShortcuts<Theme>>(preset, "shortcuts");
  const presetRules = ownValue<Rule<Theme>[]>(preset, "rules");
  const shortcuts = presetShortcuts ? resolveShortcuts(presetShortcuts).map(cloneRuleEntry) : undefined;
  preset.shortcuts = shortcuts as any;
  preset.rules = presetRules ? toArray(presetRules).map(cloneRuleEntry) : undefined;

  const prefix = ownValue<string | string[]>(preset, "prefix");
  const layer = ownValue<string>(preset, "layer");
  if (prefix || layer) {
    const apply = (i: Rule<Theme> | Shortcut) => {
      if (!i[2]) i[2] = {};
      const meta = i[2];
      if (extensionValue(meta, "prefix") == null && prefix) Object.defineProperty(meta, "prefix", { configurable: true, enumerable: true, value: [...toArray(prefix)], writable: true });
      if (extensionValue(meta, "layer") == null && layer) Object.defineProperty(meta, "layer", { configurable: true, enumerable: true, value: layer, writable: true });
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
  const nextAncestors = new Set(ancestors);
  const track = (entry: unknown) => {
    if (ancestors.has(entry)) throw new TypeError("Circular TeaCSS preset reference detected.");
    nextAncestors.add(entry);
  };
  track(preset);
  const root = await resolvePresetWithTracking(preset, track);
  const childPresets = ownValue<NonNullable<Preset<Theme>["presets"]>>(root, "presets");
  if (!childPresets) return [root];
  const children = toArray(childPresets).flatMap((child): PresetOrFactoryAwaitable<Theme>[] => (Array.isArray(child) ? toArray(child) : [child]));
  const nested = (await Promise.all(children.map((child) => resolvePresetsWithin(child, nextAncestors)))).flat();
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
    const pipeline = ownValue<ContentOptions["pipeline"]>(options, "pipeline");
    const optionFilesystem = ownValue<ContentOptions["filesystem"]>(options, "filesystem");
    const optionInline = ownValue<ContentOptions["inline"]>(options, "inline");
    const pipelineInclude = pipeline && ownValue<FilterPattern>(pipeline, "include");
    const pipelineExclude = pipeline && ownValue<FilterPattern>(pipeline, "exclude");
    if (pipeline === false) {
      pipelineConfigured = true;
      pipelineDisabled = true;
    } else if (!pipelineDisabled) {
      if (pipeline !== undefined) pipelineConfigured = true;
      if (pipelineInclude) {
        appendOwn(pipelineIncludes, pipelineInclude);
      }
      if (pipelineExclude) {
        appendOwn(pipelineExcludes, pipelineExclude);
      }
    }

    if (optionFilesystem) {
      appendOwn(filesystem, optionFilesystem);
    }
    if (optionInline) {
      appendOwn(inline, optionInline);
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
    mergedContent.filesystem = uniq(filesystem.flatMap((value) => toArray(value))) as ContentOptions["filesystem"];
  }
  if (inline.length) {
    mergedContent.inline = uniq(inline.flatMap((value) => toArray(value))) as ContentOptions["inline"];
  }

  return mergedContent;
}

export async function resolveConfig<Theme extends object = object>(userConfig: UserConfig<Theme> = {}, defaults: UserConfigDefaults<Theme> = {}): Promise<ResolvedConfig<Theme>> {
  const config = mergeDefinedConfig(defaults, userConfig);
  const configuredPresets = ownValue<NonNullable<UserConfig<Theme>["presets"]>>(config, "presets") ?? [];
  const rawPresets = uniqueNamed(
    (
      await Promise.all(
        toArray(configuredPresets)
          .flatMap((entry) => toArray(entry))
          .map((preset) => resolvePresets(preset)),
      )
    ).flat(),
  );

  const presetOrders = Array.from(rawPresets, (preset) => ({
    enforce: ownValue<Preset<Theme>["enforce"]>(preset, "enforce"),
    preset,
  }));
  const sortedPresets = [...presetOrders.filter(({ enforce }) => enforce === "pre"), ...presetOrders.filter(({ enforce }) => enforce == null), ...presetOrders.filter(({ enforce }) => enforce === "post")].map(({ preset }) => preset);

  const sources = [...sortedPresets, config];
  const sourcesReversed = [...sources].reverse();

  const layers = sources.reduce<Record<string, number>>((result, source) => ({ ...result, ...ownValue<Record<string, number>>(source, "layers") }), { ...DEFAULT_LAYERS });

  function getMerged<T extends "rules" | "blocklist" | "variants" | "extractors" | "shortcuts" | "preflights" | "preprocess" | "postprocess" | "extendTheme" | "safelist" | "separators" | "content" | "transformers">(key: T): ToArray<Required<UserConfig<Theme>>[T]> {
    return uniq(sources.flatMap((source) => toArray(ownValue(source, key)) as any[])) as any;
  }

  const extractors = getMerged("extractors");
  let extractorDefault = sourcesReversed.map((source) => ownValue<Required<UserConfig<Theme>>["extractorDefault"]>(source, "extractorDefault")).find((value) => value !== undefined);
  if (extractorDefault === undefined) extractorDefault = extractorSplit;
  if (extractorDefault && !extractors.includes(extractorDefault)) prependOwn(extractors, extractorDefault);

  const sortedExtractors = sortByExtensionOrder(extractors);

  const rules = getMerged("rules").map(cloneRuleEntry);
  const { rulesSize, rulesStaticMap, rulesDynamic } = indexRules(rules);

  const autocompletes = sources.map((source) => ownValue<NonNullable<UserConfig<Theme>["autocomplete"]>>(source, "autocomplete"));
  const autocompleteValues = <T>(key: "templates" | "extractors"): T[] =>
    autocompletes.flatMap((value): T[] => {
      const configured = ownValue<T | T[]>(value, key);
      if (configured === undefined) return [];
      return Array.isArray(configured) ? toArray(configured) : [configured as T];
    });
  const autocomplete = {
    templates: uniq(autocompleteValues<AutoCompleteFunction | AutoCompleteTemplate>("templates")),
    extractors: sortByExtensionOrder(autocompleteValues<AutoCompleteExtractor>("extractors")),
    shorthands: mergeAutocompleteShorthands(autocompletes.map((value) => ownValue<Record<string, string | string[]>>(value, "shorthands") || {})),
  };

  let separators = getMerged("separators");
  if (!separators.length) separators = [":", "-"];

  const contents = getMerged("content");
  const content = mergeContentOptions(contents);
  const details = sourcesReversed.map((source) => ownValue<UserConfig<Theme>["details"]>(source, "details")).find((value) => value !== undefined);
  const outputToCssLayers = sourcesReversed.map((source) => ownValue<UserConfig<Theme>["outputToCssLayers"]>(source, "outputToCssLayers")).find((value) => value !== undefined);
  const sortLayers = sourcesReversed.map((source) => ownValue<UserConfig<Theme>["sortLayers"]>(source, "sortLayers")).find((value) => value !== undefined);
  const envMode = ownValue<UserConfig<Theme>["envMode"]>(config, "envMode") || "build";

  const resolved: ResolvedConfig<Theme> = {
    ...config,
    mergeSelectors: ownValue<UserConfig<Theme>["mergeSelectors"]>(config, "mergeSelectors") ?? true,
    warn: ownValue<UserConfig<Theme>["warn"]>(config, "warn") ?? true,
    unmatched: ownValue<UserConfig<Theme>["unmatched"]>(config, "unmatched") ?? "off",
    outputToCssLayers,
    sortLayers: sortLayers ?? ((layers) => layers),
    blocklist: getMerged("blocklist"),
    presets: sortedPresets,
    envMode,
    shortcutsLayer: ownValue<UserConfig<Theme>["shortcutsLayer"]>(config, "shortcutsLayer") || "shortcuts",
    layers,
    theme: mergeThemes(sources.map((source) => ownValue<Theme>(source, "theme"))),
    rules,
    rulesSize,
    rulesDynamic,
    rulesStaticMap,
    preprocess: getMerged("preprocess"),
    postprocess: getMerged("postprocess"),
    preflights: getMerged("preflights"),
    autocomplete,
    variants: sortByExtensionOrder(getMerged("variants").map(normalizeVariant)),
    shortcuts: resolveShortcuts(getMerged("shortcuts")).map(cloneRuleEntry).reverse(),
    extractors: sortedExtractors,
    safelist: getMerged("safelist"),
    separators,
    details: details ?? envMode === "dev",
    content,
    transformers: uniqueNamed(getMerged("transformers")),
  };

  const extendThemes = getMerged("extendTheme");
  for (const extendTheme of extendThemes) resolved.theme = extendTheme(resolved.theme, resolved) || resolved.theme;

  let hasConfigResolvedHooks = false;
  for (const source of sources) {
    const hook = ownValue<UserConfig<Theme>["configResolved"]>(source, "configResolved");
    if (hook == null) continue;
    hasConfigResolvedHooks = true;
    await hook(resolved);
  }

  // `configResolved` is explicitly allowed to modify the resolved config. Rules
  // have derived lookup tables, so refresh them after all hooks have run and clone
  // the final entries to keep hook-owned tuples/meta isolated from internal indexes.
  if (hasConfigResolvedHooks) {
    refreshRuleIndex(resolved);
  }

  return resolved;
}

/**
 * Merge multiple configs into one, later ones have higher priority
 */
function snapshotEnumerableObject<T extends object>(source: T): T {
  const snapshot = {} as T;
  for (const key of Reflect.ownKeys(source)) {
    const descriptor = Object.getOwnPropertyDescriptor(source, key);
    if (!descriptor?.enumerable) continue;
    Object.defineProperty(snapshot, key, {
      configurable: true,
      enumerable: true,
      value: Reflect.get(source, key),
      writable: true,
    });
  }
  return snapshot;
}

function snapshotOwnValue<T>(source: object, snapshot: object, key: PropertyKey): T | undefined {
  return Object.hasOwn(snapshot, key) ? (Reflect.get(snapshot, key) as T) : ownValue<T>(source, key);
}

function defineOwnValue(target: object, key: PropertyKey, value: unknown): void {
  Object.defineProperty(target, key, { configurable: true, enumerable: true, value, writable: true });
}

function normalizeMergeAutocomplete(autocomplete: NonNullable<UserConfig["autocomplete"]>): NonNullable<UserConfig["autocomplete"]> {
  const normalized = snapshotEnumerableObject(autocomplete);
  if (Object.hasOwn(autocomplete, "templates")) {
    const templates = snapshotOwnValue<NonNullable<UserConfig["autocomplete"]>["templates"]>(autocomplete, normalized, "templates");
    if (templates === undefined) delete normalized.templates;
    else defineOwnValue(normalized, "templates", toArray(templates));
  }
  if (Object.hasOwn(autocomplete, "extractors")) {
    const extractors = snapshotOwnValue<NonNullable<UserConfig["autocomplete"]>["extractors"]>(autocomplete, normalized, "extractors");
    if (extractors === undefined) delete normalized.extractors;
    else defineOwnValue(normalized, "extractors", toArray(extractors));
  }
  if (Object.hasOwn(autocomplete, "shorthands")) {
    const shorthands = snapshotOwnValue<NonNullable<UserConfig["autocomplete"]>["shorthands"]>(autocomplete, normalized, "shorthands");
    if (shorthands === undefined) delete normalized.shorthands;
    else defineOwnValue(normalized, "shorthands", shorthands);
  }
  return normalized;
}

function mergeAutocompleteOptions(earlier: NonNullable<UserConfig["autocomplete"]> = {}, later: NonNullable<UserConfig["autocomplete"]> = {}): NonNullable<UserConfig["autocomplete"]> {
  const earlierShorthands = ownValue<NonNullable<UserConfig["autocomplete"]>["shorthands"]>(earlier, "shorthands");
  const laterShorthands = ownValue<NonNullable<UserConfig["autocomplete"]>["shorthands"]>(later, "shorthands");
  const earlierLists = { ...earlier };
  const laterLists = { ...later };
  delete earlierLists.shorthands;
  delete laterLists.shorthands;
  const merged = mergeDeep<NonNullable<UserConfig["autocomplete"]>>(earlierLists, laterLists, true);
  if (earlierShorthands !== undefined || laterShorthands !== undefined) {
    Object.defineProperty(merged, "shorthands", {
      configurable: true,
      enumerable: true,
      value: { ...(earlierShorthands ?? {}), ...(laterShorthands ?? {}) },
      writable: true,
    });
  }
  return merged;
}

function normalizeMergeCli(cli: NonNullable<UserConfig["cli"]>): NonNullable<UserConfig["cli"]> {
  const normalized = snapshotEnumerableObject(cli);
  if (Object.hasOwn(cli, "entry")) {
    const entry = snapshotOwnValue<NonNullable<UserConfig["cli"]>["entry"]>(cli, normalized, "entry");
    if (entry === undefined) delete normalized.entry;
    else defineOwnValue(normalized, "entry", toArray(entry));
  }
  return normalized;
}

export function mergeConfigs<Theme extends object = object>(configs: UserConfig<Theme>[]): UserConfig<Theme> {
  const maybeArrays = ["shortcuts", "preprocess", "postprocess", "extendTheme", "separators"];
  const config = toArray(configs)
    .map((config) =>
      Object.entries(config).reduce<UserConfig<Theme>>((acc, [key, value]) => {
        if (value === undefined) return acc;
        const normalized = key === "autocomplete" && value ? normalizeMergeAutocomplete(value) : key === "cli" && value ? normalizeMergeCli(value) : maybeArrays.includes(key) ? toArray(value) : value;
        return { ...acc, [key]: normalized };
      }, {}),
    )
    .reduce<UserConfig<Theme>>((earlier, later) => {
      const autocompleteA = ownValue<NonNullable<UserConfig<Theme>["autocomplete"]>>(earlier, "autocomplete");
      const autocompleteB = ownValue<NonNullable<UserConfig<Theme>["autocomplete"]>>(later, "autocomplete");
      const contentA = ownValue<NonNullable<UserConfig<Theme>["content"]>>(earlier, "content");
      const contentB = ownValue<NonNullable<UserConfig<Theme>["content"]>>(later, "content");
      const extractorDefaultA = ownValue<UserConfig<Theme>["extractorDefault"]>(earlier, "extractorDefault");
      const extractorDefaultB = ownValue<UserConfig<Theme>["extractorDefault"]>(later, "extractorDefault");
      const themeA = ownValue<Theme>(earlier, "theme");
      const themeB = ownValue<Theme>(later, "theme");
      const a = { ...earlier };
      const b = { ...later };
      delete a.autocomplete;
      delete a.content;
      delete a.extractorDefault;
      delete a.theme;
      delete b.autocomplete;
      delete b.content;
      delete b.extractorDefault;
      delete b.theme;
      const c = mergeDeep<UserConfig<Theme>>(a, b, true);

      if (autocompleteA || autocompleteB) {
        Object.defineProperty(c, "autocomplete", { configurable: true, enumerable: true, value: mergeAutocompleteOptions(autocompleteA, autocompleteB), writable: true });
      }

      if (themeA || themeB) {
        Object.defineProperty(c, "theme", { configurable: true, enumerable: true, value: mergeThemes([themeA, themeB]), writable: true });
      }

      if (contentA || contentB) {
        Object.defineProperty(c, "content", { configurable: true, enumerable: true, value: mergeContentOptions([contentA || {}, contentB || {}]), writable: true });
      }

      if (extractorDefaultA !== undefined || extractorDefaultB !== undefined) {
        defineOwnValue(c, "extractorDefault", extractorDefaultB === undefined ? extractorDefaultA : extractorDefaultB);
      }

      return c;
    }, {});
  return config;
}

function mergeThemes<Theme extends object = object>(themes: (Theme | undefined)[]): Theme {
  return themes.reduce<Theme>((merged, theme) => {
    if (!theme) return merged;
    const next = clone(theme);
    if (!isObject(next)) return next;
    if (!isObject(merged)) {
      if (!Reflect.ownKeys(next).some((key) => Object.getOwnPropertyDescriptor(next, key)?.enumerable)) return merged;
      if (Object.hasOwn(next, RESET_KEY) && Reflect.get(next, RESET_KEY)) return mergeDeep({} as Theme, next);
      throw new TypeError("[Teacss] cannot safely merge a plain theme into a non-plain theme; use extendTheme for a class-aware merge or $reset to replace it.");
    }
    return mergeDeep(merged, next);
  }, {} as Theme);
}

function mergeAutocompleteShorthands(shorthands: Record<string, string | string[]>[]) {
  return shorthands.reduce<Record<string, string>>((a, b) => {
    const rs: Record<string, string> = Object.create(null);
    for (const key of Object.keys(b)) {
      const value = b[key];
      if (Array.isArray(value)) {
        const alternatives = toArray(value);
        rs[key] = alternatives.length === 1 ? (alternatives[0] ?? "") : `(${alternatives.join("|")})`;
      } else rs[key] = value;
    }
    return {
      ...a,
      ...rs,
    };
  }, {});
}

function mergeFilterPatterns(...filterPatterns: FilterPattern[]): Array<string | RegExp> {
  return filterPatterns.flatMap((pattern) => toArray(flattenFilterPattern(pattern)));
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
