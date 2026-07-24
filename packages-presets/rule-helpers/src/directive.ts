import { colorToString, parseCssColor } from "./colors";
import { findCssFunctionStart, hasCssFunction } from "./css-function";
import { getOwn } from "./object";

export function hasThemeFn(str: string): boolean {
  return hasCssFunction(str, "theme");
}

export function hasIconFn(str: string): boolean {
  return hasCssFunction(str, "icon");
}

export function transformThemeFn(code: string, theme: Record<string, any>, throwOnMissing = true) {
  if (!hasThemeFn(code)) return code;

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

    const value = transformThemeString(call.argument, theme, throwOnMissing);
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
  end: number;
  valid: boolean;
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
    if (code[cursor] !== ")") return { argument, end: skipMalformedThemeCall(code, cursor), valid: false };
    return { argument, end: cursor + 1, valid: true };
  }

  while (cursor < code.length && code[cursor] !== ")") cursor++;
  if (cursor >= code.length) return undefined;
  return { argument: code.slice(argumentStart, cursor).trim(), end: cursor + 1, valid: true };
}

function skipMalformedThemeCall(code: string, cursor: number): number {
  const closing = code.indexOf(")", cursor);
  return closing === -1 ? code.length : closing + 1;
}

export function transformThemeString(code: string, theme: Record<string, any>, throwOnMissing = true): string | undefined {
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
    value = getOwn(value as Record<string, unknown>, "DEFAULT");
  }
  if (typeof value === "number" && Number.isFinite(value) && rawAlpha == null) return String(value);
  if (typeof value === "string") {
    if (!rawAlpha) return value;
    const alpha = normalizeThemeAlpha(rawAlpha);
    const color = parseCssColor(value);
    return color ? colorToString(color, alpha) : `color-mix(in oklab, ${value} ${alpha}, transparent)`;
  }
  if (throwOnMissing) {
    throw new Error(`theme("${code}") was not found`);
  }
}

function normalizeThemeAlpha(alpha: string): string {
  const value = alpha.trim();
  return /^\d{1,3}$/.test(value) && Number(value) <= 100 ? `${Number(value)}%` : value;
}

export function calcMaxWidthBySize(size: string) {
  const value = size.match(/^-?\d+\.?\d*/)?.[0] || "";
  const unit = size.slice(value.length);
  if (unit === "px") {
    const maxWidth = Number.parseFloat(value) - 0.1;
    return Number.isNaN(maxWidth) ? size : `${maxWidth}${unit}`;
  }
  return `calc(${size} - 0.1px)`;
}
