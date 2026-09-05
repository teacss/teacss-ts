import type { ParsedUtil, RawUtil, StringifiedUtil, Variant, VariantObject } from "../types";

const attributifyMatcher = /^\[(.+?)~?="(.*)"\]$/;
const validateFilterMatcher = /[\w\u00A0-\uFFFF%-?]/;

// Compatibility exports are intentionally separate from the private matchers:
// RegExp instances are mutable (`compile`, own `exec`, `lastIndex`), and callers
// must not be able to alter Core helper behavior by modifying an exported value.
export const attributifyRE = new RegExp(attributifyMatcher.source, attributifyMatcher.flags);
export const cssIdRE = /\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/;
export const validateFilterRE = new RegExp(validateFilterMatcher.source, validateFilterMatcher.flags);

export function isAttributifySelector(selector: string) {
  return selector.match(attributifyMatcher);
}

export function isValidSelector(selector = ""): selector is string {
  return validateFilterMatcher.test(selector);
}

export function normalizeVariant<Theme extends object = object>(variant: Variant<Theme>): VariantObject<Theme> {
  return typeof variant === "function" ? { match: variant } : variant;
}

export function isRawUtil(util: ParsedUtil | RawUtil | StringifiedUtil): util is RawUtil {
  return util.length === 3 && Object.hasOwn(util, 0) && Object.hasOwn(util, 1) && Object.hasOwn(util, 2);
}

export function notNull<T>(value: T | null | undefined): value is T {
  return value != null;
}

/**
 * A value is a thenable (promise-like) — used to take a synchronous fast path on
 * the per-token hot path: only genuinely-async handler/variant results are
 * `await`ed, so the common all-synchronous case never allocates a microtask.
 */
export function isThenable<T>(value: T | PromiseLike<T>): value is PromiseLike<T> {
  return value != null && typeof (value as PromiseLike<T>).then === "function";
}

export function noop() {}
