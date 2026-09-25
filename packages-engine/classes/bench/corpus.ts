/** Frozen workloads; schema 3 also reviews language condition case normalization. */
export const CORPUS_VERSION = 3;
export const CORPUS_SEED = 0x5eed1234;
export const COLD_INPUT_COUNT = 32_768;

export type BenchValue = unknown;
export type BenchMerger = (...values: BenchValue[]) => string;
export type BenchRecipe = (definition: unknown) => (...values: unknown[]) => unknown;
export interface BenchRuntime {
  cn: BenchMerger;
  recipe: BenchRecipe;
}
export interface Scenario {
  id: string;
  category: "stable" | "alternating" | "cold" | "unique" | "input" | "recipe";
  create(runtime: BenchRuntime): (index: number) => () => unknown;
}

export function shuffled<T>(values: readonly T[], seed = CORPUS_SEED): T[] {
  const result = [...values];
  let state = seed >>> 0;
  for (let index = result.length - 1; index > 0; index--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const other = (state >>> 0) % (index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

const profiles = {
  normal: ["p", "p-x", "m", "m-y", "font-size", "font-weight", "border-width", "border-color"],
  conditions: ["p@hover", "p-x@focus", "m!", "m-y@hover@focus", "font-size@lang-zh-HK", "font-weight@lang-zh-hk", "border-width!@hover", "border-color@group-hover"],
  composite: ["filter!", "brightness", "blur!", "transform!", "rotate-x", "skew-x!", "box-shadow", "shadow!", "scrollbar-color", "scrollbar-thumb!", "g-1", "g-1-color", "mask-g-linear-1", "mask-g-linear-1-color", "border-image", "border"],
  mixed: ["p", "custom", "icon", "icon-invalid", "display", "d", "scale-x!", "scale", "token", "border-spacing", "border-spacing-x!", "font-size"],
} as const;

function token(shape: string, value: number): string {
  if (shape === "icon") return `icon:lucide-${value}`;
  if (shape === "icon-invalid") return `icon:bad${value}`;
  if (shape === "token") return `shortcut${value}`;
  const suffix = shape.search(/[!@]/);
  return suffix < 0 ? `${shape}:${value}` : `${shape.slice(0, suffix)}:${value}${shape.slice(suffix)}`;
}

export function coldInput(profile: keyof typeof profiles, count: number, index: number, unique = false): string {
  const shapes = profiles[profile];
  return Array.from({ length: count }, (_, position) => {
    const value = unique ? index * count + position : position < 3 ? (index >>> (position * 5)) & 31 : (index + position * 7) & 31;
    return token(shapes[position % shapes.length], value);
  }).join(" ");
}

export const coldScenarios: readonly Scenario[] = Object.keys(profiles).flatMap((profile) =>
  [8, 16, 32].map((count) => ({
    id: `cold/${profile}/${count}`,
    category: "cold" as const,
    create: ({ cn }: BenchRuntime) => {
      const inputs = shuffled(Array.from({ length: COLD_INPUT_COUNT }, (_, index) => coldInput(profile as keyof typeof profiles, count, index)));
      return (index: number) => {
        const input = inputs[index % inputs.length];
        return () => cn(input);
      };
    },
  })),
);

const stableInputs = ["p:2 d:flex", "p:4 m:2", "font-size:2x icon:lucide-check", "font-size:3x icon:lucide-x"];
const longInputs = stableInputs.map((part, index) => `${part} ${coldInput("composite", 32, index)} ${coldInput("conditions", 32, index + 8)}`);

function fixed(id: string, category: Scenario["category"], args: readonly unknown[]): Scenario {
  return {
    id,
    category,
    create:
      ({ cn }) =>
      () =>
      () =>
        cn(...args),
  };
}

function recipeScenarios(): Scenario[] {
  return [
    {
      id: "recipe/single-compound-dynamic",
      category: "recipe",
      create: ({ recipe }) => {
        const apply = recipe({
          className: "d:flex p:2",
          variants: { size: { small: "p:2", large: "p:4" }, active: { true: "font-weight:700", false: "font-weight:400" } },
          defaultVariants: { size: "small" },
          compoundVariants: [{ size: "large", active: true, className: "p-x:6" }],
        });
        return (index) => {
          const props = { size: index & 1 ? "large" : "small", active: Boolean(index & 2), className: `m:${index & 31}` };
          return () => apply(props);
        };
      },
    },
    {
      id: "recipe/multi-all-slots-local-override",
      category: "recipe",
      create: ({ recipe }) => {
        const apply = recipe({
          className: { root: "d:flex p:2", icon: "icon:lucide-check", label: "font-size:2x" },
          variants: { size: { small: { root: "p:1" }, large: { root: "p:4", label: "font-size:3x" } } },
        });
        return (index) => {
          const props = { size: index & 1 ? "large" : "small" };
          const override = { size: "large", className: `m:${index & 31}` };
          return () => {
            const slots = apply(props) as Record<string, (...values: unknown[]) => string>;
            return [slots.root(override), slots.icon(), slots.label()];
          };
        };
      },
    },
    {
      id: "recipe/extension",
      category: "recipe",
      create: ({ recipe }) => {
        const base = recipe({ className: "p:2", variants: { size: { small: "m:1", large: "m:2" } } });
        const apply = recipe({ extend: base, className: "p:4", variants: { active: { true: "font-weight:700" } } });
        return (index) => {
          const props = { size: index & 1 ? "small" : "large", active: true };
          return () => apply(props);
        };
      },
    },
    {
      id: "recipe/cross-fragment-fallback",
      category: "recipe",
      create: ({ recipe }) => {
        const apply = recipe({ className: "{p:1;", variants: { size: { large: "p:2}@hover" } } });
        const props = { size: "large" };
        return () => () => apply(props);
      },
    },
  ];
}

const template = Object.assign(["p:", " m:", ""], { raw: ["p:", " m:", ""] });

export const scenarios: readonly Scenario[] = [
  ...[1, 2, 4].flatMap((arity) => [fixed(`stable/${arity}/short`, "stable", stableInputs.slice(0, arity)), fixed(`stable/${arity}/long`, "stable", longInputs.slice(0, arity))]),
  {
    id: "alternating/32-call-sites",
    category: "alternating",
    create: ({ cn }) => {
      const calls = shuffled(Array.from({ length: 32 }, (_, index) => Array.from({ length: (index % 4) + 1 }, (_, part) => coldInput("normal", 8, index + part * 32))));
      return (index) => {
        const args = calls[index % calls.length];
        return () => cn(...args);
      };
    },
  },
  ...coldScenarios,
  {
    id: "unique/all-tokens/16",
    category: "unique",
    create:
      ({ cn }) =>
      (index) => {
        const input = coldInput("mixed", 16, index, true);
        return () => cn(input);
      },
  },
  fixed("input/groups-literals", "input", ["{p:1;p:2}@hover content:'hello world' font-family:[sans serif]", "m:2"]),
  fixed("input/nested-arrays-dictionary", "input", [["p:1", ["m:2", false, null, { "p:4": true, "m:0": false }]], { "d:flex": true }]),
  fixed("input/tagged-template", "input", [template, 0, 2]),
  fixed("input/getter", "input", [
    {
      get "p:4"() {
        return true;
      },
      "d:flex": true,
    },
  ]),
  ...recipeScenarios(),
];

/** Optional third value preserves the pinned historical implementation's output. */
export type MergeFixture = readonly [input: string, current: string, historical?: string];
export const expectedMerges: readonly MergeFixture[] = [
  ["p-x:2 p:4", "p:4"],
  ["p:4 p-x:2", "p:4 p-x:2"],
  ["p:2 p-x:4!", "p:2 p-x:4!"],
  ["p:4 p:invalid", "p:invalid"],
  ["p:1 p-x:2 p-y:3", "p:1 p-x:2 p-y:3"],
  ["p:1@hover@focus p:2@focus@hover", "p:1@hover@focus p:2@focus@hover"],
  ["p:1@lang-zh-HK p:2@lang-zh-hk", "p:2@lang-zh-hk", "p:1@lang-zh-HK p:2@lang-zh-hk"],
  ["p:1@lang-ZH p:2@lang-zh", "p:2@lang-zh", "p:1@lang-ZH p:2@lang-zh"],
  ["p:1@!lang-ZH p:2@!lang-zh", "p:2@!lang-zh", "p:1@!lang-ZH p:2@!lang-zh"],
  ["p:1!@lang-ZH p:2@lang-zh", "p:1!@lang-ZH", "p:1!@lang-ZH p:2@lang-zh"],
  ["{p:1;p-x:2}@lang-ZH p:3@lang-zh", "p:3@lang-zh", "p:1@lang-ZH p-x:2@lang-ZH p:3@lang-zh"],
  ["filter:none!@lang-ZH brightness:50@lang-ZH blur:2!@lang-zh", "brightness:50@lang-ZH blur:2!@lang-zh", "filter:none!@lang-ZH blur:2!@lang-zh"],
  ["icon:bad@lang-ZH icon:other@lang-zh", "icon:other@lang-zh", "icon:bad@lang-ZH icon:other@lang-zh"],
  ["transform:none! rotate-x:30 skew-x:4!", "skew-x:4!"],
  ["filter:none! brightness:50 blur:2!", "brightness:50 blur:2!"],
  ["transform:none rotate-x:2!", "transform:none rotate-x:2!"],
  ["translate-x:2! translate:4", "translate-x:2!"],
  ["border-spacing-x:2! border-spacing:4", "border-spacing-x:2!"],
  ["g-1:red g-1-color:blue", "g-1-color:blue"],
  ["g-1:red! g-1-color:blue", "g-1:red! g-1-color:blue"],
  ["border-image:none border:1", "border:1"],
  ["border:1! border-image:none", "border:1!"],
  ["border-image:none! border-g:linear", "border-image:none! border-g:linear"],
  ["d:block display:flex", "d:block display:flex"],
  ["x:1 x:2! x:3", "x:2!"],
  ["icon:lucide-check icon:bad icon:lucide-x", "icon:lucide-x", "icon:bad icon:lucide-x"],
  ["icon:bad icon:other icon:bad", "icon:bad", "icon:other icon:bad"],
  ["icon:bad! icon:lucide-check", "icon:bad!", "icon:bad! icon:lucide-check"],
  ["icon! icon icon:bad", "icon! icon:bad", "icon! icon icon:bad"],
  ["{icon:bad;icon:other}@hover icon:bad@focus", "icon:other@hover icon:bad@focus", "icon:bad@hover icon:other@hover icon:bad@focus"],
  ["mask-g-linear-1-angle:1 mask-g-linear-1-angle:2", "mask-g-linear-1-angle:2"],
  ["filter filter:none blur", "filter filter:none blur"],
];

export function sequenceInputs(): string[] {
  const pool = Object.keys(profiles)
    .flatMap((profile) => Array.from({ length: 32 }, (_, index) => coldInput(profile as keyof typeof profiles, 16, index).split(" ")))
    .flat();
  const shuffledPool = shuffled(pool);
  return Array.from({ length: 4_096 }, (_, index) => Array.from({ length: 3 + (index % 10) }, (_, position) => shuffledPool[(index * 13 + position * 37) % shuffledPool.length]).join(" "));
}
