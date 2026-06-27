import type { ParsedUtil, RawUtil, StringifiedUtil, Variant, VariantObject } from "../types";

export const attributifyRE = /^\[(.+?)~?="(.*)"\]$/;
export const cssIdRE = /\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/;
// eslint-disable-next-line regexp/no-obscure-range
export const validateFilterRE = /[\w\u00A0-\uFFFF%-?]/;

export function isAttributifySelector(selector: string) {
  return selector.match(attributifyRE);
}

export function isValidSelector(selector = ""): selector is string {
  return validateFilterRE.test(selector);
}

export function normalizeVariant(variant: Variant<any>): VariantObject<any> {
  return typeof variant === "function" ? { match: variant } : variant;
}

export function isRawUtil(util: ParsedUtil | RawUtil | StringifiedUtil): util is RawUtil {
  return util.length === 3;
}

export function notNull<T>(value: T | null | undefined): value is T {
  return value != null;
}

/**
 * A value is a thenable (promise-like) — used to take a synchronous fast path on
 * the per-token hot path: only genuinely-async handler/variant results are
 * `await`ed, so the common all-synchronous case never allocates a microtask.
 */
export function isThenable<T>(value: T | Promise<T>): value is Promise<T> {
  return value != null && typeof (value as Promise<T>).then === "function";
}

export function noop() {}
