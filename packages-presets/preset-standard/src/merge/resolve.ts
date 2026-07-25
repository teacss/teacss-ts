import type { MergerTokenView, ResolveVerdict } from "@teacss/classes";
import { getOwn } from "@teacss/rule-helpers";
import { conflicts } from "../conflicts";
import { directIndividualRoot, ownsGradientStopField } from "./group";
import { backdropFilterComponentPrefixes, cssWideKeywords, filterComponentPrefixes, gradientStopPattern, maskEdgeStopPattern, replacementVerdictByImportance, resolverFamily, scrollbarColorHalfPrefixes, shadowComposerPrefixes, shadowRootPrefixes } from "./vocabulary";

function imageInfo(token: MergerTokenView): string | null {
  if (!token.keyword) {
    if (token.prefix === "bg-image") return "bi";
    if (token.prefix === "bg-g") return "bg";
    if (token.prefix === "border-image" || token.prefix === "border-image-source") return "ri";
    if (token.prefix === "border-g") return "rg";
    if (token.prefix === "mask-image") return "mi";
    if (token.prefix === "mask-g") return "mg";
    return maskEdgeStopPattern.test(token.prefix) ? "me" : null;
  }
  if (token.prefix === "mask-g-linear") return "mfl";
  if (token.prefix === "mask-g-radial") return "mfr";
  return token.prefix === "mask-g-conic" ? "mfc" : null;
}

function resolveImage(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const a = imageInfo(earlier);
  const b = imageInfo(later);
  if (a == null || b == null || a[0] !== b[0]) return null;
  if (earlier.prefix === "border-image" && later.prefix === "border-image-source") {
    return earlier.important && !later.important ? "later" : "none";
  }
  if (a[1] === "i" || b[1] === "i" || a[1] !== b[1]) return replacementVerdictByImportance(earlier, later);
  if (a[1] === "f" && a !== b) return "none";
  return fallback === "none" ? "none" : null;
}

function resolveGradientStop(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const root = earlier.prefix.length <= later.prefix.length ? earlier.prefix : later.prefix;
  const extended = root === earlier.prefix ? later.prefix : earlier.prefix;
  if (!extended.startsWith(root)) return null;

  const match = root.match(gradientStopPattern);
  const field = root.length === extended.length ? undefined : extended.slice(root.length + 1);
  if (match == null || match[4] != null || (field != null && (extended[root.length] !== "-" || (field !== "color" && field !== "position" && field !== "angle"))) || !ownsGradientStopField(match[1], field)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveRawTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierIsRaw = earlier.prefix === "transform";
  const laterIsRaw = later.prefix === "transform";
  if (earlierIsRaw === laterIsRaw) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveShadowComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword || !shadowComposerPrefixes.has(earlier.prefix) || !shadowComposerPrefixes.has(later.prefix)) return null;
  const earlierReset = shadowRootPrefixes.has(earlier.prefix) && earlier.value != null && cssWideKeywords.has(earlier.value);
  const laterReset = shadowRootPrefixes.has(later.prefix) && later.value != null && cssWideKeywords.has(later.value);
  if (earlier.prefix === later.prefix && !earlierReset && !laterReset) return null;
  if (!earlierReset && !laterReset) return "none";
  return replacementVerdictByImportance(earlier, later);
}

function filterSurface(token: MergerTokenView): "filter" | "backdrop-filter" | null {
  if (token.prefix === "filter" || filterComponentPrefixes.has(token.prefix)) return "filter";
  if (token.prefix === "backdrop-filter" || backdropFilterComponentPrefixes.has(token.prefix)) return "backdrop-filter";
  return null;
}

export function ownedFilterSurface(token: MergerTokenView): "filter" | "backdrop-filter" | null {
  const surface = filterSurface(token);
  if (surface == null || (token.keyword && getOwn(conflicts.keywords, token.prefix) === undefined)) return null;
  return surface;
}

function resolveRawFilter(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierSurface = ownedFilterSurface(earlier);
  const laterSurface = ownedFilterSurface(later);
  if (earlierSurface == null || earlierSurface !== laterSurface) return null;
  const earlierIsRaw = !earlier.keyword && earlier.prefix === earlierSurface;
  const laterIsRaw = !later.keyword && later.prefix === laterSurface;
  if (earlierIsRaw === laterIsRaw) return null;
  return replacementVerdictByImportance(earlier, later);
}

export function isScrollbarColorHalf(token: MergerTokenView): boolean {
  return !token.keyword && scrollbarColorHalfPrefixes.has(token.prefix);
}

function resolveScrollbarColorComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierIsComplete = earlier.prefix === "scrollbar-color";
  const laterIsComplete = later.prefix === "scrollbar-color";
  const earlierIsHalf = isScrollbarColorHalf(earlier);
  const laterIsHalf = isScrollbarColorHalf(later);
  if (!(earlierIsComplete && laterIsHalf) && !(earlierIsHalf && laterIsComplete)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveDirectIndividualTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierFamily = earlier.prefix[0] === "t" ? "translate" : "scale";
  const laterFamily = later.prefix[0] === "t" ? "translate" : "scale";
  if (earlierFamily !== laterFamily) return null;
  const earlierDirect = earlier.prefix === earlierFamily && directIndividualRoot(earlier);
  const laterDirect = later.prefix === laterFamily && directIndividualRoot(later);
  if (earlierDirect === laterDirect) return null;
  return replacementVerdictByImportance(earlier, later);
}

export function resolveStandardTokens(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const family = resolverFamily(earlier.prefix);
  if (family == null || family !== resolverFamily(later.prefix)) return null;
  if (family === "shadow") return resolveShadowComposition(earlier, later);
  if (family === "filter") return resolveRawFilter(earlier, later);
  if (family === "scrollbar") return resolveScrollbarColorComposition(earlier, later);
  if (family === "individual-transform") return resolveDirectIndividualTransform(earlier, later);
  if (family === "raw-transform") return resolveRawTransform(earlier, later);
  if (family === "gradient-stop") return resolveGradientStop(earlier, later);
  return resolveImage(earlier, later, fallback);
}
