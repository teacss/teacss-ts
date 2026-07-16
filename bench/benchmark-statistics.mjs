const ENGINE_ORDERS = [
  ["teacss", "tailwind"],
  ["tailwind", "teacss"],
];

function assertRunCount(name, value, allowZero) {
  const minimum = allowZero ? 0 : 1;
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new TypeError(`${name} must be an integer greater than or equal to ${minimum}; received ${value}`);
  }
}

function median(sorted) {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function nearestRank(sorted, percentile) {
  return sorted[Math.ceil(percentile * sorted.length) - 1];
}

export function summarizeSamples(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new TypeError("samples must contain at least one measurement");
  }
  if (samples.some((sample) => !Number.isFinite(sample) || sample < 0)) {
    throw new TypeError("samples must contain only finite, non-negative measurements");
  }

  const sorted = samples.toSorted((left, right) => left - right);
  return {
    count: sorted.length,
    max: sorted.at(-1),
    median: median(sorted),
    min: sorted[0],
    p95: nearestRank(sorted, 0.95),
    spread: sorted.at(-1) - sorted[0],
  };
}

export function createRunSchedule({ measuredRuns = 10, warmupRuns = 2 } = {}) {
  assertRunCount("measuredRuns", measuredRuns, false);
  assertRunCount("warmupRuns", warmupRuns, true);

  const phases = [
    ["warmup", warmupRuns],
    ["measured", measuredRuns],
  ];
  return phases.flatMap(([phase, count]) =>
    Array.from({ length: count }, (_, index) => ({
      index,
      order: ENGINE_ORDERS[index % ENGINE_ORDERS.length],
      phase,
    })),
  );
}
