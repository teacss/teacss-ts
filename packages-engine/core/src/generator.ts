import { version } from "../package.json";
import { addBoundedSetValue, BoundedMap, BoundedSet, MAX_RUNTIME_CACHE_ENTRIES, setBoundedMapValue } from "./bounded-cache";
import { isConditionVariantHandler, mergeConditionVariantHandlers } from "./condition-variant-metadata";
import { resolveConfig } from "./config";
import { LAYER_PREFLIGHTS, LAYER_UTILITIES } from "./constants";
import { buildDynamicIndex, type DynamicRuleIndex } from "./dynamic-index";
import { splitClassTokens } from "./literal";
import type {
  BlocklistMeta,
  BlocklistValue,
  ControlSymbols,
  ControlSymbolsEntry,
  CSSEntries,
  CSSEntriesInput,
  CSSObject,
  CSSValueInput,
  DynamicExpansionMatcher,
  ExpansionInlineValue,
  ExpansionValue,
  ExtendedTokenInfo,
  ExtractorContext,
  GenerateOptions,
  GenerateResult,
  ParsedUtil,
  PreflightContext,
  PreparedRule,
  RawUtil,
  ResolvedConfig,
  Rule,
  RuleContext,
  RuleMeta,
  SafeListContext,
  Shortcut,
  StringifiedUtil,
  UserConfig,
  UserConfigDefaults,
  UtilObject,
  Variant,
  VariantContext,
  VariantHandler,
  VariantHandlerContext,
  VariantMatchedResult,
} from "./types";
import { BetterMap, CountableSet, e, entriesToCss, expandVariantGroup, isCountableSet, isRawUtil, isString, isThenable, noop, normalizeCSSEntries, normalizeCSSValues, notNull, TwoKeyMap, toArray, uniq, VirtualKey, warnOnce } from "./utils";
import { createNanoEvents } from "./utils/events";

export const symbols: ControlSymbols = {
  shortcutsNoMerge: "$$symbol-shortcut-no-merge" as unknown as ControlSymbols["shortcutsNoMerge"],
  noMerge: "$$symbol-no-merge" as unknown as ControlSymbols["noMerge"],
  noScope: "$$symbol-no-scope" as unknown as ControlSymbols["noScope"],
  variants: "$$symbol-variants" as unknown as ControlSymbols["variants"],
  parent: "$$symbol-parent" as unknown as ControlSymbols["parent"],
  selector: "$$symbol-selector" as unknown as ControlSymbols["selector"],
  layer: "$$symbol-layer" as unknown as ControlSymbols["layer"],
  sort: "$$symbol-sort" as unknown as ControlSymbols["sort"],
  body: "$$symbol-body" as unknown as ControlSymbols["body"],
};

type ExpansionEntry<Theme extends object = object> = Shortcut<Theme>;

export interface PreparedGeneratorConfig<Theme extends object = object> {
  readonly config: ResolvedConfig<Theme>;
  readonly defaults: UserConfigDefaults<Theme>;
  /** Isolated generator for validating work against `config` before commit. */
  readonly generator: TeacssGenerator<Theme>;
  readonly userConfig: UserConfig<Theme>;
  readonly version: number;
}

/**
 * Numeric sort key for a width media query, so at-rule blocks cascade mobile-first
 * regardless of unit/digit count: `min-width` ascending (larger overrides), `max-width`
 * descending (smaller, more specific, last). `rem`/`em` normalized to px-equivalent.
 * Returns `null` for anything that isn't a width media query, so non-media parents
 * keep their existing (lexicographic) ordering.
 */
function mediaWidthSortKey(parent: string): number | null {
  const min = parent.match(/\(min-width:\s*([\d.]+)(px|rem|em)?\s*\)/);
  if (min) return mediaLengthToPx(min[1], min[2]);
  const max = parent.match(/\(max-width:\s*([\d.]+)(px|rem|em)?\s*\)/);
  if (max) return -mediaLengthToPx(max[1], max[2]);
  return null;
}
function mediaLengthToPx(value: string, unit?: string): number {
  const n = Number.parseFloat(value);
  return unit === "rem" || unit === "em" ? n * 16 : n;
}

function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function comparePresentCodeUnits(left: string | undefined, right: string | undefined): number {
  return compareCodeUnits(left ?? "", right ?? "");
}

function copyCountableSet<T>(input: CountableSet<T>): CountableSet<T> {
  const copied = new CountableSet<T>();
  for (const key of input) copied.setCount(key, input.getCount(key));
  return copied;
}

function* positiveTokenPayloads<Theme extends object>(tokens: readonly string[], payloads: readonly (StringifiedUtil<Theme>[] | null | undefined)[]): IterableIterator<readonly [string, StringifiedUtil<Theme>[]]> {
  for (let index = 0; index < tokens.length; index++) {
    const payload = payloads[index];
    if (payload != null) yield [tokens[index], payload];
  }
}

function validateTokenConcurrency(concurrency: number | undefined) {
  if (concurrency !== undefined && (!Number.isSafeInteger(concurrency) || concurrency < 1)) {
    throw new RangeError("tokenConcurrency must be a positive integer");
  }
}

async function mapWithConcurrency<Input, Output>(values: readonly Input[], concurrency: number | undefined, transform: (value: Input) => Promise<Output>): Promise<Output[]> {
  if (concurrency === undefined || concurrency >= values.length) return await Promise.all(values.map(transform));

  const results = new Array<Output>(values.length);
  let nextIndex = 0;
  let stopped = false;
  const workers = Array.from({ length: Math.min(concurrency, values.length) }, async () => {
    while (!stopped && nextIndex < values.length) {
      const index = nextIndex++;
      try {
        results[index] = await transform(values[index]);
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  });
  await Promise.all(workers);
  return results;
}

function normalizedSelector(selector: string | undefined, raw: string) {
  return selector?.replaceAll(toEscapedSelector(raw), "&");
}

function sameStringifiedUtils<Theme extends object>(left: readonly StringifiedUtil<Theme>[], leftRaw: string, right: readonly StringifiedUtil<Theme>[], rightRaw: string) {
  return (
    left.length === right.length &&
    left.every((item, index) => {
      const other = right[index];
      return item[2] === other[2] && normalizedSelector(item[1], leftRaw) === normalizedSelector(other[1], rightRaw) && item[3] === other[3] && item[4]?.layer === other[4]?.layer && item[4]?.sort === other[4]?.sort && item[6] === other[6];
    })
  );
}

function isShortcutNoMergeEntry(entry: CSSEntries[number]): boolean {
  return (entry as unknown as ControlSymbolsEntry)[0] === symbols.shortcutsNoMerge;
}

function lastShortcutNoMergeValue(entries: CSSEntries): unknown {
  for (let index = entries.length - 1; index >= 0; index--) {
    const entry = entries[index];
    if (isShortcutNoMergeEntry(entry)) return (entry as unknown as ControlSymbolsEntry)[1];
  }
}

function mergeShortcutVariantHandlers(innerHandlers: VariantHandler[], outerHandlers: VariantHandler[]): VariantHandler[] {
  const combined = [...innerHandlers, ...outerHandlers];
  const conditionHandlers: VariantHandler[] = [];
  for (let index = outerHandlers.length - 1; index >= 0; index--) {
    if (isConditionVariantHandler(outerHandlers[index])) conditionHandlers.push(outerHandlers[index]);
  }
  // Recursive expansions accumulate handlers from the leaf outward. Fold the
  // structured condition roles in the opposite, semantic outer-to-inner order.
  for (let index = innerHandlers.length - 1; index >= 0; index--) {
    if (isConditionVariantHandler(innerHandlers[index])) conditionHandlers.push(innerHandlers[index]);
  }
  if (conditionHandlers.length < 2) return combined;

  let mergedCondition = conditionHandlers[0];
  for (let index = 1; index < conditionHandlers.length; index++) {
    mergedCondition = mergeConditionVariantHandlers(mergedCondition, conditionHandlers[index]) ?? mergedCondition;
  }

  const result: VariantHandler[] = [];
  let insertedCondition = false;
  for (const handler of combined) {
    if (!isConditionVariantHandler(handler)) {
      result.push(handler);
    } else if (!insertedCondition) {
      result.push(mergedCondition);
      insertedCondition = true;
    }
  }
  return result;
}

function mergeIdenticalRuleBodies(ascendingRules: PreparedRule[]): void {
  const targetsWithSelectors = new Map<string, PreparedRule>();
  const targetsWithoutSelectors = new Map<string, PreparedRule>();
  let writeIndex = 0;

  for (const current of ascendingRules) {
    const [selectorSortPair, body, noMerge] = current;
    if (noMerge) {
      ascendingRules[writeIndex++] = current;
      continue;
    }

    const hasSelectors = selectorSortPair.length > 0;
    const targets = hasSelectors ? targetsWithSelectors : targetsWithoutSelectors;
    const target = targets.get(body);
    if (!target) {
      targets.set(body, current);
      ascendingRules[writeIndex++] = current;
      continue;
    }

    if (hasSelectors) target[0].push(...selectorSortPair);
  }
  ascendingRules.length = writeIndex;
}

/**
 * Order two parent (at-rule) selectors for the emitted sheet: an explicit
 * `parentOrders` delta wins; otherwise width media queries cascade numerically
 * (`min-width` ascending, `max-width` descending, via {@link mediaWidthSortKey}),
 * and everything else falls back to lexicographic order.
 */
function compareParents(parentOrders: Map<string, number>, a: string, b: string): number {
  const explicit = (parentOrders.get(a) ?? 0) - (parentOrders.get(b) ?? 0);
  if (explicit) return explicit;
  const ka = mediaWidthSortKey(a);
  const kb = mediaWidthSortKey(b);
  if (ka != null && kb != null && ka !== kb) return ka - kb;
  return compareCodeUnits(a, b);
}

interface GenerateResultOptions<Theme extends object, Matched> {
  config: ResolvedConfig<Theme>;
  layerSet: Set<string>;
  matched: Matched;
  minify: boolean;
  parentOrders: Map<string, number>;
  preflights: boolean;
  preflightsMap: Record<string, string>;
  scope: string | undefined;
  sheet: Map<string, StringifiedUtil<Theme>[]>;
}

function createGenerateResult<Theme extends object, Matched>({ config, layerSet, matched, minify, parentOrders, preflights, preflightsMap, scope, sheet }: GenerateResultOptions<Theme, Matched>): GenerateResult<Matched> {
  const nl = minify ? "" : "\n";
  const layerOrder = (layer: string) => (Object.hasOwn(config.layers, layer) ? (config.layers[layer] ?? 0) : 0);
  const sortLayers = (layers: string[]) => config.sortLayers(layers.sort((a, b) => layerOrder(a) - layerOrder(b) || compareCodeUnits(a, b)));
  const layers = sortLayers(Array.from(layerSet));
  const layerCache: Record<string, string> = Object.create(null);
  const singleSheetLayer = layerSet.size === 1 ? layerSet.values().next().value : undefined;
  let singleLayerSheet: [string, StringifiedUtil<Theme>[]][] | undefined;
  let sheetByLayer: Map<string, [string, StringifiedUtil<Theme>[]][]> | undefined;
  const outputCssLayers = config.outputToCssLayers;
  const getLayerAlias = (layer: string) => {
    let alias: string | undefined | null = layer;
    if (typeof outputCssLayers === "object") alias = outputCssLayers.cssLayerName?.(layer);
    return alias === null ? null : (alias ?? layer);
  };

  const getSheetByLayer = () => {
    if (sheetByLayer) return sheetByLayer;

    const indexed = new Map<string, [string, StringifiedUtil<Theme>[]][]>();
    const sortedSheet = Array.from(sheet).sort((a, b) => compareParents(parentOrders, a[0] || "", b[0] || ""));
    for (const [parent, items] of sortedSheet) {
      for (const item of items) {
        const layer = item[4]?.layer || LAYER_UTILITIES;
        const parents = indexed.get(layer);
        const latest = parents?.[parents.length - 1];
        if (latest?.[0] === parent) latest[1].push(item);
        else if (parents) parents.push([parent, [item]]);
        else indexed.set(layer, [[parent, [item]]]);
      }
    }
    sheet.clear();
    sheetByLayer = indexed;
    return indexed;
  };

  const getLayerSheet = (layer: string) => {
    if (singleSheetLayer === undefined) return getSheetByLayer().get(layer) || [];
    if (layer !== singleSheetLayer) return [];
    if (singleLayerSheet) return singleLayerSheet;

    const sorted = Array.from(sheet).sort((a, b) => compareParents(parentOrders, a[0] || "", b[0] || ""));
    sheet.clear();
    singleLayerSheet = sorted;
    return sorted;
  };

  const getLayer = (layer: string = LAYER_UTILITIES) => {
    if (Object.hasOwn(layerCache, layer)) return layerCache[layer];

    let css = getLayerSheet(layer)
      .map(([parent, items]) => {
        const sorted: PreparedRule[] = items
          .sort((a, b) => {
            return (
              a[0] - b[0] || // rule index
              (a[4]?.sort || 0) - (b[4]?.sort || 0) || // sort context
              comparePresentCodeUnits(a[5]?.currentSelector, b[5]?.currentSelector) || // shortcuts
              comparePresentCodeUnits(a[1], b[1]) || // selector
              comparePresentCodeUnits(a[2], b[2]) || // body
              0
            );
          })
          .map(([, selector, body, , meta, , variantNoMerge]) => {
            const scopedSelector = selector && !meta?.noScope ? applyScope(selector, scope) : selector;
            const selectorSortPair: [string, number][] = scopedSelector == null ? [] : [[scopedSelector, meta?.sort ?? 0]];
            return [selectorSortPair, body, !!(variantNoMerge ?? meta?.noMerge)];
          });
        if (!sorted.length) return undefined;
        if (config.mergeSelectors) mergeIdenticalRuleBodies(sorted);
        const ruleLines: string[] = [];
        for (let index = sorted.length - 1; index >= 0; index--) {
          const [selectorSortPair, body] = sorted[index];
          let selectorText = selectorSortPair.length === 1 ? selectorSortPair[0][0] : "";
          if (selectorSortPair.length > 1) {
            selectorSortPair.sort((a, b) => a[1] - b[1] || comparePresentCodeUnits(a[0], b[0]));
            const seen = new Set<string>();
            const selectors: string[] = [];
            for (const [selector] of selectorSortPair) {
              if (!selector || seen.has(selector)) continue;
              seen.add(selector);
              selectors.push(selector);
            }
            selectorText = selectors.join(`,${nl}`);
          }
          const line = selectorText ? `${selectorText}{${body}}` : body;
          if (line) ruleLines.push(line);
        }

        const rules = Array.from(new Set(ruleLines)).reverse().join(nl);
        if (!parent) return rules;

        const parents = parent.split(" $$ ");
        return `${parents.join("{")}{${nl}${rules}${nl}${"}".repeat(parents.length)}`;
      })
      .filter(Boolean)
      .join(nl);

    if (preflights) css = [preflightsMap[layer], css].filter(Boolean).join(nl);

    let alias;
    if (outputCssLayers && css) {
      alias = getLayerAlias(layer);
      if (alias !== null) css = `@layer ${alias}{${nl}${css}${nl}}`;
    }

    const layerMark = minify ? "" : `/* layer: ${layer}${alias && alias !== layer ? `, alias: ${alias}` : ""} */${nl}`;
    return (layerCache[layer] = css ? layerMark + css : "");
  };

  const getLayers = (includes = layers, excludes?: string[]) => {
    const selectedLayers = includes.filter((layer) => !excludes?.includes(layer));
    const css = selectedLayers.map(getLayer).filter(Boolean);

    if (outputCssLayers) {
      let layerNames = selectedLayers;
      if (typeof outputCssLayers === "object" && outputCssLayers.allLayers) layerNames = sortLayers(Object.keys(config.layers));
      const cssLayerNames = uniq(layerNames.map(getLayerAlias).filter(notNull));
      if (cssLayerNames.length > 0) css.unshift(`@layer ${cssLayerNames.join(", ")};`);
    }
    return css.join(nl);
  };

  const setLayer = async (layer: string, callback: (content: string) => Promise<string>) => {
    const content = await callback(getLayer(layer));
    layerCache[layer] = content;
    return content;
  };

  return {
    get css() {
      return getLayers();
    },
    layers,
    matched,
    getLayers,
    getLayer,
    setLayer,
  };
}

class TeacssGeneratorInternal<Theme extends object = object> {
  public readonly version = version;
  public readonly events = createNanoEvents<{
    config: (config: ResolvedConfig<Theme>) => void;
  }>();

  public config: ResolvedConfig<Theme> = undefined!;
  public cache: Map<string, StringifiedUtil<Theme>[] | null> = new BoundedMap(MAX_RUNTIME_CACHE_ENTRIES, undefined, true);
  public blocked: Set<string> = new BoundedSet(MAX_RUNTIME_CACHE_ENTRIES, undefined, true);
  public parentOrders = new Map<string, number>();
  public activatedRules = new Set<Rule<Theme>>();

  /** Property-prefix dispatch index for `config.rulesDynamic`, rebuilt when the config changes. */
  private _dynamicIndex?: DynamicRuleIndex<Theme> & { config: ResolvedConfig<Theme> };
  private _contextConfigs = new WeakMap<RuleContext<Theme>, ResolvedConfig<Theme>>();
  private _configVersion = 0;
  private _collectionGeneration = 0;
  private _preparedConfigs = new WeakSet<PreparedGeneratorConfig<Theme>>();

  private dispatchConfig(config: ResolvedConfig<Theme>) {
    const registered = Object.hasOwn(this.events.events, "config") ? this.events.events.config : undefined;
    const listeners = Array.isArray(registered) ? [...registered] : [];
    const errors: unknown[] = [];
    for (const listener of listeners) {
      try {
        listener(config);
      } catch (error) {
        errors.push(error);
      }
    }
    if (!errors.length) return;
    console.error("[@teacss/core] Configuration observer failed:", new AggregateError(errors, "Configuration observers failed"));
  }

  private getDynamicIndex(config: ResolvedConfig<Theme>) {
    if (this._dynamicIndex?.config !== config) {
      this._dynamicIndex = { config, ...buildDynamicIndex(config.rulesDynamic) };
    }
    return this._dynamicIndex;
  }

  protected constructor(
    public userConfig: UserConfig<Theme> = {},
    public defaults: UserConfigDefaults<Theme> = {},
  ) {}

  static async create<Theme extends object = object>(userConfig: UserConfig<Theme> = {}, defaults: UserConfigDefaults<Theme> = {}): Promise<TeacssGeneratorInternal<Theme>> {
    const tea = new TeacssGeneratorInternal(userConfig, defaults);
    tea.config = await resolveConfig(tea.userConfig, tea.defaults);
    tea.events.emit("config", tea.config);
    return tea;
  }

  async setConfig(userConfig?: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<void> {
    // No-op on a falsy config (HMR/reload convenience): keep the current config
    // rather than resetting to an empty one.
    if (!userConfig) return;

    const prepared = await this.prepareConfig(userConfig, defaults);
    this.commitConfig(prepared);
  }

  /** Resolve a candidate configuration without mutating this live generator. */
  async prepareConfig(userConfig: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<PreparedGeneratorConfig<Theme>> {
    const version = ++this._configVersion;
    const nextDefaults = defaults ?? this.defaults;
    const config = await resolveConfig(userConfig, nextDefaults);
    const candidate = new TeacssGeneratorInternal(userConfig, nextDefaults);
    candidate.config = config;
    const prepared: PreparedGeneratorConfig<Theme> = Object.freeze({
      config,
      defaults: nextDefaults,
      generator: candidate as TeacssGenerator<Theme>,
      userConfig,
      version,
    });
    this._preparedConfigs.add(prepared);
    return prepared;
  }

  /** Commit a prepared configuration if no newer configuration request superseded it. */
  commitConfig(prepared: PreparedGeneratorConfig<Theme>): boolean {
    if (!this._preparedConfigs.delete(prepared) || prepared.version !== this._configVersion || prepared.generator.config !== prepared.config) return false;

    this.defaults = prepared.defaults;
    this.userConfig = prepared.userConfig;
    this.blocked.clear();
    this.parentOrders.clear();
    this.activatedRules.clear();
    this.cache.clear();
    this.config = prepared.config;
    this.dispatchConfig(this.config);
    return true;
  }

  applyExtractors(code: string, id?: string, extracted?: Set<string>): Promise<Set<string>>;
  applyExtractors(code: string, id?: string, extracted?: CountableSet<string>): Promise<CountableSet<string>>;
  async applyExtractors(code: string, id?: string, extracted: Set<string> | CountableSet<string> = new Set<string>()): Promise<Set<string> | CountableSet<string>> {
    return await this.applyExtractorsForConfig(this.config, code, id, extracted);
  }

  private async applyExtractorsForConfig(config: ResolvedConfig<Theme>, code: string, id: string | undefined, extracted: Set<string> | CountableSet<string>): Promise<Set<string> | CountableSet<string>> {
    const context: ExtractorContext = {
      original: code,
      code,
      id,
      extracted,
      envMode: config.envMode,
    };

    for (const extractor of config.extractors) {
      const result = await extractor.extract?.(context);

      if (!result || result === extracted) continue;

      if (isCountableSet(result) && isCountableSet(extracted)) {
        for (const token of result) extracted.setCount(token, extracted.getCount(token) + result.getCount(token));
      } else {
        for (const token of result) extracted.add(token);
      }
    }

    return extracted;
  }

  private makeContextForConfig(raw: string, applied: VariantMatchedResult<Theme>, config: ResolvedConfig<Theme>): RuleContext<Theme> {
    const context: RuleContext<Theme> = {
      rawSelector: raw,
      currentSelector: applied[1],
      theme: config.theme,
      generator: this,
      symbols,
      variantHandlers: applied[2],
      constructCSS: (...args) => this.constructCustomCSS(context, ...args),
      variantMatch: applied,
    };
    this._contextConfigs.set(context, config);
    return context;
  }

  makeContext(raw: string, applied: VariantMatchedResult<Theme>): RuleContext<Theme> {
    return this.makeContextForConfig(raw, applied, this.config);
  }

  private getContextConfig(context?: Readonly<RuleContext<Theme>>): ResolvedConfig<Theme> {
    return (context && this._contextConfigs.get(context as RuleContext<Theme>)) || this.config;
  }

  async parseToken(raw: string, alias?: string): Promise<StringifiedUtil<Theme>[] | undefined | null> {
    if (this.blocked.has(raw)) {
      addBoundedSetValue(this.blocked, raw);
      return;
    }

    const cacheKey = `${raw}${alias ? ` ${alias}` : ""}`;

    // use caches if possible
    const cached = this.cache.get(cacheKey);
    if (cached !== undefined || this.cache.has(cacheKey)) {
      setBoundedMapValue(this.cache, cacheKey, cached);
      return cached;
    }

    const config = this.config;
    const source = raw;
    const current = config.preprocess.reduce((acc, p) => p(acc) ?? acc, source);

    if (this.isBlocked(current)) {
      addBoundedSetValue(this.blocked, raw);
      setBoundedMapValue(this.cache, cacheKey, null);
      return;
    }

    const variantResults = await this.matchVariantsForConfig(source, current, config);
    if (this.config !== config) return this.parseToken(raw, alias);

    if (variantResults.every((i) => !i || this.isBlocked(i[1]))) {
      addBoundedSetValue(this.blocked, raw);
      setBoundedMapValue(this.cache, cacheKey, null);
      return;
    }

    const handleVariantResult = async (matched: VariantMatchedResult<Theme>) => {
      const context = this.makeContextForConfig(source, [alias || matched[0], matched[1], matched[2], matched[3]], config);

      if (config.details) context.variants = [...matched[3]];

      const expandedShortcut = await this.expandMatchedShortcut(context);
      const utils = expandedShortcut ? await this.stringifyShortcuts(context.variantMatch, context, expandedShortcut[0], expandedShortcut[1]) : (await this.parseUtil(context.variantMatch, context))?.flatMap((i) => this.stringifyUtil(i, context)).filter(notNull);

      return utils;
    };

    const result = variantResults.length === 1 ? ((await handleVariantResult(variantResults[0])) ?? []) : (await Promise.all(variantResults.map((i) => handleVariantResult(i)))).flat().filter((x) => !!x);
    if (this.config !== config) return this.parseToken(raw, alias);
    if (result?.length) {
      setBoundedMapValue(this.cache, cacheKey, result);
      return result;
    }

    // set null cache for unmatched result
    setBoundedMapValue(this.cache, cacheKey, null);
  }

  /**
   * Returns cached token names that currently emit the same declaration bodies as
   * `raw`. Tooling uses this after generation has populated the parse cache, so
   * references can include aliases without reading the cache's tuple shape.
   */
  getCachedEquivalentTokens(raw: string): string[] {
    const target = this.cache.get(raw);
    if (!target) return [raw];

    const names = new Set<string>([raw]);
    for (const [name, utils] of this.cache.entries()) {
      if (utils && !name.endsWith(" -") && sameStringifiedUtils(utils, name, target, raw)) names.add(name);
    }
    return [...names];
  }

  generate(input: string | Set<string> | CountableSet<string> | string[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>>;
  generate(input: string | Set<string> | CountableSet<string> | string[], options?: GenerateOptions<true>): Promise<GenerateResult<Map<string, ExtendedTokenInfo<Theme>>>>;
  async generate(input: string | Set<string> | CountableSet<string> | string[], options: GenerateOptions<boolean> = {}): Promise<GenerateResult<unknown>> {
    const config = this.config;
    const collectionGeneration = isString(input) ? undefined : ++this._collectionGeneration;
    const generationCache = collectionGeneration === undefined || !(this.cache instanceof BoundedMap) ? undefined : this.cache;
    const cacheRevision = generationCache?.revision;
    const retry = () => (options.extendedInfo ? this.generate(input, options as GenerateOptions<true>) : this.generate(input, options as GenerateOptions<false>));
    const { id, scope, preflights = true, safelist = true, minify = false, extendedInfo = false, tokenConcurrency } = options;
    validateTokenConcurrency(tokenConcurrency);

    const tokens: Set<string> | CountableSet<string> = isString(input) ? await this.applyExtractors(input, id, extendedInfo ? new CountableSet<string>() : new Set<string>()) : Array.isArray(input) ? new Set<string>(input) : isCountableSet(input) ? copyCountableSet(input) : new Set(input);
    if (this.config !== config) return retry();

    if (safelist) {
      const safelistContext: SafeListContext<Theme> = {
        generator: this,
        theme: config.theme,
      };

      config.safelist
        .flatMap((s) => (typeof s === "function" ? s(safelistContext) : s))
        .forEach((s) => {
          // We don't want to increment count if token is already in the set
          const trimmedS = s.trim();
          if (trimmedS && !tokens.has(trimmedS)) tokens.add(trimmedS);
        });
    }

    const nl = minify ? "" : "\n";

    const layerSet = new Set<string>([LAYER_UTILITIES]);
    const matched = extendedInfo ? new Map<string, ExtendedTokenInfo<Theme>>() : new Set<string>();

    const sheet = new Map<string, StringifiedUtil<Theme>[]>();
    let preflightsMap: Record<string, string> = {};

    const tokenValues = Array.from(tokens);
    const tokenPayloads = await mapWithConcurrency(tokenValues, tokenConcurrency, (raw) => this.parseToken(raw));
    if (this.config !== config) return retry();
    let positivePayloadCount = 0;
    let retainedKeysUnchanged = generationCache !== undefined;

    // Token handlers may resolve in any order. Commit their results in input
    // order so matched iteration and the preflight context stay deterministic.
    for (let index = 0; index < tokenValues.length; index++) {
      const raw = tokenValues[index];
      const payload = tokenPayloads[index];
      if (payload == null) continue;
      positivePayloadCount++;
      if (retainedKeysUnchanged && !generationCache!.isRetained(raw)) retainedKeysUnchanged = false;

      if (matched instanceof Map) {
        matched.set(raw, {
          data: payload,
          count: isCountableSet(tokens) ? tokens.getCount(raw) : -1,
        });
      } else {
        matched.add(raw);
      }

      for (const item of payload) {
        const parent = item[3] || "";
        const layer = item[4]?.layer;
        if (!sheet.has(parent)) sheet.set(parent, []);
        sheet.get(parent)!.push(item);
        if (layer) layerSet.add(layer);
      }
    }

    // Keep the outer await as a final checkpoint before accepting this config.
    // Synchronous materialization can schedule a config commit in a microtask.
    await (async () => {
      if (!preflights) return;

      const preflightContext: PreflightContext<Theme> = {
        generator: this,
        generated: Array.from(sheet.values()).flat(),
        theme: config.theme,
      };

      const preflightLayerSet = new Set<string>();
      const preflightsByLayer = new Map<string, typeof config.preflights>();
      for (const preflight of config.preflights) {
        const configuredLayer = preflight.layer;
        // Registration defaults only `undefined`, while CSS routing historically
        // treats an empty layer as the default. Keep both identities unchanged.
        const declaredLayer = configuredLayer === undefined ? LAYER_PREFLIGHTS : configuredLayer;
        layerSet.add(declaredLayer);
        preflightLayerSet.add(declaredLayer);

        const effectiveLayer = configuredLayer || LAYER_PREFLIGHTS;
        const grouped = preflightsByLayer.get(effectiveLayer);
        if (grouped) grouped.push(preflight);
        else preflightsByLayer.set(effectiveLayer, [preflight]);
      }

      preflightsMap = Object.fromEntries(
        await Promise.all(
          Array.from(preflightLayerSet).map(async (layer) => {
            const preflights = await Promise.all((preflightsByLayer.get(layer) || []).map(async (i) => await i.getCSS(preflightContext)));
            const css = preflights.filter(Boolean).join(nl);
            return [layer, css];
          }),
        ),
      );
    })();
    if (this.config !== config) return retry();

    if (generationCache && cacheRevision !== undefined && this.cache === generationCache && collectionGeneration === this._collectionGeneration) {
      if (!retainedKeysUnchanged || positivePayloadCount !== generationCache.retainedSize) {
        generationCache.replaceRetained(positiveTokenPayloads(tokenValues, tokenPayloads), cacheRevision);
      }
    }

    return createGenerateResult({ config, layerSet, matched, minify, parentOrders: new Map(this.parentOrders), preflights, preflightsMap, scope, sheet });
  }

  async matchVariants(raw: string, current?: string): Promise<readonly VariantMatchedResult<Theme>[]> {
    return this.matchVariantsForConfig(raw, current, this.config);
  }

  private async matchVariantsForConfig(raw: string, current: string | undefined, config: ResolvedConfig<Theme>): Promise<readonly VariantMatchedResult<Theme>[]> {
    const context: VariantContext<Theme> = {
      rawSelector: raw,
      theme: config.theme,
      generator: this,
    };

    const match = async (result: VariantMatchedResult<Theme>): Promise<VariantMatchedResult<Theme>[]> => {
      let applied = true;
      const [, , handlers, variants] = result;
      while (applied) {
        applied = false;
        const processed = result[1];
        for (const v of config.variants) {
          if (!v.multiPass && variants.has(v)) continue;
          // Sync fast path: only await variants that actually return a thenable.
          const matched = v.match(processed, context);
          let handler = isThenable(matched) ? await matched : matched;
          if (!handler) continue;
          if (isString(handler)) {
            if (handler === processed) continue;
            handler = { matcher: handler };
          }

          // If variant return an array of handlers,
          // we clone the matched result and branch the matching items
          if (Array.isArray(handler)) {
            if (!handler.length) continue;
            if (handler.length === 1) {
              handler = handler[0];
            } else {
              if (v.multiPass) throw new Error("multiPass can not be used together with array return variants");

              const clones = handler.map((h): VariantMatchedResult<Theme> => {
                const _processed = h.matcher ?? processed;
                const _handlers = [h, ...handlers];
                const _variants = new Set(variants);
                _variants.add(v);
                return [result[0], _processed, _handlers, _variants];
              });
              return (await Promise.all(clones.map((c) => match(c)))).flat();
            }
          }

          result[1] = handler.matcher ?? processed;
          handlers.unshift(handler);
          variants.add(v);
          applied = true;
          break;
        }
        if (!applied) break;

        if (handlers.length > 500) throw new Error(`Too many variants applied to "${raw}"`);
      }

      return [result];
    };

    return await match([raw, current || raw, [], new Set<Variant<Theme>>()]);
  }

  private applyVariants(parsed: ParsedUtil, variantHandlers = parsed[4], raw = parsed[1], selector = toEscapedSelector(raw), context?: Readonly<RuleContext<Theme>>): UtilObject[] {
    // Order by `order` only when there's more than one — a 0/1-length list is
    // already sorted, so skip the slice + sort allocations (the common case).
    const ordered = variantHandlers.length > 1 ? variantHandlers.slice().sort((a, b) => (a.order || 0) - (b.order || 0)) : variantHandlers;
    const initialVariantContext: VariantHandlerContext = {
      prefix: "",
      selector,
      pseudo: "",
      entries: parsed[2],
    };
    const variantContextResult = ordered.length
      ? ordered.reduceRight(
          (previous, v) => (input: VariantHandlerContext) => {
            const entries = v.body?.(input.entries) || input.entries;
            const parents: [string | undefined, number | undefined] = Array.isArray(v.parent) ? v.parent : [v.parent, undefined];

            const selector = v.selector?.(input.selector, entries);

            return (v.handle ?? defaultVariantHandler)(
              {
                ...input,
                entries,
                selector: selector || input.selector,
                parent: parents[0] || input.parent,
                parentOrder: parents[1] ?? input.parentOrder,
                layer: v.layer || input.layer,
                sort: v.sort ?? input.sort,
              },
              previous,
            );
          },
          (input: VariantHandlerContext) => input,
        )(initialVariantContext)
      : initialVariantContext;

    const { parent, parentOrder } = variantContextResult;
    const config = this.getContextConfig(context);
    if (config === this.config && parent != null && parentOrder != null) this.parentOrders.set(parent, parentOrder);

    const obj: UtilObject = {
      selector: [variantContextResult.prefix, variantContextResult.selector, variantContextResult.pseudo].join(""),
      entries: variantContextResult.entries,
      parent,
      layer: variantContextResult.layer,
      sort: variantContextResult.sort,
      noMerge: variantContextResult.noMerge,
    };

    if (!config.postprocess.length) return [obj];

    return config.postprocess.reduce<UtilObject[]>(
      (utilities, p) => {
        const result: UtilObject[] = [];
        for (const util of utilities) {
          const processed = p(util);
          if (Array.isArray(processed)) {
            result.push(...processed.filter(notNull));
          } else {
            result.push(processed || util);
          }
        }
        return result;
      },
      [obj],
    );
  }

  constructCustomCSS(context: Readonly<RuleContext<Theme>>, body: CSSObject | CSSEntries, overrideSelector?: string): string {
    const normalizedBody = normalizeCSSEntries(body);
    if (isString(normalizedBody)) return normalizedBody;

    return this.applyVariants([0, overrideSelector || context.rawSelector, normalizedBody, undefined, context.variantHandlers], undefined, undefined, undefined, context)
      .map(({ selector, entries, parent }) => {
        const cssBody = `${selector}{${entriesToCss(entries)}}`;
        if (parent) return `${parent}{${cssBody}}`;
        return cssBody;
      })
      .join("");
  }

  async parseUtil(input: string | VariantMatchedResult<Theme>, context: RuleContext<Theme>, internal = false, shortcutPrefix?: string | string[] | undefined): Promise<(ParsedUtil | RawUtil)[] | undefined> {
    const config = this.getContextConfig(context);
    const variantResults = isString(input) ? await this.matchVariantsForConfig(input, undefined, config) : [input];

    const parse = async ([raw, processed, variantHandlers]: VariantMatchedResult<Theme>): Promise<(ParsedUtil | RawUtil)[] | undefined> => {
      if (config.details) context.rules = context.rules ?? [];

      // Avoid context pollution in loop with await
      const scopeContext = {
        ...context,
        variantHandlers,
      };
      this._contextConfigs.set(scopeContext, this.getContextConfig(context));

      // use map to for static rules
      const staticMatch = config.rulesStaticMap[processed];
      if (staticMatch) {
        if (staticMatch[1] && (internal || !staticMatch[2]?.internal)) {
          return this.resolveCSSResult(raw, staticMatch[1], staticMatch, scopeContext);
        }
      }

      // Dispatch by property prefix: a `prop:value` token only scans its prefix
      // bucket (+ the prefix-less fallback) instead of all ~300 dynamic rules.
      // Each bucket preserves scan order, so priority is identical to a full scan.
      const colon = processed.indexOf(":");
      const dynamicIndex = this.getDynamicIndex(config);
      const candidates = (colon > 0 && dynamicIndex.map.get(processed.slice(0, colon))) || dynamicIndex.fallback;

      // match rules
      for (const rule of candidates) {
        const [matcher, handler, meta] = rule;
        // ignore internal rules
        if (meta?.internal && !internal) continue;

        // match prefix
        let unprefixed = processed;
        if (meta?.prefix) {
          const prefixes = toArray(meta.prefix);
          if (shortcutPrefix) {
            const shortcutPrefixes = toArray(shortcutPrefix);
            if (!prefixes.some((i) => shortcutPrefixes.includes(i))) continue;
          } else {
            const prefix = prefixes.find((i) => processed.startsWith(i));
            if (prefix == null) continue;
            unprefixed = processed.slice(prefix.length);
          }
        }

        // match rule
        const match = unprefixed.match(matcher);
        if (!match) continue;

        // Sync fast path: only await handlers that actually return a thenable.
        const handled = handler(match, scopeContext);
        let result = isThenable(handled) ? await handled : handled;
        if (!result) continue;

        // Handle generator result
        if (typeof result !== "string") {
          if (Symbol.asyncIterator in result) {
            const entries: (CSSValueInput | string)[] = [];
            for await (const r of result) {
              if (r) entries.push(r);
            }
            result = entries;
          } else if (Symbol.iterator in result && !Array.isArray(result)) {
            result = Array.from(result).filter(notNull);
          }
        }

        const resolvedResult = this.resolveCSSResult(raw, result, rule, scopeContext);
        if (resolvedResult) {
          return resolvedResult;
        }
      }
    };

    // Common case is a single variant result — skip the Promise.all/flat alloc.
    const parsed = variantResults.length === 1 ? ((await parse(variantResults[0])) ?? []) : (await Promise.all(variantResults.map((i) => parse(i)))).flat().filter((x) => !!x);
    if (!parsed.length) return undefined;

    return parsed;
  }

  private resolveCSSResult = (raw: string, result: CSSValueInput | string | (CSSValueInput | string)[], rule: Rule<Theme>, context: RuleContext<Theme>) => {
    const entries = normalizeCSSValues(result).filter((i) => i.length) as (string | CSSEntriesInput)[];
    if (entries.length) {
      const config = this.getContextConfig(context);
      if (config.details) {
        context.rules!.push(rule);
      }
      if (config === this.config) context.generator.activatedRules.add(rule);
      const meta = rule[2];

      return entries.map((css): ParsedUtil | RawUtil => {
        if (isString(css)) return [meta!.__index!, css, meta];

        // Extract variants from special symbols
        let resolvedEntries = css as CSSEntries;
        let variants = context.variantHandlers;
        let entryMeta = meta;
        const setVariant = (variant: (typeof variants)[number]) => {
          variants = [variant, ...variants];
        };
        const setMeta = (partial: Partial<RuleMeta>) => {
          entryMeta = {
            ...entryMeta,
            ...partial,
          };
        };
        for (const [index, entry] of css.entries()) {
          switch (entry[0]) {
            case symbols.variants:
              if (typeof entry[1] === "function") {
                variants = entry[1](variants) || variants;
              } else {
                variants = [...toArray(entry[1]), ...variants];
              }
              break;
            case symbols.parent:
              setVariant({ parent: entry[1] });
              break;
            case symbols.selector:
              setVariant({ selector: entry[1] });
              break;
            case symbols.layer:
              setVariant({ layer: entry[1] });
              break;
            case symbols.sort:
              setMeta({ sort: entry[1] });
              break;
            case symbols.noMerge:
              setMeta({ noMerge: entry[1] });
              break;
            case symbols.noScope:
              setMeta({ noScope: entry[1] });
              break;
            case symbols.body:
              if (resolvedEntries === css) resolvedEntries = [...resolvedEntries];
              resolvedEntries[index] = [VirtualKey, entry[1] as string];
              break;
          }
        }

        return [meta!.__index!, raw, resolvedEntries, entryMeta, variants];
      });
    }
  };

  stringifyUtil(parsed?: ParsedUtil | RawUtil, context?: RuleContext<Theme>): StringifiedUtil<Theme>[] | undefined {
    if (!parsed) return;
    const config = this.getContextConfig(context);
    if (isRawUtil(parsed)) return [[parsed[0], undefined, parsed[1], undefined, parsed[2], config.details ? context : undefined, undefined]];

    const utilities = this.applyVariants(parsed, undefined, undefined, undefined, context);
    const result: StringifiedUtil<Theme>[] = [];
    for (const util of utilities) {
      const { selector, entries, parent, layer: variantLayer, sort: variantSort, noMerge } = util;
      const body = entriesToCss(entries);

      if (!body) continue;

      // Reuse the rule's own meta when the variant chain contributes no layer/sort
      // override — the common case. `StringifiedUtil.meta` is read-only downstream,
      // so this avoids allocating a fresh meta object per util. Only rebuild (and
      // split out layer/sort) when a variant actually overrides one of them.
      let ruleMeta = parsed[3];
      if (variantLayer !== undefined || variantSort !== undefined) {
        const { layer: metaLayer, sort: metaSort, ...meta } = parsed[3] ?? {};
        ruleMeta = { ...meta, layer: variantLayer ?? metaLayer, sort: variantSort ?? metaSort };
      }
      result.push([parsed[0], selector, body, parent, ruleMeta, config.details ? context : undefined, noMerge]);
    }
    return result;
  }

  async expandShortcut(input: string, context: RuleContext<Theme>, depth = 5): Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined> {
    return this.expandConfiguredExpansions(input, context, depth, this.getContextConfig(context).shortcuts, "shortcut");
  }

  private async expandMatchedShortcut(context: RuleContext<Theme>, depth = 5): Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined> {
    return this.expandConfiguredExpansionsForInput(context.variantMatch, context, depth, this.getContextConfig(context).shortcuts, "shortcut");
  }

  async expandConfiguredExpansions(
    input: string,
    context: RuleContext<Theme>,
    depth: number,
    entries: ExpansionEntry<Theme>[],
    label: "shortcut",
    fallback?: (input: string, context: RuleContext<Theme>, depth: number) => Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined>,
  ): Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined> {
    return this.expandConfiguredExpansionsForInput(input, context, depth, entries, label, fallback);
  }

  private async expandConfiguredExpansionsForInput(
    input: string | VariantMatchedResult<Theme>,
    context: RuleContext<Theme>,
    depth: number,
    entries: ExpansionEntry<Theme>[],
    label: "shortcut",
    fallback?: (input: string, context: RuleContext<Theme>, depth: number) => Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined>,
  ): Promise<[(string | ExpansionInlineValue)[], RuleMeta | undefined] | undefined> {
    if (depth === 0 || !entries.length) return;

    const config = this.getContextConfig(context);
    const normalizedInput = isString(input) ? input : input[1];
    const recordExpansion = config.details
      ? (entry: ExpansionEntry<Theme>) => {
          context.shortcuts = context.shortcuts ?? [];
          context.shortcuts.push(entry as Shortcut<Theme>);
        }
      : noop;

    let meta: RuleMeta | undefined;
    let result: string | ExpansionValue[] | undefined;
    let stringResult: string[] | undefined;
    let inlineResult: ExpansionInlineValue[] | undefined;

    for (const entry of entries) {
      let unprefixed = normalizedInput;
      if (entry[2]?.prefix) {
        const prefixes = toArray(entry[2].prefix);
        const prefix = prefixes.find((i) => normalizedInput.startsWith(i));
        if (prefix == null) continue;
        unprefixed = normalizedInput.slice(prefix.length);
      }
      if (isString(entry[0])) {
        if (entry[0] === unprefixed) {
          meta = meta || entry[2];
          result = entry[1] as string | ExpansionValue[];
          recordExpansion(entry);
          break;
        }
      } else {
        const match = unprefixed.match(entry[0]);
        if (match) result = (entry[1] as DynamicExpansionMatcher<Theme>)(match, context);
        if (result) {
          meta = meta || entry[2];
          recordExpansion(entry);
          break;
        }
      }
    }

    if (result) {
      stringResult = uniq(
        toArray(result)
          .filter(isString)
          .flatMap((s) => splitClassTokens(expandVariantGroup(s.trim()))),
      );
      inlineResult = toArray(result)
        .filter((i) => !isString(i))
        .map((i) => ({ handles: [], value: i }));
    }

    if (!result && isString(input)) {
      const matched = await this.matchVariantsForConfig(input, undefined, config);
      for (const match of matched) {
        const [raw, inputWithoutVariant, handles] = match;
        if (raw !== inputWithoutVariant) {
          const expanded = await this.expandConfiguredExpansions(inputWithoutVariant, context, depth - 1, entries, label, fallback);
          if (expanded) {
            stringResult = stringResult ?? [];
            stringResult.push(...expanded[0].filter(isString).map((item) => raw.replace(inputWithoutVariant, item)));
            inlineResult = inlineResult ?? [];
            inlineResult.push(
              ...(expanded[0].filter((i) => !isString(i)) as ExpansionInlineValue[]).map((item) => {
                return { handles: [...item.handles, ...handles], value: item.value };
              }),
            );
          }
        }
      }
    }

    if (!stringResult?.length && !inlineResult?.length) return;

    return [
      [
        await Promise.all(
          uniq(toArray(stringResult)).map(async (s) => {
            return (await this.expandConfiguredExpansions(s, context, depth - 1, entries, label, fallback))?.[0] || (await fallback?.(s, context, depth - 1))?.[0] || [s];
          }),
        ),
        inlineResult ?? [],
      ]
        .flat(2)
        .filter((x) => !!x),
      meta,
    ];
  }

  async stringifyShortcuts(parent: VariantMatchedResult<Theme>, context: RuleContext<Theme>, expanded: (string | ExpansionInlineValue)[], meta?: RuleMeta): Promise<StringifiedUtil<Theme>[] | undefined> {
    const config = this.getContextConfig(context);
    meta = meta ?? { layer: config.shortcutsLayer };
    const layerMap = new BetterMap<string | undefined, TwoKeyMap<string, string | undefined, [[CSSEntries, boolean, number][], number]>>();

    const parsed = (
      await Promise.all(
        uniq(expanded).map(async (i) => {
          const result = isString(i)
            ? // rule
              ((await this.parseUtil(i, context, true, meta.prefix)) as ParsedUtil[])
            : // inline CSS value from an expansion
              [[Number.POSITIVE_INFINITY, "{inline}", normalizeCSSEntries(i.value), undefined, i.handles] as ParsedUtil];

          if (!result && config.warn) warnOnce(`unmatched utility "${i}" in shortcut "${parent[1]}"`);
          return result || [];
        }),
      )
    )
      .flat(1)
      .filter(Boolean)
      .sort((a, b) => a[0] - b[0]);

    // Async rule handlers above complete independently. Keep tooling details in
    // resolved rule order instead of exposing timing-dependent completion order.
    if (config.details && context.rules && context.rules.length > 1) {
      context.rules.sort((a, b) => (a[2]?.__index ?? Number.POSITIVE_INFINITY) - (b[2]?.__index ?? Number.POSITIVE_INFINITY));
    }

    const [raw, , parentVariants] = parent;
    const rawStringifiedUtil: StringifiedUtil<Theme>[] = [];
    for (const item of parsed) {
      if (isRawUtil(item)) {
        rawStringifiedUtil.push([item[0], undefined, item[1], undefined, item[2], context, undefined]);
        continue;
      }

      const shortcutNoMerge = lastShortcutNoMergeValue(item[2]);
      const variants = shortcutNoMerge ? item[4] : mergeShortcutVariantHandlers(item[4], parentVariants);
      for (const { selector, entries, parent, sort, noMerge, layer } of this.applyVariants(item, variants, raw, undefined, context)) {
        // find existing layer and merge
        const selectorMap = layerMap.getFallback(layer ?? meta.layer, new TwoKeyMap());
        // find existing selector/mediaQuery pair and merge
        const mapItem = selectorMap.getFallback(selector, parent, [[], item[0]]);
        // add entries
        mapItem[0].push([entries, !!(noMerge ?? item[3]?.noMerge), sort ?? 0]);
      }
    }
    return rawStringifiedUtil.concat(
      layerMap.flatMap((selectorMap, layer) => {
        const grouped = selectorMap.map(([e, index], selector, joinedParents) => {
          const stringify = (flatten: boolean, noMerge: boolean, entrySortPair: [CSSEntries, number][]): (StringifiedUtil<Theme> | undefined)[] => {
            if (!entrySortPair.length) return [];
            const maxSort = Math.max(...entrySortPair.map((e) => e[1]));
            const entriesList = entrySortPair.map((e) => e[0]);
            return (flatten ? [entriesList.flat(1)] : entriesList).map((entries: CSSEntries): StringifiedUtil<Theme> | undefined => {
              const body = entriesToCss(entries);
              if (body) return [index, selector, body, joinedParents, { ...meta, noMerge, sort: maxSort, layer }, context, undefined];
              return undefined;
            });
          };

          const noMergeSeparate: [CSSEntries, number][] = [];
          const noMergeFlatten: [CSSEntries, number][] = [];
          const mergeSeparate: [CSSEntries, number][] = [];
          const mergeFlatten: [CSSEntries, number][] = [];
          for (const [entries, noMerge, sort] of e) {
            const separate = entries.some(isShortcutNoMergeEntry);
            if (noMerge) (separate ? noMergeSeparate : noMergeFlatten).push([entries, sort]);
            else (separate ? mergeSeparate : mergeFlatten).push([entries, sort]);
          }

          return [...stringify(false, true, noMergeSeparate), ...stringify(true, true, noMergeFlatten), ...stringify(false, false, mergeSeparate), ...stringify(true, false, mergeFlatten)];
        });
        return grouped.flat(1).filter(Boolean) as StringifiedUtil<Theme>[];
      }),
    );
  }

  isBlocked(raw: string): boolean {
    if (!raw) return true;
    const { blocklist } = this.config;
    for (let index = 0; index < blocklist.length; index++) {
      if (!(index in blocklist)) continue;
      const entry = blocklist[index];
      if (this.matchesBlocklist(Array.isArray(entry) ? entry[0] : entry, raw)) return true;
    }
    return false;
  }

  getBlocked(raw: string): [BlocklistValue, BlocklistMeta | undefined] | undefined {
    const rule = this.config.blocklist.find((e) => {
      const v = Array.isArray(e) ? e[0] : e;
      return this.matchesBlocklist(v, raw);
    });

    return rule ? (Array.isArray(rule) ? rule : [rule, undefined]) : undefined;
  }

  private matchesBlocklist(value: BlocklistValue, raw: string): boolean {
    if (typeof value === "function") return !!value(raw);
    if (isString(value)) return value === raw;
    value.lastIndex = 0;
    const matched = value.test(raw);
    value.lastIndex = 0;
    return matched;
  }
}

export class TeacssGenerator<Theme extends object = object> extends TeacssGeneratorInternal<Theme> {
  /**
   * @deprecated `new TeacssGenerator` is deprecated, please use `createGenerator()` instead
   */
  constructor(userConfig: UserConfig<Theme> = {}, defaults: UserConfigDefaults<Theme> = {}) {
    super(userConfig, defaults);
    // Route through `warnOnce` for the `[Teacss]` prefix + dedup, like every other core warning.
    warnOnce("`new TeacssGenerator()` is deprecated, please use `createGenerator()` instead");
  }
}

export async function createGenerator<Theme extends object = object>(config?: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<TeacssGenerator<Theme>> {
  return await TeacssGeneratorInternal.create(config, defaults);
}

export const regexScopePlaceholder = /\s\$\$\s+/g;
export function hasScopePlaceholder(css: string) {
  regexScopePlaceholder.lastIndex = 0;
  const matched = regexScopePlaceholder.test(css);
  regexScopePlaceholder.lastIndex = 0;
  return matched;
}

function applyScope(css: string, scope?: string) {
  if (hasScopePlaceholder(css)) return css.replace(regexScopePlaceholder, scope ? ` ${scope} ` : " ");
  else return scope ? `${scope} ${css}` : css;
}

const attributifyRe = /^\[(.+?)(~?=)"(.*)"\]$/;

export function toEscapedSelector(raw: string) {
  if (attributifyRe.test(raw)) return raw.replace(attributifyRe, (_, n, s, i) => `[${e(n)}${s}"${e(i)}"]`);
  return `.${e(raw)}`;
}

function defaultVariantHandler(input: VariantHandlerContext, next: (input: VariantHandlerContext) => VariantHandlerContext) {
  return next(input);
}
