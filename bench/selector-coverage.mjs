export function auditSelectorCoverage({ actual, expected }) {
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);
  const missing = [...expectedSet].filter((selector) => !actualSet.has(selector)).toSorted();
  const extra = [...actualSet].filter((selector) => !expectedSet.has(selector)).toSorted();

  return {
    actualCount: actualSet.size,
    assertComplete() {
      if (missing.length === 0) return;
      const preview = missing.slice(0, 10).join(", ");
      throw new Error(`built CSS is missing ${missing.length}/${expectedSet.size} expected selectors: ${preview}`);
    },
    complete: missing.length === 0,
    expectedCount: expectedSet.size,
    extra,
    missing,
  };
}
