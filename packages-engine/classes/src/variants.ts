import { type ClassValue, toClassString } from "./merge";

export type ClassProp = {
  className?: ClassValue;
};

type ReservedVariantName = "class" | "className";
type VariantDictionary = Record<string, Record<string, ClassValue>>;
type AllowedVariantDictionary<Variants extends VariantDictionary> = Extract<keyof Variants, ReservedVariantName> extends never ? Variants : never;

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
  variants?: Variants extends VariantDictionary ? AllowedVariantDictionary<Variants> : Variants;
  defaultVariants?: Variants extends VariantDictionary ? VariantSelections<Variants> : never;
  compoundVariants?: Variants extends VariantDictionary ? readonly CompoundDefinition<Variants>[] : never;
};

type ComposerProps<Variants extends VariantDictionary | null | undefined> = [Variants] extends [VariantDictionary] ? VariantSelections<Extract<Variants, VariantDictionary>> & ClassProp : ClassProp;

type VariantComposer<Variants extends VariantDictionary | null | undefined> = (props?: ComposerProps<Variants>) => string;

export type VariantProps<Composer> = Composer extends (props?: infer Props) => string ? Omit<NonNullable<Props>, ReservedVariantName> : never;

type PropertyRecord = Readonly<Record<string, unknown>>;
const propertyIsEnumerable = Object.prototype.propertyIsEnumerable;

interface VariantDescriptor {
  readonly name: string;
  readonly classesByKey: Readonly<Record<string, ClassValue>>;
}

interface CompoundConditionDescriptor {
  readonly selectionIndex: number;
  readonly expected: unknown;
}

interface CompoundDescriptor {
  readonly conditions: readonly CompoundConditionDescriptor[];
  readonly classNameValue: ClassValue | undefined;
}

interface CompiledCompounds {
  readonly descriptors: readonly CompoundDescriptor[];
  readonly selectionNames: readonly string[];
}

function isPropertyRecord(value: unknown): value is PropertyRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertAvailableVariantName(name: string): void {
  if (name === "class" || name === "className") throw new TypeError(`[TeaCSS variants] "${name}" is a reserved variant name`);
}

function compileVariantDescriptors(variants: VariantDictionary | null | undefined): readonly VariantDescriptor[] {
  if (variants == null) return [];

  const descriptors: VariantDescriptor[] = [];

  for (const [name, choices] of Object.entries(variants)) {
    assertAvailableVariantName(name);
    const classesByKey: Record<string, ClassValue> = Object.create(null);
    for (const [key, classValue] of Object.entries(choices)) classesByKey[key] = classValue;
    descriptors.push({
      name,
      classesByKey,
    });
  }

  return descriptors;
}

function compileCompoundDescriptors(compoundVariants: unknown): CompiledCompounds {
  if (!Array.isArray(compoundVariants)) return { descriptors: [], selectionNames: [] };

  const descriptors: CompoundDescriptor[] = [];
  const selectionNames: string[] = [];
  const selectionIndexes: Record<string, number> = Object.create(null);

  for (const candidate of compoundVariants) {
    if (!isPropertyRecord(candidate)) continue;

    const conditions: CompoundConditionDescriptor[] = [];

    for (const [name, expected] of Object.entries(candidate)) {
      if (name === "className") continue;
      assertAvailableVariantName(name);
      let selectionIndex = selectionIndexes[name];
      if (selectionIndex === undefined) {
        selectionIndex = selectionNames.length;
        selectionIndexes[name] = selectionIndex;
        selectionNames.push(name);
      }
      conditions.push({
        selectionIndex,
        expected,
      });
    }

    descriptors.push({
      conditions,
      classNameValue: candidate.className as ClassValue | undefined,
    });
  }

  return { descriptors, selectionNames };
}

function ownEnumerableValue(source: PropertyRecord | undefined, name: string): unknown {
  return source !== undefined && propertyIsEnumerable.call(source, name) ? source[name] : undefined;
}

function resolveCompoundSelections(names: readonly string[], defaultVariants: PropertyRecord | undefined, props: PropertyRecord | undefined): readonly unknown[] {
  const selections = new Array<unknown>(names.length);
  for (let index = 0; index < names.length; index++) {
    const name = names[index];
    const providedValue = ownEnumerableValue(props, name);
    selections[index] = providedValue === undefined ? ownEnumerableValue(defaultVariants, name) : providedValue;
  }
  return selections;
}

function compoundMatches(descriptor: CompoundDescriptor, selections: readonly unknown[]): boolean {
  for (const condition of descriptor.conditions) {
    const actual = selections[condition.selectionIndex];
    if (!Array.isArray(condition.expected)) {
      if (actual !== condition.expected) return false;
      continue;
    }

    let matched = false;
    for (const expected of condition.expected) {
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
  if (providedValue || providedValue === false || providedValue === 0) return String(providedValue);
  return String(defaultValue);
}

export function defineVariants<const Variants extends VariantDictionary | null | undefined = undefined>(config?: VariantsConfig<Variants>): VariantComposer<Variants> {
  const variantDescriptors = compileVariantDescriptors(config?.variants);
  const compounds = compileCompoundDescriptors(config?.compoundVariants);

  return (props?: ComposerProps<Variants>): string => {
    const propsRecord: PropertyRecord | undefined = isPropertyRecord(props) ? props : undefined;
    const configuredDefaultVariants = config?.defaultVariants;
    const configuredDefaults = config?.defaults;
    const defaultVariants: PropertyRecord | undefined = isPropertyRecord(configuredDefaultVariants) ? configuredDefaultVariants : undefined;
    const classValues: ClassValue[] = [];

    if (configuredDefaults !== undefined) classValues.push(configuredDefaults);

    for (const descriptor of variantDescriptors) {
      const choiceKey = variantKey(propsRecord?.[descriptor.name], defaultVariants?.[descriptor.name]);
      if (choiceKey !== null) classValues.push(descriptor.classesByKey[choiceKey]);
    }

    if (compounds.descriptors.length !== 0) {
      const selections = resolveCompoundSelections(compounds.selectionNames, defaultVariants, propsRecord);
      for (const descriptor of compounds.descriptors) {
        if (compoundMatches(descriptor, selections)) classValues.push(descriptor.classNameValue);
      }
    }

    if (propsRecord !== undefined) classValues.push(propsRecord.className as ClassValue);

    return toClassString(classValues);
  };
}
