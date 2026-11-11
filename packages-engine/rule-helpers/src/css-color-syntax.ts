import { cssNamedColors } from "./constants";
import { isCssIdentifier } from "./css-identifier";
import { cssAngleRe, cssNumberRe, cssPercentageRe, inferNumericFunction, withinValueNesting } from "./css-numeric-syntax";
import { interpolationOutputs, isValidArbitrarySubstitutionFunction, isValidAttrFunctionArgs, isValidSubstitutionFunction } from "./css-substitution-syntax";
import { splitTopLevelCommas, splitTopLevelWhitespace } from "./css-syntax";
import { type CssFunctionCall, isCssDashedIdentifier, normalizedCssIdentifier, parseCompleteFunction } from "./css-value-tokenizer";

const colorFunctions = new Set(["alpha", "color", "color-hdr", "color-interpolate", "color-layers", "color-mix", "contrast-color", "device-cmyk", "hsl", "hsla", "hwb", "ictcp", "jzazbz", "jzczhz", "lab", "lch", "light-dark", "oklab", "oklch", "rgb", "rgba", "var", "env"]);
const blendModes = new Set(["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"]);
const systemColors = new Set(["accentcolor", "accentcolortext", "activetext", "buttonborder", "buttonface", "buttontext", "canvas", "canvastext", "field", "fieldtext", "graytext", "highlight", "highlighttext", "linktext", "mark", "marktext", "selecteditem", "selecteditemtext", "visitedtext"]);
const predefinedColorSpaces = new Set(["a98-rgb", "display-p3", "display-p3-linear", "prophoto-rgb", "rec2020", "rec2100-hlg", "rec2100-linear", "rec2100-pq", "srgb", "srgb-linear", "xyz", "xyz-d50", "xyz-d65"]);
const interpolationColorSpaces = new Set(["a98-rgb", "display-p3", "display-p3-linear", "hsl", "hwb", "lab", "lch", "oklab", "oklch", "prophoto-rgb", "rec2020", "srgb", "srgb-linear", "xyz", "xyz-d50", "xyz-d65"]);
const hexColorRe = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i;

function isNumericComponent(value: string, allowedIdents: ReadonlySet<string> = new Set(), allowAngle = false, allowNone = true, allowAnyIdentifier = false): boolean {
  const lower = normalizedCssIdentifier(value);
  if ((allowNone && lower === "none") || allowedIdents.has(lower) || cssNumberRe.test(value) || cssPercentageRe.test(value) || (allowAngle && cssAngleRe.test(value))) return true;
  const type = inferNumericFunction(value, allowedIdents, allowAnyIdentifier);
  return type === "unknown" || type === "number" || type === "percentage" || (allowAngle && type === "angle");
}

function isHueComponent(value: string, allowedIdents: ReadonlySet<string> = new Set(), allowNone = true): boolean {
  const lower = normalizedCssIdentifier(value);
  if ((allowNone && lower === "none") || allowedIdents.has(lower) || cssNumberRe.test(value) || cssAngleRe.test(value)) return true;
  const type = inferNumericFunction(value, allowedIdents);
  return type === "unknown" || type === "number" || type === "angle";
}

function splitChannels(args: string): { alpha?: string; channels: string[] } | undefined {
  const values = splitTopLevelWhitespace(args);
  const slash = values.indexOf("/");
  if (slash < 0) return { channels: values };
  if (values.lastIndexOf("/") !== slash || slash === 0 || slash !== values.length - 2) return;
  return { channels: values.slice(0, slash), alpha: values[slash + 1] };
}

function isValidLegacyChannels(name: string, args: string): boolean {
  const values = splitTopLevelCommas(args);
  const isDeviceCmyk = name === "device-cmyk";
  if ((!isDeviceCmyk && values.length !== 3 && values.length !== 4) || (isDeviceCmyk && values.length !== 4)) return false;

  const isNumber = (value: string) => {
    if (cssNumberRe.test(value)) return true;
    const type = inferNumericFunction(value, new Set());
    return type === "number" || type === "unknown";
  };
  const isPercentage = (value: string) => {
    if (cssPercentageRe.test(value)) return true;
    const type = inferNumericFunction(value, new Set());
    return type === "percentage" || type === "unknown";
  };

  if (isDeviceCmyk) return values.every(isNumber);
  const alpha = values[3];
  if (alpha != null && !isNumericComponent(alpha, new Set(), false, false)) return false;
  if (name === "hsl" || name === "hsla") return isHueComponent(values[0], new Set(), false) && isPercentage(values[1]) && isPercentage(values[2]);
  const channels = values.slice(0, 3);
  return channels.every(isNumber) || channels.every(isPercentage);
}

const relativeChannelIdents: Record<string, ReadonlySet<string>> = {
  rgb: new Set(["alpha", "b", "g", "r"]),
  rgba: new Set(["alpha", "b", "g", "r"]),
  hsl: new Set(["alpha", "h", "l", "s"]),
  hsla: new Set(["alpha", "h", "l", "s"]),
  hwb: new Set(["alpha", "b", "h", "w"]),
  lab: new Set(["a", "alpha", "b", "l"]),
  lch: new Set(["alpha", "c", "h", "l"]),
  oklab: new Set(["a", "alpha", "b", "l"]),
  oklch: new Set(["alpha", "c", "h", "l"]),
  ictcp: new Set(["alpha", "ct", "cp", "i"]),
  jzazbz: new Set(["a", "alpha", "b", "j"]),
  jzczhz: new Set(["alpha", "c", "h", "j"]),
  "device-cmyk": new Set(["alpha", "c", "k", "m", "y"]),
};

const legacyColorFunctions = new Set(["rgb", "rgba", "hsl", "hsla", "device-cmyk"]);
const polarColorSpaces = new Set(["hsl", "hwb", "lch", "oklch", "jzczhz"]);

function isColorInterpolationMethod(value: string): boolean {
  const parts = splitTopLevelWhitespace(value);
  if (normalizedCssIdentifier(parts[0] ?? "") !== "in" || parts.length < 2) return false;
  const space = normalizedCssIdentifier(parts[1]);
  if (!interpolationColorSpaces.has(space) && !isCssDashedIdentifier(parts[1])) return false;
  if (parts.length === 2) return true;
  return parts.length === 4 && polarColorSpaces.has(space) && /^(?:shorter|longer|increasing|decreasing)$/.test(normalizedCssIdentifier(parts[2])) && normalizedCssIdentifier(parts[3]) === "hue";
}

function isColorMixPercentage(value: string): boolean {
  if (cssPercentageRe.test(value)) {
    const percentage = Number(value.slice(0, -1));
    return percentage >= 0 && percentage <= 100;
  }
  const type = inferNumericFunction(value, new Set());
  return type === "percentage" || type === "unknown";
}

function isValidChannelFunction(name: string, args: string): boolean {
  const commaValues = splitTopLevelCommas(args);
  if (commaValues.length > 1) return legacyColorFunctions.has(name) && isValidLegacyChannels(name, args);

  const values = splitTopLevelWhitespace(args);
  const relative = normalizedCssIdentifier(values[0] ?? "") === "from";
  if (relative && name === "device-cmyk") return false;
  if (relative && (values.length < 2 || !isCssColorValue(values[1]))) return false;
  const channels = splitChannels(values.slice(relative ? 2 : 0).join(" "));
  if (!channels) return false;

  const count = name === "device-cmyk" ? 4 : 3;
  const hueIndex = name === "hsl" || name === "hsla" || name === "hwb" ? 0 : name === "lch" || name === "oklch" || name === "jzczhz" ? 2 : -1;
  const allowedIdents = relative ? relativeChannelIdents[name] : new Set<string>();
  return channels.channels.length === count && channels.channels.every((value, index) => (index === hueIndex ? isHueComponent(value, allowedIdents) : isNumericComponent(value, allowedIdents))) && (channels.alpha == null || isNumericComponent(channels.alpha, allowedIdents));
}

function isValidColorMix(args: string): boolean {
  const values = splitTopLevelCommas(args);
  if (values.some((value) => !value)) return false;
  let start = 0;
  if (normalizedCssIdentifier(splitTopLevelWhitespace(values[0])[0] ?? "") === "in") {
    if (!isColorInterpolationMethod(values[0])) return false;
    start = 1;
  }
  if (start >= values.length) return false;

  return values.slice(start).every((value) => {
    const parts = splitTopLevelWhitespace(value);
    if (parts.length === 1) return isCssColorValue(parts[0]);
    if (parts.length !== 2) return false;
    return (isCssColorValue(parts[0]) && isColorMixPercentage(parts[1])) || (isColorMixPercentage(parts[0]) && isCssColorValue(parts[1]));
  });
}

function isValidColorLayers(args: string): boolean {
  const values = splitTopLevelCommas(args);
  if (values.some((value) => !value)) return false;
  const colors = blendModes.has(normalizedCssIdentifier(values[0] ?? "")) ? values.slice(1) : values;
  return colors.length >= 2 && colors.every((color) => isCssColorValue(color));
}

interface HdrHeadroom {
  literal?: number;
}

function parseHdrHeadroom(value: string): HdrHeadroom | undefined {
  if (cssNumberRe.test(value)) {
    const literal = Number(value);
    return literal >= 0 ? { literal } : undefined;
  }
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown" ? {} : undefined;
}

function colorHdrItemCandidates(value: string): HdrHeadroom[] {
  const parts = splitTopLevelWhitespace(value);
  if (parts.length === 1) return isCssColorValue(parts[0]) ? [{}] : [];
  if (parts.length !== 2) return [];

  const candidates: HdrHeadroom[] = [];
  const trailing = parseHdrHeadroom(parts[1]);
  if (isCssColorValue(parts[0]) && trailing != null) candidates.push(trailing);
  const leading = parseHdrHeadroom(parts[0]);
  if (leading != null && isCssColorValue(parts[1])) candidates.push(leading);
  return candidates;
}

function isValidColorFunction(call: CssFunctionCall): boolean {
  const { args, name } = call;
  if (isValidArbitrarySubstitutionFunction(name, args)) return true;
  if (!args || !colorFunctions.has(name)) return false;
  if (name === "var" || name === "env") return isValidSubstitutionFunction(name, args);
  if (name === "color-interpolate") {
    const outputs = interpolationOutputs(args);
    return outputs?.every((color) => isCssColorValue(color)) ?? false;
  }
  if (name === "color-layers") return isValidColorLayers(args);
  if (name === "color-mix") return isValidColorMix(args);
  if (name === "light-dark") {
    const colors = splitTopLevelCommas(args);
    return colors.length === 2 && colors.every((color) => isCssColorValue(color));
  }
  if (name === "contrast-color") return splitTopLevelCommas(args).length === 1 && isCssColorValue(args);
  if (name === "color-hdr") {
    const colors = splitTopLevelCommas(args);
    if (colors.length !== 2) return false;
    const first = colorHdrItemCandidates(colors[0]);
    const second = colorHdrItemCandidates(colors[1]);
    return first.some((left) => second.some((right) => left.literal == null || right.literal == null || left.literal !== right.literal));
  }
  if (name === "alpha") {
    const values = splitTopLevelWhitespace(args);
    if (normalizedCssIdentifier(values[0] ?? "") !== "from" || values.length < 2 || !isCssColorValue(values[1])) return false;
    const rest = values.slice(2);
    return rest.length === 0 || (rest.length === 2 && rest[0] === "/" && isNumericComponent(rest[1], new Set(["alpha"])));
  }
  if (name === "color") {
    const values = splitTopLevelWhitespace(args);
    const relative = normalizedCssIdentifier(values[0] ?? "") === "from";
    if (relative && (values.length < 3 || !isCssColorValue(values[1]))) return false;
    const channels = splitChannels(values.slice(relative ? 2 : 0).join(" "));
    if (!channels || channels.channels.length < 2) return false;
    const rawSpace = channels.channels[0];
    const space = normalizedCssIdentifier(rawSpace);
    if (!predefinedColorSpaces.has(space) && !isCssDashedIdentifier(rawSpace)) return false;
    const components = channels.channels.slice(1);
    const customSpace = isCssDashedIdentifier(rawSpace);
    const expectedCount = customSpace ? components.length : 3;
    const xyzSpace = space === "xyz" || space === "xyz-d50" || space === "xyz-d65";
    const allowedIdents = relative ? (xyzSpace ? new Set(["alpha", "x", "y", "z"]) : customSpace ? new Set(["alpha"]) : new Set(["alpha", "b", "g", "r"])) : new Set<string>();
    const validComponent = (value: string) => isNumericComponent(value, allowedIdents, false, true, relative && customSpace) || (relative && customSpace && isCssIdentifier(value));
    return components.length === expectedCount && components.every(validComponent) && (channels.alpha == null || isNumericComponent(channels.alpha, allowedIdents));
  }
  return isValidChannelFunction(name, args);
}

/** True for a complete standard CSS <color> value or an unresolved substitution. */
export function isCssColorValue(value: string): boolean {
  return withinValueNesting(() => isColorValue(value)) ?? false;
}

function isColorValue(value: string): boolean {
  const normalized = value.trim();
  const lower = normalizedCssIdentifier(normalized);
  if (!normalized) return false;
  if (normalized.startsWith("#")) return hexColorRe.test(normalized);
  if (lower === "currentcolor" || cssNamedColors.has(lower) || systemColors.has(lower)) return true;
  const call = parseCompleteFunction(normalized);
  if (call?.name === "attr") return isValidAttrFunctionArgs(call.args);
  if (call != null) return isValidColorFunction(call);
  return false;
}
