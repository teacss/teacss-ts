import type { ClassValue } from "./types";

/** Flatten clsx-style inputs into a single space-separated class string. */
export function toClassString(inputs: ClassValue[]): string {
  let str = "";
  for (const input of inputs) {
    const part = resolve(input);
    if (part) str += (str && " ") + part;
  }
  return str;
}

function resolve(input: ClassValue): string {
  // Falsy (false / null / undefined / 0 / "" / 0n / NaN) and booleans contribute nothing.
  if (!input) return "";
  if (typeof input === "string") return input;
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  if (Array.isArray(input)) return toClassString(input);
  if (typeof input === "object") {
    let str = "";
    for (const key in input) {
      if (input[key]) str += (str && " ") + key;
    }
    return str;
  }
  return "";
}
