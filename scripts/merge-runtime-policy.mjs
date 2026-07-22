function collectRuntimeExportTargets(value, targets) {
  if (typeof value === "string") {
    if (!targets.includes(value)) targets.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectRuntimeExportTargets(item, targets);
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectRuntimeExportTargets(item, targets);
  }
}

export function runtimeExportTargets(value) {
  const targets = [];
  collectRuntimeExportTargets(value, targets);
  return targets;
}

export function runtimeJavaScriptTargets(value) {
  return runtimeExportTargets(value).filter((target) => /\.[cm]?js$/.test(target));
}

export function isNativeAddonSpecifier(specifier) {
  const request = specifier.split(/[?#]/, 1)[0];
  return request.endsWith(".node") || request === "@teacss/addon" || request.startsWith("@teacss/addon/") || request.startsWith("@teacss/addon-");
}
