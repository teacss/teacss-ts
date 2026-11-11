import { consumeCssEscape, consumeCssIdentifier, decodeCssIdentifier, isCssIdentifier, toAsciiLowerCase } from "./css-identifier";
import { hasTopLevelDelimiter, splitTopLevelCommas, splitTopLevelDelimiter, splitTopLevelWhitespace } from "./css-syntax";
import { isCssCustomIdentifier, isCssDashedIdentifier, normalizedCssIdentifier, parseCompleteFunction } from "./css-value-tokenizer";

/** True when a complete value is a syntactically valid unresolved var() or env() substitution. */
export function isCssVariableSubstitutionValue(value: string): boolean {
  const call = parseCompleteFunction(value.trim());
  return call != null && (call.name === "var" || call.name === "env") && isValidSubstitutionFunction(call.name, call.args);
}

interface CssSubstitutionFallbackSite {
  end: number;
  fallback: string;
  start: number;
}

const MAX_CSS_SUBSTITUTION_FALLBACK_STATES = 64;

interface CssBlockFrame {
  activeSubstitution?: boolean;
  close: ")" | "]" | "}";
  comma?: number;
  name?: string;
  open: number;
  start: number;
}

function collectCssSubstitutionFallbacks(value: string): CssSubstitutionFallbackSite[] | undefined {
  const frames: CssBlockFrame[] = [];
  const sites: CssSubstitutionFallbackSite[] = [];
  let substitutionDepth = 0;

  for (let index = 0; index < value.length; ) {
    const char = value[index];
    if (char === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      if (close < 0) return;
      index = close + 2;
      continue;
    }
    if (char === '"' || char === "'") {
      const quote = char;
      index++;
      while (index < value.length && value[index] !== quote) {
        index = value[index] === "\\" ? (consumeCssEscape(value, index) ?? index + 2) : index + 1;
      }
      if (index >= value.length) return;
      index++;
      continue;
    }
    const nameEnd = consumeCssIdentifier(value, index);
    if (nameEnd != null) {
      if (value[nameEnd] !== "(") {
        index = nameEnd;
        continue;
      }
      const name = toAsciiLowerCase(decodeCssIdentifier(value.slice(index, nameEnd)));
      const substitution = name === "var" || name === "env";
      frames.push({ start: index, open: nameEnd, close: ")", name, activeSubstitution: substitution && substitutionDepth === 0 });
      if (substitution) substitutionDepth++;
      index = nameEnd + 1;
      continue;
    }
    if (char === "\\") {
      index = consumeCssEscape(value, index) ?? index + 2;
      continue;
    }
    if (char === "(" || char === "[" || char === "{") {
      frames.push({ start: index, open: index, close: char === "(" ? ")" : char === "[" ? "]" : "}" });
      index++;
      continue;
    }
    if (char === ",") {
      const frame = frames.at(-1);
      if (frame != null && frame.comma == null) frame.comma = index;
      index++;
      continue;
    }
    if (char === ")" || char === "]" || char === "}") {
      const frame = frames.pop();
      if (frame == null || frame.close !== char) return;
      if (frame.name === "var" || frame.name === "env") {
        substitutionDepth--;
        const head = value.slice(frame.open + 1, frame.comma ?? index).trim();
        if (!isValidSubstitutionHead(frame.name, head)) return;
        if (frame.activeSubstitution && frame.comma != null) {
          if (sites.length >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES - 1) return;
          sites.push({ start: frame.start, end: index + 1, fallback: value.slice(frame.comma + 1, index).trim() });
        }
      }
      index++;
      continue;
    }
    index++;
  }

  return frames.length === 0 && substitutionDepth === 0 ? sites : undefined;
}

/**
 * Validate the unresolved value and every complete value reachable by taking
 * an explicit var() / env() fallback.
 */
export function areCssSubstitutionFallbacksValid(value: string, validateValue: (candidate: string) => boolean): boolean {
  const pending = [value];
  const queued = new Set(pending);
  const seen = new Set<string>();

  while (pending.length > 0) {
    const candidate = pending.pop() as string;
    queued.delete(candidate);
    if (seen.has(candidate)) continue;
    if (seen.size >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES) return false;
    seen.add(candidate);
    if (!validateValue(candidate)) return false;

    const sites = collectCssSubstitutionFallbacks(candidate);
    if (sites == null) return false;
    for (const site of sites) {
      const expanded = candidate.slice(0, site.start) + site.fallback + candidate.slice(site.end);
      if (seen.has(expanded) || queued.has(expanded)) continue;
      if (seen.size + queued.size >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES) return false;
      pending.push(expanded);
      queued.add(expanded);
    }
  }

  return true;
}

function isValidSubstitutionHead(name: string, head: string): boolean {
  if (name === "var") return isCssDashedIdentifier(head);
  if (name !== "env") return false;
  const tokens = splitTopLevelWhitespace(head);
  return tokens.length > 0 && isCssCustomIdentifier(tokens[0]) && tokens.slice(1).every((part) => /^\+?\d+$/.test(part));
}

export function isValidSubstitutionFunction(name: string, args: string): boolean {
  // A fallback is a declaration-value, which excludes top-level ; and !.
  // Delimiters inside strings, comments and nested blocks remain untouched.
  return !hasTopLevelDelimiter(args, ";") && !hasTopLevelDelimiter(args, "!") && isValidSubstitutionHead(name, splitTopLevelCommas(args)[0] ?? "");
}

export function isValidAttrFunctionArgs(args: string): boolean {
  const parts = splitTopLevelCommas(args);
  if (parts.length > 2 || !parts[0]) return false;
  const head = splitTopLevelWhitespace(parts[0]);
  if ((head.length !== 1 && head.length !== 2) || !isCssAttrName(head[0])) return false;
  if (head.length === 1) return true;
  const type = normalizedCssIdentifier(head[1]);
  if (type === "%" || type === "raw-string" || isCssCustomIdentifier(head[1])) return true;
  const call = parseCompleteFunction(head[1]);
  return call?.name === "type" && Boolean(call.args);
}

function isCssAttrName(value: string): boolean {
  const separator = value.indexOf("|");
  if (separator < 0) return isCssIdentifier(value);
  return value.indexOf("|", separator + 1) < 0 && (separator === 0 || isCssIdentifier(value.slice(0, separator))) && isCssIdentifier(value.slice(separator + 1));
}

function isValidIfFunctionArgs(args: string): boolean {
  const branches = splitTopLevelDelimiter(args, ";");
  if (branches.at(-1) === "") branches.pop();
  return (
    branches.length > 0 &&
    branches.every((branch) => {
      const pair = splitTopLevelDelimiter(branch, ":");
      return pair.length >= 2 && Boolean(pair[0]);
    })
  );
}

export function isValidArbitrarySubstitutionFunction(name: string, args: string): boolean {
  if (name.startsWith("--") && name.length > 2) return !args || splitTopLevelCommas(args).every(Boolean);
  if (name === "if") return Boolean(args) && isValidIfFunctionArgs(args);
  if (name === "inherit") {
    const parts = splitTopLevelCommas(args);
    return parts.length <= 2 && Boolean(parts[0]);
  }
  if (name === "random-item") {
    const parts = splitTopLevelCommas(args);
    return parts.length >= 2 && Boolean(parts[0]);
  }
  return false;
}

export function interpolationOutputs(args: string): string[] | undefined {
  const parts = splitTopLevelCommas(args);
  if (parts.length < 2 || !parts[0]) return;
  const outputs: string[] = [];
  let betweenOptions = false;

  for (const part of parts.slice(1)) {
    if (!part) return;
    const stop = splitTopLevelDelimiter(part, ":");
    if (stop.length < 2) {
      if (outputs.length === 0 || betweenOptions) return;
      betweenOptions = true;
      continue;
    }
    const output = stop.slice(1).join(":").trim();
    if (!stop[0] || !output) return;
    outputs.push(output);
    betweenOptions = false;
  }

  return outputs.length > 0 && !betweenOptions ? outputs : undefined;
}

/** True for a syntactically valid CSS Values 5 function that must occupy the entire property value. */
export function isCssWholeValueFunction(value: string, validateCandidate: (candidate: string) => boolean = Boolean): boolean {
  const call = parseCompleteFunction(value.trim());
  if (call == null || !call.args) return false;
  if (call.name === "first-valid") return splitTopLevelCommas(call.args).every(Boolean);
  if (call.name === "toggle") {
    const candidates = splitTopLevelCommas(call.args);
    return candidates.every(Boolean) && candidates.every((candidate) => !/(?:^|[^-\w])(?:attr|calc|toggle)\s*\(/i.test(candidate) && validateCandidate(candidate));
  }
  if (call.name !== "interpolate") return false;
  const outputs = interpolationOutputs(call.args);
  if (outputs != null) return outputs.every(validateCandidate);
  const tokens = splitTopLevelWhitespace(call.args);
  const ofIndex = tokens.findIndex((token) => normalizedCssIdentifier(token) === "of");
  return ofIndex > 0 && ofIndex < tokens.length - 1;
}
