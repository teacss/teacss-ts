import { type ClassValue, toClassString } from "./merge";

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
type ReservedPartName = "class" | "className" | "then" | "toJSON" | "toString" | "valueOf";
type ReservedVariantName = "class" | "className";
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

type RecipeCarrier = {
  readonly [Symbol.unscopables]: never;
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

type PartProps<Variants extends VariantSchema> = keyof Variants extends never ? ClassProp : VariantSelections<Variants> & ClassProp;

type RecipeResult<Parts extends string, Variants extends VariantSchema> = {
  readonly [Part in Parts]: <const Input>(props?: Input & PartProps<Variants> & NoInfer<ValidatePropsInput<Input, PartProps<Variants>>>) => string;
};

type TeaRecipeResult<Parts extends string, Variants extends VariantSchema> = RecipeResult<Parts, Variants>;
type TeaRecipe<Parts extends string, Variants extends VariantSchema> = (<const Input>(props?: Input & VariantSelections<Variants> & NoInfer<ValidatePropsInput<Input, VariantSelections<Variants>>>) => TeaRecipeResult<Parts, Variants>) & RecipeCarrier;

type BrandedRecipe = Function & RecipeCarrier;

type SchemaFromSelections<Selections> = {
  readonly [Name in Extract<keyof NonNullable<Selections>, string>]: Extract<NonNullable<Selections>[Name], string>;
};
type ParentSchema<Parent> = [Parent] extends [RecipeCarrier & ((props?: infer Selections) => infer Result)]
  ? {
      readonly parts: Extract<keyof Result, string>;
      readonly variants: SchemaFromSelections<Selections>;
    }
  : { readonly parts: never; readonly variants: {} };
type ParentParts<Parent> = Extract<ParentSchema<Parent>["parts"], string>;
type ParentVariants<Parent> = ParentSchema<Parent>["variants"] extends infer Variants extends VariantSchema ? Variants : {};
type PartsInput = RecordInput & { readonly root: ClassValue };
type PartNames<Parts> = CanonicalKeys<Parts>;
type EffectiveParts<Parent, Parts> = ParentParts<Parent> | PartNames<Parts>;
type PartTargetMap<Parts extends string> = Readonly<Partial<Record<Parts, ClassValue>>>;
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

type CompoundDefinition<Parts extends string, Variants extends VariantSchema> = {
  readonly className: PartTargetMap<NoInfer<Parts>>;
} & {
  readonly [Name in keyof Variants]?: VariantSelection<Extract<Variants[Name], string>> | readonly [VariantSelection<Extract<Variants[Name], string>>, ...VariantSelection<Extract<Variants[Name], string>>[]];
};

type InvalidPartNames<Parts> = Extract<PartNames<Parts>, ReservedPartName | StaticallyUnsafeSchemaName> | WhitespaceOnlyName<PartNames<Parts>>;
type InvalidVariantNames<Variants> = Extract<CanonicalKeys<NonNullable<Variants>>, ReservedVariantName | StaticallyUnsafeSchemaName> | WhitespaceOnlyName<CanonicalKeys<NonNullable<Variants>>>;
type InvalidChoiceNames<Choices> = Extract<CanonicalKeys<Choices>, StaticallyUnsafeSchemaName>;
type AllowedPartNames<Parts> = InvalidPartNames<Parts> extends never ? unknown : never;
type AllowedVariantNames<Variants> = InvalidVariantNames<Variants> extends never ? unknown : never;
type ValidateParts<Parts> = Parts extends Readonly<Record<Extract<keyof Parts, string | number>, ClassValue>> ? unknown : never;
type PartTargetNames<Targets> = Targets extends unknown ? CanonicalKeys<Targets> : never;
type ValidatePartTargetValues<Targets> = Targets extends RecordInput
  ? {
      readonly [Name in keyof Targets]: Name extends symbol ? Targets[Name] : Targets[Name] extends ClassValue ? Targets[Name] : never;
    }
  : never;
type InvalidPartTargetValueNames<Targets> = Targets extends RecordInput
  ? {
      readonly [Name in Extract<keyof Targets, string | number>]-?: IsAny<Targets[Name]> extends true ? never : Targets[Name] extends ClassValue ? never : Name;
    }[Extract<keyof Targets, string | number>]
  : never;
type ValidatePartTargets<Targets, Parts extends string> =
  IsAny<Targets> extends true ? unknown : true extends InvalidRecordShape<Targets> ? never : [Targets] extends [RecordInput] ? (Exclude<PartTargetNames<Targets>, Parts> extends never ? (InvalidPartTargetValueNames<Targets> extends never ? ValidatePartTargetValues<Targets> : never) : never) : never;
type ValidateChoices<Choices, Parts extends string> =
  ValidateStableSchema<Choices> extends never
    ? never
    : InvalidChoiceNames<Choices> extends never
      ? CanonicalKeys<Choices> extends never
        ? never
        : Choices extends RecordInput
          ? {
              readonly [Name in keyof Choices]: ValidatePartTargets<Choices[Name], Parts>;
            }
          : never
      : never;
type ValidateVariants<Variants, Parts extends string> = [Variants] extends [VariantsInput]
  ? {
      readonly [Name in keyof Variants]: ValidateChoices<Variants[Name], Parts>;
    }
  : unknown;

type ValidateCompoundCondition<Condition> = undefined extends Condition ? never : Condition extends readonly [] ? never : Condition;
type ValidateCompoundOutput<Output, Parts extends string> = PartTargetNames<Output> extends never ? never : ValidatePartTargets<Output, Parts>;
type ValidateCompoundEntry<Entry, Parts extends string, Variants extends VariantSchema> =
  true extends InvalidRecordShape<Entry>
    ? never
    : Entry extends RecordInput
      ? {
          readonly [Name in keyof Entry]: Name extends symbol ? Entry[Name] : Name extends "className" ? ValidateCompoundOutput<Entry[Name], Parts> : Name extends string | number ? (CanonicalKey<Name> extends keyof Variants ? ValidateCompoundCondition<Entry[Name]> : never) : never;
        }
      : never;

type ValidateCompounds<Compounds, Parts extends string, Variants extends VariantSchema> = Compounds extends readonly unknown[]
  ? {
      readonly [Index in keyof Compounds]: ValidateCompoundEntry<Compounds[Index], Parts, Variants>;
    }
  : unknown;

type RecipeDefinition<Parts extends PartsInput, Parent extends BrandedRecipe | undefined, Variants extends VariantsInput | undefined, Compounds extends readonly CompoundDefinition<EffectiveParts<Parent, Parts>, EffectiveVariants<Parent, Variants>>[] | undefined> = {
  readonly parts: Parts & ValidateParts<Parts> & ValidateStableSchema<Parts> & AllowedPartNames<Parts>;
  readonly variants?: (Variants & ValidateStableSchema<Exclude<Variants, undefined>> & AllowedVariantNames<Variants> & ValidateVariants<Variants, EffectiveParts<Parent, Parts>>) | undefined;
  readonly defaultVariants?: DefinitionVariantSelections<NoInfer<EffectiveVariants<Parent, Variants>>> | undefined;
  readonly compoundVariants?: (Compounds & ValidateCompounds<Compounds, EffectiveParts<Parent, Parts>, EffectiveVariants<Parent, Variants>>) | undefined;
  readonly extend?: (Parent & ValidateNonUnion<Parent>) | undefined;
};

type RecipeInference<Parts, Parent, Variants, Compounds> = {
  readonly parts: Parts;
  readonly variants?: Variants | undefined;
  readonly compoundVariants?: Compounds | undefined;
  readonly extend?: Parent;
};

type ExtendedRecipeInference<Parts, Parent, Variants, Compounds> = Omit<RecipeInference<Parts, Parent, Variants, Compounds>, "extend"> & {
  readonly extend: Parent;
};

type RecipeDefinitionField = "compoundVariants" | "defaultVariants" | "extend" | "parts" | "variants";
type ValidateDefinitionInput<Definition> = ValidateRecordShape<Definition> & ValidateKnownKeys<Definition, RecipeDefinitionField>;

export type RecipeDefiner = {
  <const Parts extends PartsInput, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly CompoundDefinition<EffectiveParts<undefined, Parts>, EffectiveVariants<undefined, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: RecipeInference<Parts, undefined, Variants, Compounds> & Definition & NoInfer<RecipeDefinition<Parts, undefined, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaRecipe<EffectiveParts<undefined, Parts>, EffectiveVariants<undefined, Variants>>;
  <const Parent extends BrandedRecipe, const Parts extends PartsInput, const Variants extends VariantsInput | undefined = undefined, const Compounds extends readonly CompoundDefinition<EffectiveParts<Parent, Parts>, EffectiveVariants<Parent, Variants>>[] | undefined = undefined, const Definition = unknown>(
    definition: ExtendedRecipeInference<Parts, Parent, Variants, Compounds> & Definition & NoInfer<RecipeDefinition<Parts, Parent, Variants, Compounds>> & NoInfer<ValidateDefinitionInput<Definition>>,
  ): TeaRecipe<EffectiveParts<Parent, Parts>, EffectiveVariants<Parent, Variants>>;
};

export type VariantProps<Recipe> = Recipe extends RecipeCarrier & ((props?: infer Props) => unknown) ? Exclude<Props, undefined> : never;

type PropertyRecord = Readonly<Record<string, unknown>>;
type SelectionState = string | null | undefined;

interface ChoicePlan {
  readonly fragmentsByPart: readonly (readonly string[] | undefined)[];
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
  readonly fragmentsByPart: readonly (readonly string[] | undefined)[];
}

interface CompiledPlan {
  readonly partNames: readonly string[];
  readonly partIndexes: Readonly<Record<string, number>>;
  readonly baseFragmentsByPart: readonly (readonly string[] | undefined)[];
  readonly variants: readonly VariantPlan[];
  readonly variantIndexes: Readonly<Record<string, number>>;
  readonly defaultStates: readonly SelectionState[];
  readonly compounds: readonly CompoundPlan[];
  readonly compoundsByPart: readonly (readonly CompoundPlan[] | undefined)[];
}

const propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
const DEFINITION_FIELDS = new Set(["parts", "variants", "defaultVariants", "compoundVariants", "extend"]);
const RESERVED_PART_NAMES = new Set(["class", "className", "then", "toJSON", "toString", "valueOf"]);
const RESERVED_VARIANT_NAMES = new Set(["class", "className"]);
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

function setOwnArrayIndex<Value>(target: Value[], index: number, value: Value): void {
  Object.defineProperty(target, index, {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
}

function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  if (index in target) {
    setOwnArrayIndex(target, index, value);
  } else {
    target[index] = value;
  }
}

function createDenseSlots<Value>(length: number): (Value | undefined)[] {
  return Array.from({ length }, () => undefined);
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

function cloneVariants(source: readonly VariantPlan[], partCount: number): VariantPlan[] {
  return source.map((variant) => {
    const choices: Record<string, ChoicePlan> = Object.create(null);
    for (const key of Object.keys(variant.choices)) {
      choices[key] = {
        fragmentsByPart: cloneFragments(variant.choices[key].fragmentsByPart, partCount),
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

function compileParts(
  partsValue: unknown,
  parent: CompiledPlan | undefined,
): {
  readonly names: string[];
  readonly indexes: Record<string, number>;
  readonly baseFragments: (readonly string[] | undefined)[];
} {
  const keys = assertSchemaRecord(partsValue, "definition.parts");
  if (keys.length === 0) throw recipeError("definition.parts", "expected at least root");
  if (!keys.includes("root")) throw recipeError("definition.parts.root", "required own enumerable part");

  for (const name of keys) {
    assertNonWhitespaceName(name, `definition.parts.${name}`);
    if (RESERVED_PART_NAMES.has(name)) throw recipeError(`definition.parts.${name}`, "reserved part name");
  }

  const names = parent === undefined ? [] : [...parent.partNames];
  const indexes: Record<string, number> = Object.create(null);
  for (let index = 0; index < names.length; index++) indexes[names[index]] = index;
  const baseFragments = parent === undefined ? [] : cloneFragments(parent.baseFragmentsByPart);
  const parts = partsValue as PropertyRecord;

  for (const name of keys) {
    let index = indexes[name];
    if (index === undefined) {
      index = names.length;
      appendOwnArrayValue(names, name);
      indexes[name] = index;
      appendOwnArrayValue(baseFragments, undefined);
    }
    appendFragment(baseFragments, index, normalizeFragment(readOwnEnumerableField(parts, name, `definition.parts.${name}`) as ClassValue));
  }

  return { names, indexes, baseFragments };
}

function compileVariants(
  variantsValue: unknown,
  parent: CompiledPlan | undefined,
  partIndexes: Readonly<Record<string, number>>,
  partCount: number,
): {
  readonly variants: VariantPlan[];
  readonly indexes: Record<string, number>;
} {
  const variants = parent === undefined ? [] : cloneVariants(parent.variants, partCount);
  const indexes: Record<string, number> = Object.create(null);
  for (let index = 0; index < variants.length; index++) indexes[variants[index].name] = index;
  if (variantsValue === undefined) return { variants, indexes };
  if (variantsValue === null) throw recipeError("definition.variants", "null is not allowed");

  const variantNames = assertSchemaRecord(variantsValue, "definition.variants");
  const variantsRecord = variantsValue as PropertyRecord;

  for (const name of variantNames) {
    assertNonWhitespaceName(name, `definition.variants.${name}`);
    if (RESERVED_VARIANT_NAMES.has(name)) throw recipeError(`definition.variants.${name}`, "reserved variant name");
    const choicesValue = readOwnEnumerableField(variantsRecord, name, `definition.variants.${name}`);
    const choiceNames = assertSchemaRecord(choicesValue, `definition.variants.${name}`);
    if (choiceNames.length === 0) throw recipeError(`definition.variants.${name}`, "expected at least one choice");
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
      const choiceBoundary = `definition.variants.${name}.${choiceName}`;
      const targetValue = readOwnEnumerableField(choicesRecord, choiceName, choiceBoundary);
      const targetNames = assertSchemaRecord(targetValue, choiceBoundary);
      const targetRecord = targetValue as PropertyRecord;
      const previousChoice = mutableChoices[choiceName];
      const fragmentsByPart = previousChoice === undefined ? createDenseSlots<readonly string[]>(partCount) : cloneFragments(previousChoice.fragmentsByPart, partCount);

      for (const targetName of targetNames) {
        const partIndex = partIndexes[targetName];
        if (partIndex === undefined) {
          throw recipeError(`definition.variants.${name}.${choiceName}.${targetName}`, "unknown part target");
        }
        const targetBoundary = `${choiceBoundary}.${targetName}`;
        appendFragment(fragmentsByPart, partIndex, normalizeFragment(readOwnEnumerableField(targetRecord, targetName, targetBoundary) as ClassValue));
      }

      mutableChoices[choiceName] = { fragmentsByPart };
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
  if (defaultsValue === null) throw recipeError("definition.defaultVariants", "null is not allowed");

  const keys = assertSchemaRecord(defaultsValue, "definition.defaultVariants");
  const keySet = snapshotKeySet(keys);
  for (const name of keys) {
    if (variantIndexes[name] === undefined) throw recipeError(`definition.defaultVariants.${name}`, "unknown variant");
  }
  const record = defaultsValue as PropertyRecord;
  for (let index = 0; index < variants.length; index++) {
    const variant = variants[index];
    if (!snapshotHasKey(keys, keySet, variant.name)) continue;
    const boundary = `definition.defaultVariants.${variant.name}`;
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

function compileCompounds(compoundsValue: unknown, parent: CompiledPlan | undefined, partIndexes: Readonly<Record<string, number>>, partCount: number, variants: readonly VariantPlan[], variantIndexes: Readonly<Record<string, number>>): CompoundPlan[] {
  const compounds =
    parent === undefined
      ? []
      : parent.compounds.map((compound) => ({
          conditions: compound.conditions,
          fragmentsByPart: cloneFragments(compound.fragmentsByPart, partCount),
        }));
  if (compoundsValue === undefined) return compounds;
  if (compoundsValue === null) throw recipeError("definition.compoundVariants", "null is not allowed");

  const entries = assertDenseArray(compoundsValue, "definition.compoundVariants", true);
  for (let entryIndex = 0; entryIndex < entries.length; entryIndex++) {
    const entryValue = entries[entryIndex];
    const entryBoundary = `definition.compoundVariants[${entryIndex}]`;
    const keys = assertSchemaRecord(entryValue, entryBoundary);
    const keySet = snapshotKeySet(keys);
    if (!snapshotHasKey(keys, keySet, "className")) throw recipeError(`${entryBoundary}.className`, "required own enumerable part map");
    for (const name of keys) {
      if (name === "className") continue;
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

    const classNameValue = readOwnEnumerableField(record, "className", `${entryBoundary}.className`);
    const targetNames = assertSchemaRecord(classNameValue, `${entryBoundary}.className`);
    if (targetNames.length === 0) throw recipeError(`${entryBoundary}.className`, "expected at least one part target");
    const targetRecord = classNameValue as PropertyRecord;
    const fragmentsByPart = createDenseSlots<readonly string[]>(partCount);
    for (const targetName of targetNames) {
      const partIndex = partIndexes[targetName];
      if (partIndex === undefined) throw recipeError(`${entryBoundary}.className.${targetName}`, "unknown part target");
      const targetBoundary = `${entryBoundary}.className.${targetName}`;
      appendFragment(fragmentsByPart, partIndex, normalizeFragment(readOwnEnumerableField(targetRecord, targetName, targetBoundary) as ClassValue));
    }
    appendOwnArrayValue(compounds, { conditions, fragmentsByPart });
  }
  return compounds;
}

function compileDefinition(value: unknown, registry: WeakMap<Function, CompiledPlan>): CompiledPlan {
  const keys = assertSchemaRecord(value, "definition");
  for (const key of keys) {
    if (!DEFINITION_FIELDS.has(key)) throw recipeError(`definition.${key}`, "unknown field");
  }
  if (!keys.includes("parts")) throw recipeError("definition.parts", "required own enumerable field");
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

  const compiledParts = compileParts(readOwnEnumerableField(definition, "parts", "definition.parts"), parent);
  const variantsValue = keys.includes("variants") ? readOwnEnumerableField(definition, "variants", "definition.variants") : undefined;
  const compiledVariants = compileVariants(variantsValue, parent, compiledParts.indexes, compiledParts.names.length);
  const defaultsValue = keys.includes("defaultVariants") ? readOwnEnumerableField(definition, "defaultVariants", "definition.defaultVariants") : undefined;
  const defaultStates = compileDefaults(defaultsValue, parent, compiledVariants.variants, compiledVariants.indexes);
  const compoundsValue = keys.includes("compoundVariants") ? readOwnEnumerableField(definition, "compoundVariants", "definition.compoundVariants") : undefined;
  const compounds = compileCompounds(compoundsValue, parent, compiledParts.indexes, compiledParts.names.length, compiledVariants.variants, compiledVariants.indexes);
  const compoundsByPart = createDenseSlots<CompoundPlan[]>(compiledParts.names.length);
  for (const compound of compounds) {
    for (let partIndex = 0; partIndex < compiledParts.names.length; partIndex++) {
      if (compound.fragmentsByPart[partIndex] === undefined) continue;
      const partCompounds = (compoundsByPart[partIndex] ??= []);
      appendOwnArrayValue(partCompounds, compound);
    }
  }

  return {
    partNames: compiledParts.names,
    partIndexes: compiledParts.indexes,
    baseFragmentsByPart: compiledParts.baseFragments,
    variants: compiledVariants.variants,
    variantIndexes: compiledVariants.indexes,
    defaultStates,
    compounds,
    compoundsByPart,
  };
}

function captureRecipeSelections(props: unknown, plan: CompiledPlan): readonly SelectionState[] {
  if (props === undefined) return plan.defaultStates;
  const keys = assertPropsRecord(props, "recipe props");
  const keySet = snapshotKeySet(keys);
  if (snapshotHasKey(keys, keySet, "class")) throw recipeError("recipe props.class", "reserved field");
  if (snapshotHasKey(keys, keySet, "className")) throw recipeError("recipe props.className", "caller classes belong to a part resolver");

  const record = props as PropertyRecord;
  let states: SelectionState[] | undefined;
  for (let index = 0; index < plan.variants.length; index++) {
    const variant = plan.variants[index];
    if (!snapshotHasKey(keys, keySet, variant.name)) continue;
    const boundary = `recipe props.${variant.name}`;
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

function resolvePart(plan: CompiledPlan, partIndex: number, captured: readonly SelectionState[], props: unknown, merge: RecipeMerger): string {
  let overrides: (SelectionState | undefined)[] | undefined;
  let callerClassName: ClassValue | undefined;
  if (props !== undefined) {
    const keys = assertPropsRecord(props, `part props.${plan.partNames[partIndex]}`);
    const keySet = snapshotKeySet(keys);
    if (snapshotHasKey(keys, keySet, "class")) throw recipeError(`part props.${plan.partNames[partIndex]}.class`, "reserved field");
    const record = props as PropertyRecord;
    for (let variantIndex = 0; variantIndex < plan.variants.length; variantIndex++) {
      const variant = plan.variants[variantIndex];
      if (!snapshotHasKey(keys, keySet, variant.name)) continue;
      const boundary = `part props.${plan.partNames[partIndex]}.${variant.name}`;
      const value = readOwnEnumerableField(record, variant.name, boundary);
      if (value === undefined) continue;
      overrides ??= createInlineBuffer<SelectionState>();
      setBufferedArrayIndex(overrides, variantIndex, selectionState(value, variant, boundary));
    }
    if (snapshotHasKey(keys, keySet, "className")) {
      callerClassName = readOwnEnumerableField(record, "className", `part props.${plan.partNames[partIndex]}.className`) as ClassValue;
    }
  }

  const inputs = createInlineBuffer<ClassValue>() as ClassValue[];
  let inputCount = appendFragments(inputs, 0, plan.baseFragmentsByPart[partIndex]);
  for (let variantIndex = 0; variantIndex < plan.variants.length; variantIndex++) {
    const state = selectedState(captured, overrides, variantIndex);
    if (state === undefined || state === null) continue;
    const choice = plan.variants[variantIndex].choices[state];
    if (choice !== undefined) inputCount = appendFragments(inputs, inputCount, choice.fragmentsByPart[partIndex]);
  }
  for (const compound of plan.compoundsByPart[partIndex] ?? []) {
    if (compoundMatches(compound, captured, overrides)) inputCount = appendFragments(inputs, inputCount, compound.fragmentsByPart[partIndex]);
  }
  if (callerClassName !== undefined) {
    setBufferedArrayIndex(inputs, inputCount, callerClassName);
    inputCount++;
  }
  inputs.length = inputCount;

  const output = Reflect.apply(merge, undefined, inputs);
  if (typeof output !== "string") throw recipeError(`part result.${plan.partNames[partIndex]}`, "merger must return a primitive string");
  return output;
}

function createRecipe(plan: CompiledPlan, merge: RecipeMerger): TeaRecipe<string, VariantSchema> {
  return ((props?: unknown) => {
    const captured = captureRecipeSelections(props, plan);
    const result: Record<string, (props?: unknown) => string> = Object.create(null);
    for (let partIndex = 0; partIndex < plan.partNames.length; partIndex++) {
      result[plan.partNames[partIndex]] = (partProps?: unknown) => resolvePart(plan, partIndex, captured, partProps, merge);
    }
    return result;
  }) as TeaRecipe<string, VariantSchema>;
}

export function createDefiner<const Options = unknown>(options: { readonly merge: RecipeMerger } & Options & NoInfer<ValidateRecordShape<Options> & ValidateKnownKeys<Options, "merge">>): RecipeDefiner;
export function createDefiner(options: RecipeDefinerOptions): RecipeDefiner;
export function createDefiner(options: RecipeDefinerOptions): RecipeDefiner {
  const keys = assertSchemaRecord(options, "createDefiner options");
  for (const key of keys) {
    if (key !== "merge") throw recipeError("createDefiner options", `unknown field ${JSON.stringify(key)}`);
  }
  if (!keys.includes("merge")) throw recipeError("createDefiner options.merge", "required own enumerable field");
  const mergeValue = readOwnEnumerableField(options, "merge", "createDefiner options.merge");
  if (typeof mergeValue !== "function") throw recipeError("createDefiner options.merge", "expected a callable merger");
  const merge = mergeValue as RecipeMerger;

  const registry = new WeakMap<Function, CompiledPlan>();
  return ((definition: unknown) => {
    const plan = compileDefinition(definition, registry);
    const recipe = createRecipe(plan, merge);
    registry.set(recipe, plan);
    return recipe;
  }) as RecipeDefiner;
}

const joinClassValues: RecipeMerger = (...inputs) => toClassString(inputs);
let defaultRecipeDefiner: RecipeDefiner | undefined;

export const defineRecipe = ((definition: unknown) => {
  defaultRecipeDefiner ??= createDefiner({
    merge: joinClassValues,
  });
  return defaultRecipeDefiner(definition as never);
}) as RecipeDefiner;
