import { type ClassValue, toClassString } from "./merge";

export type ClassProp =
  | {
      class?: ClassValue;
      className?: never;
    }
  | {
      class?: never;
      className?: ClassValue;
    };

type VariantDictionary = Record<string, Record<string, ClassValue>>;

type ChoiceInput<Key> = Key extends string ? (Key extends "true" | "false" ? boolean : Key extends `${infer Numeric extends number}` ? (`${Numeric}` extends Key ? Key | Numeric : Key) : Key) : Key;

type VariantSelection<Choices extends Record<string, ClassValue>> = ChoiceInput<Extract<keyof Choices, string | number>> | null;

type VariantSelections<Variants extends VariantDictionary> = {
  [Name in keyof Variants]?: VariantSelection<Variants[Name]>;
};

type CompoundConditions<Variants extends VariantDictionary> = {
  [Name in keyof Variants]?: VariantSelection<Variants[Name]> | readonly VariantSelection<Variants[Name]>[];
};

type CompoundDefinition<Variants extends VariantDictionary> = CompoundConditions<Variants> & ClassProp;

type VariantsConfig<Variants extends VariantDictionary | null | undefined> = {
  defaults?: ClassValue;
  variants?: Variants;
  defaultVariants?: Variants extends VariantDictionary ? VariantSelections<Variants> : never;
  compoundVariants?: Variants extends VariantDictionary ? readonly CompoundDefinition<Variants>[] : never;
};

type ComposerProps<Variants extends VariantDictionary | null | undefined> = [Variants] extends [VariantDictionary] ? VariantSelections<Extract<Variants, VariantDictionary>> & ClassProp : ClassProp;

type VariantComposer<Variants extends VariantDictionary | null | undefined> = (props?: ComposerProps<Variants>) => string;

export type VariantProps<Composer> = Composer extends (props?: infer Props) => string ? Omit<NonNullable<Props>, "class" | "className"> : never;

type PropertyRecord = Readonly<Record<string, unknown>>;

interface VariantDescriptor {
  readonly name: string;
  readonly classesByKey: ReadonlyMap<string, ClassValue>;
}

interface CompoundConditionDescriptor {
  readonly name: string;
  readonly acceptedValues: readonly unknown[];
}

interface CompoundDescriptor {
  readonly conditions: readonly CompoundConditionDescriptor[];
  readonly classValue: ClassValue | undefined;
  readonly classNameValue: ClassValue | undefined;
}

function isPropertyRecord(value: unknown): value is PropertyRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function compileVariantDescriptors(variants: VariantDictionary | null | undefined): readonly VariantDescriptor[] {
  if (variants == null) return [];

  const descriptors: VariantDescriptor[] = [];

  for (const [name, choices] of Object.entries(variants)) {
    descriptors.push({
      name,
      classesByKey: new Map(Object.entries(choices)),
    });
  }

  return descriptors;
}

function compileCompoundDescriptors(compoundVariants: unknown): readonly CompoundDescriptor[] {
  if (!Array.isArray(compoundVariants)) return [];

  const descriptors: CompoundDescriptor[] = [];

  for (const candidate of compoundVariants) {
    if (!isPropertyRecord(candidate)) continue;

    const conditions: CompoundConditionDescriptor[] = [];

    for (const [name, expected] of Object.entries(candidate)) {
      if (name === "class" || name === "className") continue;
      conditions.push({
        name,
        acceptedValues: Array.isArray(expected) ? expected : [expected],
      });
    }

    descriptors.push({
      conditions,
      classValue: candidate.class as ClassValue | undefined,
      classNameValue: candidate.className as ClassValue | undefined,
    });
  }

  return descriptors;
}

function copyDefinedProperties(source: unknown, destination: Map<string, unknown>): void {
  if (!isPropertyRecord(source)) return;

  for (const [name, value] of Object.entries(source)) {
    if (value !== undefined) destination.set(name, value);
  }
}

function createCompoundState(defaultVariants: unknown, props: unknown): ReadonlyMap<string, unknown> {
  const state = new Map<string, unknown>();
  copyDefinedProperties(defaultVariants, state);
  copyDefinedProperties(props, state);
  return state;
}

function compoundMatches(descriptor: CompoundDescriptor, state: ReadonlyMap<string, unknown>): boolean {
  for (const condition of descriptor.conditions) {
    const actual = state.get(condition.name);
    let matched = false;

    for (const expected of condition.acceptedValues) {
      if (actual === expected) {
        matched = true;
        break;
      }
    }

    if (!matched) return false;
  }

  return true;
}

function variantKey(providedValue: unknown, defaultValue: unknown): string | null {
  if (providedValue === null) return null;
  if (providedValue === false) return "false";
  if (providedValue === 0) return "0";
  if (providedValue) return String(providedValue);
  if (defaultValue === false) return "false";
  if (defaultValue === 0) return "0";
  return String(defaultValue);
}

export function defineVariants<const Variants extends VariantDictionary | null | undefined = undefined>(config?: VariantsConfig<Variants>): VariantComposer<Variants> {
  const variantDescriptors = compileVariantDescriptors(config?.variants);
  const compoundDescriptors = compileCompoundDescriptors(config?.compoundVariants);

  return (props?: ComposerProps<Variants>): string => {
    const propsRecord: PropertyRecord | undefined = isPropertyRecord(props) ? props : undefined;
    const defaultVariants: PropertyRecord | undefined = isPropertyRecord(config?.defaultVariants) ? config.defaultVariants : undefined;
    const classValues: ClassValue[] = [];

    if (config?.defaults !== undefined) classValues.push(config.defaults);

    for (const descriptor of variantDescriptors) {
      const choiceKey = variantKey(propsRecord?.[descriptor.name], defaultVariants?.[descriptor.name]);
      if (choiceKey !== null) classValues.push(descriptor.classesByKey.get(choiceKey));
    }

    if (compoundDescriptors.length !== 0) {
      const compoundState = createCompoundState(defaultVariants, propsRecord);
      for (const descriptor of compoundDescriptors) {
        if (compoundMatches(descriptor, compoundState)) {
          classValues.push(descriptor.classValue, descriptor.classNameValue);
        }
      }
    }

    if (propsRecord !== undefined) {
      classValues.push(propsRecord.class as ClassValue, propsRecord.className as ClassValue);
    }

    return toClassString(classValues);
  };
}
