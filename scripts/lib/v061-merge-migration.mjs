// Test-only prefix projection for comparing immutable historical artifacts.
// This mapping is never loaded by a package runtime or included in timings.
export function migrateMergePrefix(prefix) {
  if (prefix === "border-repeat") return "border-image-repeat";
  return prefix.replace(/^overflow-m(?=-|$)/, "overflow-clip-m").replace(/^(p|m|i|border|scroll-m|scroll-p|space|overflow-clip-m)-(a|c)(?=-|$)/, (_, family, axis) => `${family}-${axis === "a" ? "inline" : "block"}`);
}
