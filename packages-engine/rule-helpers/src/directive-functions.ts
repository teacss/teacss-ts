import { colorToString, parseCssColor } from "./colors";
import { findCssFunctionStart, hasCssFunction } from "./css-function";
import { getOwn } from "./object-access";

export function hasThemeFn(str: string): boolean {
  return hasCssFunction(str, "theme");
}

export function hasIconFn(str: string): boolean {
  return hasCssFunction(str, "icon");
}

/** Each fallback level is a stack frame, so its depth is bounded like CSS block nesting. */
const maxFallbackNesting = 512;

export function transformThemeFn(code: string, theme: Record<string, any>, throwOnMissing = true, colorVariable?: ThemeColorVariable) {
  return transformThemeFnAt(code, theme, throwOnMissing, colorVariable, 0);
}

function transformThemeFnAt(code: string, theme: Record<string, any>, throwOnMissing: boolean, colorVariable: ThemeColorVariable | undefined, depth: number): string {
  if (!hasThemeFn(code)) return code;
  if (depth > maxFallbackNesting) throw new Error("theme() fallbacks nest too deeply");

  const output: string[] = [];
  let copiedUntil = 0;
  let searchFrom = 0;

  while (searchFrom < code.length) {
    const start = findCssFunctionStart(code, "theme", searchFrom);
    if (start === -1) break;

    const call = parseThemeCall(code, start);
    if (!call) break;
    searchFrom = call.end;
    if (!call.valid) continue;
    if (!call.argument) throw new Error("theme() expect exact one argument, but got 0");

    // A declared fallback answers a missing key, so only a call without one reports.
    const resolved = transformThemeString(call.argument, theme, call.fallback === undefined && throwOnMissing, colorVariable);
    const value = resolved ?? (call.fallback === undefined ? undefined : transformThemeFnAt(call.fallback, theme, throwOnMissing, colorVariable, depth + 1));
    if (value !== undefined) {
      output.push(code.slice(copiedUntil, start), value);
      copiedUntil = call.end;
    }
  }

  if (copiedUntil === 0) return code;
  output.push(code.slice(copiedUntil));
  return output.join("");
}

interface ParsedThemeCall {
  argument: string;
  /** The CSS after the argument's `,`, when the call declares a fallback. */
  fallback?: string;
  end: number;
  valid: boolean;
}

interface ThemeArgumentScan {
  /** Index of the `)` closing the call, or -1 when the call never closes. */
  end: number;
  /** Index of the first top-level `,`, or -1 when the call takes one argument. */
  separator: number;
}

/** Scan a `theme()` argument list, keeping nested calls and strings whole. */
function scanThemeArguments(code: string, start: number): ThemeArgumentScan {
  let depth = 0;
  let separator = -1;
  let quote: string | undefined;

  for (let cursor = start; cursor < code.length; cursor++) {
    const character = code[cursor];
    if (quote != null) {
      if (character === "\\") cursor++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === "(") depth++;
    else if (character === ")") {
      if (depth === 0) return { end: cursor, separator };
      depth--;
    } else if (character === "," && depth === 0 && separator === -1) separator = cursor;
  }

  return { end: -1, separator: -1 };
}

function themeCallWithFallback(code: string, argument: string, fallbackStart: number, end: number): ParsedThemeCall {
  const fallback = code.slice(fallbackStart, end).trim();
  // A trailing comma declares no fallback, so a missing key still reports.
  return fallback ? { argument, fallback, end: end + 1, valid: true } : { argument, end: end + 1, valid: true };
}

function parseThemeCall(code: string, start: number): ParsedThemeCall | undefined {
  let cursor = start + 6;
  while (/\s/.test(code[cursor] ?? "")) cursor++;

  const quote = code[cursor] === '"' || code[cursor] === "'" ? code[cursor++] : undefined;
  const argumentStart = cursor;

  if (quote) {
    while (cursor < code.length) {
      const character = code[cursor];
      if (character === "\\") {
        cursor += 2;
        continue;
      }
      if (character === quote) break;
      cursor++;
    }
    if (cursor >= code.length) return undefined;

    const argument = code.slice(argumentStart, cursor);
    cursor++;
    while (/\s/.test(code[cursor] ?? "")) cursor++;
    if (code[cursor] === ")") return { argument, end: cursor + 1, valid: true };
    if (code[cursor] !== ",") return { argument, end: skipMalformedThemeCall(code, cursor), valid: false };

    const scan = scanThemeArguments(code, cursor + 1);
    if (scan.end === -1) return undefined;
    return themeCallWithFallback(code, argument, cursor + 1, scan.end);
  }

  const scan = scanThemeArguments(code, cursor);
  if (scan.end === -1) return undefined;
  if (scan.separator === -1) return { argument: code.slice(argumentStart, scan.end).trim(), end: scan.end + 1, valid: true };
  return themeCallWithFallback(code, code.slice(argumentStart, scan.separator).trim(), scan.separator + 1, scan.end);
}

function skipMalformedThemeCall(code: string, cursor: number): number {
  const closing = code.indexOf(")", cursor);
  return closing === -1 ? code.length : closing + 1;
}

/**
 * The variable a palette or role utility writes for `colors.<name>.<step>`,
 * which `theme()` reads instead of the theme value so modes and role switching
 * reach it.
 */
export type ThemeColorVariable = (name: string, step: string) => string | undefined;

export function transformThemeString(code: string, theme: Record<string, any>, throwOnMissing = true, colorVariable?: ThemeColorVariable): string | undefined {
  const alphaSeparator = code.indexOf("/");
  const rawKey = alphaSeparator < 0 ? code : code.slice(0, alphaSeparator);
  const rawAlpha = alphaSeparator < 0 ? undefined : code.slice(alphaSeparator + 1);
  const keys = rawKey.trim().split(".");
  let value: unknown = theme;

  for (const key of keys) {
    if (value == null || typeof value !== "object") {
      value = undefined;
      break;
    }
    value = getOwn(value as Record<string, unknown>, key);
  }

  if (value != null && typeof value === "object") {
    keys.push("DEFAULT");
    value = getOwn(value as Record<string, unknown>, "DEFAULT");
  }
  if (colorVariable && keys.length === 3 && keys[0] === "colors") value = colorVariable(keys[1], keys[2]) ?? value;
  if (typeof value === "number" && Number.isFinite(value) && rawAlpha == null) return String(value);
  if (typeof value === "string") {
    if (!rawAlpha) return value;
    const alpha = normalizeThemeAlpha(rawAlpha);
    const color = parseCssColor(value);
    return color ? colorToString(color, alpha) : `color-mix(in oklab, ${value} ${colorMixPercentage(alpha)}, transparent)`;
  }
  if (throwOnMissing) {
    throw new Error(`theme("${code}") was not found`);
  }
}

/**
 * A `color-mix()` percentage for a normalized alpha: a number is the 0–1
 * fraction it is in a color's alpha slot, and anything else, such as
 * `var(--a)`, is scaled as one.
 */
function colorMixPercentage(alpha: string): string {
  if (alpha.endsWith("%")) return alpha;
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(alpha)) return `calc(${alpha} * 100%)`;
  return `${Math.round(Math.min(Math.max(Number(alpha), 0), 1) * 1e8) / 1e6}%`;
}

function normalizeThemeAlpha(alpha: string): string {
  const value = alpha.trim();
  return /^\d{1,3}$/.test(value) && Number(value) <= 100 ? `${Number(value)}%` : value;
}
