import type { TeacssGenerator } from "./generator";
import type { BetterMap, CountableSet } from "./utils";

/**
 * The subset of `magic-string`'s API that the transformer contract and variant-group
 * expansion actually use. Typing against this keeps `magic-string` out of
 * `@teacss/core`'s public types — a real `MagicString` satisfies it structurally,
 * so the integration layer (which constructs one) still passes it directly, but
 * consumers of `@teacss/core` don't inherit a dependency on `magic-string`.
 */
export interface MagicStringLike {
  readonly original: string;
  slice(start?: number, end?: number): string;
  toString(): string;
  overwrite(start: number, end: number, content: string): MagicStringLike;
  update(start: number, end: number, content: string): MagicStringLike;
  remove(start: number, end: number): MagicStringLike;
  appendLeft(index: number, content: string): MagicStringLike;
  appendRight(index: number, content: string): MagicStringLike;
}

/** The result of resolving config from the CSS entry: the config + its source file(s). */
export interface LoadConfigResult<Config = any> {
  config: Config;
  sources: string[];
}

export type Awaitable<T> = T | Promise<T>;
export type Arrayable<T> = T | T[];
export type ToArray<T> = T extends any[] ? T[number][] : T extends readonly (infer U)[] ? readonly U[] : T[];
export type ArgumentType<T> = T extends (...args: infer A) => any ? A : never;
export type Shift<T> = T extends [_: any, ...args: infer A] ? A : never;
export type RestArgs<T> = Shift<ArgumentType<T>>;
export type DeepPartial<T> = { [P in keyof T]?: DeepPartial<T[P]> };
export type FlatObjectTuple<T> = { [K in keyof T]: T[K] };
export type PartialByKeys<T, K extends keyof T = keyof T> = FlatObjectTuple<Partial<Pick<T, Extract<keyof T, K>>> & Omit<T, K>>;
export type RequiredByKey<T, K extends keyof T = keyof T> = FlatObjectTuple<Required<Pick<T, Extract<keyof T, K>>> & Omit<T, K>>;

export type CSSObject = Record<string, string | number | undefined>;
/**
 * [property, value, operators?]
 *
 * The optional third slot is retained as entry data for custom processors.
 * Core does not execute operators; CSS serialization uses only property and value.
 */
export type CSSEntry = [string, string | number | undefined, Arrayable<string>?];
export type CSSEntries = CSSEntry[];

export type CSSObjectInput = CSSObject | Partial<ControlSymbolsValue>;
export type CSSEntriesInput = (CSSEntry | ControlSymbolsEntry)[];
export type CSSValueInput = CSSObjectInput | CSSEntriesInput | CSSValue;

export interface PresetOptions {
  [key: string]: any;
}

export interface RuleContext<Theme extends object = object> {
  /**
   * Unprocessed selector from user input.
   * Useful for generating CSS rule.
   */
  rawSelector: string;
  /**
   * Current selector for rule matching
   * In shortcut leaf rule callbacks, this is the leaf after variant matching;
   * rawSelector remains the outer token being styled.
   */
  currentSelector: string;
  /**
   * Generator instance
   */
  generator: TeacssGenerator<Theme>;
  /**
   * Symbols for special handling
   */
  symbols: ControlSymbols;
  /**
   * The theme object
   */
  theme: Theme;
  /**
   * Matched variants handlers for this rule.
   */
  variantHandlers: VariantHandler[];
  /**
   * The result of variant matching for the current parse branch.
   */
  variantMatch: VariantMatchedResult<Theme>;
  /**
   * Construct a custom CSS rule.
   * Variants and selector escaping will be handled automatically.
   */
  constructCSS: (body: CSSEntriesInput | CSSObjectInput, overrideSelector?: string) => string;
  /**
   * Available only when `details` option is enabled.
   */
  rules?: Rule<Theme>[];
  /**
   * Available only when `details` option is enabled.
   */
  shortcuts?: Shortcut<Theme>[];
  /**
   * Available only when `details` option is enabled.
   */
  variants?: Variant<Theme>[];
}

declare const SymbolShortcutsNoMerge: unique symbol;
declare const SymbolNoMerge: unique symbol;
declare const SymbolNoScope: unique symbol;
declare const SymbolVariants: unique symbol;
declare const SymbolParent: unique symbol;
declare const SymbolSelector: unique symbol;
declare const SymbolLayer: unique symbol;
declare const SymbolSort: unique symbol;
declare const SymbolBody: unique symbol;

export interface ControlSymbols {
  /**
   * Prevent merging in shortcuts
   */
  readonly shortcutsNoMerge: typeof SymbolShortcutsNoMerge;
  /**
   * Prevent merging in rules
   */
  readonly noMerge: typeof SymbolNoMerge;
  /**
   * Prevent applying the `scope` option to this rule/selector
   */
  readonly noScope: typeof SymbolNoScope;
  /**
   * Additional variants applied to this rule output. Functional values receive
   * a private handler list; inserting or removing handlers leaves siblings intact.
   */
  readonly variants: typeof SymbolVariants;
  /**
   * Parent selector (`@media`, `@supports`, etc.)
   */
  readonly parent: typeof SymbolParent;
  /**
   * Selector modifier
   */
  readonly selector: typeof SymbolSelector;
  /**
   * Layer modifier
   */
  readonly layer: typeof SymbolLayer;
  /**
   * Sort modifier
   */
  readonly sort: typeof SymbolSort;
  /**
   * Custom css body modifier
   */
  readonly body: typeof SymbolBody;
}

export interface ControlSymbolsValue {
  [SymbolShortcutsNoMerge]: boolean;
  [SymbolNoMerge]: boolean;
  [SymbolNoScope]: boolean;
  [SymbolVariants]: VariantHandler[] | ((handlers: VariantHandler[]) => VariantHandler[]);
  [SymbolParent]: string;
  [SymbolSelector]: (selector: string) => string;
  [SymbolLayer]: string;
  [SymbolSort]: number;
  [SymbolBody]: string;
}

export type ObjectToEntry<T> = { [K in keyof T]: [K, T[K]] }[keyof T];

export type ControlSymbolsEntry = ObjectToEntry<ControlSymbolsValue>;

export interface VariantContext<Theme extends object = object> {
  /**
   * Unprocessed selector from user input.
   */
  rawSelector: string;
  /**
   * Generator instance
   */
  generator: TeacssGenerator<Theme>;
  /**
   * The theme object
   */
  theme: Theme;
}

export interface ExtractorContext {
  readonly original: string;
  code: string;
  id?: string;
  extracted: Set<string> | CountableSet<string>;
  envMode?: "dev" | "build";
}

export interface BaseContext<Theme extends object = object> {
  /**
   * Generator instance
   */
  generator: TeacssGenerator<Theme>;
  /**
   * The theme object
   */
  theme: Theme;
}

export interface PreflightContext<Theme extends object = object> extends BaseContext<Theme> {
  /** Utilities produced for this generate() call after postprocessing, including cache hits and excluding preflights. */
  generated?: readonly StringifiedUtil<Theme>[];
  /** Safelist entries starting with `--`, trimmed and in safelist order; empty when the call passes `safelist: false`. They name variables to keep and generate no utility. */
  safelistVariables?: readonly string[];
}

export interface SafeListContext<Theme extends object = object> extends BaseContext<Theme> {}

export interface Extractor {
  name: string;
  order?: number;
  /**
   * Extract the code and return a list of selectors.
   *
   * Return `undefined` to skip this extractor.
   */
  extract?: (ctx: ExtractorContext) => Awaitable<Set<string> | CountableSet<string> | string[] | undefined | void>;
}

export interface RuleMeta {
  /**
   * The layer name of this rule.
   * @default 'default'
   */
  layer?: string;

  /**
   * Option to not merge this selector even if the body are the same.
   * @default false
   */
  noMerge?: boolean;

  /**
   * Option to not apply scope to this selector.
   * @default false
   */
  noScope?: boolean;

  /**
   * Fine tune sort
   */
  sort?: number;

  /**
   * Templates to provide autocomplete suggestions
   */
  autocomplete?: Arrayable<AutoCompleteTemplate>;

  /**
   * Matching prefix before this util
   */
  prefix?: string | string[];

  /**
   * Internal rules will only be matched from expansions but not the user code.
   * @default false
   */
  internal?: boolean;

  /**
   * Store the hash of the rule boy
   *
   * @internal
   * @private
   */
  __hash?: string;

  /**
   * Internal index of the rulelist
   * @internal
   * @private
   */
  __index?: number;

  /**
   * Rank of the rule in sheet order when it differs from its index in the
   * merged rule list (Rust ranks each preset's rules within that preset)
   * @internal
   * @private
   */
  __order?: number;

  /**
   * Custom metadata
   */
  custom?: Record<string, any>;
}

export type CSSValue = CSSObject | CSSEntries;
export type CSSValues = CSSValue | CSSValue[];

export type DynamicMatcher<Theme extends object = object> = (match: RegExpMatchArray, context: Readonly<RuleContext<Theme>>) => Awaitable<CSSValueInput | string | (CSSValueInput | string)[] | undefined> | Generator<CSSValueInput | string | undefined> | AsyncGenerator<CSSValueInput | string | undefined>;

export type DynamicRule<Theme extends object = object> = [RegExp, DynamicMatcher<Theme>, RuleMeta?];
export type StaticRule = [string, CSSObjectInput | CSSEntriesInput | (CSSValueInput | string)[], RuleMeta?];
export type Rule<Theme extends object = object> = DynamicRule<Theme> | StaticRule;

export type ExpansionValue = string | CSSValue;
export interface ExpansionInlineValue {
  handles: VariantHandler[];
  value: ExpansionValue;
}
export type DynamicExpansionMatcher<Theme extends object = object> = (match: RegExpMatchArray, context: Readonly<RuleContext<Theme>>) => string | ExpansionValue[] | undefined;

export type DynamicShortcutMatcher<Theme extends object = object> = DynamicExpansionMatcher<Theme>;

export type StaticShortcut = [string, string | ExpansionValue[], RuleMeta?];
export type StaticShortcutMap = Record<string, string | ExpansionValue[]>;
export type DynamicShortcut<Theme extends object = object> = [RegExp, DynamicShortcutMatcher<Theme>, RuleMeta?];
export type UserShortcuts<Theme extends object = object> = StaticShortcutMap | (StaticShortcut | DynamicShortcut<Theme> | StaticShortcutMap)[];
export type Shortcut<Theme extends object = object> = StaticShortcut | DynamicShortcut<Theme>;
export type ShortcutInlineValue = ExpansionInlineValue;
export type ShortcutValue = ExpansionValue;

export type FilterPattern = ReadonlyArray<string | RegExp> | string | RegExp | null;

export interface Preflight<Theme extends object = object> {
  getCSS: (context: PreflightContext<Theme>) => Promise<string | undefined> | string | undefined;
  layer?: string;
}

export interface BlocklistMeta {
  /**
   * Custom message to show why this selector is blocked.
   */
  message?: string | ((selector: string) => string);
}
export type BlocklistValue = string | RegExp | ((selector: string) => boolean | null | undefined);
export type BlocklistRule = BlocklistValue | [BlocklistValue, BlocklistMeta];

export interface VariantHandlerContext {
  /**
   * Rewrite the output selector. Often be used to append parents.
   */
  prefix: string;
  /**
   * Rewrite the output selector. Often be used to append pseudo classes.
   */
  selector: string;
  /**
   * Rewrite the output selector. Often be used to append pseudo elements.
   */
  pseudo: string;
  /**
   * Rewrite the output css body. The input come in [key,value][] pairs.
   */
  entries: CSSEntriesInput;
  /**
   * Provide a parent selector(e.g. media query) to the output css.
   */
  parent?: string;
  /**
   * Provide order to the `parent` parent selector within layer.
   */
  parentOrder?: number;
  /**
   * Override layer to the output css.
   */
  layer?: string;
  /**
   * Order in which the variant is sorted within single rule.
   */
  sort?: number;
  /**
   * Option to not merge the resulting entries even if the body are the same.
   * @default false
   */
  noMerge?: boolean;
}

export interface VariantHandler {
  /**
   * Callback to process the handler.
   */
  handle?: (input: VariantHandlerContext, next: (input: VariantHandlerContext) => VariantHandlerContext) => VariantHandlerContext;
  /**
   * The result rewritten selector for the next round of matching
   */
  matcher?: string;
  /**
   * Order in which the variant is applied to selector.
   */
  order?: number;
  /**
   * Rewrite the output selector. Often be used to append pseudo classes or parents.
   */
  selector?: (input: string, body: CSSEntriesInput) => string | undefined;
  /**
   * Rewrite the output css body. The input come in [key,value][] pairs.
   */
  body?: (body: CSSEntriesInput) => CSSEntriesInput | undefined;
  /**
   * Provide a parent selector(e.g. media query) to the output css.
   */
  parent?: string | [string, number] | undefined;
  /**
   * Order in which the variant is sorted within single rule.
   */
  sort?: number;
  /**
   * Override layer to the output css.
   */
  layer?: string | undefined;
}

export type VariantFunction<Theme extends object = object> = (matcher: string, context: Readonly<VariantContext<Theme>>) => Awaitable<string | VariantHandler | VariantHandler[] | undefined>;

export interface VariantObject<Theme extends object = object> {
  /**
   * The name of the variant.
   */
  name?: string;
  /**
   * The entry function to match and rewrite the selector for further processing.
   */
  match: VariantFunction<Theme>;
  /**
   * Sort for when the match is applied.
   */
  order?: number;

  /**
   * Allows this variant to be used more than once in matching a single rule
   *
   * @default false
   */
  multiPass?: boolean;

  /**
   * Custom function for auto complete
   */
  autocomplete?: Arrayable<AutoCompleteFunction | AutoCompleteTemplate>;
}

export type Variant<Theme extends object = object> = VariantFunction<Theme> | VariantObject<Theme>;

export type Preprocessor = (matcher: string) => string | undefined;
export type Postprocessor = (util: UtilObject) => void | UtilObject | (UtilObject | null | undefined)[];
export type ThemeExtender<Theme extends object = object> = (theme: Theme, config: Readonly<ResolvedConfig<Theme>>) => Theme | void;

export interface ConfigBase<Theme extends object = object> {
  /**
   * Rules to generate CSS utilities.
   *
   * Later entries have higher priority.
   */
  rules?: Rule<Theme>[];

  /**
   * Variant separator
   *
   * @default [':', '-']
   */
  separators?: Arrayable<string>;

  /**
   * Variants that preprocess the selectors,
   * having the ability to rewrite the CSS object.
   */
  variants?: Variant<Theme>[];

  /**
   * Similar to Windi CSS's shortcuts,
   * allows you have create new utilities by combining existing ones.
   *
   * Later entries have higher priority.
   */
  shortcuts?: UserShortcuts<Theme>;

  /**
   * Rules to exclude the selectors for your design system (to narrow down the possibilities).
   * Combining `warnExcluded` options it can also help you identify wrong usages.
   */
  blocklist?: BlocklistRule[];

  /**
   * Utilities always included in generation, unless `safelist: false` is passed.
   * Static entries and callback results support `{a;b}@condition` groups.
   * An entry starting with `--` is a variable entry: it generates no utility and
   * reaches preflights as `PreflightContext.safelistVariables`.
   */
  safelist?: (string | ((context: SafeListContext<Theme>) => Arrayable<string>))[];

  /**
   * Extractors to handle the source file and outputs possible classes/selectors
   * Can be language-aware.
   */
  extractors?: Extractor[];

  /**
   * Default extractor that are always applied.
   * By default it split the source code by whitespace and quotes.
   *
   * It maybe be replaced by preset or user config,
   * only one default extractor can be presented,
   * later one will override the previous one.
   *
   * Pass `null` or `false` to disable the default extractor.
   *
   */
  extractorDefault?: Extractor | null | false;

  /**
   * Raw CSS injections.
   */
  preflights?: Preflight<Theme>[];

  /**
   * Theme object for shared configuration between rules
   */
  theme?: Theme;

  /**
   * Layer orders. Default to 0.
   */
  layers?: Record<string, number>;

  /**
   * Output the internal layers as CSS Cascade Layers.
   */
  outputToCssLayers?: boolean | OutputCssLayersOptions;

  /**
   * Custom function to sort layers.
   */
  sortLayers?: (layers: string[]) => string[];

  /**
   * Preprocess the incoming utilities, return falsy value to exclude
   */
  preprocess?: Arrayable<Preprocessor>;

  /**
   * Postprocess the generate utils object
   */
  postprocess?: Arrayable<Postprocessor>;

  /**
   * Custom functions mutate the theme object.
   *
   * It's also possible to return a new theme object to completely replace the original one.
   */
  extendTheme?: Arrayable<ThemeExtender<Theme>>;

  /**
   * Presets
   */
  presets?: (PresetOrFactoryAwaitable<Theme> | PresetOrFactoryAwaitable<Theme>[])[];

  /**
   * Additional options for auto complete
   */
  autocomplete?: {
    /**
     * Custom functions / templates to provide autocomplete suggestions
     */
    templates?: Arrayable<AutoCompleteFunction | AutoCompleteTemplate>;
    /**
     * Custom extractors to pickup possible classes and
     * transform class-name style suggestions to the correct format
     */
    extractors?: Arrayable<AutoCompleteExtractor>;

    /**
     * Custom shorthands to provide autocomplete suggestions.
     * if values is an array, it will be joined with `|` and wrapped with `()`
     */
    shorthands?: Record<string, string | string[]>;
  };

  /**
   * Hook to modify the resolved config.
   *
   * Hooks run sequentially in resolved preset order, then the user hook.
   * Returned promises are awaited; a throw or rejection aborts resolution.
   * Rule indexes are rebuilt after all hooks finish. Return values are ignored.
   * The void callback type accepts async functions while preserving existing
   * synchronous callbacks that return an ignored value.
   */
  configResolved?: (config: ResolvedConfig<Theme>) => void;

  /**
   * Expose internal details for debugging / inspecting
   *
   * Added `rules`, `shortcuts`, `variants` to the context and expose the context object in `StringifiedUtil`
   *
   * You don't usually need to set this.
   *
   * @default `true` when `envMode` is `dev`, otherwise `false`
   */
  details?: boolean;

  /**
   * Options for sources to be extracted as utilities usages.
   *
   */
  content?: ContentOptions;

  /**
   * Custom transformers to the source code.
   */
  transformers?: SourceCodeTransformer[];
}

export interface OutputCssLayersOptions {
  /**
   * Specify the css layer that the internal layer should be output to.
   *
   * Return `null` to specify that the layer should not be output to any css layer.
   */
  cssLayerName?: (internalLayer: string) => string | undefined | null;

  /**
   * Force output all css layers, even if they are not used.
   *
   * @example `@layer theme, preflights, [unused-layer], utilities;`
   */
  allLayers?: boolean;
}

export type AutoCompleteTemplate = string;
export type AutoCompleteFunction = (input: string) => Awaitable<string[]>;

export interface AutoCompleteExtractorContext {
  content: string;
  cursor: number;
}

export interface Replacement {
  /**
   * The range of the original text
   */
  start: number;
  end: number;
  /**
   * The text used to replace
   */
  replacement: string;
}

export interface SuggestResult {
  /**
   * The generated suggestions
   *
   * `[original, formatted]`
   */
  suggestions: [string, string][];
  /**
   * The function to convert the selected suggestion back.
   * Needs to pass in the original one.
   */
  resolveReplacement: (suggestion: string) => Replacement;
}

export interface AutoCompleteExtractorResult {
  /**
   * The extracted string
   */
  extracted: string;
  /**
   * The function to convert the selected suggestion back
   */
  resolveReplacement: (suggestion: string) => Replacement;
  /**
   * The function to format suggestions
   */
  transformSuggestions?: (suggestions: string[]) => string[];
}

export interface AutoCompleteExtractor {
  name: string;
  extract: (context: AutoCompleteExtractorContext) => Awaitable<AutoCompleteExtractorResult | null>;
  order?: number;
}

export interface Preset<Theme extends object = object> extends ConfigBase<Theme> {
  name: string;
  /**
   * Enforce the preset to be applied before or after other presets
   */
  enforce?: "pre" | "post";
  /**
   * Preset options for other tools like IDE to consume
   */
  options?: PresetOptions;
  /**
   * Apply prefix to all utilities and shortcuts
   */
  prefix?: string | string[];
  /**
   * Apply layer to all utilities and shortcuts
   */
  layer?: string;
  /**
   * Custom API endpoint for cross-preset communication
   */
  api?: any;
  /**
   * Custom metadata for the preset
   */
  meta?: Record<string, any>;
}

export type PresetFactory<Theme extends object = object, PresetOptions extends object | undefined = undefined> = (options?: PresetOptions) => Preset<Theme>;

export type PresetFactoryAwaitable<Theme extends object = object, PresetOptions extends object | undefined = undefined> = (options?: PresetOptions) => Awaitable<Preset<Theme>>;

export type PresetOrFactory<Theme extends object = object> = Preset<Theme> | PresetFactory<Theme, any>;

export type PresetOrFactoryAwaitable<Theme extends object = object> = PresetOrFactory<Theme> | Promise<Preset<Theme>> | PresetFactoryAwaitable<Theme>;

export interface GeneratorOptions {
  /**
   * Merge utilities with the exact same body to save the file size
   *
   * @default true
   */
  mergeSelectors?: boolean;

  /**
   * Emit warning when matched selectors are presented in blocklist
   *
   * @default true
   */
  warn?: boolean;
}

export interface UserOnlyOptions<Theme extends object = object> {
  /**
   * Opt-in reporting for token-shaped candidates that match no rule. With the
   * default `"off"`, unmatched tokens stay silent, nothing is collected, and
   * generation pays no diagnostic cost. `"warn"` logs each once with
   * near-miss suggestions (respecting `warn: false`); `"error"` throws after
   * the full list is collected. `GenerateResult.diagnostics` is populated
   * only when this option is enabled.
   *
   * @default "off"
   */
  unmatched?: "warn" | "error" | "off";

  /**
   * Plain theme objects are deep-merged with preset themes. Non-plain themes
   * are atomic; use `$reset` to replace one with a plain object or
   * `extendTheme` for class-aware composition.
   */
  theme?: Theme;

  /**
   * Layer name for shortcuts
   *
   * @default 'shortcuts'
   */
  shortcutsLayer?: string;

  /**
   * Environment mode
   *
   * @default 'build'
   */
  envMode?: "dev" | "build";
}

/**
 * For cli config
 */
export interface CliOptions {
  cli?: {
    entry?: Arrayable<CliEntryItem>;
  };
}

export interface TeacssPluginContext<Config extends UserConfig = UserConfig> {
  /**
   * Singleton promise for config loading
   */
  ready: Promise<LoadConfigResult<Config>>;
  /**
   * The generator instance. Should be used after `ready` resolved.
   */
  generator: TeacssGenerator;
  /**
   * All tokens scanned
   */
  tokens: Set<string>;
  /**
   * Current transformed or extracted content keyed by module ID
   */
  modules: BetterMap<string, string>;
  /**
   * Module IDs
   */
  affectedModules: Set<string>;

  /**
   *  Pending promises
   */
  tasks: Promise<any>[];
  /**
   * Await all pending tasks
   */
  flushTasks: () => Promise<any>;

  filter: (code: string, id: string) => boolean;
  extract: (code: string, id?: string) => Promise<void>;

  reloadConfig: () => Promise<LoadConfigResult<Config>>;
  getConfig: () => Promise<Config>;
  /** Subscribe to config reloads. Async failures are reported without delaying publication. Returns a disposer. */
  onReload: (fn: () => void) => () => void;

  invalidate: () => void;
  /** Subscribe to generated-output invalidations. Async failures are reported without delaying notification. Returns a disposer. */
  onInvalidate: (fn: () => void) => () => void;

  root: string;
  updateRoot: (root: string) => Promise<LoadConfigResult<Config>>;
  getConfigFileList: () => string[];

  /**
   * Get regexes to match virtual module ids
   * Full matches include directory prefixes; layer/query captures are preserved.
   * Virtual names in query or fragment suffixes are not matched as filenames.
   */
  getVMPRegexes: () => Promise<{ prefix: string; RESOLVED_ID_WITH_QUERY_RE: RegExp; RESOLVED_ID_RE: RegExp }>;
}

export interface SourceMap {
  file?: string;
  mappings?: string;
  names?: string[];
  sources?: string[];
  sourcesContent?: string[];
  version?: number;
}

export interface HighlightAnnotation {
  offset: number;
  length: number;
  className: string;
}

export type SourceCodeTransformerEnforce = "pre" | "post" | "default";

export interface SourceCodeTransformer {
  name: string;
  /**
   * The order of transformer
   */
  enforce?: SourceCodeTransformerEnforce;
  /**
   * Custom id filter, if not provided, the extraction filter will be applied
   */
  idFilter?: (id: string) => boolean;
  /**
   * The transform function
   */
  transform: (code: MagicStringLike, id: string, ctx: TeacssPluginContext) => Awaitable<{ highlightAnnotations?: HighlightAnnotation[] } | void>;
  /**
   * Release state owned by a module after the integration removes it.
   */
  onModuleRemoved?: (id: string, ctx: TeacssPluginContext) => Awaitable<void>;
}

export interface ContentOptions {
  /**
   * Glob patterns to extract from the file system, in addition to other content sources.
   *
   * In dev mode, the files will be watched and trigger HMR.
   *
   * @default []
   */
  filesystem?: string[];

  /**
   * Inline text to be extracted
   */
  inline?: (string | { code: string; id?: string } | (() => Awaitable<string | { code: string; id?: string }>))[];

  /**
   * Filters to determine whether to extract certain modules from the build tools' transformation pipeline.
   *
   * Used by integrations that receive source modules from a build pipeline.
   *
   * Set `false` to disable.
   */
  pipeline?:
    | false
    | {
        /**
         * Patterns that filter the files being extracted.
         * Supports regular expressions and `picomatch` glob patterns.
         *
         * By default, `.ts` and `.js` files are NOT extracted.
         *
         * @see https://www.npmjs.com/package/picomatch
         * @default [/\.(vue|svelte|[jt]sx|vine\.ts|mdx?|astro|elm|php|phtml|marko|html)($|\?)/]
         */
        include?: FilterPattern;

        /**
         * Patterns that filter the files NOT being extracted.
         * Supports regular expressions and `picomatch` glob patterns.
         *
         * By default, `node_modules` and `dist` are also extracted.
         *
         * @see https://www.npmjs.com/package/picomatch
         * @default [/\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/]
         */
        exclude?: FilterPattern;
      };
}

/**
 * For other modules to aggregate the options
 */
export interface PluginOptions {
  /**
   * Custom transformers to the source code
   */
  transformers?: SourceCodeTransformer[];

  /**
   * Options for sources to be extracted as utilities usages
   *
   * Supported sources:
   * - `filesystem` - extract from file system
   * - `inline` - extract from plain inline text
   * - `pipeline` - extract from a build tool's transformation pipeline
   *
   * The usage extracted from each source will be **merged** together.
   */
  content?: ContentOptions;
}

export interface UserConfig<Theme extends object = object> extends ConfigBase<Theme>, UserOnlyOptions<Theme>, GeneratorOptions, PluginOptions, CliOptions {}
export interface UserConfigDefaults<Theme extends object = object> extends ConfigBase<Theme>, UserOnlyOptions<Theme> {}

export interface ResolvedConfig<Theme extends object = object> extends Omit<RequiredByKey<UserConfig<Theme>, "mergeSelectors" | "theme" | "rules" | "variants" | "layers" | "extractors" | "blocklist" | "safelist" | "preflights" | "sortLayers">, "rules" | "shortcuts" | "autocomplete" | "presets"> {
  presets: Preset<Theme>[];
  shortcuts: Shortcut<Theme>[];
  variants: VariantObject<Theme>[];
  preprocess: Preprocessor[];
  postprocess: Postprocessor[];
  rulesSize: number;
  rules: readonly Rule<Theme>[];
  rulesDynamic: readonly DynamicRule<Theme>[];
  rulesStaticMap: Record<string, StaticRule | undefined>;
  autocomplete: {
    templates: (AutoCompleteFunction | AutoCompleteTemplate)[];
    extractors: AutoCompleteExtractor[];
    shorthands: Record<string, string>;
  };
  separators: string[];
}

export interface UnmatchedTokenDiagnostic {
  token: string;
  suggestions: string[];
}

export interface GenerateDiagnostics {
  unmatched: UnmatchedTokenDiagnostic[];
}

export interface GenerateResult<T = Set<string>> {
  css: string;
  layers: string[];
  getLayer: (name?: string) => string | undefined;
  getLayers: (includes?: string[], excludes?: string[]) => string;
  setLayer: (layer: string, callback: (content: string) => Awaitable<string>) => Promise<string>;
  matched: T;
  /** Token-shaped candidates that matched no rule; populated only when the opt-in `unmatched` option is enabled, suggestions compute lazily on first read. */
  diagnostics: GenerateDiagnostics;
}

export type VariantMatchedResult<Theme extends object = object> = [raw: string, current: string, variantHandlers: VariantHandler[], variants: Set<Variant<Theme>>];

export type ParsedUtil = readonly [index: number, raw: string, entries: CSSEntriesInput, meta: RuleMeta | undefined, variantHandlers: VariantHandler[]];

export type RawUtil = readonly [index: number, rawCSS: string, meta: RuleMeta | undefined];

export type StringifiedUtil<Theme extends object = object> = readonly [index: number, selector: string | undefined, body: string, parent: string | undefined, meta: RuleMeta | undefined, context: RuleContext<Theme> | undefined, noMerge: boolean | undefined];

export type PreparedRule = readonly [selector: [string, number][], body: string, noMerge: boolean];

export interface CliEntryItem {
  patterns: string[];
  outFile: string;
  /**
   * Whether to rewrite the transformed utilities.
   *
   * - For css: if rewrite is true, it will not generate a new file, but directly modify the original file content.
   * - For other files: if rewrite is true, it replaces the original file with the transformed content.
   *
   * @default false
   */
  rewrite?: boolean;

  /**
   * Whether to output CSS files scanned from patterns to outFile
   *
   * - false: Do not output CSS files
   * - true: Transform and output scanned CSS file contents to outFile
   * - 'multi': Output each CSS file separately with filename format `${originFile}-[hash]`
   * - 'single': Merge multiple CSS files into one output file named `outFile-merged.css`
   *
   * @default true
   */
  splitCss?: boolean | "multi" | "single";
}

export interface UtilObject {
  selector: string;
  entries: CSSEntriesInput;
  parent: string | undefined;
  layer: string | undefined;
  sort: number | undefined;
  noMerge: boolean | undefined;
}

/**
 * Returned from `tea.generate()` when `extendedInfo` option is enabled.
 */
export interface ExtendedTokenInfo<Theme extends object = object> {
  /**
   * Stringified util data
   */
  data: StringifiedUtil<Theme>[];
  /**
   * Return -1 if the data structure is not countable
   */
  count: number;
}

export interface GenerateOptions<T extends boolean> {
  /**
   * Filepath of the file being processed.
   */
  id?: string;

  /**
   * Generate preflights (if defined)
   *
   * @default true
   */
  preflights?: boolean;

  /**
   * Includes safelist entries, variable entries included
   */
  safelist?: boolean;

  /**
   * Generate minified CSS
   * @default false
   */
  minify?: boolean;

  /**
   * Maximum number of tokens parsed concurrently. Omit to preserve unbounded
   * scheduling; set a positive integer to cap peak work for large inputs.
   */
  tokenConcurrency?: number;

  /**
   * Synchronous, side-effect-free check for externally extracted input.
   * Called repeatedly across generation boundaries and before diagnostics.
   * Returning false rejects generation; thrown errors propagate. Omit to
   * preserve normal config retries. This does not cancel running hooks or
   * undo previously published diagnostics.
   */
  isInputCurrent?: () => boolean;

  /**
   * Scope generated selectors to a CSS selector or selector list. Each scope
   * arm is applied independently, preserving its own specificity.
   * An empty string disables scoping; empty or comment-only list arms reject
   * generation rather than emitting unscoped selectors.
   * @experimental
   */
  scope?: string;

  /**
   * If return extended "matched" with payload and count
   */
  extendedInfo?: T;
}
