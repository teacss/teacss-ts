import { createGenerator, type GenerateOptions, type GenerateResult, LAYER_DEFAULT, LAYER_DYNAMIC, LAYER_IMPORTS, LAYER_PREFLIGHTS, LAYER_PROPERTIES, LAYER_RECIPES, LAYER_SHORTCUTS, type PresetOrFactoryAwaitable, type TeacssGenerator, type UserConfig, type UserConfigDefaults } from "@teacss/core";

export type RuleTesterInput = string | string[] | Set<string>;

export type RuleTesterGenerateOptions = Omit<GenerateOptions<false>, "extendedInfo">;
export type RuleTesterPresetInput<Theme extends object = object> = PresetOrFactoryAwaitable<Theme> | PresetOrFactoryAwaitable<Theme>[];

export interface CssCompareOptions {
  /**
   * Normalize line endings and trim leading/trailing whitespace before comparing.
   *
   * @default true
   */
  normalize?: boolean;
}

export interface RuleTesterAssertOptions extends CssCompareOptions {
  /**
   * Options forwarded to `generator.generate()`.
   */
  generate?: RuleTesterGenerateOptions;
}

export interface CreateTesterOptions<Theme extends object = object> {
  config?: UserConfig<Theme>;
  preset?: RuleTesterPresetInput<Theme>;
  presets?: UserConfig<Theme>["presets"];
  defaults?: UserConfigDefaults<Theme>;
  /**
   * Default generation options used by the tester.
   *
   * @default { preflights: false }
   */
  generate?: RuleTesterGenerateOptions;
}

type RuleTesterLayerGetter = (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<string | undefined>;
type RuleTesterLayerAssert = (input: RuleTesterInput, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;

export interface RuleTester<Theme extends object = object> {
  generator: TeacssGenerator<Theme>;
  generate: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<GenerateResult<Set<string>>>;
  css: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<string>;
  layer: (input: RuleTesterInput, layer?: string, options?: RuleTesterGenerateOptions) => Promise<string | undefined>;
  layers: (input: RuleTesterInput, includes?: string[], excludes?: string[], options?: RuleTesterGenerateOptions) => Promise<string>;
  imports: RuleTesterLayerGetter;
  properties: RuleTesterLayerGetter;
  preflights: RuleTesterLayerGetter;
  shortcuts: RuleTesterLayerGetter;
  recipes: RuleTesterLayerGetter;
  dynamic: RuleTesterLayerGetter;
  default: RuleTesterLayerGetter;
  rule: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<string | undefined>;
  shortcut: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<string | undefined>;
  recipe: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<string | undefined>;
  matched: (input: RuleTesterInput, options?: RuleTesterGenerateOptions) => Promise<Set<string>>;
  assertCss: (input: RuleTesterInput, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;
  assertLayer: (input: RuleTesterInput, layer: string | undefined, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;
  assertImports: RuleTesterLayerAssert;
  assertProperties: RuleTesterLayerAssert;
  assertPreflights: RuleTesterLayerAssert;
  assertShortcuts: RuleTesterLayerAssert;
  assertRecipes: RuleTesterLayerAssert;
  assertDynamic: RuleTesterLayerAssert;
  assertDefault: RuleTesterLayerAssert;
  assertRule: (input: RuleTesterInput, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;
  assertShortcut: (input: RuleTesterInput, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;
  assertRecipe: (input: RuleTesterInput, expected: string, options?: RuleTesterAssertOptions) => Promise<GenerateResult<Set<string>>>;
  assertMatched: (input: RuleTesterInput, expected: string[], options?: RuleTesterGenerateOptions) => Promise<GenerateResult<Set<string>>>;
}

export type CreateTesterConfigOptions<Theme extends object = object> = Omit<CreateTesterOptions<Theme>, "config">;
export type CreateTesterInput<Theme extends object = object> = UserConfig<Theme> | RuleTesterPresetInput<Theme> | CreateTesterOptions<Theme>;

export function normalizeCss(css: string) {
  return css.replace(/\r\n?/g, "\n").trim();
}

export function createRecipeTestInput(input: RuleTesterInput) {
  const value = Array.isArray(input) ? input.join(" ") : input instanceof Set ? [...input].join(" ") : input;
  return `<div data-recipe="${value}"></div>`;
}

export function assertCssEquals(actual: string | undefined, expected: string, options: CssCompareOptions = {}) {
  const normalize = options.normalize ?? true;
  const received = normalize ? normalizeCss(actual ?? "") : (actual ?? "");
  const wanted = normalize ? normalizeCss(expected) : expected;

  if (received !== wanted) {
    throw new Error(formatAssertionError("CSS assertion failed", wanted, received));
  }
}

export function createTester<Theme extends object = object>(options?: CreateTesterOptions<Theme>): Promise<RuleTester<Theme>>;
export function createTester<Theme extends object = object>(preset: RuleTesterPresetInput<Theme>, options?: CreateTesterConfigOptions<Theme>): Promise<RuleTester<Theme>>;
export function createTester<Theme extends object = object>(config?: UserConfig<Theme>, options?: CreateTesterConfigOptions<Theme>): Promise<RuleTester<Theme>>;
export async function createTester<Theme extends object = object>(input: CreateTesterInput<Theme> = {}, configOptions: CreateTesterConfigOptions<Theme> = {}): Promise<RuleTester<Theme>> {
  const options = toCreateTesterOptions(input, configOptions);
  const generator = await createGenerator(options.config, options.defaults);
  const defaults: RuleTesterGenerateOptions = {
    preflights: false,
    ...options.generate,
  };

  const makeOptions = (generate?: RuleTesterGenerateOptions): GenerateOptions<false> => ({
    ...defaults,
    ...generate,
    extendedInfo: false,
  });

  const tester: RuleTester<Theme> = {
    generator,

    generate(input, generate) {
      return generator.generate(input, makeOptions(generate));
    },

    async css(input, generate) {
      return (await tester.generate(input, generate)).css;
    },

    async layer(input, layer, generate) {
      return (await tester.generate(input, generate)).getLayer(layer);
    },

    async layers(input, includes, excludes, generate) {
      return (await tester.generate(input, generate)).getLayers(includes, excludes);
    },

    async imports(input, generate) {
      return tester.layer(input, LAYER_IMPORTS, generate);
    },

    async properties(input, generate) {
      return tester.layer(input, LAYER_PROPERTIES, generate);
    },

    async preflights(input, generate) {
      return tester.layer(input, LAYER_PREFLIGHTS, generate);
    },

    async shortcuts(input, generate) {
      return tester.layer(input, LAYER_SHORTCUTS, generate);
    },

    async recipes(input, generate) {
      return tester.layer(input, LAYER_RECIPES, generate);
    },

    async dynamic(input, generate) {
      return tester.layer(input, LAYER_DYNAMIC, generate);
    },

    async default(input, generate) {
      return tester.layer(input, LAYER_DEFAULT, generate);
    },

    async rule(input, generate) {
      return tester.layer(input, undefined, generate);
    },

    async shortcut(input, generate) {
      return tester.layer(input, generator.config.shortcutsLayer, generate);
    },

    async recipe(input, generate) {
      return tester.layer(createRecipeTestInput(input), generator.config.recipesLayer, generate);
    },

    async matched(input, generate) {
      return (await tester.generate(input, generate)).matched;
    },

    async assertCss(input, expected, assertOptions = {}) {
      const result = await tester.generate(input, assertOptions.generate);
      assertCssEquals(result.css, expected, assertOptions);
      return result;
    },

    async assertLayer(input, layer, expected, assertOptions = {}) {
      const result = await tester.generate(input, assertOptions.generate);
      assertCssEquals(result.getLayer(layer), expected, assertOptions);
      return result;
    },

    async assertImports(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_IMPORTS, expected, assertOptions);
    },

    async assertProperties(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_PROPERTIES, expected, assertOptions);
    },

    async assertPreflights(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_PREFLIGHTS, expected, assertOptions);
    },

    async assertShortcuts(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_SHORTCUTS, expected, assertOptions);
    },

    async assertRecipes(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_RECIPES, expected, assertOptions);
    },

    async assertDynamic(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_DYNAMIC, expected, assertOptions);
    },

    async assertDefault(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, LAYER_DEFAULT, expected, assertOptions);
    },

    async assertRule(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, undefined, expected, assertOptions);
    },

    async assertShortcut(input, expected, assertOptions = {}) {
      return tester.assertLayer(input, generator.config.shortcutsLayer, expected, assertOptions);
    },

    async assertRecipe(input, expected, assertOptions = {}) {
      const result = await tester.generate(createRecipeTestInput(input), assertOptions.generate);
      assertCssEquals(result.getLayer(generator.config.recipesLayer), expected, assertOptions);
      return result;
    },

    async assertMatched(input, expected, generate) {
      const result = await tester.generate(input, generate);
      assertStringArrayEquals([...result.matched].sort(), [...expected].sort(), "Matched token assertion failed");
      return result;
    },
  };

  return tester;
}

function toCreateTesterOptions<Theme extends object>(input: CreateTesterInput<Theme>, configOptions: CreateTesterConfigOptions<Theme>): CreateTesterOptions<Theme> {
  if (isCreateTesterOptions(input)) {
    const { config, preset, presets, generate, ...inputOptions } = input;
    const { preset: optionPreset, presets: optionPresets, generate: optionGenerate, ...extraOptions } = configOptions;

    return {
      ...inputOptions,
      ...extraOptions,
      config: mergeConfigPresets(config, preset, presets, optionPreset, optionPresets),
      generate: {
        ...generate,
        ...optionGenerate,
      },
    };
  }

  if (isRuleTesterPresetInput(input)) {
    return {
      ...configOptions,
      config: mergeConfigPresets(undefined, input, configOptions.preset, configOptions.presets),
    };
  }

  const { preset, presets, ...options } = configOptions;

  return {
    ...options,
    config: mergeConfigPresets(input, preset, presets),
  };
}

function mergeConfigPresets<Theme extends object>(config: UserConfig<Theme> | undefined, ...presetInputs: (RuleTesterPresetInput<Theme> | UserConfig<Theme>["presets"] | undefined)[]): UserConfig<Theme> | undefined {
  const presets = presetInputs.flatMap(toPresetArray);

  if (!presets.length) {
    return config;
  }

  return {
    ...config,
    presets: [...(config?.presets ?? []), ...presets],
  };
}

function toPresetArray<Theme extends object>(input: RuleTesterPresetInput<Theme> | UserConfig<Theme>["presets"] | undefined): NonNullable<UserConfig<Theme>["presets"]> {
  if (!input) return [];
  return Array.isArray(input) ? input : [input];
}

function isCreateTesterOptions<Theme extends object>(input: CreateTesterInput<Theme>): input is CreateTesterOptions<Theme> {
  return typeof input === "object" && input !== null && ("config" in input || "defaults" in input || "generate" in input || "preset" in input);
}

function isRuleTesterPresetInput<Theme extends object>(input: CreateTesterInput<Theme>): input is RuleTesterPresetInput<Theme> {
  if (Array.isArray(input) || typeof input === "function") return true;
  if (typeof input !== "object" || input === null) return false;
  if (typeof (input as Promise<unknown>).then === "function") return true;
  return typeof (input as { name?: unknown }).name === "string";
}

function assertStringArrayEquals(actual: string[], expected: string[], label: string) {
  if (actual.length !== expected.length || actual.some((item, index) => item !== expected[index])) {
    throw new Error(formatAssertionError(label, JSON.stringify(expected, null, 2), JSON.stringify(actual, null, 2)));
  }
}

function formatAssertionError(label: string, expected: string, actual: string) {
  return `${label}\n\nExpected:\n${expected}\n\nReceived:\n${actual}`;
}
