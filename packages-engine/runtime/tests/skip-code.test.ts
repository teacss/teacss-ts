import { expect, test } from "bun:test";
import { hash, SKIP_COMMENT_RE } from "@teacss/core";
import { createSkipRestore, maskSkippedCode, stripSkippedCode } from "../src/skip-code";

test("restores mapped placeholders without changing placeholder-like source text", () => {
  const first = "/* @teacss-skip-start */first/* @teacss-skip-end */";
  const authoredMarker = `/*~${hash(first)}`;
  const authoredPlaceholder = `${authoredMarker}*/`;
  const original = `${authoredPlaceholder}|${first}|/* @teacss-skip-start */second/* @teacss-skip-end */|/* @teacss-skip-start */third/* @teacss-skip-end */`;
  const skipMap = new Map<string, string>();
  const masked = maskSkippedCode(original, skipMap);

  expect(skipMap.has(authoredMarker)).toEqual(false);
  expect(masked.startsWith(authoredPlaceholder)).toEqual(true);
  expect(createSkipRestore(masked, skipMap).code).toEqual(original);
});

test("runtime skip handling is isolated from mutations to Core's exported regex", () => {
  const original = [SKIP_COMMENT_RE.source, SKIP_COMMENT_RE.flags] as const;
  const code = "before/* @teacss-skip-start */hidden/* @teacss-skip-end */after";
  let stripped = "";

  try {
    SKIP_COMMENT_RE.compile("^never$", "g");
    stripped = stripSkippedCode(code);
  } finally {
    SKIP_COMMENT_RE.compile(...original);
  }

  expect(stripped).toEqual("beforeafter");
});

test("avoids authored end-placeholder collisions", () => {
  const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
  const authoredEnd = `${hash(skipped)}~*/`;
  const original = `${authoredEnd}|${skipped}`;
  const skipMap = new Map<string, string>();
  const masked = maskSkippedCode(original, skipMap);

  expect(skipMap.has(`/*~${hash(skipped)}`)).toEqual(false);
  expect(createSkipRestore(masked, skipMap).code).toEqual(original);
});

test("preserves length and line breaks while reusing repeated skip masks", () => {
  const skipped = "/* @teacss-skip-start */\ninside 😀\n/* @teacss-skip-end */";
  const original = `before ${skipped} middle ${skipped} after`;
  const skipMap = new Map<string, string>();
  const masked = maskSkippedCode(original, skipMap);

  expect(skipMap.size).toEqual(1);
  expect(masked.length).toEqual(original.length);
  expect(masked.split("\n").map((line) => line.length)).toEqual(original.split("\n").map((line) => line.length));
  expect(createSkipRestore(masked, skipMap).code).toEqual(original);
});

test("restores many unique placeholders responsively", () => {
  const count = 10_000;
  const skipMap = new Map<string, string>();
  const skippedRegions: string[] = [];
  for (let index = 0; index < count; index++) {
    skippedRegions.push(`/* @teacss-skip-start */skip-${index}/* @teacss-skip-end */`);
  }
  const original = skippedRegions.join("|");
  const masked = maskSkippedCode(original, skipMap);
  const startedAt = performance.now();
  const restored = createSkipRestore(masked, skipMap).code;
  const duration = performance.now() - startedAt;

  expect(restored).toEqual(original);
  expect(duration < 1_000).toEqual(true);
}, 1_000);

test("bounds authored placeholder collision work and reuses repeated masks", () => {
  const skipped = `/* @teacss-skip-start */${"x".repeat(100_000)}/* @teacss-skip-end */`;
  const seed = hash(skipped);
  const collisions = Array.from({ length: 1_000 }, (_, index) => `/*~${index === 0 ? seed : hash(`${seed}:${index}`)}*/`).join("|");
  const original = `${collisions}|${skipped}|${skipped}`;
  const skipMap = new Map<string, string>();
  const startedAt = performance.now();
  const masked = maskSkippedCode(original, skipMap);
  const duration = performance.now() - startedAt;

  expect(skipMap.size).toEqual(1);
  expect(createSkipRestore(masked, skipMap).code).toEqual(original);
  expect(duration < 1_000).toEqual(true);
}, 1_000);

test("restores original line endings after a transformer normalizes them", () => {
  const original = "head\r\n/* @teacss-skip-start */\r\ninside\r\n/* @teacss-skip-end */\r\ntail";
  const skipMap = new Map<string, string>();
  const masked = maskSkippedCode(original, skipMap).replaceAll("\r", "");

  expect(createSkipRestore(masked, skipMap).code).toEqual("head\n/* @teacss-skip-start */\r\ninside\r\n/* @teacss-skip-end */\ntail");
});

test("keeps missing end-sentinel recovery linear", () => {
  const skipMap = new Map<string, string>();
  const skippedRegions: string[] = [];
  for (let index = 0; index < 8_000; index++) {
    skippedRegions.push(`/* @teacss-skip-start */skip-${index}/* @teacss-skip-end */`);
  }
  const masked = maskSkippedCode(skippedRegions.join("|"), skipMap).replaceAll("~*/", "~~~");
  const startedAt = performance.now();

  createSkipRestore(masked, skipMap);

  expect(performance.now() - startedAt < 1_000).toEqual(true);
}, 1_000);

test("does not overlap repeated regions when one end sentinel is missing", () => {
  const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
  const skipMap = new Map<string, string>();
  const masked = maskSkippedCode(`${skipped}|${skipped}|${skipped}`, skipMap);
  const broken = masked.replace("~*/", "~~~");

  expect(createSkipRestore(broken, skipMap).anchorsValid).toEqual(false);
});

test("rejects extra and cross-paired sentinels before editing", () => {
  const first = "/* @teacss-skip-start */first/* @teacss-skip-end */";
  const second = "/* @teacss-skip-start */second/* @teacss-skip-end */";
  const skipMap = new Map<string, string>();
  maskSkippedCode(`${first}|${second}`, skipMap);
  const [firstStart, secondStart] = [...skipMap.keys()];
  const firstEnd = `${firstStart.slice(3)}~*/`;
  const secondEnd = `${secondStart.slice(3)}~*/`;
  const crossed = `${firstStart}${secondStart}~~~~${firstEnd}${secondEnd}`;
  const duplicatedEnd = `${firstStart}~~~~${firstEnd}~~~~${firstEnd}`;

  expect(createSkipRestore(crossed, skipMap).anchorsValid).toEqual(false);
  expect(createSkipRestore(duplicatedEnd, skipMap).anchorsValid).toEqual(false);
});

test("rejects nested sentinels that reuse one placeholder", () => {
  const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
  const skipMap = new Map<string, string>();
  maskSkippedCode(skipped, skipMap);
  const [start] = skipMap.keys();
  const end = `${start.slice(3)}~*/`;

  expect(createSkipRestore(`${start}${start}~~~~${end}${end}`, skipMap).anchorsValid).toEqual(false);
});
