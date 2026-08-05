import { appendOwnArrayValue, type ClassValue, setOwnArrayIndex, toClassString } from "./merge";

export type ClassProp = {
  className?: ClassValue;
};

type RecipeMerger = (this: void, ...inputs: ClassValue[]) => string;
type RecipeDefinerOptions = {
  readonly apply?: never;
  readonly bind?: never;
  readonly call?: never;
  readonly length?: never;
  readonly merge: RecipeMerger;
  readonly prototype?: never;
};
type ReservedSlotName = "class" | "className" | "then" | "toJSON" | "toString" | "valueOf";
type ReservedVariantName = "class" | "className" | "classKeys";
type StaticallyUnsafeSchemaName = "__proto__";
type CanonicalKey<Key> = Key extends string ? Key : Key extends number ? `${Key}` : never;
type CanonicalKeys<Value> = CanonicalKey<Extract<keyof Value, string | number>>;
type SchemaWhitespace = "\u0009" | "\u000b" | "\u000c" | "\u0020" | "\u00a0" | "\u1680" | "\u2000" | "\u2001" | "\u2002" | "\u2003" | "\u2004" | "\u2005" | "\u2006" | "\u2007" | "\u2008" | "\u2009" | "\u200a" | "\u2028" | "\u2029" | "\u202f" | "\u205f" | "\u3000" | "\ufeff" | "\n" | "\r";
type StripLeadingWhitespace<Value extends string> = Value extends `${SchemaWhitespace}${infer Rest}` ? StripLeadingWhitespace<Rest> : Value;
type WhitespaceOnlyName<Name extends string> = Name extends unknown ? (StripLeadingWhitespace<Name> extends "" ? Name : never) : never;

type NumericChoiceInput<Key extends string> = Key extends `${infer Numeric extends number}` ? (number extends Numeric ? never : `${Numeric}` extends Key ? Numeric : never) : never;

type ChoiceInput<Choices extends string> = Choices | NumericChoiceInput<Choices> | (Extract<Choices, "true" | "false"> extends never ? never : boolean);
type VariantSelection<Choices extends string> = ChoiceInput<Choices> | null;
type VariantSchema = Readonly<Record<string, string>>;
// `any` is intentional: this is only an inference carrier for finite named
// interfaces. Self-key mapped validators below enforce every schema value.
type RecordInput = Readonly<Record<string, any>>;
type NonRecordInput = readonly unknown[] | ((...args: any[]) => any) | (abstract new (...args: any[]) => any);

type VariantSelections<Variants extends VariantSchema> = keyof Variants extends never
  ? Readonly<Record<symbol, unknown>>
  : {
      readonly [Name in keyof Variants]?: VariantSelection<Extract<Variants[Name], string>> | undefined;
    };

type DefinitionVariantSelections<Variants extends VariantSchema> = VariantSelections<Variants> & Readonly<Record<symbol, unknown>>;

/**
 * Read-only introspection snapshot carried by every recipe function so
 * tooling (dead-token guards, docs generators, Storybook controls) can
 * enumerate the variant space without parsing source. `slots` lists the
 * declared `className` object keys (empty for single-element recipes),
 * `variants` maps each axis to its choice names, `defaultVariants` reports
 * declared defaults (booleans in their normalized `"true"`/`"false"`
 * spelling), and `compoundVariantCount` counts the declared compound
 * entries.
 */
export interface RecipeIntrospection {
  readonly slots: readonly string[];
  readonly variants: Readonly<Record<string, readonly string[]>>;
  readonly defaultVariants: Readonly<Record<string, string>>;
  readonly compoundVariantCount: number;
}

type RecipeCarrier = {
  readonly [Symbol.unscopables]: never;
  readonly config: RecipeIntrospection;
};

type IsAny<Value> = 0 extends 1 & Value ? true : false;
type IsUnion<Value, Whole = Value> = IsAny<Value> extends true ? false : Value extends Whole ? ([Whole] extends [Value] ? false : true) : never;
type InvalidRecordShape<Value> = Value extends unknown ? (Value extends NonRecordInput ? true : false) : never;
type OptionalSchemaKeys<Value> = Value extends unknown
  ? {
      [Key in Extract<keyof Value, string | number>]-?: {} extends Pick<Value, Key> ? Key : never;
    }[Extract<keyof Value, string | number>]
  : never;
type OpenSchemaKeys<Value> = string extends keyof Value ? string : number extends keyof Value ? number : never;
type ValidateStableSchema<Value> = IsAny<Value> extends true ? unknown : true extends IsUnion<Value> ? never : true extends InvalidRecordShape<Value> ? never : OpenSchemaKeys<Value> extends never ? (OptionalSchemaKeys<Value> extends never ? unknown : never) : never;
type ValidateNonUnion<Value> = IsAny<Value> extends true ? unknown : true extends IsUnion<Value> ? never : unknown;
type ValidateRecordShape<Value> = IsAny<Value> extends true ? unknown : true extends InvalidRecordShape<Value> ? never : unknown;
type ValidateKnownKeys<Value, Keys extends PropertyKey> = IsAny<Value> extends true ? unknown : Exclude<Extract<keyof Value, string | number>, Keys> extends never ? unknown : never;
type ValidatePropsInput<Input, Props> = IsAny<Input> extends true ? unknown : true extends InvalidRecordShape<Exclude<Input, undefined>> ? never : Exclude<CanonicalKeys<Exclude<Input, undefined>>, CanonicalKeys<Props>> extends never ? unknown : never;

type SlotProps<Variants extends VariantSchema> = keyof Variants extends never ? ClassProp : VariantSelections<Variants> & ClassProp;
type SingleRecipeProps<Variants extends VariantSchema> = VariantSelections<Variants> & ClassProp;

type RecipeResult<Slots extends string, Variants extends VariantSchema> = {
  readonly [Slot in Slots]: <const Input>(props?: Input & SlotProps<Variants> & NoInfer<ValidatePropsInput<Input, SlotProps<Variants>>>) => string;
};

type TeaRecipeResult<Slots extends string, Variants extends VariantSchema> = RecipeResult<Slots, Variants>;
type TeaSingleRecipe<Variants extends VariantSchema> = (<const Input>(props?: Input & SingleRecipeProps<Variants> & NoInfer<ValidatePropsInput<Input, SingleRecipeProps<Variants>>>) => string) & RecipeCarrier;
type TeaMultiElementRecipe<Slots extends string, Variants extends VariantSchema> = (<const Input>(props?: Input & VariantSelections<Variants> & NoInfer<ValidatePropsInput<Input, VariantSelections<Variants>>>) => TeaRecipeResult<Slots, Variants>) & RecipeCarrier;

type BrandedRecipe = Function & RecipeCarrier;
type SingleBrandedRecipe = BrandedRecipe & ((props?: any) => string);
type MultiElementBrandedRecipe = BrandedRecipe & ((props?: any) => Readonly<Record<string, (props?: any) => string>>);

type SchemaFromSelections<Selections> = {
  readonly [Name in Exclude<Extract<keyof NonNullable<Selections>, string>, keyof ClassProp>]: Extract<NonNullable<Selections>[Name], string>;
};
type ParentSchema<Parent> = [Parent] extends [RecipeCarrier & ((props?: infer Selections) => infer Result)]
  ? {
      readonly classKeys: Result extends string ? never : Extract<keyof Result, string>;
      readonly variants: SchemaFromSelections<Selections>;
    }
  : { readonly classKeys: never; readonly variants: {} };
type ParentClassKeys<Parent> = Extract<ParentSchema<Parent>["classKeys"], string>;
type ParentVariants<Parent> = ParentSchema<Parent>["variants"] extends infer Variants extends VariantSchema ? Variants : {};
type StylesInput = RecordInput;
type SlotNames<Styles> = CanonicalKeys<Styles>;
type EffectiveSlots<Parent, Styles> = ParentClassKeys<Parent> | SlotNames<Styles>;
type SlotTargetMap<Slots extends string> = Readonly<Partial<Record<Slots, ClassValue>>>;
type VariantsInput = RecordInput;

type OwnVariantSchema<Variants> = [Variants] extends [VariantsInput]
  ? {
      readonly [Name in keyof Variants as CanonicalKey<Name>]: CanonicalKeys<Variants[Name]>;
    }
  : {};

type VariantChoicesAt<Schema, Name extends PropertyKey> = Extract<Schema extends Readonly<Record<Name, infer Choices>> ? Choices : never, string>;

type MergeVariantSchemas<Parent, Child> = {
  readonly [Name in Extract<keyof Parent | keyof Child, string>]: VariantChoicesAt<Parent, Name> | VariantChoicesAt<Child, Name>;
};

type EffectiveVariants<Parent, Variants> = MergeVariantSchemas<ParentVariants<Parent>, OwnVariantSchema<Variants>>;

type CompoundConditions<Variants extends VariantSchema> = {
  readonly [Name in keyof Variants]?: VariantSelection<Extract<Variants[Name], string>> | readonly [VariantSelection<Extract<Variants[Name], string>>, ...VariantSelection<Extract<Variants[Name], string>>[]];
};

type SingleCompoundDefinition<Variants extends VariantSchema> = {
  readonly className: string;
} & CompoundConditions<Variants>;

type MultiElementCompoundDefinition<Slots extends string, Variants extends VariantSchema> = (
  | {
      readonly className: SlotTargetMap<NoInfer<Slots>>;
      readonly classKeys?: never;
    }
  | {
      readonly className: string;
      readonly classKeys: readonly [NoInfer<Slots>, ...NoInfer<Slots>[]];
    }
) &
  CompoundConditions<Variants>;

type InvalidSlotNames<Styles> = Extract<SlotNames<Styles>, ReservedSlotName | StaticallyUnsafeSchemaName> | WhitespaceOnlyName<SlotNames<Styles>>;
type InvalidVariantNames<Variants> = Extract<CanonicalKeys<NonNullable<Variants>>, ReservedVariantName | StaticallyUnsafeSchemaName> | WhitespaceOnlyName<CanonicalKeys<NonNullable<Variants>>>;
type InvalidChoiceNames<Choices> = Extract<CanonicalKeys<Choices>, StaticallyUnsafeSchemaName>;
type AllowedSlotNames<Styles> = InvalidSlotNames<Styles> extends never ? unknown : never;
type AllowedVariantNames<Variants> = InvalidVariantNames<Variants> extends never ? unknown : never;
type ValidateStyles<Styles> = SlotNames<Styles> extends never ? never : Styles extends Readonly<Record<Extract<keyof Styles, string | number>, ClassValue>> ? unknown : never;
type SlotTargetNames<Targets> = Targets extends unknown ? CanonicalKeys<Targets> : never;
type ValidateSlotTargetValues<Targets> = Targets extends RecordInput
  ? {
      readonly [Name in keyof Targets]: Name extends symbol ? Targets[Name] : Targets[Name] extends ClassValue ? Targets[Name] : never;
    }
  : never;
type InvalidSlotTargetValueNames<Targets> = Targets extends RecordInput
  ? {
      readonly [Name in Extract<keyof Targets, string | number>]-?: IsAny<Targets[Name]> extends true ? never : Targets[Name] extends ClassValue ? never : Name;
    }[Extract<keyof Targets, string | number>]
  : never;
type ValidateSlotTargets<Targets, Slots extends string> =
  IsAny<Targets> extends true ? unknown : true extends InvalidRecordShape<Targets> ? never : [Targets] extends [RecordInput] ? (Exclude<SlotTargetNames<Targets>, Slots> extends never ? (InvalidSlotTargetValueNames<Targets> extends never ? ValidateSlotTargetValues<Targets> : never) : never) : never;
type ValidateSingleChoices<Choices> =
  ValidateStableSchema<Choices> extends never
    ? never
    : InvalidChoiceNames<Choices> extends never
      ? CanonicalKeys<Choices> extends never
        ? never
        : Choices extends RecordInput
          ? {
              readonly [Name in keyof Choices]: Name extends symbol ? Choices[Name] : IsAny<Choices[Name]> extends true ? unknown : [Choices[Name]] extends [string] ? Choices[Name] : never;
            }
          : never
      : never;
type ValidateMultiElementChoices<Choices, Slots extends string> =
  ValidateStableSchema<Choices> extends never
    ? never
    : InvalidChoiceNames<Choices> extends never
      ? CanonicalKeys<Choices> extends never
        ? never
        : Choices extends RecordInput
          ? {
              readonly [Name in keyof Choices]: ValidateSlotTargets<Choices[Name], Slots>;
            }
          : never
      : never;
type ValidateSingleVariants<Variants> = [Variants] extends [VariantsInput]
  ? {
      readonly [Name in keyof Variants]: ValidateSingleChoices<Variants[Name]>;
    }
  : unknown;
type ValidateMultiElementVariants<Variants, Slots extends string> = [Variants] extends [VariantsInput]
  ? {
      readonly [Name in keyof Variants]: ValidateMultiElementChoices<Variants[Name], Slots>;
    }
  : unknown;

type ValidateCompoundCondition<Condition> = undefined extends Condition ? never : Condition extends readonly [] ? never : Condition;
type ValidateSingleCompoundOutput<Output> = IsAny<Output> extends true ? unknown : [Output] extends [string] ? Output : never;
type ValidateMultiElementCompoundOutput<Output, Slots extends string> = SlotTargetNames<Output> extends never ? never : ValidateSlotTargets<Output, Slots>;
type HasDuplicateClassKeys<Targets extends readonly unknown[], Seen = never> = Targets extends readonly [infer Target, ...infer Rest] ? (Extract<Target, Seen> extends never ? HasDuplicateClassKeys<Rest, Seen | Target> : true) : false;
type ValidateCompoundClassKeys<Targets, Slots extends string> = IsAny<Targets> extends true ? unknown : Targets extends readonly [unknown, ...unknown[]] ? (Exclude<Targets[number], Slots> extends never ? (HasDuplicateClassKeys<Targets> extends false ? Targets : never) : never) : never;
type ValidateSingleCompoundEntry<Entry, Variants extends VariantSchema> =
  true extends InvalidRecordShape<Entry>
    ? never
    : Entry extends RecordInput
      ? {
          readonly [Name in keyof Entry]: Name extends symbol ? Entry[Name] : Name extends "className" ? ValidateSingleCompoundOutput<Entry[Name]> : Name extends string | number ? (CanonicalKey<Name> extends keyof Variants ? ValidateCompoundCondition<Entry[Name]> : never) : never;
        }
      : never;
type ValidateMultiElementCompoundEntry<Entry, Slots extends string, Variants extends VariantSchema> =
  true extends InvalidRecordShape<Entry>
    ? never
    : Entry extends RecordInput
      ? "classKeys" extends OptionalSchemaKeys<Entry>
        ? never
        : {
            readonly [Name in keyof Entry]: Name extends symbol
              ? Entry[Name]
              : Name extends "className"
                ? "classKeys" extends keyof Entry
                  ? ValidateSingleCompoundOutput<Entry[Name]>
                  : ValidateMultiElementCompoundOutput<Entry[Name], Slots>
                : Name extends "classKeys"
                  ? ValidateCompoundClassKeys<Entry[Name], Slots>
                  : Name extends string | number
                    ? CanonicalKey<Name> extends keyof Variants
                      ? ValidateCompoundCondition<Entry[Name]>
                      : never
                    : never;
          }
      : never;

type ValidateSingleCompounds<Compounds, Variants extends VariantSchema> = Compounds extends readonly unknown[]
  ? {
      readonly [Index in keyof Compounds]: ValidateSingleCompoundEntry<Compounds[Index], Variants>;
    }
  : unknown;
type ValidateMultiElementCompounds<Compounds, Slots extends string, Variants extends VariantSchema> = Compounds extends readonly unknown[]
  ? {
      readonly [Index in keyof Compounds]: ValidateMultiElementCompoundEntry<Compounds[Index], Slots, Variants>;
    }
  : unknown;

type SingleRecipeDefinition<Style extends string, Parent extends SingleBrandedRecipe | undefined, Variants extends VariantsInput | undefined, Compounds extends readonly SingleCompoundDefinition<EffectiveVariants<Parent, Variants>>[] | undefined> = {
  readonly className: Style;
  readonly variants?: (Variants & ValidateStableSchema<Exclude<Variants, undefined>> & AllowedVariantNames<Variants> & ValidateSingleVariants<Variants>) | undefined;
  readonly defaultVariants?: DefinitionVariantSelections<NoInfer<EffectiveVariants<Parent, Variants>>> | undefined;
  readonly compoundVariants?: (Compounds & ValidateSingleCompounds<Compounds, EffectiveVariants<Parent, Variants>>) | undefined;
  readonly extend?: (Parent & ValidateNonUnion<Parent>) | undefined;
};

type MultiElementRecipeDefinition<Styles extends StylesInput, Parent extends MultiElementBrandedRecipe | undefined, Variants extends VariantsInput | undefined, Compounds extends readonly MultiElementCompoundDefinition<EffectiveSlots<Parent, Styles>, EffectiveVariants<Parent, Variants>>[] | undefined> = {
  readonly className: Styles & ValidateStyles<Styles> & ValidateStableSchema<Styles> & AllowedSlotNames<Styles>;
  readonly variants?: (Variants & ValidateStableSchema<Exclude<Variants, undefined>> & AllowedVariantNames<Variants> & ValidateMultiElementVariants<Variants, EffectiveSlots<Parent, Styles>>) | undefined;
  readonly defaultVariants?: DefinitionVariantSelections<NoInfer<EffectiveVariants<Parent, Variants>>> | undefined;
  readonly compoundVariants?: (Compounds & ValidateMultiElementCompounds<Compounds, EffectiveSlots<Parent, Styles>, EffectiveVariants<Parent, Variants>>) | undefined;
  readonly extend?: (Parent & ValidateNonUnion<Parent>) | undefined;
};

type RecipeInference<Styles, Parent, Variants, Compounds> = {
  readonly className: Styles;
  readonly variants?: Variants | undefined;
  readonly compoundVariants?: Compounds | undefined;
  readonly extend?: Parent;
};

type ExtendedRecipeInference<Styles, Parent, Variants, Compounds> = Omit<RecipeInference<Styles, Parent, Variants, Compounds>, "extend"> & {
  readonly extend: Parent;
};

type InheritedRecipeInference<Parent, Variants, Compounds> = Omit<ExtendedRecipeInference<never, Parent, Variants, Compounds>, "className">;
type InheritedSingleRecipeDefinition<Parent extends SingleBrandedRecipe, Variants extends VariantsInput | undefined, Compounds extends readonly SingleCompoundDefinition<EffectiveVariants<Parent, Variants>>[] | undefined> = Omit<SingleRecipeDefinition<string, Parent, Variants, Compounds>, "className">;
type InheritedMultiElementRecipeDefinition<Parent extends MultiElementBrandedRecipe, Variants extends VariantsInput | undefined, Compounds extends readonly MultiElementCompoundDefinition<ParentClassKeys<Parent>, EffectiveVariants<Parent, Variants>>[] | undefined> = Omit<
  MultiElementRecipeDefinition<{}, Parent, Variants, Compounds>,
  "className"
>;
type RecipeDefinitionField = "className" | "compoundVariants" | "defaultVariants" | "extend" | "variants";
type ValidateDefinitionInput<Definition> = ValidateRecordShape<Definition> & ValidateKnownKeys<Definition, RecipeDefinitionField>;
type ValidateInheritedDefinitionInput<Definition> = ValidateRecordShape<Definition> & ValidateKnownKeys<Definition, Exclude<RecipeDefinitionField, "className">>;

export type RecipeDefiner = {
  <const Style extends string, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly SingleCompoundDefinition<EffectiveVariants<undefined, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: RecipeInference<Style, undefined, Variants, Compounds> & Definition & NoInfer<SingleRecipeDefinition<Style, undefined, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaSingleRecipe<EffectiveVariants<undefined, Variants>>;
  <const Parent extends SingleBrandedRecipe, const Style extends string, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly SingleCompoundDefinition<EffectiveVariants<Parent, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: ExtendedRecipeInference<Style, Parent, Variants, Compounds> & Definition & NoInfer<SingleRecipeDefinition<Style, Parent, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaSingleRecipe<EffectiveVariants<Parent, Variants>>;
  <const Parent extends SingleBrandedRecipe, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly SingleCompoundDefinition<EffectiveVariants<Parent, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: InheritedRecipeInference<Parent, Variants, Compounds> & Definition & NoInfer<InheritedSingleRecipeDefinition<Parent, Variants, Compounds>> & NoInfer<ValidateInheritedDefinitionInput<Definition>>,
  ): TeaSingleRecipe<EffectiveVariants<Parent, Variants>>;
  <const Styles extends StylesInput, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly MultiElementCompoundDefinition<EffectiveSlots<undefined, Styles>, EffectiveVariants<undefined, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: RecipeInference<Styles, undefined, Variants, Compounds> & Definition & NoInfer<MultiElementRecipeDefinition<Styles, undefined, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaMultiElementRecipe<EffectiveSlots<undefined, Styles>, EffectiveVariants<undefined, Variants>>;
  <const Parent extends MultiElementBrandedRecipe, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly MultiElementCompoundDefinition<ParentClassKeys<Parent>, EffectiveVariants<Parent, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: InheritedRecipeInference<Parent, Variants, Compounds> & Definition & NoInfer<InheritedMultiElementRecipeDefinition<Parent, Variants, Compounds>> & NoInfer<ValidateInheritedDefinitionInput<Definition>>,
  ): TeaMultiElementRecipe<ParentClassKeys<Parent>, EffectiveVariants<Parent, Variants>>;
  <
    const Parent extends MultiElementBrandedRecipe,
    const Styles extends StylesInput,
    const Variants extends VariantsInput | undefined = undefined,
    const Compounds extends readonly MultiElementCompoundDefinition<EffectiveSlots<Parent, Styles>, EffectiveVariants<Parent, Variants>>[] | undefined = undefined,
    const Definition = unknown,
  >(
    definition: ExtendedRecipeInference<Styles, Parent, Variants, Compounds> & Definition & NoInfer<MultiElementRecipeDefinition<Styles, Parent, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaMultiElementRecipe<EffectiveSlots<Parent, Styles>, EffectiveVariants<Parent, Variants>>;
};

export type VariantProps<Recipe> = Recipe extends RecipeCarrier & ((props?: infer Props) => unknown) ? VariantSelections<SchemaFromSelections<Props>> : never;

type PropertyRecord = Readonly<Record<string, unknown>>;
type SelectionState = string | null | undefined;

interface ChoicePlan {
  readonly fragmentsBySlot: readonly (readonly string[] | undefined)[];
}

interface VariantPlan {
  readonly name: string;
  readonly choices: Readonly<Record<string, ChoicePlan>>;
  readonly booleanCapable: boolean;
}

interface CompoundCondition {
  readonly variantIndex: number;
  readonly states: readonly SelectionState[];
}

interface CompoundPlan {
  readonly conditions: readonly CompoundCondition[];
  readonly fragmentsBySlot: readonly (readonly string[] | undefined)[];
}

interface CompiledPlan {
  readonly slotNames: readonly string[];
  readonly baseFragmentsBySlot: readonly (readonly string[] | undefined)[];
  readonly variants: readonly VariantPlan[];
  readonly defaultStates: readonly SelectionState[];
  readonly compounds: readonly CompoundPlan[];
  readonly compoundsBySlot: readonly (readonly CompoundPlan[] | undefined)[];
}

const propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
const CLASS_NAME_BOUNDARY = "definition.className";
const VARIANTS_BOUNDARY = "definition.variants";
const DEFAULTS_BOUNDARY = "definition.defaultVariants";
const COMPOUNDS_BOUNDARY = "definition.compoundVariants";
const DEFINER_OPTIONS_BOUNDARY = "createDefiner options";
const DEFINER_MERGE_BOUNDARY = `${DEFINER_OPTIONS_BOUNDARY}.merge`;
const RECIPE_PROPS_BOUNDARY = "recipe props";
const CLASS_NAME_FIELD = "className";
const CLASS_KEYS_FIELD = "classKeys";
const NULL_NOT_ALLOWED = "null is not allowed";
const REQUIRED_OWN_FIELD = "required own enumerable field";
const DEFINITION_FIELDS = new Set(["className", "variants", "defaultVariants", "compoundVariants", "extend"]);
const RESERVED_SLOT_NAMES = new Set(["class", "className", "then", "toJSON", "toString", "valueOf"]);
const RESERVED_VARIANT_NAMES = new Set(["class", "className", "classKeys"]);
const SNAPSHOT_KEY_SET_THRESHOLD = 16;

function snapshotKeySet(keys: readonly string[]): ReadonlySet<string> | undefined {
  return keys.length > SNAPSHOT_KEY_SET_THRESHOLD ? new Set(keys) : undefined;
}

function snapshotHasKey(keys: readonly string[], set: ReadonlySet<string> | undefined, key: string): boolean {
  return set?.has(key) ?? keys.includes(key);
}

function recipeError(boundary: string, reason: string): TypeError {
  return new TypeError(`[TeaCSS recipe] ${boundary}: ${reason}`);
}

function assertSchemaRecord(value: unknown, boundary: string): readonly string[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw recipeError(boundary, "expected a plain record");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw recipeError(boundary, "expected Object.prototype or null prototype");
  }
  return Object.keys(value);
}

function assertPropsRecord(value: unknown, boundary: string): readonly string[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw recipeError(boundary, "expected a non-null, non-array object");
  }
  return Object.keys(value);
}

function readOwnEnumerableField(record: object, key: PropertyKey, boundary: string): unknown {
  const descriptor = Reflect.getOwnPropertyDescriptor(record, key);
  if (descriptor === undefined || !descriptor.enumerable) {
    throw recipeError(boundary, "expected an own enumerable field");
  }
  if ("value" in descriptor) return descriptor.value;
  return descriptor.get === undefined ? undefined : Reflect.apply(descriptor.get, record, []);
}

function snapshotArrayLength(value: readonly unknown[], boundary: string): number {
  const descriptor = Reflect.getOwnPropertyDescriptor(value, "length");
  const length = descriptor !== undefined && "value" in descriptor ? descriptor.value : undefined;
  if (typeof length !== "number" || !Number.isInteger(length) || length < 0 || length >= 0xffffffff) {
    throw recipeError(boundary, "expected an array with a valid own length");
  }
  return length;
}

function assertDenseArray(value: unknown, boundary: string, allowEmpty: boolean): readonly unknown[] {
  if (!Array.isArray(value)) throw recipeError(boundary, "expected an array");
  const keys = Object.keys(value);
  const length = snapshotArrayLength(value, boundary);
  if (!allowEmpty && length === 0) throw recipeError(boundary, "expected a non-empty array");
  if (keys.length !== length) throw recipeError(boundary, "expected a dense own-indexed array");
  for (const key of keys) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0 || index >= length || String(index) !== key) throw recipeError(boundary, "expected a dense own-indexed array");
  }
  const snapshot = createDenseSlots<unknown>(length);
  for (let index = 0; index < length; index++) {
    snapshot[index] = readOwnEnumerableField(value, index, `${boundary}[${index}]`);
  }
  return snapshot;
}

function assertNonWhitespaceName(name: string, boundary: string): void {
  if (name.trim().length === 0) throw recipeError(boundary, "name must contain a non-whitespace character");
}

function normalizeFragment(value: ClassValue): string | undefined {
  const normalized = toClassString([value]);
  return normalized.length === 0 ? undefined : normalized;
}

function appendFragment(target: (readonly string[] | undefined)[], index: number, fragment: string | undefined): void {
  if (fragment === undefined) return;
  const existing = propertyIsEnumerable.call(target, index) ? target[index] : undefined;
  target[index] = existing === undefined ? [fragment] : [...existing, fragment];
}

function createDenseSlots<Value>(length: number): (Value | undefined)[] {
  // Own elements at every index, like Array.from, without its per-slot
  // callback; the `in` check keeps density under Array.prototype pollution.
  const slots = new Array<Value | undefined>(length);
  for (let index = 0; index < length; index++) {
    if (index in slots) {
      setOwnArrayIndex(slots, index, undefined);
    } else {
      slots[index] = undefined;
    }
  }
  return slots;
}

function createInlineBuffer<Value>(): (Value | undefined)[] {
  return [undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined];
}

// Own slots keep the measured common path fast; larger vectors fall back to explicit own-property creation.
const INLINE_BUFFER_CAPACITY = createInlineBuffer<never>().length;

function setBufferedArrayIndex<Value>(target: (Value | undefined)[], index: number, value: Value): void {
  if (index < INLINE_BUFFER_CAPACITY || !(index in target)) {
    target[index] = value;
  } else {
    setOwnArrayIndex(target, index, value);
  }
}

function cloneFragments(source: readonly (readonly string[] | undefined)[], length = source.length): (readonly string[] | undefined)[] {
  const clone = createDenseSlots<readonly string[]>(length);
  const sourceLength = Math.min(source.length, length);
  for (let index = 0; index < sourceLength; index++) {
    if (!propertyIsEnumerable.call(source, index)) continue;
    const fragments = source[index];
    if (fragments !== undefined) clone[index] = [...fragments];
  }
  return clone;
}

function cloneVariants(source: readonly VariantPlan[], slotCount: number): VariantPlan[] {
  return source.map((variant) => {
    const choices: Record<string, ChoicePlan> = Object.create(null);
    for (const key of Object.keys(variant.choices)) {
      choices[key] = {
        fragmentsBySlot: cloneFragments(variant.choices[key].fragmentsBySlot, slotCount),
      };
    }
    return {
      name: variant.name,
      choices,
      booleanCapable: variant.booleanCapable,
    };
  });
}

function selectionState(value: unknown, variant: VariantPlan, boundary: string): SelectionState {
  if (value === null) return null;
  if (typeof value === "string") {
    if (!propertyIsEnumerable.call(variant.choices, value)) {
      throw recipeError(boundary, `unknown choice ${JSON.stringify(value)}`);
    }
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw recipeError(boundary, "expected a finite numeric choice");
    const key = String(value);
    if (!propertyIsEnumerable.call(variant.choices, key)) {
      throw recipeError(boundary, `unknown choice ${JSON.stringify(key)}`);
    }
    return key;
  }
  if (typeof value === "boolean") {
    if (!variant.booleanCapable) throw recipeError(boundary, "boolean selection requires a true or false choice");
    return String(value);
  }
  throw recipeError(boundary, "expected null, a declared string or finite numeric choice, or a supported boolean state");
}

function compileClassName(
  classNameValue: unknown,
  parent: CompiledPlan | undefined,
  inherit: boolean,
): {
  readonly names: string[];
  readonly indexes: Record<string, number>;
  readonly baseFragments: (readonly string[] | undefined)[];
} {
  if (inherit) classNameValue = parent!.slotNames.length === 0 ? "" : {};
  if (typeof classNameValue === "string") {
    if (parent !== undefined && parent.slotNames.length > 0) {
      throw recipeError(CLASS_NAME_BOUNDARY, "must be a record when extending a multi-element recipe");
    }
    const baseFragments = parent === undefined ? createDenseSlots<readonly string[]>(1) : cloneFragments(parent.baseFragmentsBySlot, 1);
    appendFragment(baseFragments, 0, normalizeFragment(classNameValue));
    return { names: [], indexes: Object.create(null), baseFragments };
  }

  const keys = assertSchemaRecord(classNameValue, CLASS_NAME_BOUNDARY);
  if (parent !== undefined && parent.slotNames.length === 0) {
    throw recipeError(CLASS_NAME_BOUNDARY, "must be a string when extending a single-element recipe");
  }
  if (!inherit && keys.length === 0) throw recipeError(CLASS_NAME_BOUNDARY, "expected at least one named class");

  for (const name of keys) {
    const classBoundary = `${CLASS_NAME_BOUNDARY}.${name}`;
    assertNonWhitespaceName(name, classBoundary);
    if (RESERVED_SLOT_NAMES.has(name)) throw recipeError(classBoundary, "reserved class name");
  }

  const names = parent === undefined ? [] : [...parent.slotNames];
  const indexes: Record<string, number> = Object.create(null);
  for (let index = 0; index < names.length; index++) indexes[names[index]] = index;
  const baseFragments = parent === undefined ? [] : cloneFragments(parent.baseFragmentsBySlot);
  const classes = classNameValue as PropertyRecord;

  for (const name of keys) {
    let index = indexes[name];
    if (index === undefined) {
      index = names.length;
      appendOwnArrayValue(names, name);
      indexes[name] = index;
      appendOwnArrayValue(baseFragments, undefined);
    }
    appendFragment(baseFragments, index, normalizeFragment(readOwnEnumerableField(classes, name, `${CLASS_NAME_BOUNDARY}.${name}`) as ClassValue));
  }

  return { names, indexes, baseFragments };
}

function compileStyleOutput(fragmentsBySlot: (readonly string[] | undefined)[], value: unknown, single: boolean, slotIndexes: Readonly<Record<string, number>>, boundary: string, requireTarget: boolean): void {
  if (single) {
    if (typeof value !== "string") throw recipeError(boundary, "expected a primitive string");
    appendFragment(fragmentsBySlot, 0, normalizeFragment(value));
    return;
  }

  const targetNames = assertSchemaRecord(value, boundary);
  if (requireTarget && targetNames.length === 0) throw recipeError(boundary, "expected at least one class target");
  const targetRecord = value as PropertyRecord;
  for (const targetName of targetNames) {
    const slotIndex = slotIndexes[targetName];
    if (slotIndex === undefined) throw recipeError(`${boundary}.${targetName}`, "unknown class target");
    const targetBoundary = `${boundary}.${targetName}`;
    appendFragment(fragmentsBySlot, slotIndex, normalizeFragment(readOwnEnumerableField(targetRecord, targetName, targetBoundary) as ClassValue));
  }
}

function compileVariants(
  variantsValue: unknown,
  parent: CompiledPlan | undefined,
  single: boolean,
  slotIndexes: Readonly<Record<string, number>>,
  slotCount: number,
): {
  readonly variants: VariantPlan[];
  readonly indexes: Record<string, number>;
} {
  const variants = parent === undefined ? [] : cloneVariants(parent.variants, slotCount);
  const indexes: Record<string, number> = Object.create(null);
  for (let index = 0; index < variants.length; index++) indexes[variants[index].name] = index;
  if (variantsValue === undefined) return { variants, indexes };
  if (variantsValue === null) throw recipeError(VARIANTS_BOUNDARY, NULL_NOT_ALLOWED);

  const variantNames = assertSchemaRecord(variantsValue, VARIANTS_BOUNDARY);
  const variantsRecord = variantsValue as PropertyRecord;

  for (const name of variantNames) {
    const variantBoundary = `${VARIANTS_BOUNDARY}.${name}`;
    assertNonWhitespaceName(name, variantBoundary);
    if (RESERVED_VARIANT_NAMES.has(name)) throw recipeError(variantBoundary, "reserved variant name");
    const choicesValue = readOwnEnumerableField(variantsRecord, name, variantBoundary);
    const choiceNames = assertSchemaRecord(choicesValue, variantBoundary);
    if (choiceNames.length === 0) throw recipeError(variantBoundary, "expected at least one choice");
    const choicesRecord = choicesValue as PropertyRecord;

    let variantIndex = indexes[name];
    let mutableChoices: Record<string, ChoicePlan>;
    if (variantIndex === undefined) {
      variantIndex = variants.length;
      indexes[name] = variantIndex;
      mutableChoices = Object.create(null);
      appendOwnArrayValue(variants, {
        name,
        choices: mutableChoices,
        booleanCapable: false,
      });
    } else {
      mutableChoices = variants[variantIndex].choices as Record<string, ChoicePlan>;
    }

    for (const choiceName of choiceNames) {
      const choiceBoundary = `${variantBoundary}.${choiceName}`;
      const targetValue = readOwnEnumerableField(choicesRecord, choiceName, choiceBoundary);
      const previousChoice = mutableChoices[choiceName];
      const fragmentsBySlot = previousChoice === undefined ? createDenseSlots<readonly string[]>(slotCount) : cloneFragments(previousChoice.fragmentsBySlot, slotCount);
      compileStyleOutput(fragmentsBySlot, targetValue, single, slotIndexes, choiceBoundary, false);

      mutableChoices[choiceName] = { fragmentsBySlot };
    }

    variants[variantIndex] = {
      name,
      choices: mutableChoices,
      booleanCapable: propertyIsEnumerable.call(mutableChoices, "true") || propertyIsEnumerable.call(mutableChoices, "false"),
    };
  }

  return { variants, indexes };
}

function compileDefaults(defaultsValue: unknown, parent: CompiledPlan | undefined, variants: readonly VariantPlan[], variantIndexes: Readonly<Record<string, number>>): SelectionState[] {
  const defaults = createDenseSlots<SelectionState>(variants.length);
  if (parent !== undefined) {
    const parentLength = Math.min(parent.defaultStates.length, variants.length);
    for (let index = 0; index < parentLength; index++) {
      if (propertyIsEnumerable.call(parent.defaultStates, index)) defaults[index] = parent.defaultStates[index];
    }
  }
  if (defaultsValue === undefined) return defaults;
  if (defaultsValue === null) throw recipeError(DEFAULTS_BOUNDARY, NULL_NOT_ALLOWED);

  const keys = assertSchemaRecord(defaultsValue, DEFAULTS_BOUNDARY);
  const keySet = snapshotKeySet(keys);
  for (const name of keys) {
    if (variantIndexes[name] === undefined) throw recipeError(`${DEFAULTS_BOUNDARY}.${name}`, "unknown variant");
  }
  const record = defaultsValue as PropertyRecord;
  for (let index = 0; index < variants.length; index++) {
    const variant = variants[index];
    if (!snapshotHasKey(keys, keySet, variant.name)) continue;
    const boundary = `${DEFAULTS_BOUNDARY}.${variant.name}`;
    const value = readOwnEnumerableField(record, variant.name, boundary);
    if (value !== undefined) defaults[index] = selectionState(value, variant, boundary);
  }
  return defaults;
}

function compileConditionStates(value: unknown, variant: VariantPlan, boundary: string): readonly SelectionState[] {
  if (!Array.isArray(value)) {
    if (value === undefined) throw recipeError(boundary, "undefined is not a condition");
    return [selectionState(value, variant, boundary)];
  }
  const values = assertDenseArray(value, boundary, false);
  const states: SelectionState[] = [];
  for (let index = 0; index < values.length; index++) {
    const member = values[index];
    if (member === undefined) throw recipeError(`${boundary}[${index}]`, "undefined is not a condition");
    appendOwnArrayValue(states, selectionState(member, variant, `${boundary}[${index}]`));
  }
  return states;
}

function compileCompounds(compoundsValue: unknown, parent: CompiledPlan | undefined, single: boolean, slotIndexes: Readonly<Record<string, number>>, slotCount: number, variants: readonly VariantPlan[], variantIndexes: Readonly<Record<string, number>>): CompoundPlan[] {
  const compounds =
    parent === undefined
      ? []
      : parent.compounds.map((compound) => ({
          conditions: compound.conditions,
          fragmentsBySlot: cloneFragments(compound.fragmentsBySlot, slotCount),
        }));
  if (compoundsValue === undefined) return compounds;
  if (compoundsValue === null) throw recipeError(COMPOUNDS_BOUNDARY, NULL_NOT_ALLOWED);

  const entries = assertDenseArray(compoundsValue, COMPOUNDS_BOUNDARY, true);
  for (let entryIndex = 0; entryIndex < entries.length; entryIndex++) {
    const entryValue = entries[entryIndex];
    const entryBoundary = `${COMPOUNDS_BOUNDARY}[${entryIndex}]`;
    const keys = assertSchemaRecord(entryValue, entryBoundary);
    const keySet = snapshotKeySet(keys);
    const hasClassKeys = snapshotHasKey(keys, keySet, CLASS_KEYS_FIELD);
    if (!snapshotHasKey(keys, keySet, CLASS_NAME_FIELD)) {
      throw recipeError(`${entryBoundary}.className`, single || hasClassKeys ? "required own enumerable string" : "required own enumerable class map");
    }
    for (const name of keys) {
      if (name === CLASS_NAME_FIELD || name === CLASS_KEYS_FIELD) continue;
      const variantIndex = variantIndexes[name];
      if (variantIndex === undefined) throw recipeError(`${entryBoundary}.${name}`, "unknown variant condition");
    }

    const record = entryValue as PropertyRecord;
    const conditions: CompoundCondition[] = [];
    for (let variantIndex = 0; variantIndex < variants.length; variantIndex++) {
      const variant = variants[variantIndex];
      if (!snapshotHasKey(keys, keySet, variant.name)) continue;
      const boundary = `${entryBoundary}.${variant.name}`;
      appendOwnArrayValue(conditions, {
        variantIndex,
        states: compileConditionStates(readOwnEnumerableField(record, variant.name, boundary), variant, boundary),
      });
    }

    const classNameBoundary = `${entryBoundary}.className`;
    const classNameValue = readOwnEnumerableField(record, CLASS_NAME_FIELD, classNameBoundary);
    const fragmentsBySlot = createDenseSlots<readonly string[]>(slotCount);
    if (hasClassKeys) {
      const classKeysBoundary = `${entryBoundary}.classKeys`;
      if (single) throw recipeError(classKeysBoundary, "only valid for multi-element recipes");
      if (typeof classNameValue !== "string") throw recipeError(classNameBoundary, "expected a primitive string when classKeys is present");
      const targetNames = assertDenseArray(readOwnEnumerableField(record, CLASS_KEYS_FIELD, classKeysBoundary), classKeysBoundary, false);
      const fragment = normalizeFragment(classNameValue);
      for (let targetIndex = 0; targetIndex < targetNames.length; targetIndex++) {
        const targetName = targetNames[targetIndex];
        const targetBoundary = `${classKeysBoundary}[${targetIndex}]`;
        if (typeof targetName !== "string") throw recipeError(targetBoundary, "expected a declared class name");
        const slotIndex = slotIndexes[targetName];
        if (slotIndex === undefined) throw recipeError(targetBoundary, "unknown class target");
        if (targetNames.indexOf(targetName) !== targetIndex) throw recipeError(targetBoundary, `duplicate class target ${JSON.stringify(targetName)}`);
        appendFragment(fragmentsBySlot, slotIndex, fragment);
      }
    } else {
      compileStyleOutput(fragmentsBySlot, classNameValue, single, slotIndexes, classNameBoundary, true);
    }
    appendOwnArrayValue(compounds, { conditions, fragmentsBySlot });
  }
  return compounds;
}

function compileDefinition(value: unknown, registry: WeakMap<Function, CompiledPlan>): CompiledPlan {
  const keys = assertSchemaRecord(value, "definition");
  for (const key of keys) {
    if (!DEFINITION_FIELDS.has(key)) throw recipeError(`definition.${key}`, "unknown field");
  }
  const definition = value as PropertyRecord;

  let parent: CompiledPlan | undefined;
  if (keys.includes("extend")) {
    const extend = readOwnEnumerableField(definition, "extend", "definition.extend");
    if (extend !== undefined) {
      if (typeof extend !== "function" || (parent = registry.get(extend)) === undefined) {
        throw recipeError("definition.extend", "expected a recipe from this exact definer");
      }
    }
  }

  const hasClassName = keys.includes(CLASS_NAME_FIELD);
  if (!hasClassName && parent === undefined) throw recipeError(CLASS_NAME_BOUNDARY, REQUIRED_OWN_FIELD);
  const compiledClassName = compileClassName(hasClassName ? readOwnEnumerableField(definition, CLASS_NAME_FIELD, CLASS_NAME_BOUNDARY) : undefined, parent, !hasClassName);
  const slotCount = compiledClassName.baseFragments.length;
  const single = compiledClassName.names.length === 0;
  const variantsValue = keys.includes("variants") ? readOwnEnumerableField(definition, "variants", VARIANTS_BOUNDARY) : undefined;
  const compiledVariants = compileVariants(variantsValue, parent, single, compiledClassName.indexes, slotCount);
  const defaultsValue = keys.includes("defaultVariants") ? readOwnEnumerableField(definition, "defaultVariants", DEFAULTS_BOUNDARY) : undefined;
  const defaultStates = compileDefaults(defaultsValue, parent, compiledVariants.variants, compiledVariants.indexes);
  const compoundsValue = keys.includes("compoundVariants") ? readOwnEnumerableField(definition, "compoundVariants", COMPOUNDS_BOUNDARY) : undefined;
  const compounds = compileCompounds(compoundsValue, parent, single, compiledClassName.indexes, slotCount, compiledVariants.variants, compiledVariants.indexes);
  const compoundsBySlot = createDenseSlots<CompoundPlan[]>(slotCount);
  for (const compound of compounds) {
    for (let slotIndex = 0; slotIndex < slotCount; slotIndex++) {
      if (compound.fragmentsBySlot[slotIndex] === undefined) continue;
      const slotCompounds = (compoundsBySlot[slotIndex] ??= []);
      appendOwnArrayValue(slotCompounds, compound);
    }
  }

  return {
    slotNames: compiledClassName.names,
    baseFragmentsBySlot: compiledClassName.baseFragments,
    variants: compiledVariants.variants,
    defaultStates,
    compounds,
    compoundsBySlot,
  };
}

function captureRecipeSelections(props: unknown, plan: CompiledPlan): readonly SelectionState[] {
  if (props === undefined) return plan.defaultStates;
  const keys = assertPropsRecord(props, RECIPE_PROPS_BOUNDARY);
  const keySet = snapshotKeySet(keys);
  if (snapshotHasKey(keys, keySet, "class")) throw recipeError(`${RECIPE_PROPS_BOUNDARY}.class`, "reserved field");
  if (snapshotHasKey(keys, keySet, CLASS_NAME_FIELD)) throw recipeError(`${RECIPE_PROPS_BOUNDARY}.className`, "caller classes belong to a style resolver");

  const record = props as PropertyRecord;
  let states: SelectionState[] | undefined;
  for (let index = 0; index < plan.variants.length; index++) {
    const variant = plan.variants[index];
    if (!snapshotHasKey(keys, keySet, variant.name)) continue;
    const boundary = `${RECIPE_PROPS_BOUNDARY}.${variant.name}`;
    const value = readOwnEnumerableField(record, variant.name, boundary);
    if (value === undefined) continue;
    states ??= [...plan.defaultStates];
    states[index] = selectionState(value, variant, boundary);
  }
  return states ?? plan.defaultStates;
}

function selectedState(captured: readonly SelectionState[], overrides: readonly SelectionState[] | undefined, index: number): SelectionState {
  if (overrides !== undefined) {
    const override = index < INLINE_BUFFER_CAPACITY || propertyIsEnumerable.call(overrides, index) ? overrides[index] : undefined;
    if (override !== undefined) return override;
  }
  return captured[index];
}

function compoundMatches(compound: CompoundPlan, captured: readonly SelectionState[], overrides: readonly (SelectionState | undefined)[] | undefined): boolean {
  for (const condition of compound.conditions) {
    const state = selectedState(captured, overrides, condition.variantIndex);
    let matched = false;
    for (const expected of condition.states) {
      if (state === expected) {
        matched = true;
        break;
      }
    }
    if (!matched) return false;
  }
  return true;
}

function appendFragments(inputs: ClassValue[], inputCount: number, fragments: readonly string[] | undefined): number {
  if (fragments === undefined) return inputCount;
  for (const fragment of fragments) {
    setBufferedArrayIndex(inputs, inputCount, fragment);
    inputCount++;
  }
  return inputCount;
}

function resolveStyle(plan: CompiledPlan, slotIndex: number, captured: readonly SelectionState[], props: unknown, merge: RecipeMerger, propsBoundary: string, resultBoundary: string): string {
  let overrides: (SelectionState | undefined)[] | undefined;
  let callerClassName: ClassValue | undefined;
  if (props !== undefined) {
    const keys = assertPropsRecord(props, propsBoundary);
    const keySet = snapshotKeySet(keys);
    if (snapshotHasKey(keys, keySet, "class")) throw recipeError(`${propsBoundary}.class`, "reserved field");
    const record = props as PropertyRecord;
    for (let variantIndex = 0; variantIndex < plan.variants.length; variantIndex++) {
      const variant = plan.variants[variantIndex];
      if (!snapshotHasKey(keys, keySet, variant.name)) continue;
      const boundary = `${propsBoundary}.${variant.name}`;
      const value = readOwnEnumerableField(record, variant.name, boundary);
      if (value === undefined) continue;
      overrides ??= createInlineBuffer<SelectionState>();
      setBufferedArrayIndex(overrides, variantIndex, selectionState(value, variant, boundary));
    }
    if (snapshotHasKey(keys, keySet, "className")) {
      callerClassName = readOwnEnumerableField(record, "className", `${propsBoundary}.className`) as ClassValue;
    }
  }

  const inputs = createInlineBuffer<ClassValue>() as ClassValue[];
  let inputCount = appendFragments(inputs, 0, plan.baseFragmentsBySlot[slotIndex]);
  for (let variantIndex = 0; variantIndex < plan.variants.length; variantIndex++) {
    const state = selectedState(captured, overrides, variantIndex);
    if (state === undefined || state === null) continue;
    const choice = plan.variants[variantIndex].choices[state];
    if (choice !== undefined) inputCount = appendFragments(inputs, inputCount, choice.fragmentsBySlot[slotIndex]);
  }
  const slotCompounds = plan.compoundsBySlot[slotIndex];
  if (slotCompounds !== undefined) {
    for (const compound of slotCompounds) {
      if (compoundMatches(compound, captured, overrides)) inputCount = appendFragments(inputs, inputCount, compound.fragmentsBySlot[slotIndex]);
    }
  }
  if (callerClassName !== undefined) {
    setBufferedArrayIndex(inputs, inputCount, callerClassName);
    inputCount++;
  }
  inputs.length = inputCount;

  const output = Reflect.apply(merge, undefined, inputs);
  if (typeof output !== "string") throw recipeError(resultBoundary, "merger must return a primitive string");
  return output;
}

// The snapshot objects keep `Object.prototype` so the public
// `Readonly<Record<…>>` typing holds (`hasOwnProperty` etc. work); axis names
// that collide with prototype members — including `__proto__` — are written
// with `defineProperty`, which creates own data properties unconditionally.
function setIntrospectionField<Value>(target: Record<string, Value>, key: string, value: Value): void {
  Object.defineProperty(target, key, { value, configurable: true, enumerable: true, writable: true });
}

function buildRecipeIntrospection(plan: CompiledPlan): RecipeIntrospection {
  const variants: Record<string, readonly string[]> = {};
  for (const variant of plan.variants) setIntrospectionField(variants, variant.name, Object.freeze(Object.keys(variant.choices)));
  const defaults: Record<string, string> = {};
  for (let index = 0; index < plan.variants.length; index++) {
    const state = plan.defaultStates[index];
    if (typeof state === "string") setIntrospectionField(defaults, plan.variants[index].name, state);
  }
  return Object.freeze({
    slots: Object.freeze([...plan.slotNames]),
    variants: Object.freeze(variants),
    defaultVariants: Object.freeze(defaults),
    compoundVariantCount: plan.compounds.length,
  });
}

function attachRecipeIntrospection<Fn extends Function>(recipe: Fn, plan: CompiledPlan): Fn {
  Object.defineProperty(recipe, "config", {
    value: buildRecipeIntrospection(plan),
    configurable: false,
    enumerable: false,
    writable: false,
  });
  return recipe;
}

function createRecipe(plan: CompiledPlan, merge: RecipeMerger): BrandedRecipe {
  if (plan.slotNames.length === 0) {
    return attachRecipeIntrospection(((props?: unknown) => resolveStyle(plan, 0, plan.defaultStates, props, merge, RECIPE_PROPS_BOUNDARY, "recipe result")) as TeaSingleRecipe<VariantSchema>, plan);
  }
  return attachRecipeIntrospection(
    ((props?: unknown) => {
      const captured = captureRecipeSelections(props, plan);
      const result: Record<string, (props?: unknown) => string> = Object.create(null);
      for (let slotIndex = 0; slotIndex < plan.slotNames.length; slotIndex++) {
        const name = plan.slotNames[slotIndex];
        result[name] = (styleProps?: unknown) => resolveStyle(plan, slotIndex, captured, styleProps, merge, `style props.${name}`, `style result.${name}`);
      }
      return result;
    }) as TeaMultiElementRecipe<string, VariantSchema>,
    plan,
  );
}

export function createDefiner<const Options = unknown>(options: { readonly merge: RecipeMerger } & Options & NoInfer<ValidateRecordShape<Options> & ValidateKnownKeys<Options, "merge">>): RecipeDefiner;
export function createDefiner(options: RecipeDefinerOptions): RecipeDefiner;
export function createDefiner(options: RecipeDefinerOptions): RecipeDefiner {
  const keys = assertSchemaRecord(options, DEFINER_OPTIONS_BOUNDARY);
  for (const key of keys) {
    if (key !== "merge") throw recipeError(DEFINER_OPTIONS_BOUNDARY, `unknown field ${JSON.stringify(key)}`);
  }
  if (!keys.includes("merge")) throw recipeError(DEFINER_MERGE_BOUNDARY, REQUIRED_OWN_FIELD);
  const mergeValue = readOwnEnumerableField(options, "merge", DEFINER_MERGE_BOUNDARY);
  if (typeof mergeValue !== "function") throw recipeError(DEFINER_MERGE_BOUNDARY, "expected a callable merger");
  const merge = mergeValue as RecipeMerger;

  const registry = new WeakMap<Function, CompiledPlan>();
  return ((definition: unknown) => {
    const plan = compileDefinition(definition, registry);
    const recipe = createRecipe(plan, merge);
    registry.set(recipe, plan);
    return recipe;
  }) as RecipeDefiner;
}
