// Test-only prefix projection for comparing immutable historical artifacts.
// This mapping is never loaded by a package runtime or included in timings.
// It covers the 0.6.1 logical-axis rename and the 0.7.0 alignment shorthands.
const alignmentShorthands = {
  "justify-content": "juc",
  "justify-items": "jui",
  "justify-self": "jus",
  "align-content": "alc",
  "align-items": "ali",
  "align-self": "als",
  "place-content": "plc",
  "place-items": "pli",
  "place-self": "pls",
};
const alignmentHistory = Object.fromEntries(Object.entries(alignmentShorthands).map(([historical, current]) => [current, historical]));

export function migrateMergePrefix(prefix) {
  if (prefix === "border-repeat") return "border-image-repeat";
  if (Object.hasOwn(alignmentShorthands, prefix)) return alignmentShorthands[prefix];
  return prefix.replace(/^overflow-m(?=-|$)/, "overflow-clip-m").replace(/^(p|m|i|border|scroll-m|scroll-p|space|overflow-clip-m)-(a|c)(?=-|$)/, (_, family, axis) => `${family}-${axis === "a" ? "inline" : "block"}`);
}

// Projects a current alignment shorthand back to the name pinned by 0.6.x fixtures.
export function historicalAlignmentPrefix(prefix) {
  return Object.hasOwn(alignmentHistory, prefix) ? alignmentHistory[prefix] : prefix;
}
