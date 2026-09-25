// `any` is intentional here: unlike `unknown`, it lets finite named interfaces
// satisfy the dictionary carrier. Runtime descriptor validation still decides
// which own keys participate.
export type ClassDict = Record<string, any>;
export type ClassValue = string | number | bigint | null | undefined | boolean | readonly ClassValue[] | ClassDict;

export interface Merger {
  (strings: TemplateStringsArray, ...expressions: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

const ARRAY_LENGTH_LIMIT = 0xffffffff;
const ARRAY_LENGTH_EXPECTATION = "must have an integer length from 0 through 4294967294";
const MISSING_OWN_VALUE: unique symbol = Symbol("missing-own-value");

function valueFromDescriptor(receiver: object, descriptor: PropertyDescriptor): unknown {
  if ("value" in descriptor) return descriptor.value;
  return descriptor.get === undefined ? undefined : Reflect.apply(descriptor.get, receiver, []);
}

function snapshotOwnValue(receiver: object, property: PropertyKey): unknown | typeof MISSING_OWN_VALUE {
  const descriptor = Reflect.getOwnPropertyDescriptor(receiver, property);
  return descriptor === undefined ? MISSING_OWN_VALUE : valueFromDescriptor(receiver, descriptor);
}

/** Internal (also used by recipe.ts): define an own data element even when the index is prototype-shadowed. */
export function setOwnArrayIndex<Value>(target: Value[], index: number, value: Value): void {
  Object.defineProperty(target, index, {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
}

/** Internal (also used by recipe.ts): append as an own element, resisting Array.prototype pollution. */
export function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  if (index in target) {
    setOwnArrayIndex(target, index, value);
  } else {
    target[index] = value;
  }
}

function snapshotArrayLength(value: readonly unknown[]): number | null {
  const length = snapshotOwnValue(value, "length");
  return typeof length === "number" && Number.isInteger(length) && length >= 0 && length < ARRAY_LENGTH_LIMIT ? length : null;
}

/** Normalize nested class values without applying semantic conflict resolution. */
export function toClassString(inputs: readonly ClassValue[]): string {
  let value = "";
  const length = snapshotArrayLength(inputs);
  if (length === null) {
    throw new TypeError(`[TeaCSS classes] class-value array ${ARRAY_LENGTH_EXPECTATION}`);
  }
  for (let index = 0; index < length; index++) {
    const input = snapshotOwnValue(inputs, index);
    if (input === MISSING_OWN_VALUE) continue;
    const part = resolveValue(input as ClassValue);
    if (part) value += (value && " ") + part;
  }
  return value;
}

function resolveValue(input: ClassValue): string {
  if (!input) return "";
  if (typeof input === "string") return input;
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  if (Array.isArray(input)) return toClassString(input);
  if (typeof input === "object") {
    const dictionary = input as ClassDict;
    let value = "";
    for (const key of Reflect.ownKeys(dictionary)) {
      if (typeof key !== "string") continue;
      const descriptor = Reflect.getOwnPropertyDescriptor(dictionary, key);
      if (descriptor === undefined || !descriptor.enumerable) continue;
      if (valueFromDescriptor(dictionary, descriptor)) value += (value && " ") + key;
    }
    return value;
  }
  return "";
}

function templateLiteralAt(strings: TemplateStringsArray, rawStrings: unknown, index: number): string {
  const cooked = snapshotOwnValue(strings, index);
  if (cooked === MISSING_OWN_VALUE) return "";
  if (typeof cooked === "string") return cooked;
  if (Array.isArray(rawStrings)) {
    const raw = snapshotOwnValue(rawStrings, index);
    if (typeof raw === "string") return raw;
  }
  return "";
}

function resolveTemplateExpression(input: unknown): string {
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  return resolveValue(input as ClassValue);
}

function buildTemplateInput(strings: TemplateStringsArray, rawStrings: unknown, args: readonly unknown[]): string {
  let input = "";
  const length = snapshotArrayLength(strings);
  if (length === null) {
    throw new TypeError(`[TeaCSS classes] tagged-template strings ${ARRAY_LENGTH_EXPECTATION}`);
  }
  for (let index = 0; index < length; index++) {
    input += templateLiteralAt(strings, rawStrings, index);
    if (index + 1 < length && index + 1 < args.length) {
      const expression = resolveTemplateExpression(args[index + 1]);
      input += expression;
    }
  }
  return input;
}

/** Dispatch templates before ordinary ClassValue normalization; read raw exactly once. */
export function normalizeInput(args: readonly ClassValue[]): string {
  const first = args[0];
  const raw = Array.isArray(first) ? snapshotOwnValue(first, "raw") : MISSING_OWN_VALUE;
  return Array.isArray(raw) ? buildTemplateInput(first as unknown as TemplateStringsArray, raw, args) : toClassString(args);
}
