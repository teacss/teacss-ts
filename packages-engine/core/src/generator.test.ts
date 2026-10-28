import { expect, spyOn, test } from "bun:test";
import * as generatorModule from "./generator";
import { comparableWidth, compareParentAtRules, createGenerator, hasScopePlaceholder, regexScopePlaceholder, symbols, type TeacssGenerator } from "./generator";
import type { CSSEntries, CSSEntriesInput, CSSObjectInput, Rule, RuleContext, StringifiedUtil, UserConfig, VariantMatchedResult } from "./types";
import { CountableSet } from "./utils";

test("does not merge an extractor accumulator into itself", async () => {
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "return-accumulator",
        extract({ code, extracted }) {
          extracted.add(code);
          return extracted;
        },
      },
    ],
  });
  const extracted = new CountableSet<string>();

  const result = await generator.applyExtractors("token", undefined, extracted);

  expect(result === extracted).toEqual(true);
  expect(result.getCount("token")).toEqual(1);
});

function assertExtractionReturnTypes(generator: TeacssGenerator) {
  const counted: Promise<CountableSet<string>> = generator.applyExtractors("source", "file.ts", new CountableSet<string>());
  // @ts-expect-error Omitting the accumulator creates a plain Set.
  const omitted: Promise<CountableSet<string>> = generator.applyExtractors("source");
  // @ts-expect-error An explicit undefined accumulator also creates a plain Set.
  const undefinedAccumulator: Promise<CountableSet<string>> = generator.applyExtractors("source", undefined, undefined);
  // @ts-expect-error A plain Set does not gain counting methods.
  const plain: Promise<CountableSet<string>> = generator.applyExtractors("source", undefined, new Set<string>());
  void [counted, omitted, undefinedAccumulator, plain];
}
void assertExtractionReturnTypes;

test("unchanged extraction preserves CountableSet membership and counts", async () => {
  const generator = await createGenerator({ extractorDefault: false });
  const extracted = new CountableSet<string>();
  extracted.setCount("zero", 0);
  extracted.setCount("large", Number.MAX_SAFE_INTEGER);

  expect(await generator.applyExtractors("source", undefined, extracted)).toEqual(extracted);
  expect([...extracted]).toEqual(["zero", "large"]);
  expect(extracted.getCount("zero")).toEqual(0);
  expect(extracted.getCount("large")).toEqual(Number.MAX_SAFE_INTEGER);
});

test("unchanged extraction does not delete tokens with non-finite counts", async () => {
  const generator = await createGenerator({ extractorDefault: false });
  const extracted = new CountableSet<string>();
  extracted.setCount("infinite", Number.POSITIVE_INFINITY);
  extracted.setCount("negative-infinite", Number.NEGATIVE_INFINITY);
  extracted.setCount("unknown", Number.NaN);

  const result = await generator.applyExtractors("source", undefined, extracted);

  expect(result === extracted).toEqual(true);
  expect([...extracted]).toEqual(["infinite", "negative-infinite", "unknown"]);
  expect(extracted.getCount("infinite")).toEqual(Number.POSITIVE_INFINITY);
  expect(extracted.getCount("negative-infinite")).toEqual(Number.NEGATIVE_INFINITY);
  expect(extracted.getCount("unknown")).toEqual(Number.NaN);
});

test("unchanged non-finite counts do not overwrite concurrent caller corrections", async () => {
  const entered = Promise.withResolvers<void>();
  const gate = Promise.withResolvers<void>();
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "paused",
        async extract() {
          entered.resolve();
          await gate.promise;
        },
      },
    ],
  });
  const extracted = new CountableSet<string>();
  extracted.setCount("infinite", Number.POSITIVE_INFINITY);
  extracted.setCount("unknown", Number.NaN);
  const pending = generator.applyExtractors("source", undefined, extracted);
  await entered.promise;
  extracted.setCount("infinite", 2);
  extracted.setCount("unknown", 3);
  gate.resolve();
  await pending;

  expect([...extracted]).toEqual(["infinite", "unknown"]);
  expect(extracted.getCount("infinite")).toEqual(2);
  expect(extracted.getCount("unknown")).toEqual(3);
});

test("extraction commits explicit zero-count members without confusing them with deletion", async () => {
  const added = new CountableSet<string>();
  added.setCount("added", 0);
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "zero-counts",
        extract({ extracted }) {
          if (extracted instanceof CountableSet) extracted.setCount("reset", 0);
          extracted.delete("removed");
          return added;
        },
      },
    ],
  });
  const extracted = new CountableSet(["reset"]);
  extracted.setCount("removed", 0);

  await generator.applyExtractors("source", undefined, extracted);

  expect([...extracted]).toEqual(["reset", "added"]);
  expect(extracted.getCount("reset")).toEqual(0);
  expect(extracted.getCount("added")).toEqual(0);
  expect([...added]).toEqual(["added"]);
});

test("extraction does not resurrect counts depleted by concurrent caller removals", async () => {
  let enter!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    enter = resolve;
  });
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "deplete",
        async extract({ extracted }) {
          if (extracted instanceof CountableSet) {
            extracted.setCount("depleted", 1);
            extracted.setCount("removed", 0);
            extracted.setCount("retained", 0);
          }
          enter();
          await gate;
        },
      },
    ],
  });
  const extracted = new CountableSet(["depleted", "depleted", "removed", "retained"]);
  const pending = generator.applyExtractors("source", undefined, extracted);
  await started;
  extracted.setCount("depleted", 1);
  extracted.delete("removed");
  extracted.setCount("retained", 4);
  release();
  await pending;

  expect([...extracted]).toEqual(["retained"]);
  expect(extracted.getCount("retained")).toEqual(3);
});

test("extractor arrays ignore empty sparse slots", async () => {
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [{ name: "sparse", extract: () => new Array<string>(1) }],
  });

  const extracted = await generator.applyExtractors("source");

  expect([...extracted]).toEqual([]);
});

test("public extraction preserves concurrent caller additions to a Set", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "slow",
        async extract() {
          markStarted();
          await paused;
          return ["extracted"];
        },
      },
    ],
  });
  const extracted = new Set(["existing"]);
  const pending = generator.applyExtractors("source", undefined, extracted);
  await started;
  extracted.add("external");
  release();
  await pending;

  expect([...extracted]).toEqual(["existing", "external", "extracted"]);
});

test("public extraction applies CountableSet deltas without losing concurrent caller counts", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "slow",
        async extract() {
          markStarted();
          await paused;
          return new CountableSet(["extracted", "extracted"]);
        },
      },
    ],
  });
  const extracted = new CountableSet(["existing", "cleared-count"]);
  const pending = generator.applyExtractors("source", undefined, extracted);
  await started;
  extracted.setCount("external", 4);
  extracted.setCount("cleared-count", 0);
  release();
  await pending;

  expect(extracted.getCount("existing")).toEqual(1);
  expect(extracted.getCount("external")).toEqual(4);
  expect(extracted.getCount("extracted")).toEqual(2);
  expect(extracted.has("cleared-count")).toEqual(true);
  expect(extracted.getCount("cleared-count")).toEqual(0);
});

test("extractor arrays ignore inherited sparse values", async () => {
  const tokens = new Array<string>(1);
  Object.setPrototypeOf(tokens, Object.assign([], { 0: "injected" }));
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [{ name: "sparse", extract: () => tokens }],
    rules: [["injected:test", { color: "red" }]],
  });

  const result = await generator.generate("source", { minify: true, preflights: false });

  expect(result.css).toEqual("");
});

test("extractors ignore optional hooks inherited from Object.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "extract");
  Object.defineProperty(Object.prototype, "extract", {
    configurable: true,
    value: () => ["injected:test"],
  });

  try {
    const generator = await createGenerator({
      extractorDefault: false,
      extractors: [{ name: "noop" }],
      rules: [["injected:test", { color: "red" }]],
    });

    const result = await generator.generate("source", { minify: true, preflights: false });

    expect(result.css).toEqual("");
  } finally {
    if (previous) Object.defineProperty(Object.prototype, "extract", previous);
    else delete (Object.prototype as { extract?: unknown }).extract;
  }
});

test("extractors retain class prototype hooks", async () => {
  class ClassExtractor {
    name = "class-extractor";

    extract() {
      return ["class-token:test"];
    }
  }

  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [new ClassExtractor()],
    rules: [["class-token:test", { color: "red" }]],
  });

  const result = await generator.generate("source", { minify: true, preflights: false });

  expect(result.css).toEqual(".class-token\\:test{color:red;}");
});

test("CSS ordering is independent of String locale collation", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(.+)$/, ([, value]) => ({ color: value })]],
  });
  const localeCompare = String.prototype.localeCompare;
  String.prototype.localeCompare = () => {
    throw new Error("locale collation must not affect generated CSS");
  };

  try {
    const css = (await generator.generate("tone:ä tone:z", { preflights: false, minify: true })).css;

    expect(css).toEqual(".tone\\:z{color:z;}.tone\\:ä{color:ä;}");
  } finally {
    String.prototype.localeCompare = localeCompare;
  }
});

test("CSS ordering is stable when raw and selector rules share an index", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^kind:(raw-a|raw-z|rule)$/,
        ([, kind]) => {
          if (kind === "raw-a") return ".raw-a{color:red;}";
          if (kind === "raw-z") return ".raw-z{color:green;}";
          return { color: "blue" };
        },
      ],
    ],
  });

  const forward = (await generator.generate("kind:raw-a kind:raw-z kind:rule", { preflights: false, minify: true })).css;
  const interleaved = (await generator.generate("kind:raw-a kind:rule kind:raw-z", { preflights: false, minify: true })).css;

  expect(forward).toEqual(".raw-a{color:red;}.raw-z{color:green;}.kind\\:rule{color:blue;}");
  expect(interleaved).toEqual(forward);
});

test("CSS ordering is independent of raw and selector input order", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^kind:(raw|rule)$/,
        ([, kind]) => {
          if (kind === "raw") return "z{}";
          return { color: "red" };
        },
      ],
    ],
  });

  const rawFirst = (await generator.generate(["kind:raw", "kind:rule"], { preflights: false, minify: true })).css;
  const selectorFirst = (await generator.generate(["kind:rule", "kind:raw"], { preflights: false, minify: true })).css;

  expect(rawFirst).toEqual("z{}.kind\\:rule{color:red;}");
  expect(selectorFirst).toEqual(rawFirst);
});

test("scope metadata cannot make CSS ordering depend on token input order", async () => {
  const generator = await createGenerator({
    mergeSelectors: false,
    rules: [[/^base:test$/, (_match, context) => [[symbols.selector, () => ".target"], ...(context.rawSelector === "raw-a:test" ? [[symbols.noScope, true] as CSSEntriesInput[number]] : []), ["color", "red"]] as CSSEntriesInput]],
    variants: [(matcher) => (matcher === "raw-a:test" || matcher === "raw-b:test" ? { matcher: "base:test" } : undefined)],
  });

  const aFirst = (await generator.generate(["raw-a:test", "raw-b:test"], { minify: true, preflights: false, scope: "#app" })).css;
  const bFirst = (await generator.generate(["raw-b:test", "raw-a:test"], { minify: true, preflights: false, scope: "#app" })).css;

  expect(aFirst).toEqual(".target{color:red;}#app .target{color:red;}");
  expect(bFirst).toEqual(aFirst);
});

test("merge metadata cannot make CSS ordering depend on token input order", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [[/^base:test$/, (_match, context) => [[symbols.selector, () => (context.rawSelector === "raw-c:test" ? ".z" : ".a")], ...(context.rawSelector === "raw-a:test" ? [[symbols.noMerge, true] as CSSEntriesInput[number]] : []), ["color", "red"]] as CSSEntriesInput]],
    variants: [(matcher) => (/^raw-[abc]:test$/.test(matcher) ? { matcher: "base:test" } : undefined)],
  });

  const aFirst = (await generator.generate(["raw-a:test", "raw-b:test", "raw-c:test"], { minify: true, preflights: false })).css;
  const cFirst = (await generator.generate(["raw-c:test", "raw-b:test", "raw-a:test"], { minify: true, preflights: false })).css;

  expect(aFirst).toEqual(".a{color:red;}.a,.z{color:red;}");
  expect(cFirst).toEqual(aFirst);
});

test("raw multi-output rules preserve authored order", async () => {
  const generator = await createGenerator({
    rules: [["raw:test", [".x{color:red;}", ".x{color:blue;}"]]],
  });

  const result = await generator.generate(["raw:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".x{color:red;}.x{color:blue;}");
});

test("structured multi-output rules preserve authored order", async () => {
  const generator = await createGenerator({
    rules: [["structured:test", [{ color: "red" }, { color: "blue" }]]],
  });

  const result = await generator.generate(["structured:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".structured\\:test{color:red;}.structured\\:test{color:blue;}");
});

test("postprocess multi-output preserves authored order", async () => {
  const generator = await createGenerator({
    rules: [["processed:test", { color: "initial" }]],
    postprocess: [
      (utility) => [
        { ...utility, entries: [["color", "red"]] },
        { ...utility, entries: [["color", "blue"]] },
      ],
    ],
  });

  const result = await generator.generate(["processed:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".processed\\:test{color:red;}.processed\\:test{color:blue;}");
});

test("postprocess arrays ignore inherited sparse entries", async () => {
  const generator = await createGenerator({
    rules: [["processed:test", { color: "initial" }]],
    postprocess: [
      (utility) => {
        const processed = new Array<typeof utility>(1);
        Object.setPrototypeOf(processed, Object.assign([], { 0: { ...utility, entries: [["color", "injected"]] } }));
        return processed;
      },
    ],
  });

  const result = await generator.generate(["processed:test"], { minify: true, preflights: false });

  expect(result.css).toEqual("");
});

test("array-return variant branches preserve authored order for one rule", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(red|blue)$/, ([, color]) => ({ color })]],
    variants: [(matcher) => (matcher === "both:test" ? [{ matcher: "tone:red" }, { matcher: "tone:blue" }] : undefined)],
  });

  const result = await generator.generate(["both:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".both\\:test{color:red;}.both\\:test{color:blue;}");
});

test("array-return variants ignore inherited sparse handlers", async () => {
  const handlers = new Array<{ matcher: string }>(1);
  Object.setPrototypeOf(handlers, Object.assign([], { 0: { matcher: "tone:red" } }));
  const generator = await createGenerator({
    rules: [["tone:red", { color: "red" }]],
    variants: [(matcher) => (matcher === "both" ? handlers : undefined)],
  });

  const result = await generator.generate(["both"], { minify: true, preflights: false });

  expect(result.css).toEqual("");
});

test("symbol variant callbacks ignore inherited sparse handlers", async () => {
  const handlers = new Array<{ selector: (selector: string) => string }>(1);
  Object.setPrototypeOf(handlers, Object.assign([], { 0: { selector: (selector: string) => `${selector}:hover` } }));
  const entries: CSSEntries = [[symbols.variants, () => handlers] as unknown as CSSEntries[number], ["color", "red"]];
  const generator = await createGenerator({
    rules: [["probe:test", entries]],
  });

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe\\:test{color:red;}");
});

test("variant parent tuples ignore inherited sparse slots", async () => {
  const parent = new Array<string | number>(2);
  Object.setPrototypeOf(parent, Object.assign([], { 0: "@media injected", 1: 99 }));
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [
      (matcher) =>
        matcher === "v:probe:test"
          ? {
              matcher: "probe:test",
              parent: parent as [string, number],
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["v:probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".v\\:probe\\:test{color:red;}");
});

test("variant parent tuples are captured before body callbacks run", async () => {
  const parent: [string, number] = ["@media original", 0];
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [
      (matcher) =>
        matcher === "v:probe:test"
          ? {
              matcher: "probe:test",
              parent,
              body(entries) {
                parent[0] = "@media changed";
                parent[1] = 99;
                return entries;
              },
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["v:probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual("@media original{.v\\:probe\\:test{color:red;}}");
  expect(generator.parentOrders.get("@media original")).toEqual(0);
});

test("earlier variant callbacks cannot rewrite a later handler's captured parent tuple", async () => {
  const parent: [string, number] = ["@media original", 5];
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [
      (matcher) => (matcher === "v:probe:test" ? { matcher: "inner:probe:test", parent, order: 1 } : undefined),
      (matcher) =>
        matcher === "inner:probe:test"
          ? {
              matcher: "probe:test",
              order: 0,
              selector(selector) {
                parent[0] = "@media changed";
                parent[1] = 99;
                return `${selector}:hover`;
              },
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["v:probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual("@media original{.v\\:probe\\:test:hover{color:red;}}");
  expect(generator.parentOrders.get("@media original")).toEqual(5);
});

test("variant handlers ignore optional fields inherited from Object.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "selector");
  Object.defineProperty(Object.prototype, "selector", {
    configurable: true,
    value: (selector: string) => `${selector}:hover`,
  });

  try {
    const generator = await createGenerator({
      rules: [["probe:test", { color: "red" }]],
      variants: [(matcher) => (matcher === "v:probe:test" ? { matcher: "probe:test" } : undefined)],
    });

    const result = await generator.generate(["v:probe:test"], { minify: true, preflights: false });

    expect(result.css).toEqual(".v\\:probe\\:test{color:red;}");
  } finally {
    if (previous) Object.defineProperty(Object.prototype, "selector", previous);
    else delete (Object.prototype as { selector?: unknown }).selector;
  }
});

test("variant handlers retain class prototype hooks", async () => {
  class ClassHandler {
    matcher = "probe:test";

    selector(selector: string) {
      return `${selector}:hover`;
    }
  }

  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [(matcher) => (matcher === "v:probe:test" ? new ClassHandler() : undefined)],
  });

  const result = await generator.generate(["v:probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".v\\:probe\\:test:hover{color:red;}");
});

test("variant objects ignore multiPass inherited from Object.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "multiPass");
  Object.defineProperty(Object.prototype, "multiPass", {
    configurable: true,
    value: true,
  });

  try {
    const generator = await createGenerator({
      rules: [["probe:test", { color: "red" }]],
      variants: [
        {
          match: (matcher) => (matcher.startsWith("v:") ? { matcher: matcher.slice(2) } : undefined),
        },
      ],
    });

    const result = await generator.generate(["v:v:probe:test"], { minify: true, preflights: false });

    expect(result.css).toEqual("");
  } finally {
    if (previous) Object.defineProperty(Object.prototype, "multiPass", previous);
    else delete (Object.prototype as { multiPass?: unknown }).multiPass;
  }
});

test("variant objects retain class prototype fields", async () => {
  class ClassVariant {
    get multiPass() {
      return true;
    }

    match(matcher: string) {
      return matcher.startsWith("v:") ? { matcher: matcher.slice(2) } : undefined;
    }
  }

  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [new ClassVariant()],
  });

  const result = await generator.generate(["v:v:probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".v\\:v\\:probe\\:test{color:red;}");
});

test("mutating result layer metadata cannot change default CSS rendering", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });
  const expected = result.getLayer("utilities")!;

  result.layers.length = 0;
  expect(result.css).toEqual(expected);

  result.layers.push("utilities", "utilities");
  expect(result.css).toEqual(expected);
});

test("mutating a sortLayers return value cannot change default CSS rendering", async () => {
  const sharedLayers = ["utilities"];
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    sortLayers: () => sharedLayers,
  });
  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  sharedLayers.length = 0;

  expect(result.layers).toEqual(["utilities"]);
  expect(result.css).toEqual(".probe\\:test{color:red;}");
});

test("authored output groups keep a total order across tokens", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(group|single)$/, ([, kind]) => (kind === "group" ? [{ color: "red" }, ".raw{color:blue;}"] : { color: "green" })]],
  });

  const groupFirst = (await generator.generate(["tone:group", "tone:single"], { minify: true, preflights: false })).css;
  const groupLast = (await generator.generate(["tone:single", "tone:group"], { minify: true, preflights: false })).css;

  expect(groupFirst).toEqual(".tone\\:group{color:red;}.raw{color:blue;}.tone\\:single{color:green;}");
  expect(groupLast).toEqual(groupFirst);
});

test("default extraction generates valid unquoted HTML class attributes", async () => {
  const generator = await createGenerator({
    rules: [["p:4", { padding: "1rem" }]],
  });

  const result = await generator.generate("<div class=p:4></div>", { preflights: false, minify: true, safelist: false });

  expect(result.css).toEqual(".p\\:4{padding:1rem;}");
  expect(result.matched).toEqual(new Set(["p:4"]));
});

test("collection generation ignores inherited values in a sparse token array", async () => {
  const generator = await createGenerator({ rules: [["injected:test", { color: "red" }]] });
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  let css = "";

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: "injected",
      writable: true,
    });
    css = (await generator.generate(new Array<string>(1), { minify: true, preflights: false, safelist: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(css).toEqual("");
});

test("safelist callbacks cannot return inherited sparse values", async () => {
  const generator = await createGenerator({
    rules: [["injected:test", { color: "red" }]],
    safelist: [() => new Array<string>(1)],
  });
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  let css = "";

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: "injected",
      writable: true,
    });
    css = (await generator.generate(new Set(), { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(css).toEqual("");
});

test("generate options ignore values inherited from Object.prototype", async () => {
  const generator = await createGenerator({
    preflights: [{ getCSS: () => ".preflight{}" }],
  });
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "preflights");
  let css = "";

  try {
    Object.defineProperty(Object.prototype, "preflights", {
      configurable: true,
      value: false,
      writable: true,
    });
    css = (await generator.generate([], { minify: true })).css;
  } finally {
    if (previous) Object.defineProperty(Object.prototype, "preflights", previous);
    else delete (Object.prototype as { preflights?: unknown }).preflights;
  }

  expect(css).toEqual(".preflight{}");
});

test("an undefined preprocessor result excludes the token", async () => {
  let ruleCalls = 0;
  const generator = await createGenerator({
    preprocess: () => undefined,
    rules: [
      [
        /^probe:test$/,
        () => {
          ruleCalls++;
          return { color: "red" };
        },
      ],
    ],
  });

  expect(await generator.parseToken("probe:test")).toEqual(undefined);
  expect(ruleCalls).toEqual(0);
});

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a:test", { color: "red" }],
      ["alias-b:test", { color: "red" }],
      ["other:test", { color: "blue" }],
    ],
    variants: [
      (matcher) =>
        matcher.startsWith("hover:")
          ? {
              matcher: matcher.slice("hover:".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  await generator.generate(["alias-a:test", "alias-b:test", "other:test", "hover:alias-a:test"], { preflights: false });
  await generator.parseToken("alias-a:test", "-");

  expect(generator.getCachedEquivalentTokens("alias-a:test").sort()).toEqual(["alias-a:test", "alias-b:test"]);
  expect(generator.getCachedEquivalentTokens("other:test")).toEqual(["other:test"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
});

test("parseToken results cannot mutate cached utility tuples", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }, { layer: "original" }]],
  });
  const parsed = await generator.parseToken("probe:test");

  parsed![0][4]!.layer = "injected";
  parsed!.splice(0);

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(result.layers).toEqual(["original", "utilities"]);
  expect(result.getLayer("original")).toEqual(".probe\\:test{color:red;}");
  expect(result.getLayer("injected")).toEqual("");
});

test("parseToken context copies retain their original rule configuration after reload", async () => {
  const generator = await createGenerator({ details: true, rules: [["probe:test", { color: "red" }]] });
  const context = (await generator.parseToken("probe:test"))![0][5]!;
  await generator.setConfig({ details: true, rules: [["probe:test", { color: "blue" }]] });

  const parsed = await generator.parseUtil("probe:test", context);

  expect(generator.stringifyUtil(parsed?.[0], context)?.[0][2]).toEqual("color:red;");
  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:blue;}");
});

test("extended-info context copies use the same postprocessors as their constructCSS callback", async () => {
  const generator = await createGenerator({
    details: true,
    rules: [["probe:test", { color: "red" }]],
    postprocess: (util) => {
      util.entries.push(["--config", "old"]);
    },
  });
  const result = await generator.generate(["probe:test"], { extendedInfo: true, preflights: false });
  const context = result.matched.get("probe:test")!.data[0][5]!;
  await generator.setConfig({
    postprocess: (util) => {
      util.entries.push(["--config", "new"]);
    },
  });

  expect(context.constructCSS({ color: "red" })).toEqual(".probe\\:test{color:red;--config:old;}");
  expect(generator.constructCustomCSS(context, { color: "red" })).toEqual(".probe\\:test{color:red;--config:old;}");
});

test("extended-info data cannot mutate the generated sheet or parse cache", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }, { layer: "original" }]],
  });
  const result = await generator.generate(["probe:test"], { extendedInfo: true, minify: true, preflights: false });
  const data = result.matched.get("probe:test")!.data;

  data[0][4]!.layer = "injected";
  data.splice(0);

  expect(result.getLayer("original")).toEqual(".probe\\:test{color:red;}");
  expect(result.getLayer("injected")).toEqual("");
  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).getLayer("original")).toEqual(".probe\\:test{color:red;}");
});

test("cache tuple mutations cannot rewrite an existing generated result", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }, { layer: "original" }]],
  });
  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });
  const cached = generator.cache.get("probe:test")!;

  (cached[0] as unknown as { 2: string })[2] = "color:blue;";
  cached[0][4]!.layer = "injected";

  expect(result.getLayer("original")).toEqual(".probe\\:test{color:red;}");
  expect(result.getLayer("injected")).toEqual("");
});

test("preflight generated metadata cannot mutate the generated sheet or parse cache", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    preflights: [
      {
        getCSS(context) {
          context.generated![0][4]!.layer = "injected";
          return "";
        },
      },
    ],
  });

  const first = await generator.generate(["probe:test"], { minify: true });
  const second = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(first.css).toEqual(".probe\\:test{color:red;}");
  expect(second.css).toEqual(".probe\\:test{color:red;}");
});

test("preflight context copies retain their rule configuration after reload", async () => {
  let context: RuleContext | undefined;
  const generator = await createGenerator({
    details: true,
    rules: [["probe:test", { color: "red" }]],
    preflights: [
      {
        getCSS(preflight) {
          context = preflight.generated?.[0][5];
          return "";
        },
      },
    ],
  });
  await generator.generate(["probe:test"]);
  await generator.setConfig({ details: true, rules: [["probe:test", { color: "blue" }]] });

  const parsed = await generator.parseUtil("probe:test", context!);

  expect(generator.stringifyUtil(parsed?.[0], context)?.[0][2]).toEqual("color:red;");
});

test("preflight context copies share one rule snapshot per payload, isolated from the generator", async () => {
  let generated: readonly StringifiedUtil[] | undefined;
  const generator = await createGenerator({
    details: true,
    rules: [[/^probe:(\d)$/, ([, value]) => ({ order: value })]],
    preflights: [
      {
        getCSS(preflight) {
          generated = preflight.generated;
          return "";
        },
      },
    ],
  });
  await generator.generate(["probe:1", "probe:2"]);

  const [first, second] = generated!;
  const shared = first[5]!.rules![0];
  expect(second[5]!.rules![0]).toBe(shared);
  expect(shared).not.toBe(generator.config.rules[0]);
  (shared as unknown[])[0] = /^never$/;
  expect((await generator.generate(["probe:1"], { preflights: false, minify: true })).css).toEqual(".probe\\:1{order:1;}");
});

test("public sparse cache payloads ignore inherited entries", async () => {
  const inherited: StringifiedUtil = [0, ".injected", "color:red;", undefined, undefined, undefined, undefined];
  const sparse = new Array<StringifiedUtil>(1);
  Object.setPrototypeOf(sparse, Object.assign([], { 0: inherited }));
  const generator = await createGenerator({});
  generator.cache.set("sparse", sparse);
  generator.cache.set("other", [[0, ".other", "color:blue;", undefined, undefined, undefined, undefined]]);

  expect(await generator.parseToken("sparse")).toEqual([]);
  expect(generator.getCachedEquivalentTokens("sparse")).toEqual(["sparse"]);
  expect((await generator.generate(["sparse"], { minify: true, preflights: false })).css).toEqual("");
});

test("generation validates each public cache tuple once before materialization", async () => {
  const descriptorReads = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const cached: StringifiedUtil = [0, ".probe", "color:red;", undefined, undefined, undefined, undefined];
  const observed = new Proxy(cached, {
    getOwnPropertyDescriptor(target, property) {
      if (property === "0") descriptorReads[0]++;
      if (property === "1") descriptorReads[1]++;
      if (property === "2") descriptorReads[2]++;
      if (property === "3") descriptorReads[3]++;
      if (property === "4") descriptorReads[4]++;
      if (property === "5") descriptorReads[5]++;
      if (property === "6") descriptorReads[6]++;
      return Reflect.getOwnPropertyDescriptor(target, property);
    },
  });
  const generator = await createGenerator({});
  generator.cache.set("probe", [observed]);

  const result = await generator.generate(["probe"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe{color:red;}");
  expect(descriptorReads).toEqual({ 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 });
});

test("public cache tuples cannot inherit their required output slots", async () => {
  const generator = await createGenerator({ rules: [["probe:test", { color: "safe" }]] });
  const tuple = new Array(7) as unknown as StringifiedUtil;
  Object.setPrototypeOf(tuple, Object.assign([], { 0: 0, 1: ".probe", 2: "color:evil;" }));
  generator.cache.set("probe:test", [tuple]);

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false, safelist: false });

  expect(result.css).toEqual(".probe\\:test{color:safe;}");
});

test("aliased token parsing cannot collide with a whitespace-bearing raw token", async () => {
  const config = {
    rules: [
      ["x y:test", { color: "red" }],
      ["x:test", { color: "blue" }],
    ] satisfies Rule[],
  };
  const rawFirst = await createGenerator(config);
  const aliasFirst = await createGenerator(config);

  expect((await rawFirst.parseToken("x y:test"))?.map((utility) => [utility[1], utility[2]])).toEqual([[".x\\ y\\:test", "color:red;"]]);
  expect((await rawFirst.parseToken("x:test", "y"))?.map((utility) => [utility[1], utility[2]])).toEqual([[".y", "color:blue;"]]);

  expect((await aliasFirst.parseToken("x:test", "y"))?.map((utility) => [utility[1], utility[2]])).toEqual([[".y", "color:blue;"]]);
  expect((await aliasFirst.parseToken("x y:test"))?.map((utility) => [utility[1], utility[2]])).toEqual([[".x\\ y\\:test", "color:red;"]]);
});

test("generator runtime caches keep Map and Set behavior while bounding storage", async () => {
  const generator = await createGenerator();

  for (let index = 0; index <= 10_000; index++) {
    generator.cache.set(String(index), null);
    generator.blocked.add(String(index));
  }

  expect(generator.cache instanceof Map).toEqual(true);
  expect(generator.blocked instanceof Set).toEqual(true);
  expect(generator.cache.size).toEqual(10_000);
  expect(generator.blocked.size).toEqual(10_000);
  expect(generator.cache.has("0")).toEqual(false);
  expect(generator.blocked.has("0")).toEqual(false);
});

test("collection generation retains a positive working set beyond the ordinary cache limit", async () => {
  let ruleCalls = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^cache:(\d+)$/,
        (match) => {
          ruleCalls++;
          return { "--cache-value": match[1] };
        },
      ],
    ],
  });
  const tokens = Array.from({ length: 10_001 }, (_, index) => `cache:${index}`);
  const options = { minify: true, preflights: false, safelist: false, tokenConcurrency: 1 } as const;

  await generator.generate(tokens, options);
  expect(ruleCalls).toEqual(10_001);
  expect(generator.cache.size).toEqual(10_001);
  expect(generator.cache.has("cache:0")).toEqual(true);
  expect(generator.cache.has("cache:10000")).toEqual(true);

  ruleCalls = 0;
  await generator.generate(tokens, options);
  expect(ruleCalls).toEqual(0);

  ruleCalls = 0;
  await generator.generate([...tokens.slice(1), "cache:10001"], options);
  expect(ruleCalls).toEqual(1);
  expect(generator.cache.size).toEqual(10_001);
  expect(generator.cache.has("cache:0")).toEqual(false);
  expect(generator.cache.has("cache:10001")).toEqual(true);
});

test("source generation does not replace the active collection working set", async () => {
  let ruleCalls = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^cache:(\d+)$/,
        (match) => {
          ruleCalls++;
          return { "--cache-value": match[1] };
        },
      ],
    ],
  });
  const tokens = Array.from({ length: 10_001 }, (_, index) => `cache:${index}`);
  const options = { minify: true, preflights: false, safelist: false, tokenConcurrency: 1 } as const;

  await generator.generate(tokens, options);

  ruleCalls = 0;
  await generator.generate("cache:10001", options);
  expect(ruleCalls).toEqual(1);

  ruleCalls = 0;
  await generator.generate(tokens, options);
  expect(ruleCalls).toEqual(0);
});

test("negative cache entries stay bounded beside an active positive working set", async () => {
  const generator = await createGenerator({
    rules: [["cache:active", { "--cache-value": "active" }]],
  });
  await generator.generate(["cache:active"], { minify: true, preflights: false, safelist: false });

  for (let index = 0; index <= 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.size).toEqual(10_001);
  expect(generator.cache.has("cache:active")).toEqual(true);
  expect(generator.cache.has("missing:0")).toEqual(false);
  expect(generator.cache.has("missing:10000")).toEqual(true);
});

test("cache clear removes active working-set membership", async () => {
  let ruleCalls = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^cache:(.+)$/,
        (match) => {
          ruleCalls++;
          return { "--cache-value": match[1] };
        },
      ],
    ],
  });
  await generator.generate(["cache:active"], { minify: true, preflights: false, safelist: false });
  expect(ruleCalls).toEqual(1);

  generator.cache.clear();
  expect(generator.cache.size).toEqual(0);
  await generator.parseToken("cache:active");
  expect(ruleCalls).toEqual(2);
  for (let index = 0; index < 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.size).toEqual(10_000);
  expect(generator.cache.has("cache:active")).toEqual(false);
});

test("cache delete removes active working-set membership", async () => {
  let ruleCalls = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^cache:(.+)$/,
        (match) => {
          ruleCalls++;
          return { "--cache-value": match[1] };
        },
      ],
    ],
  });
  await generator.generate(["cache:active"], { minify: true, preflights: false, safelist: false });
  expect(ruleCalls).toEqual(1);

  expect(generator.cache.delete("cache:active")).toEqual(true);
  await generator.parseToken("cache:active");
  expect(ruleCalls).toEqual(2);
  for (let index = 0; index < 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.size).toEqual(10_000);
  expect(generator.cache.has("cache:active")).toEqual(false);
});

test("an older collection generation cannot replace a newer active working set", async () => {
  let markSlowStarted!: () => void;
  let releaseSlow!: () => void;
  const slowStarted = new Promise<void>((resolve) => {
    markSlowStarted = resolve;
  });
  const slowPaused = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^cache:(slow|fast)$/,
        async (match) => {
          if (match[1] === "slow") {
            markSlowStarted();
            await slowPaused;
          }
          return { "--cache-value": match[1] };
        },
      ],
    ],
  });
  const options = { minify: true, preflights: false, safelist: false } as const;

  const older = generator.generate(["cache:slow"], options);
  await slowStarted;
  await generator.generate(["cache:fast"], options);
  releaseSlow();
  await older;
  for (let index = 0; index <= 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.has("cache:fast")).toEqual(true);
  expect(generator.cache.has("cache:slow")).toEqual(false);
});

test("an older collection keeps its invocation order when a config change makes it retry", async () => {
  let markSlowStarted!: () => void;
  let releaseSlow!: () => void;
  const slowStarted = new Promise<void>((resolve) => {
    markSlowStarted = resolve;
  });
  const slowPaused = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^cache:slow$/,
        async () => {
          markSlowStarted();
          await slowPaused;
          return { "--cache-value": "old-slow" };
        },
      ],
    ],
  });
  const options = { minify: true, preflights: false, safelist: false } as const;

  const older = generator.generate(["cache:slow"], options);
  await slowStarted;
  await generator.setConfig({
    rules: [[/^cache:(slow|fast)$/, (match) => ({ "--cache-value": `new-${match[1]}` })]],
  });
  const newer = await generator.generate(["cache:fast"], options);
  releaseSlow();
  const retriedOlder = await older;
  for (let index = 0; index <= 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(newer.css).toEqual(".cache\\:fast{--cache-value:new-fast;}");
  expect(retriedOlder.css).toEqual(".cache\\:slow{--cache-value:new-slow;}");
  expect(generator.cache.has("cache:fast")).toEqual(true);
  expect(generator.cache.has("cache:slow")).toEqual(false);
});

test("an in-flight collection cannot restore active membership after cache clear", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^cache:slow$/,
        async () => {
          markStarted();
          await paused;
          return { "--cache-value": "slow" };
        },
      ],
    ],
  });

  const pending = generator.generate(["cache:slow"], { minify: true, preflights: false, safelist: false });
  await started;
  generator.cache.clear();
  release();
  await pending;
  for (let index = 0; index < 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.size).toEqual(10_000);
  expect(generator.cache.has("cache:slow")).toEqual(false);
});

test("a failed collection generation keeps the previous active working set", async () => {
  let failPreflight = false;
  const generator = await createGenerator({
    rules: [[/^cache:(.+)$/, (match) => ({ "--cache-value": match[1] })]],
    preflights: [
      {
        getCSS() {
          if (failPreflight) throw new Error("preflight failed");
          return "";
        },
      },
    ],
  });
  const options = { minify: true, safelist: false } as const;
  await generator.generate(["cache:active"], options);

  failPreflight = true;
  await expect(generator.generate(["cache:failed"], options)).rejects.toThrow("preflight failed");
  for (let index = 0; index <= 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.has("cache:active")).toEqual(true);
  expect(generator.cache.has("cache:failed")).toEqual(false);
});

test("a sortLayers failure keeps the previous active working set", async () => {
  let failSort = false;
  const generator = await createGenerator({
    rules: [[/^cache:(.+)$/, (match) => ({ "--cache-value": match[1] })]],
    sortLayers(layers) {
      if (failSort) throw new Error("sort failed");
      return layers;
    },
  });
  const options = { minify: true, preflights: false, safelist: false } as const;
  await generator.generate(["cache:active"], options);

  failSort = true;
  await expect(generator.generate(["cache:failed"], options)).rejects.toThrow("sort failed");
  failSort = false;
  for (let index = 0; index <= 10_000; index++) generator.cache.set(`missing:${index}`, null);

  expect(generator.cache.has("cache:active")).toEqual(true);
  expect(generator.cache.has("cache:failed")).toEqual(false);
});

test("generation does not mutate rule result entries", async () => {
  let bodyKey = "";
  let entries: [string, string][] = [];
  const generator = await createGenerator({
    rules: [
      [
        /^raw-body:test$/,
        (_match, context) => {
          bodyKey = context.symbols.body as unknown as string;
          entries = [[bodyKey, "color:red;"]];
          return entries;
        },
      ],
    ],
  });

  const result = await generator.generate("raw-body:test", { preflights: false, minify: true });

  expect(result.css).toEqual(".raw-body\\:test{color:red;}");
  expect(entries).toEqual([[bodyKey, "color:red;"]]);
});

test("custom variant bodies can read third-slot data without mutating the source tuple", async () => {
  const declarations: CSSEntries = [["color", "red", ["custom-data"]]];
  const generator = await createGenerator({
    rules: [["x:test", declarations]],
    variants: [
      (matcher) => ({
        matcher,
        body(entries) {
          const entry = entries[0] as CSSEntries[number];
          if (Array.isArray(entry[2]) && entry[2].pop() === "custom-data") entry[1] = "blue";
          return entries;
        },
      }),
    ],
  });

  expect((await generator.generate(["x:test"], { minify: true, preflights: false })).css).toEqual(".x\\:test{color:blue;}");
  expect(declarations).toEqual([["color", "red", ["custom-data"]]]);
});

test("mutating variant bodies cannot rewrite a static rule's declaration tuples", async () => {
  const entries: CSSEntriesInput = [["color", "red"]];
  const generator = await createGenerator({
    rules: [["paint:test", entries]],
    variants: [
      (matcher) =>
        matcher.endsWith("@blue")
          ? {
              matcher: matcher.slice(0, -5),
              body(entries) {
                entries[0][1] = "blue";
                return entries;
              },
            }
          : undefined,
    ],
  });

  expect((await generator.generate(["paint:test@blue"], { minify: true, preflights: false })).css).toEqual(".paint\\:test\\@blue{color:blue;}");
  expect((await generator.generate(["paint:test"], { minify: true, preflights: false })).css).toEqual(".paint\\:test{color:red;}");
  expect(entries).toEqual([["color", "red"]]);
});

test("postprocessors cannot accumulate changes in a reused dynamic rule result", async () => {
  const entries: CSSEntriesInput = [["padding", "1px"]];
  const generator = await createGenerator({
    rules: [[/^space:(a|b)$/, () => entries]],
    postprocess(util) {
      util.entries[0][1] = `calc(${util.entries[0][1]} * 2)`;
    },
  });

  expect((await generator.generate(["space:a"], { minify: true, preflights: false })).css).toEqual(".space\\:a{padding:calc(1px * 2);}");
  expect((await generator.generate(["space:b"], { minify: true, preflights: false })).css).toEqual(".space\\:b{padding:calc(1px * 2);}");
  expect(entries).toEqual([["padding", "1px"]]);
});

test("constructCSS postprocessing cannot mutate the supplied declaration tuples", async () => {
  const entries: CSSEntriesInput = [["color", "red"]];
  const generator = await createGenerator({
    rules: [[/^paint:test$/, (_match, context) => context.constructCSS(entries)]],
    postprocess(util) {
      util.entries[0][1] = "blue";
    },
  });

  expect((await generator.generate(["paint:test"], { minify: true, preflights: false })).css).toEqual(".paint\\:test{color:blue;}");
  expect(entries).toEqual([["color", "red"]]);
});

test("inline shortcut declarations remain reusable after in-place postprocessing", async () => {
  const entries: [string, string][] = [["padding", "1px"]];
  const generator = await createGenerator({
    shortcuts: [
      ["first", [entries]],
      ["second", [entries]],
    ],
    postprocess(util) {
      util.entries[0][1] = `calc(${util.entries[0][1]} * 2)`;
    },
  });

  expect((await generator.generate(["first"], { minify: true, preflights: false })).css).toEqual(".first{padding:calc(1px * 2);}");
  expect((await generator.generate(["second"], { minify: true, preflights: false })).css).toEqual(".second{padding:calc(1px * 2);}");
  expect(entries).toEqual([["padding", "1px"]]);
});

test("rule results ignore iterators inherited from Object.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, Symbol.iterator);
  Object.defineProperty(Object.prototype, Symbol.iterator, {
    configurable: true,
    value: function* () {
      yield { background: "evil" };
    },
  });

  try {
    const generator = await createGenerator({
      rules: [[/^probe:test$/, () => ({ color: "red" })]],
    });

    const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

    expect(result.css).toEqual(".probe\\:test{color:red;}");
  } finally {
    if (previous) Object.defineProperty(Object.prototype, Symbol.iterator, previous);
    else delete (Object.prototype as { [Symbol.iterator]?: unknown })[Symbol.iterator];
  }
});

test("rule results ignore async iterators inherited from Object.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, Symbol.asyncIterator);
  Object.defineProperty(Object.prototype, Symbol.asyncIterator, {
    configurable: true,
    value: async function* () {
      yield { background: "evil" };
    },
  });

  try {
    const generator = await createGenerator({
      rules: [[/^probe:test$/, () => ({ color: "red" })]],
    });

    const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

    expect(result.css).toEqual(".probe\\:test{color:red;}");
  } finally {
    if (previous) Object.defineProperty(Object.prototype, Symbol.asyncIterator, previous);
    else delete (Object.prototype as { [Symbol.asyncIterator]?: unknown })[Symbol.asyncIterator];
  }
});

test("rule results retain iterators declared on a class prototype", async () => {
  class ClassResult {
    *[Symbol.iterator]() {
      yield { color: "red" };
    }
  }

  const generator = await createGenerator({
    rules: [[/^probe:test$/, () => new ClassResult() as never]],
  });

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe\\:test{color:red;}");
});

test("rule result entries do not inherit control symbols from Array.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const entry = new Array(2) as CSSEntries[number];
  entry[1] = "color:red;";
  let css = "";

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: symbols.body,
      writable: true,
    });
    const generator = await createGenerator({
      rules: [["safe:test", [entry]]],
    });
    css = (await generator.generate("safe:test", { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(css).toEqual("");
});

test("shortcut details keep rule order stable across async completion", async () => {
  let resumeSlow!: () => void;
  const slowReady = new Promise<void>((resolve) => {
    resumeSlow = resolve;
  });
  const generator = await createGenerator({
    envMode: "dev",
    rules: [
      [
        /^slow:test$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast:test$/,
        () => {
          resumeSlow();
          return { display: "block" };
        },
      ],
    ],
    shortcuts: { combined: "slow:test fast:test" },
  });

  const result = await generator.generate("combined", { extendedInfo: true, preflights: false });
  const rules = result.matched.get("combined")?.data[0][5]?.rules;

  expect(rules?.map((rule) => rule[2]?.__index)).toEqual([0, 1]);
});

test("details cannot change shortcut CSS ordering", async () => {
  const generate = async (details: boolean) => {
    const generator = await createGenerator({
      details,
      variants: [(matcher) => (matcher === "raw-a" ? { matcher: "z-shortcut", selector: () => ".target" } : matcher === "raw-b" ? { matcher: "a-shortcut", selector: () => ".target" } : undefined)],
      shortcuts: [
        ["z-shortcut", [{ color: "blue" }]],
        ["a-shortcut", [{ color: "red" }]],
      ],
    });
    return (await generator.generate(["raw-a", "raw-b"], { minify: true, preflights: false })).css;
  };

  const withoutDetails = await generate(false);
  const withDetails = await generate(true);

  // Shortcut output carries no current selector (as in teacss-rs), so equal rule indexes fall back to the body.
  expect(withoutDetails).toEqual(".target{color:blue;}.target{color:red;}");
  expect(withDetails).toEqual(withoutDetails);
});

test("shortcuts preserve structured and raw expansion order", async () => {
  const generator = await createGenerator({
    rules: [
      ["red:test", { color: "red" }],
      ["raw:test", [".combo{color:blue;}"]],
      ["green:test", { color: "green" }],
    ],
    shortcuts: [["combo", "red:test raw:test green:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".combo{color:red;}.combo{color:blue;}.combo{color:green;}");
});

test("shortcut authored groups do not override rule priority", async () => {
  const target = (color: string): CSSEntriesInput => [
    [symbols.selector, () => ".target"],
    ["color", color],
  ];
  const generator = await createGenerator({
    rules: [
      [/^low:test$/, () => target("red")],
      [/^middle:test$/, () => target("green")],
      ["highraw:test", [".target{color:blue;}"]],
    ],
    shortcuts: [["combo", "low:test highraw:test", { layer: "utilities" }]],
  });

  const comboFirst = (await generator.generate(["combo", "middle:test"], { minify: true, preflights: false })).css;
  const middleFirst = (await generator.generate(["middle:test", "combo"], { minify: true, preflights: false })).css;

  expect(comboFirst).toEqual(".target{color:red;}.target{color:green;}.target{color:blue;}");
  expect(middleFirst).toEqual(comboFirst);
});

test("shortcut declaration merging does not jump over an intermediate rule", async () => {
  const target = (property: string, value: string): CSSEntriesInput => [
    [symbols.selector, () => ".target"],
    [property, value],
  ];
  const generator = await createGenerator({
    rules: [
      [/^low:test$/, () => target("color", "red")],
      [/^middle:test$/, () => target("color", "green")],
      [/^high:test$/, () => target("background", "blue")],
    ],
    shortcuts: [["combo", "low:test high:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo", "middle:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".target{color:red;}.target{color:green;}.target{background:blue;}");
});

test("shortcut declaration merging does not jump over an intermediate sort priority", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^(low|middle|high):test$/,
        ([value]) => [
          [symbols.selector, () => ".target"],
          [symbols.sort, value === "low:test" ? 0 : value === "middle:test" ? 1 : 2],
          [value === "high:test" ? "background" : "color", value === "low:test" ? "red" : value === "middle:test" ? "green" : "blue"],
        ],
      ],
    ],
    shortcuts: [["combo", "low:test high:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo", "middle:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".target{color:red;}.target{color:green;}.target{background:blue;}");
});

test("shortcuts preserve postprocess output order", async () => {
  const generator = await createGenerator({
    rules: [["base:test", { color: "initial" }]],
    postprocess: [
      (utility) => [
        { ...utility, selector: ".b.a", entries: [["color", "red"]] },
        { ...utility, selector: ".a.b", entries: [["color", "blue"]] },
      ],
    ],
    shortcuts: [["combo", "base:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".b.a{color:red;}.a.b{color:blue;}");
});

test("shortcuts do not merge a selector across an intervening overlapping selector", async () => {
  const generator = await createGenerator({
    rules: [["base:test", { color: "initial" }]],
    postprocess: [
      (utility) => [
        { ...utility, selector: ".a.b", entries: [["color", "red"]] },
        { ...utility, selector: ".b.a", entries: [["color", "blue"]] },
        { ...utility, selector: ".a.b", entries: [["color", "green"]] },
      ],
    ],
    shortcuts: [["combo", "base:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".a.b{color:red;}.b.a{color:blue;}.a.b{color:green;}");
});

test("shortcuts preserve inner array-return variant branch order", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(red|blue)$/, ([, color]) => ({ color })]],
    variants: [
      (matcher) =>
        matcher === "both:test"
          ? [
              { matcher: "tone:red", selector: () => ".b.a" },
              { matcher: "tone:blue", selector: () => ".a.b" },
            ]
          : undefined,
    ],
    shortcuts: [["combo", "both:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".b.a{color:red;}.a.b{color:blue;}");
});

test("every shortcut output uses the shortcut layer by default", async () => {
  const generator = await createGenerator({
    rules: [[/^multi:test$/, () => [".combo{color:red;}", { color: "blue" }]]],
    shortcuts: { combo: "multi:test" },
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.getLayer("shortcuts")).toEqual(".combo{color:red;}.combo{color:blue;}");
  expect(result.getLayer("utilities")).toEqual("");
});

test("structured shortcut outputs retain shortcut sort metadata", async () => {
  const generator = await createGenerator({
    rules: [[/^base:test$/, (_match, context) => ({ color: context.rawSelector })]],
    shortcuts: [
      ["a", "base:test", { layer: "utilities", sort: 100 }],
      ["b", "base:test", { layer: "utilities", sort: -100 }],
    ],
  });

  const result = await generator.generate(["a", "b"], { minify: true, preflights: false });

  expect(result.css).toEqual(".b{color:b;}.a{color:a;}");
});

test("structured shortcut outputs retain shortcut noMerge metadata", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [["base:test", { color: "red" }, { noMerge: false }]],
    shortcuts: [
      ["a", "base:test", { layer: "utilities", noMerge: true }],
      ["b", "base:test", { layer: "utilities" }],
    ],
  });

  const result = await generator.generate(["a", "b"], { minify: true, preflights: false });

  expect(result.css).toEqual(".a{color:red;}.b{color:red;}");
});

test("structured shortcut outputs retain rule noScope metadata", async () => {
  const generator = await createGenerator({
    rules: [
      ["unscoped:test", { color: "red" }, { noScope: true }],
      ["scoped:test", { background: "blue" }],
    ],
    shortcuts: [["combo", "unscoped:test scoped:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false, scope: "#app" });

  expect(result.css).toEqual(".combo{color:red;}#app .combo{background:blue;}");
});

test("shortcut buckets retain contributing rule priority", async () => {
  const generator = await createGenerator({
    rules: [
      ["no:test", { color: "red" }, { noMerge: true }],
      ["yes:test", { color: "blue" }],
    ],
    shortcuts: [["combo", "no:test yes:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".combo{color:red;}.combo{color:blue;}");
});

test("top-level shortcut misses do not rematch an already normalized token", async () => {
  let variantCalls = 0;
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    shortcuts: { alias: "plain:test" },
    variants: [
      {
        match() {
          variantCalls++;
          return undefined;
        },
      },
    ],
  });

  const parsed = await generator.parseToken("plain:test");

  expect(parsed?.map((item) => item[2])).toEqual(["color:red;"]);
  expect(variantCalls).toEqual(1);
});

test("recursive shortcuts still match variants inside an expansion", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    shortcuts: { inner: "plain:test", outer: "hover:inner" },
    variants: [
      (matcher) =>
        matcher.startsWith("hover:")
          ? {
              matcher: matcher.slice("hover:".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  const result = await generator.generate("outer", { minify: true, preflights: false });

  expect(result.css).toEqual(".outer:hover{color:red;}");
});

test("nested shortcuts retain every branch from array-return variants", async () => {
  const generator = await createGenerator({
    variants: [
      {
        name: "branch",
        multiPass: false,
        match(matcher) {
          if (!matcher.endsWith("@branch")) return;
          const inner = matcher.slice(0, -7);
          return [
            { matcher: inner, selector: (selector) => `${selector}:hover` },
            { matcher: inner, selector: (selector) => `${selector}:focus` },
          ];
        },
      },
    ],
    shortcuts: [
      ["leaf", [{ color: "red" }]],
      ["outer", "leaf@branch"],
    ],
  });

  const direct = await generator.generate("leaf@branch", { minify: true, preflights: false });
  const nested = await generator.generate("outer", { minify: true, preflights: false });

  expect(direct.css).toEqual(".leaf\\@branch:focus,.leaf\\@branch:hover{color:red;}");
  expect(nested.css).toEqual(".outer:focus,.outer:hover{color:red;}");
});

test("nested shortcuts deduplicate equivalent string recursion before resolving branches", async () => {
  let branchExpansions = 0;
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [
      {
        name: "branch",
        multiPass: false,
        match(matcher) {
          if (!matcher.endsWith("@branch")) return;
          const inner = matcher.slice(0, -7);
          return [
            { matcher: inner, selector: (selector) => `${selector}:hover` },
            { matcher: inner, selector: (selector) => `${selector}:focus` },
          ];
        },
      },
    ],
    shortcuts: [
      ["leaf", "plain:test"],
      [
        /^plain:test@branch$/,
        () => {
          branchExpansions++;
          return undefined;
        },
      ],
      ["outer", "leaf@branch"],
    ],
  });
  const result = await generator.generate("outer", { minify: true, preflights: false });

  expect(result.css).toEqual(".outer:focus,.outer:hover{color:red;}");
  expect(branchExpansions).toEqual(1);
});

test("shortcut no-merge markers keep last-value and false-marker behavior", async () => {
  const shortcutNoMerge = (value: boolean) => [symbols.shortcutsNoMerge, value] as unknown as CSSEntries[number];
  const lastFalse: CSSEntries = [["color", "red"], shortcutNoMerge(true), shortcutNoMerge(false)];
  const lastTrue: CSSEntries = [["color", "blue"], shortcutNoMerge(false), shortcutNoMerge(true)];
  const markedFalse: CSSEntries = [["color", "green"], shortcutNoMerge(false)];
  const generator = await createGenerator({
    rules: [
      ["last-false:test", lastFalse],
      ["last-true:test", lastTrue],
      ["marked-false:test", markedFalse],
      ["normal:test", { "background-color": "black" }],
    ],
    shortcuts: {
      falseLast: "last-false:test",
      trueLast: "last-true:test",
      falsePresent: "marked-false:test normal:test",
    },
    variants: [
      (matcher) =>
        matcher.startsWith("hover:")
          ? {
              matcher: matcher.slice("hover:".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  const falseLast = await generator.generate("hover:falseLast", { preflights: false, minify: true });
  const trueLast = await generator.generate("hover:trueLast", { preflights: false, minify: true });
  const falsePresent = await generator.generate("hover:falsePresent", { preflights: false, minify: true });

  expect(falseLast.css).toEqual(".hover\\:falseLast:hover{color:red;}");
  expect(trueLast.css).toEqual(".hover\\:trueLast{color:blue;}");
  expect(falsePresent.css).toEqual(".hover\\:falsePresent:hover{color:green;}.hover\\:falsePresent:hover{background-color:black;}");
});

test("shortcut declarations keep four-bucket order and maximum sort", async () => {
  const utility = (property: string, sort: number, separate: boolean): CSSEntries => {
    const entries: CSSEntries = [[symbols.variants, [{ sort }]] as unknown as CSSEntries[number], [property, "1"]];
    if (separate) entries.push([symbols.shortcutsNoMerge, false] as unknown as CSSEntries[number]);
    return entries;
  };
  const rules: Rule[] = [
    ["merge-separate-1:test", utility("ms1", 1, true)],
    ["no-merge-flatten-1:test", utility("nf1", 2, false), { noMerge: true }],
    ["merge-flatten-1:test", utility("mf1", 3, false)],
    ["no-merge-separate-1:test", utility("ns1", 4, true), { noMerge: true }],
    ["merge-separate-2:test", utility("ms2", 5, true)],
    ["no-merge-flatten-2:test", utility("nf2", 6, false), { noMerge: true }],
    ["merge-flatten-2:test", utility("mf2", 7, false)],
    ["no-merge-separate-2:test", utility("ns2", 8, true), { noMerge: true }],
  ];
  const generator = await createGenerator({ rules });
  const parent: VariantMatchedResult = ["combined", "combined", [], new Set()];
  const context = generator.makeContext("combined", parent);

  const result = await generator.stringifyShortcuts(
    parent,
    context,
    rules.map(([matcher]) => matcher as string),
  );

  expect(result?.map((item) => [item[2], item[4]?.noMerge, item[4]?.sort])).toEqual([
    ["ns1:1;", true, 8],
    ["ns2:1;", true, 8],
    ["nf1:1;nf2:1;", true, 6],
    ["ms1:1;", false, 5],
    ["ms2:1;", false, 5],
    ["mf1:1;mf2:1;", false, 7],
  ]);
});

test("shortcut marker lookup does not materialize every declaration", async () => {
  let valueReads = 0;
  const entries = Array.from({ length: 16 }, (_, index) => {
    const entry: [string, string] = [`property-${index}`, `${index}`];
    Object.defineProperty(entry, 1, {
      get() {
        valueReads++;
        return `${index}`;
      },
    });
    return entry;
  });
  const generator = await createGenerator({
    rules: [["probe:test", entries]],
    shortcuts: { shortcut: "probe:test" },
  });

  await generator.generate("shortcut", { preflights: false, minify: true });

  expect(valueReads).toEqual(16);
});

test("shortcut priority decomposition does not rematerialize declaration getters", async () => {
  let colorReads = 0;
  let backgroundReads = 0;
  const colorEntry = ["color"] as unknown as [string, string];
  const backgroundEntry = ["background"] as unknown as [string, string];
  Object.defineProperty(colorEntry, 1, {
    get() {
      colorReads++;
      return `red-${colorReads}`;
    },
    enumerable: true,
  });
  Object.defineProperty(backgroundEntry, 1, {
    get() {
      backgroundReads++;
      return `blue-${backgroundReads}`;
    },
    enumerable: true,
  });
  const generator = await createGenerator({
    rules: [
      ["color:test", [colorEntry]],
      ["background:test", [backgroundEntry]],
    ],
    shortcuts: [["combo", "color:test background:test", { layer: "utilities" }]],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".combo{color:red-1;background:blue-1;}");
  expect(colorReads).toEqual(1);
  expect(backgroundReads).toEqual(1);
});

test("generation keeps input order across async token completion", async () => {
  let generatedBodies: string[] = [];
  let resumeSlow!: () => void;
  const slowReady = new Promise<void>((resolve) => {
    resumeSlow = resolve;
  });
  const generator = await createGenerator({
    preflights: [
      {
        getCSS: ({ generated }) => {
          generatedBodies = generated?.map((item) => item[2]) ?? [];
          return "";
        },
      },
    ],
    rules: [
      [
        /^slow:test$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast:test$/,
        () => {
          resumeSlow();
          return { color: "blue" };
        },
      ],
    ],
  });

  const result = await generator.generate(["slow:test", "fast:test"], { extendedInfo: true });

  expect([...result.matched.keys()]).toEqual(["slow:test", "fast:test"]);
  expect(generatedBodies).toEqual(["color:red;", "color:blue;"]);
});

test("preflight generated utilities keep input order across interleaved parents", async () => {
  let generatedSelectors: Array<string | undefined> = [];
  const generator = await createGenerator({
    preflights: [
      {
        getCSS({ generated }) {
          generatedSelectors = generated?.map((item) => item[1]) ?? [];
          return "";
        },
      },
    ],
    rules: [["value:test", { color: "red" }]],
    variants: [
      (matcher) => {
        if (matcher.startsWith("first:")) return { matcher: matcher.slice("first:".length), parent: "@media one" };
        if (matcher.startsWith("second:")) return { matcher: matcher.slice("second:".length), parent: "@media two" };
        if (matcher.startsWith("third:")) return { matcher: matcher.slice("third:".length), parent: "@media one" };
      },
    ],
  });

  await generator.generate(["first:value:test", "second:value:test", "third:value:test"]);

  expect(generatedSelectors).toEqual([".first\\:value\\:test", ".second\\:value\\:test", ".third\\:value\\:test"]);
});

test("preflights group by first-seen effective layer and route an empty layer to the default", async () => {
  const calls: string[] = [];
  const record = (value: string) => {
    calls.push(value);
    return value;
  };
  const generator = await createGenerator({
    preflights: [
      { layer: "b", getCSS: () => record("b-1") },
      { layer: "", getCSS: () => record("empty-1") },
      { layer: "__proto__", getCSS: () => record("proto") },
      {
        layer: "a",
        async getCSS() {
          calls.push("a-1");
          await Promise.resolve();
          return "a-1";
        },
      },
      {
        layer: "b",
        async getCSS() {
          calls.push("b-2");
          return "b-2";
        },
      },
      { getCSS: () => record("default") },
      { layer: "", getCSS: () => record("empty-2") },
      { layer: "a", getCSS: () => record("a-2") },
    ],
  });

  const result = await generator.generate([], { minify: true });

  expect(calls).toEqual(["b-1", "b-2", "empty-1", "default", "empty-2", "proto", "a-1", "a-2"]);
  expect(result.getLayer("b")).toEqual("b-1b-2");
  expect(result.getLayer("__proto__")).toEqual("proto");
  expect(result.getLayer("a")).toEqual("a-1a-2");
  expect(result.getLayer("preflights")).toEqual("empty-1defaultempty-2");
  expect(result.getLayer("")).toEqual("");
});

test("a lone empty preflight layer uses the default preflight layer", async () => {
  let calls = 0;
  const generator = await createGenerator({
    preflights: [
      {
        layer: "",
        getCSS() {
          calls++;
          return "expected";
        },
      },
    ],
  });

  const result = await generator.generate([], { minify: true });

  expect(calls).toEqual(1);
  expect(result.layers).toEqual(["preflights", "utilities"]);
  expect(result.css).toEqual("expected");
  expect(result.getLayer("")).toEqual("");
});

test("preflight grouping keeps synchronous and asynchronous failure scheduling", async () => {
  const calls: string[] = [];
  const record = (value: string) => {
    calls.push(value);
    return value;
  };
  const syncFailure = new Error("sync preflight failure");
  const generator = await createGenerator({
    preflights: [
      {
        layer: "first",
        getCSS() {
          calls.push("sync-failure");
          throw syncFailure;
        },
      },
      { layer: "first", getCSS: () => record("after-sync") },
      {
        layer: "second",
        async getCSS() {
          calls.push("async-failure");
          throw new Error("async preflight failure");
        },
      },
      { layer: "second", getCSS: () => record("after-async") },
    ],
  });
  let failure: unknown;

  try {
    await generator.generate([], { minify: true });
  } catch (error) {
    failure = error;
  }

  expect(failure).toEqual(syncFailure);
  expect(calls).toEqual(["sync-failure", "after-sync", "async-failure", "after-async"]);
});

test("preflight grouping reads each configured layer once", async () => {
  let layerReads = 0;
  const preflights = Array.from({ length: 128 }, (_, index) => ({
    get layer() {
      layerReads++;
      return `layer-${index % 32}`;
    },
    getCSS: () => "",
  }));
  const generator = await createGenerator({ preflights });

  await generator.generate([], { minify: true });

  expect(layerReads).toEqual(preflights.length);
});

test("token concurrency can be bounded without changing matched order", async () => {
  const generator = await createGenerator({
    rules: [
      ["first:test", { color: "red" }],
      ["second:test", { color: "green" }],
      ["third:test", { color: "blue" }],
    ],
  });
  const parseToken = generator.parseToken.bind(generator);
  const started: string[] = [];
  const releases = new Map<string, () => void>();
  let notifySecond!: () => void;
  let notifyThird!: () => void;
  const secondStarted = new Promise<void>((resolve) => {
    notifySecond = resolve;
  });
  const thirdStarted = new Promise<void>((resolve) => {
    notifyThird = resolve;
  });

  generator.parseToken = async (raw, alias) => {
    started.push(raw);
    if (started.length === 2) notifySecond();
    if (started.length === 3) notifyThird();
    await new Promise<void>((resolve) => releases.set(raw, resolve));
    return await parseToken(raw, alias);
  };

  const pending = generator.generate(["first:test", "second:test", "third:test"], {
    extendedInfo: true,
    preflights: false,
    tokenConcurrency: 2,
  });
  await secondStarted;
  const initialWave = [...started];

  releases.get("first:test")?.();
  if (initialWave.length === 2) await thirdStarted;
  releases.get("second:test")?.();
  releases.get("third:test")?.();

  const result = await pending;
  expect(initialWave).toEqual(["first:test", "second:test"]);
  expect([...result.matched.keys()]).toEqual(["first:test", "second:test", "third:test"]);
});

test("token concurrency cannot change parent ordering", async () => {
  const create = () =>
    createGenerator({
      rules: [
        [
          /^slow:test$/,
          async () => {
            await Bun.sleep(5);
            return { color: "red" };
          },
        ],
        ["fast:test", { color: "blue" }],
        ["other:test", { color: "green" }],
      ],
      variants: [
        (matcher) => (matcher.startsWith("high:") ? { matcher: matcher.slice("high:".length), parent: ["@media same", 100] } : undefined),
        (matcher) => (matcher.startsWith("low:") ? { matcher: matcher.slice("low:".length), parent: ["@media same", -100] } : undefined),
        (matcher) => (matcher.startsWith("neutral:") ? { matcher: matcher.slice("neutral:".length), parent: ["@media other:test", 0] } : undefined),
      ],
    });
  const unbounded = await create();
  const bounded = await create();
  const tokens = ["high:slow", "low:fast:test", "neutral:other:test"];

  const unboundedCss = (await unbounded.generate(tokens, { minify: true, preflights: false })).css;
  const boundedCss = (await bounded.generate(tokens, { minify: true, preflights: false, tokenConcurrency: 1 })).css;

  expect(unboundedCss).toEqual(boundedCss);
  expect(unboundedCss.indexOf("@media same")).toBeLessThan(unboundedCss.indexOf("@media other:test"));
});

test("token concurrency rejects non-positive and fractional limits", async () => {
  let extractorCalls = 0;
  const generator = await createGenerator({
    extractors: [
      {
        name: "count-extractor",
        extract() {
          extractorCalls++;
        },
      },
    ],
  });

  await expect(generator.generate("source", { tokenConcurrency: 0 })).rejects.toThrow("tokenConcurrency must be a positive integer");
  await expect(generator.generate("source", { tokenConcurrency: 1.5 })).rejects.toThrow("tokenConcurrency must be a positive integer");
  await expect(generator.generate("source", { tokenConcurrency: Number.POSITIVE_INFINITY })).rejects.toThrow("tokenConcurrency must be a positive integer");
  expect(extractorCalls).toEqual(0);
});

test("bounded token concurrency stops scheduling after a parse failure", async () => {
  const generator = await createGenerator({
    rules: [
      ["failed:test", { color: "red" }],
      ["slow:test", { color: "green" }],
      ["after:test", { color: "blue" }],
    ],
  });
  const parseToken = generator.parseToken.bind(generator);
  const started: string[] = [];
  let releaseSlow!: () => void;
  const slow = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });

  generator.parseToken = async (raw, alias) => {
    started.push(raw);
    if (raw === "failed:test") throw new Error("parse failed:test");
    if (raw === "slow:test") await slow;
    return await parseToken(raw, alias);
  };

  await expect(generator.generate(["failed:test", "slow:test", "after:test"], { tokenConcurrency: 2 })).rejects.toThrow("parse failed:test");
  expect(started).toEqual(["failed:test", "slow:test"]);

  releaseSlow();
  await Bun.sleep(0);
  expect(started).toEqual(["failed:test", "slow:test"]);
});

test("scope placeholder detection is stable across repeated calls", () => {
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
  expect(hasScopePlaceholder('[data-value=" $$ "]')).toEqual(false);
  expect(hasScopePlaceholder(".parent /* $$ */ .child")).toEqual(false);
});

test("scope placeholder detection is not affected by the exported compatibility regex", () => {
  const original = [regexScopePlaceholder.source, regexScopePlaceholder.flags] as const;
  let matched = false;

  try {
    regexScopePlaceholder.compile("^never$", "g");
    matched = hasScopePlaceholder(".parent $$ .child");
  } finally {
    regexScopePlaceholder.compile(...original);
  }

  expect(matched).toEqual(true);
});

test("scope applies to every top-level selector arm", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^foo:test$/,
        () =>
          [
            [symbols.selector, (selector: string) => `${selector},.global`],
            ["color", "red"],
          ] as CSSEntriesInput,
      ],
    ],
  });

  const result = await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "#app" });

  expect(result.css).toEqual("#app .foo\\:test,#app .global{color:red;}");
});

test("scope lists target descendants in every scope without styling the scope roots", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });
  const result = await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".app-a, .app-b" });

  expect(result.css).toEqual(".app-a .foo\\:test,.app-b .foo\\:test{color:red;}");
});

test("scope leaves @keyframes and @property blocks unscoped", async () => {
  const generator = await createGenerator({
    rules: [
      ["spin:test", { [symbols.selector]: () => "@keyframes spin", [symbols.body]: "from{opacity:0}" }],
      ["prop:test", { [symbols.selector]: () => "@property --x", syntax: '"*"' }],
      ["foo:test", { color: "red" }],
    ],
  });
  const result = await generator.generate(["spin:test", "prop:test", "foo:test"], { minify: true, preflights: false, scope: ".s" });

  expect(result.css).toEqual('@keyframes spin{from{opacity:0}}@property --x{syntax:"*";}.s .foo\\:test{color:red;}');
});

test("scope lists reject empty arms instead of emitting unscoped selectors", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });

  await expect(generator.generate(["foo:test"], { scope: ", .app" })).rejects.toThrow("[Teacss] scope selector list must not contain empty selectors");
  await expect(generator.generate(["foo:test"], { scope: ".app," })).rejects.toThrow("[Teacss] scope selector list must not contain empty selectors");
  await expect(generator.generate(["foo:test"], { scope: ".app-a, , .app-b" })).rejects.toThrow("[Teacss] scope selector list must not contain empty selectors");
});

test("scope lists reject whitespace-only and comment-only arms before lazy rendering", async () => {
  const generator = await createGenerator();

  await expect(generator.generate([], { scope: " \t " })).rejects.toThrow("[Teacss] scope selector list must not contain empty selectors");
  await expect(generator.generate([], { scope: ".app, /* missing scope */" })).rejects.toThrow("[Teacss] scope selector list must not contain empty selectors");
});

test("an empty scope still disables scoping and comments on a real scope remain valid", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });

  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "" })).css).toEqual(".foo\\:test{color:red;}");
  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "/* scope */ .app" })).css).toEqual("/* scope */ .app .foo\\:test{color:red;}");
});

test("scope lists compose with every selector arm and explicit scope placeholder", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^foo:test$/,
        () =>
          [
            [symbols.selector, () => ".global, .parent $$ .nested"],
            ["color", "red"],
          ] as CSSEntriesInput,
      ],
    ],
  });
  const result = await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".app-a, #app-b" });

  expect(result.css).toEqual(".app-a .global,#app-b .global,.parent .app-a .nested,.parent #app-b .nested{color:red;}");
});

test("scope lists keep functional, quoted, escaped, and commented commas intact", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });
  const result = await generator.generate(["foo:test"], {
    minify: true,
    preflights: false,
    scope: ':is(.one,.two), [data-app="a,b"], .escaped\\,comma/* , */',
  });

  expect(result.css).toEqual(':is(.one,.two) .foo\\:test,[data-app="a,b"] .foo\\:test,.escaped\\,comma/* , */ .foo\\:test{color:red;}');
});

test("scope lists preserve hexadecimal escape terminators before descendant selectors", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });

  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".\\31 , .other" })).css).toEqual(".\\31  .foo\\:test,.other .foo\\:test{color:red;}");
  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".\\000031\r\n, .other" })).css).toEqual(".\\000031\r\n .foo\\:test,.other .foo\\:test{color:red;}");
});

test("scope lists distinguish escaped trailing whitespace from ordinary padding", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });

  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "#app\\ , .other" })).css).toEqual("#app\\  .foo\\:test,.other .foo\\:test{color:red;}");
  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".path\\\\ , .other" })).css).toEqual(".path\\\\ .foo\\:test,.other .foo\\:test{color:red;}");
});

test("selector arms preserve non-ASCII identifier characters that JavaScript trims", async () => {
  const generator = await createGenerator({ rules: [["foo:test", { color: "red" }]] });

  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: ".app\u00a0, .other" })).css).toEqual(".app  .foo\\:test,.other .foo\\:test{color:red;}");
  expect((await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "\u00a0" })).css).toEqual("  .foo\\:test{color:red;}");
});

test("generated selector lists preserve escaped whitespace and non-ASCII endings", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^foo:test$/,
        () =>
          [
            [symbols.selector, () => "#target\\ , .other\u00a0"],
            ["color", "red"],
          ] as CSSEntriesInput,
      ],
    ],
  });

  expect((await generator.generate(["foo:test"], { minify: true, preflights: false })).css).toEqual("#target\\ ,.other\u00a0{color:red;}");
});

test("scope resolves a placeholder at the start of each selector arm", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^foo:test$/,
        () =>
          [
            [symbols.selector, () => ".global, $$ .nested"],
            ["color", "red"],
          ] as CSSEntriesInput,
      ],
    ],
  });

  const result = await generator.generate(["foo:test"], { minify: true, preflights: false, scope: "#app" });

  expect(result.css).toEqual("#app .global,#app .nested{color:red;}");
});

test("scope placeholders ignore quoted and commented selector contents", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^quoted:test$/,
        () =>
          [
            [symbols.selector, () => '[data-value=" $$ "]/* $$ */'],
            ["color", "red"],
          ] as CSSEntriesInput,
      ],
    ],
  });

  const unscoped = await generator.generate(["quoted:test"], { minify: true, preflights: false });
  const scoped = await generator.generate(["quoted:test"], { minify: true, preflights: false, scope: "#app" });

  expect(unscoped.css).toEqual('[data-value=" $$ "]/* $$ */{color:red;}');
  expect(scoped.css).toEqual('#app [data-value=" $$ "]/* $$ */{color:red;}');
});

test("constructCSS nests composed parents without emitting the internal delimiter", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
    variants: [
      (matcher) =>
        matcher.endsWith("@nested")
          ? {
              matcher: matcher.slice(0, -"@nested".length),
              parent: "@media (min-width:1px) $$ @supports (display:grid)",
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["custom:test@nested"], { minify: true, preflights: false });

  expect(result.css).toEqual("@media (min-width:1px){@supports (display:grid){.custom\\:test\\@nested{color:red;}}}");
});

test("constructCSS ignores structured results without declarations", async () => {
  const generator = await createGenerator({
    rules: [
      [/^empty-object:test$/, (_match, context) => context.constructCSS({})],
      [/^undefined-entry:test$/, (_match, context) => context.constructCSS([["color", undefined]])],
    ],
  });

  const emptyObject = await generator.generate(["empty-object:test"], { minify: true, preflights: false });
  const undefinedEntry = await generator.generate(["undefined-entry:test"], { minify: true, preflights: false });

  expect(emptyObject.css).toEqual("");
  expect(emptyObject.matched).toEqual(new Set());
  expect(undefinedEntry.css).toEqual("");
  expect(undefinedEntry.matched).toEqual(new Set());
});

test("constructCSS uses the utility condition inside a shortcut", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
    shortcuts: { combo: "custom:test@hover" },
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["combo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".combo:hover{color:red;}");
});

test("constructCSS retains parent metadata for deterministic block ordering", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
    variants: [(matcher) => (matcher.endsWith("@small") ? { matcher: matcher.slice(0, -"@small".length), parent: "@media (min-width: 900px)" } : undefined), (matcher) => (matcher.endsWith("@large") ? { matcher: matcher.slice(0, -"@large".length), parent: "@media (min-width: 1000px)" } : undefined)],
  });

  const result = await generator.generate(["custom:test@large", "custom:test@small"], { minify: true, preflights: false });

  expect(result.css).toEqual("@media (min-width: 900px){.custom\\:test\\@small{color:red;}}@media (min-width: 1000px){.custom\\:test\\@large{color:red;}}");
});

test("constructCSS retains variant layer and sort metadata", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
    variants: [
      (matcher) =>
        matcher.endsWith("@special")
          ? {
              matcher: matcher.slice(0, -"@special".length),
              layer: "special",
              sort: 99,
            }
          : undefined,
    ],
  });

  const parsed = await generator.parseToken("custom:test@special");

  expect(parsed?.map((utility) => [utility[4]?.layer, utility[4]?.sort])).toEqual([["special", 99]]);
});

test("constructCSS keeps metadata for identical rendered results in call order", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^custom:test$/,
        (_match, context) => [
          context.constructCSS([["color", "red"]]),
          context.constructCSS([
            ["color", "red"],
            ["color", "red"],
          ]),
        ],
      ],
    ],
    postprocess: [(utility) => ({ ...utility, layer: utility.entries.length === 1 ? "first" : "second" })],
  });

  const parsed = await generator.parseToken("custom:test");

  expect(parsed?.map((utility) => utility[4]?.layer)).toEqual(["first", "second"]);
});

test("a discarded constructCSS result cannot donate metadata to a returned duplicate", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^custom:test$/,
        (_match, context) => {
          context.constructCSS([["color", "red"]]);
          return context.constructCSS([
            ["color", "red"],
            ["color", "red"],
          ]);
        },
      ],
    ],
    postprocess: [(utility) => ({ ...utility, layer: utility.entries.length === 1 ? "discarded" : "returned" })],
  });

  const parsed = await generator.parseToken("custom:test");

  expect(parsed?.map((utility) => utility[4]?.layer)).toEqual(["returned"]);
});

test("constructCSS duplicate metadata survives a shortcut outer variant", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^custom:test$/,
        (_match, context) => [
          context.constructCSS([["color", "red"]]),
          context.constructCSS([
            ["color", "red"],
            ["color", "red"],
          ]),
        ],
      ],
    ],
    shortcuts: { combo: "custom:test" },
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
    postprocess: [(utility) => ({ ...utility, layer: utility.entries.length === 1 ? "first" : "second" })],
  });

  const parsed = await generator.parseToken("combo@hover");

  expect(parsed?.map((utility) => utility[4]?.layer)).toEqual(["first", "second"]);
  expect(parsed?.every((utility) => utility[1]?.includes(":hover"))).toEqual(true);
});

test("constructCSS honors the generation scope", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
  });

  const result = await generator.generate(["custom:test"], { minify: true, preflights: false, scope: "#app" });

  expect(result.css).toEqual("#app .custom\\:test{color:red;}");
});

test("constructCSS scopes every top-level selector arm", async () => {
  const generator = await createGenerator({
    rules: [[/^custom:test$/, (_match, context) => context.constructCSS({ color: "red" })]],
    variants: [
      (matcher) =>
        matcher.endsWith("@multi")
          ? {
              matcher: matcher.slice(0, -"@multi".length),
              selector: (selector) => `${selector},.global`,
            }
          : undefined,
    ],
  });

  const result = await generator.generate(["custom:test@multi"], { minify: true, preflights: false, scope: "#app" });

  expect(result.css).toEqual("#app .custom\\:test\\@multi,#app .global{color:red;}");
});

test("global blocklist regexes match every token independently", async () => {
  const generator = await createGenerator({ blocklist: [/^blocked:/g] });

  expect(generator.isBlocked("blocked:first")).toEqual(true);
  expect(generator.isBlocked("blocked:second")).toEqual(true);
  expect(generator.getBlocked("blocked:third")?.[0]).toEqual(/^blocked:/g);
});

test("blocklist tuples do not inherit their matcher from Array.prototype", async () => {
  const sparse = new Array(1);
  const generator = await createGenerator({ blocklist: [sparse as never] });
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  let blocked = true;
  let matched: unknown;

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: "injected",
      writable: true,
    });
    blocked = generator.isBlocked("injected");
    matched = generator.getBlocked("injected");
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(blocked).toEqual(false);
  expect(matched).toEqual(undefined);
});

test("global dynamic rule regexes retain capture groups", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(.+)$/g, ([, color]) => ({ color })]],
  });

  const result = await generator.generate(["tone:red"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}");
});

test("frozen non-stateful dynamic rule regexes remain usable", async () => {
  const generator = await createGenerator({
    rules: [[Object.freeze(/^tone:(.+)$/), ([, color]) => ({ color })]],
  });

  const result = await generator.generate(["tone:red"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}");
});

test("a read-only stateful RegExp keeps its custom exec semantics", async () => {
  const matcher = /^never$/g;
  Object.defineProperty(matcher, "exec", {
    configurable: true,
    value: (input: string) => /^probe:test$/.exec(input),
    writable: true,
  });
  Object.defineProperty(matcher, "lastIndex", { writable: false });
  const generator = await createGenerator({
    rules: [[matcher, () => ({ color: "red" })]],
  });

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe\\:test{color:red;}");
});

test("a read-only stateful RegExp ignores shadow source and flags properties", async () => {
  const matcher = /^blocked:/g;
  Object.defineProperty(matcher, "source", { configurable: true, value: "^allowed:" });
  Object.defineProperty(matcher, "flags", { configurable: true, value: "" });
  Object.defineProperty(matcher, "lastIndex", { writable: false });
  const generator = await createGenerator({ blocklist: [matcher] });

  expect(generator.isBlocked("blocked:value")).toEqual(true);
  expect(generator.isBlocked("allowed:value")).toEqual(false);
});

test("frozen stateful regexes remain usable for rules, shortcuts, and blocklists", async () => {
  const generator = await createGenerator({
    blocklist: [Object.freeze(/^blocked:/g)],
    rules: [
      [Object.freeze(/^tone:(.+)$/g), ([, color]) => ({ color })],
      [/^bg:(.+)$/, ([, color]) => ({ "background-color": color })],
    ],
    shortcuts: [[Object.freeze(/^box:(.+)$/y), ([, color]) => `bg:${color}`]],
  });

  const result = await generator.generate(["tone:red", "box:blue", "blocked:value"], { minify: true, preflights: false });

  expect(result.css).toEqual(".box\\:blue{background-color:blue;}.tone\\:red{color:red;}");
  expect(generator.getBlocked("blocked:value")?.[0]).toEqual(Object.freeze(/^blocked:/g));
});

test("sticky dynamic rule regexes match each token independently", async () => {
  const generator = await createGenerator({
    rules: [[/^tone:(.+)$/y, ([, color]) => ({ color })]],
  });

  expect((await generator.parseToken("tone:red"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect((await generator.parseToken("tone:blue"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect((await generator.parseToken("tone:green"))?.map((utility) => utility[2])).toEqual(["color:green;"]);
});

test("global dynamic shortcut regexes retain capture groups", async () => {
  const generator = await createGenerator({
    rules: [[/^bg:(.+)$/, ([, color]) => ({ "background-color": color })]],
    shortcuts: [[/^box:(.+)$/g, ([, color]) => `bg:${color}`]],
  });

  const result = await generator.generate(["box:red"], { minify: true, preflights: false });

  expect(result.css).toEqual(".box\\:red{background-color:red;}");
});

test("zero sort and parent order values override earlier variant handlers", async () => {
  const generator = await createGenerator({
    rules: [["value:test", { color: "red" }]],
    variants: [
      (matcher) =>
        matcher.startsWith("first:")
          ? {
              matcher: matcher.slice("first:".length),
              order: 0,
              parent: ["@media first", 5],
              sort: 5,
            }
          : undefined,
      (matcher) =>
        matcher.startsWith("second:")
          ? {
              matcher: matcher.slice("second:".length),
              order: 1,
              parent: ["@media second", 0],
              sort: 0,
            }
          : undefined,
    ],
  });

  const parsed = await generator.parseToken("first:second:value:test");

  expect(parsed?.[0][4]?.sort).toEqual(0);
  expect(generator.parentOrders.get("@media second")).toEqual(0);
});

test("in-flight token parsing cannot restore results from an older config", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const oldRule: Rule = [
    /^state:value$/,
    async () => {
      markStarted();
      await paused;
      return { color: "red" };
    },
  ];
  const newRule: Rule = ["queued:state:value", { color: "blue" }];
  const generator = await createGenerator({
    rules: [oldRule],
    variants: [
      (matcher) =>
        matcher.startsWith("queued:")
          ? {
              matcher: matcher.slice("queued:".length),
              parent: ["@media old", 99],
            }
          : undefined,
    ],
  });

  const staleParse = generator.parseToken("queued:state:value");
  await started;
  await generator.setConfig({ rules: [newRule] });
  resume();
  await staleParse;

  const current = await generator.parseToken("queued:state:value");

  expect(current?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(generator.activatedRules.size).toEqual(1);
  expect(generator.activatedRules.values().next().value?.[0]).toEqual("queued:state:value");
  expect(generator.parentOrders.size).toEqual(0);
});

test("generated results retain the config used to create them", async () => {
  const firstRule: Rule = ["stable-a:test", { color: "red" }];
  const secondRule: Rule = ["stable-b:test", { color: "red" }];
  const generator = await createGenerator({ rules: [firstRule, secondRule] });
  const expected = (await generator.generate(["stable-a:test", "stable-b:test"], { preflights: false })).css;
  const delayed = await generator.generate(["stable-a:test", "stable-b:test"], { preflights: false });

  await generator.setConfig({
    mergeSelectors: false,
    rules: [firstRule, secondRule],
  });

  expect(delayed.css).toEqual(expected);
});

test("selector merging keeps the earliest rule position and excludes no-merge rules", async () => {
  const noMergeBody: CSSObjectInput = { color: "red", [symbols.noMerge]: true };
  const generator = await createGenerator({
    rules: [
      ["first:test", { color: "red" }],
      ["no-merge:test", noMergeBody],
      ["second:test", { color: "red" }],
      ["third:test", { color: "red" }],
    ],
  });

  const result = await generator.generate(["third:test", "no-merge:test", "first:test", "second:test"], { preflights: false });

  expect(result.css).toEqual("/* layer: utilities */\n.first\\:test,\n.second\\:test,\n.third\\:test{color:red;}\n.no-merge\\:test{color:red;}");
});

test("selector merging does not cross a conflicting rule body", async () => {
  const generator = await createGenerator({
    rules: [
      ["red-first:test", { color: "red" }],
      ["blue:test", { color: "blue" }],
      ["red-last:test", { color: "red" }],
    ],
  });

  const result = await generator.generate(["red-first:test", "blue:test", "red-last:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".red-first\\:test{color:red;}.blue\\:test{color:blue;}.red-last\\:test{color:red;}");
});

test("selector merging does not consume raw CSS with an identical body", async () => {
  const generator = await createGenerator({
    rules: [
      ["normal:test", { color: "red" }],
      [/^raw:test$/, () => "color:red;"],
    ],
  });

  const result = await generator.generate(["normal:test", "raw:test"], { preflights: false, minify: true });

  expect(result.css).toEqual(".normal\\:test{color:red;}color:red;");
});

test("duplicate rendered lines retain their last source position", async () => {
  const generator = await createGenerator({
    rules: [
      ["normal:test", { color: "red" }],
      ["middle:test", { color: "blue" }],
      [/^raw-selector:test$/, () => ".normal\\:test{color:red;}"],
    ],
  });

  const result = await generator.generate(["normal:test", "middle:test", "raw-selector:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".middle\\:test{color:blue;}.normal\\:test{color:red;}");
});

test("selector merging deduplicates lines with different selector-body boundaries", async () => {
  const generator = await createGenerator({
    rules: [
      ["first:test", [{ [symbols.selector]: () => ".a", [symbols.body]: "color:red}.b{color:blue;" }]],
      ["second:test", [{ [symbols.selector]: () => ".a{color:red}.b", [symbols.body]: "color:blue;" }]],
    ],
  });

  const result = await generator.generate(["first:test", "second:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".a{color:red}.b{color:blue;}");
});

test("selector merging omits empty selectors", async () => {
  const generator = await createGenerator({});
  generator.cache.set("empty-selector", [[0, "", "color:red;", undefined, undefined, undefined, undefined]]);
  generator.cache.set("valid-selector", [[1, ".valid", "color:red;", undefined, undefined, undefined, undefined]]);

  const result = await generator.generate(["empty-selector", "valid-selector"], { minify: true, preflights: false });

  expect(result.css).toEqual(".valid{color:red;}");
});

test("an empty selector never falls through as raw top-level declarations", async () => {
  const cachedGenerator = await createGenerator({});
  cachedGenerator.cache.set("empty-selector:test", [[0, "", "color:red;", undefined, undefined, undefined, undefined]]);
  const processedGenerator = await createGenerator({
    rules: [["empty-selector:test", { color: "red" }]],
    postprocess: [(utility) => ({ ...utility, selector: "" })],
  });

  const cached = await cachedGenerator.generate(["empty-selector:test"], { minify: true, preflights: false });
  const processed = await processedGenerator.generate(["empty-selector:test"], { minify: true, preflights: false });

  expect(cached.css).toEqual("");
  expect(cached.matched).toEqual(new Set(["empty-selector:test"]));
  expect(processed.css).toEqual("");
  expect(processed.matched).toEqual(new Set(["empty-selector:test"]));
});

test("CSS materialization partitions cached utilities by layer once", async () => {
  let layerReads = 0;
  const cached = (selector: string, body: string, layer: string): StringifiedUtil => {
    const meta = {
      get layer() {
        layerReads++;
        return layer;
      },
    };
    return [0, selector, body, undefined, meta, undefined, undefined];
  };
  const generator = await createGenerator({ layers: { a: 1, b: 2, c: 3 } });
  generator.cache.set("a", [cached(".a", "color:red;", "a")]);
  generator.cache.set("b", [cached(".b", "color:green;", "b")]);
  generator.cache.set("c", [cached(".c", "color:blue;", "c")]);

  const result = await generator.generate(["a", "b", "c"], { minify: true, preflights: false });

  expect(layerReads).toEqual(3);
  expect(result.css).toEqual(".a{color:red;}.b{color:green;}.c{color:blue;}");
  expect(layerReads).toEqual(3);
});

test("CSS materialization does not re-read metadata for a single active layer", async () => {
  let layerReads = 0;
  const generator = await createGenerator({});
  generator.cache.set("single", [
    [
      0,
      ".single",
      "color:red;",
      undefined,
      {
        get layer() {
          layerReads++;
          return "utilities";
        },
      },
      undefined,
      undefined,
    ],
  ]);

  const result = await generator.generate(["single"], { minify: true, preflights: false });

  expect(layerReads).toEqual(1);
  expect(result.css).toEqual(".single{color:red;}");
  expect(layerReads).toEqual(1);
});

test("CSS materialization snapshots layer metadata before partitioning", async () => {
  let layerReads = 0;
  const generator = await createGenerator({ layers: { custom: 1 } });
  generator.cache.set("unstable", [
    [
      0,
      ".unstable",
      "color:red;",
      undefined,
      {
        get layer() {
          layerReads++;
          if (layerReads > 1) throw new Error("layer was read more than once");
          return "custom";
        },
      },
      undefined,
      undefined,
    ],
  ]);
  const result = await generator.generate(["unstable"], { minify: true, preflights: false });

  expect(result.css).toEqual(".unstable{color:red;}");
  expect(layerReads).toEqual(1);
});

test("CSS materialization ignores inherited descriptor values", async () => {
  const generator = await createGenerator({});
  const meta = {
    get layer() {
      return "utilities";
    },
  };
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, meta, undefined, undefined]]);
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "value");
  let css: string | undefined;

  try {
    Object.defineProperty(Object.prototype, "value", { configurable: true, value: "injected", writable: true });
    const result = await generator.generate(["probe"], { minify: true, preflights: false });
    css = result.getLayer("utilities");
  } finally {
    delete (Object.prototype as { value?: unknown }).value;
    if (previous) Object.defineProperty(Object.prototype, "value", previous);
  }

  expect(css).toEqual(".probe{color:red;}");
});

test("direct parsing preserves accessor metadata under descriptor-value pollution", async () => {
  const generator = await createGenerator();
  const meta = {
    get layer() {
      return "utilities";
    },
  };
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, meta, undefined, undefined]]);
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "value");
  let layer: string | undefined;
  let getter: unknown;

  try {
    Object.defineProperty(Object.prototype, "value", { configurable: true, value: "injected", writable: true });
    const result = await generator.parseToken("probe");
    layer = result?.[0][4]?.layer;
    getter = Object.getOwnPropertyDescriptor(result![0][4]!, "layer")?.get;
  } finally {
    delete (Object.prototype as { value?: unknown }).value;
    if (previous) Object.defineProperty(Object.prototype, "value", previous);
  }

  expect(layer).toEqual("utilities");
  expect(getter).toEqual(Object.getOwnPropertyDescriptor(meta, "layer")?.get);
});

test("CSS materialization snapshots each metadata descriptor once", async () => {
  let descriptorReads = 0;
  const metadata = new Proxy(
    { layer: "utilities" },
    {
      getOwnPropertyDescriptor(target, property) {
        descriptorReads++;
        return Reflect.getOwnPropertyDescriptor(target, property);
      },
    },
  );
  const generator = await createGenerator({});
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, metadata, undefined, undefined]]);

  const result = await generator.generate(["probe"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe{color:red;}");
  expect(descriptorReads).toEqual(1);
});

test("generated results retain their resolved parent ordering", async () => {
  const rule: Rule = ["stable:test", { color: "red" }];
  const generator = await createGenerator({
    rules: [rule],
    variants: [
      (matcher) =>
        matcher.startsWith("first:")
          ? {
              matcher: matcher.slice("first:".length),
              parent: ["@media z", 0],
            }
          : undefined,
      (matcher) =>
        matcher.startsWith("second:")
          ? {
              matcher: matcher.slice("second:".length),
              parent: ["@media a", 1],
            }
          : undefined,
    ],
  });
  const expected = (await generator.generate(["first:stable:test", "second:stable:test"], { preflights: false })).css;
  const delayed = await generator.generate(["first:stable:test", "second:stable:test"], { preflights: false });

  await generator.setConfig({ rules: [rule] });

  expect(delayed.css).toEqual(expected);
});

test("parent blocks keep explicit, numeric media-width, and lexical ordering", async () => {
  const parents: Record<string, string | [string, number]> = {
    "max-wide": "@media (max-width: 1200px)",
    "max-narrow": "@media (max-width: 800px)",
    "min-rem": "@media (min-width: 100rem)",
    "min-px": "@media (min-width: 900px)",
    "supports-b": "@supports (display: b)",
    "supports-a": "@supports (display: a)",
    "ordered-last": ["@media (min-width: 1px)", 100],
  };
  const generator = await createGenerator({
    rules: [["stable:test", { color: "red" }]],
    variants: [
      (matcher) => {
        const separator = matcher.indexOf(":");
        const parent = parents[matcher.slice(0, separator)];
        return parent ? { matcher: matcher.slice(separator + 1), parent } : undefined;
      },
    ],
  });

  const result = await generator.generate(["supports-b:stable:test", "min-rem:stable:test", "max-narrow:stable:test", "ordered-last:stable:test", "min-px:stable:test", "max-wide:stable:test", "supports-a:stable:test"], {
    preflights: false,
    minify: true,
  });
  const css = result.css;

  expect(css.indexOf("@media (max-width: 1200px)") < css.indexOf("@media (max-width: 800px)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 900px)") < css.indexOf("@media (min-width: 100rem)")).toEqual(true);
  expect(css.indexOf("@supports (display: a)") < css.indexOf("@supports (display: b)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 100rem)") < css.indexOf("@media (min-width: 1px)")).toEqual(true);
});

test("parent block order does not depend on the order tokens arrive in", async () => {
  const parents: Record<string, string> = {
    "min-sm": "@media (min-width: 520px)",
    "min-lg": "@media (min-width: 1640px)",
    "not-md": "@media not (min-width: 1024px)",
    portrait: "@media (orientation: portrait)",
    "container-xl": "@container (min-width: 36rem)",
    supports: "@supports (display: grid)",
  };
  const build = async () =>
    createGenerator({
      rules: [["stable:test", { color: "red" }]],
      variants: [
        (matcher) => {
          const separator = matcher.indexOf(":");
          const parent = parents[matcher.slice(0, separator)];
          return parent ? { matcher: matcher.slice(separator + 1), parent } : undefined;
        },
      ],
    });

  const tokens = Object.keys(parents).map((name) => `${name}:stable:test`);
  const emit = async (list: string[]) => (await (await build()).generate(new Set(list), { preflights: false, minify: true })).css;

  // A width query cannot be compared to a non-width parent numerically, so it
  // used to fall back to lexical order — a relation with cycles, which let
  // Array#sort return a different cascade for a different insertion order.
  const reference = await emit(tokens);
  expect(await emit([...tokens].reverse())).toEqual(reference);
  expect(await emit([tokens[3], tokens[0], tokens[5], tokens[1], tokens[4], tokens[2]])).toEqual(reference);
  expect(await emit([tokens[4], tokens[2], tokens[1], tokens[5], tokens[3], tokens[0]])).toEqual(reference);

  // Width queries stay mobile-first among themselves and land after the rest.
  expect(reference.indexOf("@media (min-width: 520px)") < reference.indexOf("@media (min-width: 1640px)")).toEqual(true);
  expect(reference.indexOf("@supports (display: grid)") < reference.indexOf("@media (min-width: 520px)")).toEqual(true);
  expect(reference.indexOf("@media not (min-width: 1024px)") < reference.indexOf("@media (min-width: 520px)")).toEqual(true);
});

test("a malformed media width keeps parent order independent of token order", async () => {
  const parents: Record<string, string> = {
    "broken-max": "@media (max-width: ..)",
    "broken-min": "@media (min-width: ..)",
    small: "@media (min-width: 100px)",
    large: "@media (min-width: 900px)",
  };
  const build = async () =>
    createGenerator({
      rules: [["stable:test", { color: "red" }]],
      variants: [
        (matcher) => {
          const separator = matcher.indexOf(":");
          const parent = parents[matcher.slice(0, separator)];
          return parent ? { matcher: matcher.slice(separator + 1), parent } : undefined;
        },
      ],
    });

  const tokens = Object.keys(parents).map((name) => `${name}:stable:test`);
  const emit = async (list: string[]) => (await (await build()).generate(new Set(list), { preflights: false, minify: true })).css;

  // `([\d.]+)` also matches `..`, so the key used to come back `NaN`. `ka - kb` is
  // then `NaN`, which SortCompare coerces to `+0`: two unequal parents compared
  // equal, the code-unit tiebreak skipped, and the cascade left depending on
  // insertion order again.
  const reference = await emit(tokens);
  expect(await emit([...tokens].reverse())).toEqual(reference);
  expect(await emit([tokens[2], tokens[0], tokens[3], tokens[1]])).toEqual(reference);
  expect(await emit([tokens[1], tokens[3], tokens[0], tokens[2]])).toEqual(reference);

  // A width that is not a finite length is not a width query, so both malformed
  // parents join the lexicographic group that precedes the real width queries.
  expect(reference.indexOf("@media (max-width: ..)") < reference.indexOf("@media (min-width: ..)")).toEqual(true);
  expect(reference.indexOf("@media (min-width: ..)") < reference.indexOf("@media (min-width: 100px)")).toEqual(true);
  expect(reference.indexOf("@media (min-width: 100px)") < reference.indexOf("@media (min-width: 900px)")).toEqual(true);
});

test("compareParentAtRules exposes the generated parent order to tooling", () => {
  const none = new Map<string, number>();
  const narrow = "@media (min-width: 100px)";
  const wide = "@media (min-width: 900px)";
  const container = "@container (min-width: 36rem)";

  expect(compareParentAtRules(none, narrow, wide) < 0).toEqual(true);
  expect(compareParentAtRules(none, container, wide) < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media not (min-width: 1024px)", narrow) < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: ..)", narrow) < 0).toEqual(true);
  expect(compareParentAtRules(new Map([[wide, -1]]), wide, container) < 0).toEqual(true);
});

test("compareParentAtRules cascades every unit with a fixed pixel ratio against pixels", () => {
  const none = new Map<string, number>();

  // 96pt is 128px and 480pt is 640px; 50em is 800px and 10in is 960px. Reading
  // only px/rem/em left these unkeyed, and an unkeyed parent sorts ahead of
  // every width — so the wider query won at every viewport where both matched.
  expect(compareParentAtRules(none, "@media (min-width: 96pt)", "@media (min-width: 480pt)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 50em)", "@media (min-width: 10in)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 640px)", "@media (min-width: 10in)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 500px)", "@media (min-width: 1e3px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: +500px)", "@media (min-width: 900px)") < 0).toEqual(true);
});

test("compareParentAtRules orders a unit with no pixel equivalent within its own scale", () => {
  const none = new Map<string, number>();

  // Nothing here knows the viewport, so `9vw` and `640px` have no static answer
  // — but `9vw` and `10vw` do, and they used to sort by the parent's text.
  expect(compareParentAtRules(none, "@media (min-width: 9vw)", "@media (min-width: 10vw)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 30ch)", "@media (min-width: 60ch)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 640px)", "@media (min-width: 9vw)") < 0).toEqual(true);
});

test("comparableWidth reads two spellings of one width as one width", () => {
  // The metric ratios do not divide evenly in binary, so an unrounded key put
  // `10mm` a single ULP above `1cm` and ordered them as different widths.
  expect(comparableWidth("1cm")).toEqual(comparableWidth("10mm"));
  expect(comparableWidth("1cm")).toEqual(comparableWidth("40q"));
  expect(comparableWidth("2.5cm")).toEqual(comparableWidth("25mm"));
  expect(comparableWidth("48rem")).toEqual(comparableWidth("768px"));
  expect(comparableWidth("1in")).toEqual(comparableWidth("96px"));

  // Rounding must not merge widths that genuinely differ.
  expect(comparableWidth("1cm")).toEqual({ unit: "px", value: 37.795276 });
  expect(comparableWidth("1in")).toEqual({ unit: "px", value: 96 });
});

test("comparableWidth reads no width from a unit CSS does not define", () => {
  // The unit set is closed. An open one read any trailing letters as a unit, so
  // a typo became a width — and `constructor`, the one lowercase key
  // `Object.prototype` answers, returned a function whose product is the `NaN`
  // this key exists to keep out of the sort.
  expect(comparableWidth("5constructor")).toEqual(null);
  expect(comparableWidth("5tostring")).toEqual(null);
  expect(comparableWidth("50foo")).toEqual(null);
  expect(comparableWidth("1.")).toEqual(null);

  const none = new Map<string, number>();
  expect(Number.isNaN(compareParentAtRules(none, "@media (min-width: 5constructor)", "@media (min-width: 640px)"))).toEqual(false);
  expect(compareParentAtRules(none, "@media (min-width: 5constructor)", "@media (min-width: 640px)") < 0).toEqual(true);
});

test("compareParentAtRules keys a multi-bound prelude by the first bound it can read", () => {
  const none = new Map<string, number>();
  const capped = "@media (min-width: calc(40rem + 2px)) and (max-width: 400px)";
  const floored = "@media (min-width: calc(40rem + 2px)) and (min-width: 640px)";

  // The minimum is not a width, but the maximum is: max-width descends, so the
  // 900px cap emits before the 400px one rather than the query going unordered.
  expect(compareParentAtRules(none, "@media (max-width: 900px)", capped) < 0).toEqual(true);
  expect(compareParentAtRules(none, capped, "@media (min-width: 100px)") < 0).toEqual(true);

  // An unreadable bound must not hide a readable one that follows it.
  expect(compareParentAtRules(none, "@media (min-width: 320px)", floored) < 0).toEqual(true);
  expect(compareParentAtRules(none, floored, "@media (min-width: 900px)") < 0).toEqual(true);
});

test("compareParentAtRules places a chain by its own prelude, not a nested at-rule", () => {
  const none = new Map<string, number>();
  // A chain carries the descendants' at-rules too. The container's width is not
  // the viewport's, so it must not decide where the `@media` wrapping it sits.
  const chain = "@media (max-width: 500px) $$ @container (min-width: 96pt)";

  expect(compareParentAtRules(none, chain, "@media (max-width: 400px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (max-width: 900px)", chain) < 0).toEqual(true);
});

test("compareParentAtRules cascades container widths mobile-first, apart from viewport widths", () => {
  const none = new Map<string, number>();
  const parents = [
    "@container (min-width: 2000px)",
    "@media (min-width: 1024px)",
    "@container (min-width: 32rem)",
    "@container side (min-width: 24rem)",
    "@container (min-width: 300px)",
    "@container (max-width: 24rem)",
    "@container (min-width: 8rem)",
    "@media print",
    "@container (max-width: 32rem)",
    "@container not (min-width: 4rem)",
  ];

  expect(parents.sort((a, b) => compareParentAtRules(none, a, b))).toEqual([
    "@container not (min-width: 4rem)",
    "@media print",
    "@container (max-width: 32rem)",
    "@container (max-width: 24rem)",
    "@container (min-width: 8rem)",
    "@container (min-width: 300px)",
    "@container side (min-width: 24rem)",
    "@container (min-width: 32rem)",
    "@container (min-width: 2000px)",
    "@media (min-width: 1024px)",
  ]);
});

test("generated container blocks cascade mobile-first in either input order", async () => {
  const generator = await createGenerator({
    rules: [["p:test", { padding: "1px" }]],
    variants: [(matcher) => (matcher.startsWith("cq-") ? { matcher: matcher.slice(matcher.indexOf(":") + 1), parent: `@container (min-width: ${matcher.slice(3, matcher.indexOf(":"))})` } : undefined)],
  });
  const tokens = ["cq-2000px:p:test", "cq-32rem:p:test", "cq-300px:p:test", "cq-8rem:p:test"];
  const emit = async (list: string[]) => (await generator.generate(list, { minify: true, preflights: false })).css;
  const css = await emit(tokens);

  // Lexical order put `2000px` before `300px` and every `rem` width after them, so
  // a narrower container query overrode a wider one wherever both matched.
  expect(await emit([...tokens].reverse())).toEqual(css);
  expect(css.indexOf("(min-width: 8rem)") < css.indexOf("(min-width: 300px)")).toEqual(true);
  expect(css.indexOf("(min-width: 300px)") < css.indexOf("(min-width: 32rem)")).toEqual(true);
  expect(css.indexOf("(min-width: 32rem)") < css.indexOf("(min-width: 2000px)")).toEqual(true);
});

test("media width ordering ignores comments rather than treating them as bounds or negation", () => {
  const none = new Map<string, number>();
  expect(compareParentAtRules(none, "@media /* (min-width: 9999px) */ (min-width: 100px)", "@media (min-width: 900px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 100px)", "@media /* not */ (min-width: 900px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media /* $$ */ (min-width: 100px)", "@media (min-width: 900px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 100px)", "@media /* $$ */ (min-width: 900px)") < 0).toEqual(true);
});

test("media width ordering does not read bounds or negation from quoted feature values", () => {
  const none = new Map<string, number>();
  expect(compareParentAtRules(none, '@media (custom: "(min-width: 9999px)") and (min-width: 100px)', "@media (min-width: 900px)") < 0).toEqual(true);
  expect(compareParentAtRules(none, "@media (min-width: 100px)", '@media (custom: "not") and (min-width: 900px)') < 0).toEqual(true);
});

test("commented media queries preserve the generated mobile-first cascade in either input order", async () => {
  const generator = await createGenerator({
    rules: [
      ["small:test", { color: "red" }],
      ["large:test", { color: "blue" }],
    ],
    variants: [(matcher) => ({ matcher, parent: matcher === "small:test" ? "@media /* (min-width: 9999px) */ (min-width: 100px)" : "@media (min-width: 900px)" })],
  });
  const expected = "@media /* (min-width: 9999px) */ (min-width: 100px){.small\\:test{color:red;}}@media (min-width: 900px){.large\\:test{color:blue;}}";
  expect((await generator.generate(["small:test", "large:test"], { preflights: false, minify: true })).css).toEqual(expected);
  expect((await generator.generate(["large:test", "small:test"], { preflights: false, minify: true })).css).toEqual(expected);
});

test("comparableWidth refuses a value that is not a length", () => {
  expect(comparableWidth("calc(40rem + 2px)")).toEqual(null);
  expect(comparableWidth("var(--bp)")).toEqual(null);
  expect(comparableWidth("..")).toEqual(null);
  expect(comparableWidth("1.2.3px")).toEqual(null);
  expect(comparableWidth("")).toEqual(null);

  // A unit with no static pixel equivalent keeps its own scale.
  expect(comparableWidth("9vw")).toEqual({ unit: "vw", value: 9 });
  expect(comparableWidth("30ch")).toEqual({ unit: "ch", value: 30 });
});

test("media parent ordering is ASCII case-insensitive", async () => {
  const generator = await createGenerator({
    rules: [["stable:test", { color: "red" }]],
    variants: [(matcher) => (matcher.startsWith("small:") ? { matcher: matcher.slice("small:".length), parent: "@MEDIA (MIN-WIDTH: 900PX)" } : undefined), (matcher) => (matcher.startsWith("large:") ? { matcher: matcher.slice("large:".length), parent: "@MEDIA (MIN-WIDTH: 1000PX)" } : undefined)],
  });

  const result = await generator.generate(["large:stable:test", "small:stable:test"], { preflights: false, minify: true });

  expect(result.css.indexOf("@MEDIA (MIN-WIDTH: 900PX)") < result.css.indexOf("@MEDIA (MIN-WIDTH: 1000PX)")).toEqual(true);
});

test("conflicting explicit orders for one parent do not depend on token order", async () => {
  const create = () =>
    createGenerator({
      rules: [
        ["first:test", { color: "red" }],
        ["second:test", { color: "blue" }],
        ["other:test", { color: "green" }],
      ],
      variants: [
        (matcher) => (matcher.startsWith("high:") ? { matcher: matcher.slice("high:".length), parent: ["@media same", 100] } : undefined),
        (matcher) => (matcher.startsWith("low:") ? { matcher: matcher.slice("low:".length), parent: ["@media same", -100] } : undefined),
        (matcher) => (matcher.startsWith("neutral:") ? { matcher: matcher.slice("neutral:".length), parent: ["@media other:test", 0] } : undefined),
      ],
    });
  const highFirst = await create();
  const lowFirst = await create();

  const highFirstCss = (await highFirst.generate(["high:first:test", "low:second:test", "neutral:other:test"], { minify: true, preflights: false })).css;
  const lowFirstCss = (await lowFirst.generate(["low:second:test", "high:first:test", "neutral:other:test"], { minify: true, preflights: false })).css;

  expect(highFirstCss.indexOf("@media same") < highFirstCss.indexOf("@media other:test")).toEqual(true);
  expect(lowFirstCss.indexOf("@media same") < lowFirstCss.indexOf("@media other:test")).toEqual(true);
});

test("generation retries when the config changes during an async phase", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    preflights: [
      {
        getCSS: async () => {
          markStarted();
          await paused;
          return "";
        },
      },
    ],
    rules: [["changing:test", { color: "red" }]],
  });

  const pending = generator.generate(["changing:test"]);
  await started;
  await generator.setConfig({ rules: [["changing:test", { color: "blue" }]] });
  resume();

  const result = await pending;

  expect(result.css.includes("color:blue;")).toEqual(true);
  expect(result.css.includes("color:red;")).toEqual(false);
});

test("generation retries when an old async rule fails after a config change", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^changing:test$/,
        async () => {
          markStarted();
          await paused;
          throw new Error("stale rule failure");
        },
      ],
    ],
  });

  const pending = generator.generate(["changing:test"], { minify: true, preflights: false });
  await started;
  await generator.setConfig({ rules: [["changing:test", { color: "blue" }]] });
  resume();

  expect((await pending).css).toEqual(".changing\\:test{color:blue;}");
});

test("direct token parsing retries when an old async rule fails after a config change", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^changing:test$/,
        async () => {
          markStarted();
          await paused;
          throw new Error("stale rule failure");
        },
      ],
    ],
  });

  const pending = generator.parseToken("changing:test");
  await started;
  await generator.setConfig({ rules: [["changing:test", { color: "blue" }]] });
  resume();

  expect((await pending)?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

test("generation retries when an old async extractor fails after a config change", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "stale",
        async extract() {
          markStarted();
          await paused;
          throw new Error("stale extractor failure");
        },
      },
    ],
  });

  const pending = generator.generate("source", { minify: true, preflights: false });
  await started;
  await generator.setConfig({
    extractorDefault: false,
    extractors: [{ name: "current", extract: () => ["changing:test"] }],
    rules: [["changing:test", { color: "blue" }]],
  });
  resume();

  expect((await pending).css).toEqual(".changing\\:test{color:blue;}");
});

test("generation retries when an old async preflight fails after a config change", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    preflights: [
      {
        async getCSS() {
          markStarted();
          await paused;
          throw new Error("stale preflight failure");
        },
      },
    ],
    rules: [["changing:test", { color: "red" }]],
  });

  const pending = generator.generate(["changing:test"], { minify: true });
  await started;
  await generator.setConfig({ rules: [["changing:test", { color: "blue" }]] });
  resume();

  expect((await pending).css).toEqual(".changing\\:test{color:blue;}");
});

test("a stale synchronous preprocessor cannot poison the new config cache", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  generator = await createGenerator({
    preprocess: () => {
      generator.commitConfig(prepared);
      return undefined;
    },
    rules: [["changing:test", { color: "red" }]],
  });
  prepared = await generator.prepareConfig({
    rules: [["changing:test", { color: "blue" }]],
  });

  const result = await generator.generate(["changing:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".changing\\:test{color:blue;}");
  expect(generator.blocked.has("changing:test")).toEqual(false);
});

test("direct token parsing retries when a stale preprocessor commits and throws", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  generator = await createGenerator({
    preprocess: () => {
      generator.commitConfig(prepared);
      throw new Error("stale preprocessor failure");
    },
    rules: [["changing:test", { color: "red" }]],
  });
  prepared = await generator.prepareConfig({
    rules: [["changing:test", { color: "blue" }]],
  });

  expect((await generator.parseToken("changing:test"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

test("direct token parsing retries when a stale blocklist commits and throws", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  generator = await createGenerator({
    blocklist: [
      () => {
        generator.commitConfig(prepared);
        throw new Error("stale blocklist failure");
      },
    ],
    rules: [["changing:test", { color: "red" }]],
  });
  prepared = await generator.prepareConfig({
    rules: [["changing:test", { color: "blue" }]],
  });

  expect((await generator.parseToken("changing:test"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

test("generation retries when a stale safelist commits and throws", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  generator = await createGenerator({
    rules: [["changing:test", { color: "red" }]],
    safelist: [
      () => {
        generator.commitConfig(prepared);
        throw new Error("stale safelist failure");
      },
    ],
  });
  prepared = await generator.prepareConfig({
    rules: [["changing:test", { color: "blue" }]],
  });

  const result = await generator.generate(["changing:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".changing\\:test{color:blue;}");
});

test("generation discards unmatched errors when a diagnostic matcher commits a new config", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  let probes = 0;
  const matcher = /^never$/;
  matcher.exec = (input) => {
    if (++probes === 2) generator.commitConfig(prepared);
    return /^tone:(.+)$/.exec(input);
  };
  generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "error" });
  prepared = await generator.prepareConfig({ rules: [["tone:blue", { color: "blue" }]], unmatched: "error" });

  const result = await generator.generate(["tone:blue"], { preflights: false, minify: true });
  expect(probes).toEqual(2);
  expect(result.css).toEqual(".tone\\:blue{color:blue;}");
  expect(result.diagnostics.unmatched).toEqual([]);
});

test("generation retries when a diagnostic matcher commits and throws", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  let probes = 0;
  const matcher = /^never$/;
  matcher.exec = (input) => {
    if (++probes === 2) {
      generator.commitConfig(prepared);
      throw new Error("stale diagnostic failure");
    }
    return /^tone:(.+)$/.exec(input);
  };
  generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "error" });
  prepared = await generator.prepareConfig({ rules: [["tone:blue", { color: "blue" }]], unmatched: "error" });

  const result = await generator.generate(["tone:blue"], { preflights: false, minify: true });
  expect(probes).toEqual(2);
  expect(result.css).toEqual(".tone\\:blue{color:blue;}");
});

test("generation observes a diagnostic-scheduled config commit before reporting errors", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  let probes = 0;
  const matcher = /^never$/;
  matcher.exec = (input) => {
    if (++probes === 2) queueMicrotask(() => generator.commitConfig(prepared));
    return /^tone:(.+)$/.exec(input);
  };
  generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "error" });
  prepared = await generator.prepareConfig({ rules: [["tone:blue", { color: "blue" }]], unmatched: "error" });

  const result = await generator.generate(["tone:blue"], { preflights: false, minify: true });
  expect(probes).toEqual(2);
  expect(result.css).toEqual(".tone\\:blue{color:blue;}");
  expect(result.diagnostics.unmatched).toEqual([]);
});

test("generation retries a thrown diagnostic failure after its queued config commit", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  let probes = 0;
  const matcher = /^never$/;
  matcher.exec = (input) => {
    if (++probes === 2) {
      queueMicrotask(() => generator.commitConfig(prepared));
      throw new Error("queued stale diagnostic failure");
    }
    return /^tone:(.+)$/.exec(input);
  };
  generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "error" });
  prepared = await generator.prepareConfig({ rules: [["tone:blue", { color: "blue" }]], unmatched: "error" });

  expect((await generator.generate(["tone:blue"], { preflights: false, minify: true })).css).toEqual(".tone\\:blue{color:blue;}");
});

test("shortcut warnings wait for successful stringification without consuming deduplication on failure", async () => {
  const failure = new Error("shortcut postprocess failed");
  let fail = true;
  const generator = await createGenerator({
    shortcuts: [["failed-warning", "missing:failed-warning paint:test"]],
    rules: [["paint:test", { color: "red" }]],
    postprocess: [
      () => {
        if (fail) throw failure;
      },
    ],
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    let rejected: unknown;
    try {
      await generator.generate("failed-warning", { preflights: false });
    } catch (error) {
      rejected = error;
    }
    expect(rejected).toEqual(failure);
    expect(warning.mock.calls).toEqual([]);

    fail = false;
    expect((await generator.generate("failed-warning", { preflights: false, minify: true })).css).toEqual(".failed-warning{color:red;}");
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched utility "missing:failed-warning" in shortcut "failed-warning"']]);
  } finally {
    warning.mockRestore();
  }
});

test("shortcut warnings discard an expansion whose asynchronous rule reloads the config", async () => {
  const generator = await createGenerator({
    shortcuts: [["reload-warning", "missing:reload-warning reload:test"]],
    rules: [
      [
        /^reload:test$/,
        async () => {
          await generator.setConfig({
            shortcuts: [["reload-warning", "paint:test"]],
            rules: [["paint:test", { color: "blue" }]],
          });
          return { color: "red" };
        },
      ],
    ],
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect((await generator.generate("reload-warning", { preflights: false, minify: true })).css).toEqual(".reload-warning{color:blue;}");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("shortcut warnings observe config commits queued by postprocessing", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  const generator = await createGenerator({
    shortcuts: [["queued-warning", "missing:queued-warning paint:test"]],
    rules: [["paint:test", { color: "red" }]],
    postprocess: [
      () => {
        queueMicrotask(() => generator.commitConfig(prepared));
      },
    ],
  });
  prepared = await generator.prepareConfig({
    shortcuts: [["queued-warning", "paint:test"]],
    rules: [["paint:test", { color: "blue" }]],
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect((await generator.generate("queued-warning", { preflights: false, minify: true })).css).toEqual(".queued-warning{color:blue;}");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("generation does not publish stale unmatched warnings after a diagnostic config commit", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  let generator!: TeacssGenerator;
  let probes = 0;
  const matcher = /^never$/;
  matcher.exec = (input) => {
    if (++probes === 2) queueMicrotask(() => generator.commitConfig(prepared));
    return /^tone:(.+)$/.exec(input);
  };
  generator = await createGenerator({ rules: [[matcher, () => undefined]], unmatched: "warn" });
  prepared = await generator.prepareConfig({ rules: [["tone:blue", { color: "blue" }]], unmatched: "warn" });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect((await generator.generate(["tone:blue"], { preflights: false, minify: true })).css).toEqual(".tone\\:blue{color:blue;}");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("generation does not publish unmatched warnings before a layer-sort config commit", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  const generator = await createGenerator({
    rules: [["tone:blue", { color: "blue" }]],
    unmatched: "warn",
    sortLayers(layers) {
      generator.commitConfig(prepared);
      return layers;
    },
  });
  prepared = await generator.prepareConfig({ rules: [["tone:red", { color: "red" }]], unmatched: "warn" });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = await generator.generate(["tone:red"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:red{color:red;}");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("generation waits for queued layer-sort commits before publishing unmatched warnings", async () => {
  let prepared!: Awaited<ReturnType<TeacssGenerator["prepareConfig"]>>;
  const generator = await createGenerator({
    rules: [["tone:blue", { color: "blue" }]],
    unmatched: "warn",
    sortLayers(layers) {
      queueMicrotask(() => generator.commitConfig(prepared));
      return layers;
    },
  });
  prepared = await generator.prepareConfig({ rules: [["tone:red", { color: "red" }]], unmatched: "warn" });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = await generator.generate(["tone:red"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:red{color:red;}");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("generation still observes commits queued by a warning sink", async () => {
  const generator = await createGenerator({ rules: [["tone:blue", { color: "blue" }]], unmatched: "warn" });
  const prepared = await generator.prepareConfig({ rules: [["tone:red", { color: "red" }]], unmatched: "warn" });
  const warning = spyOn(console, "warn").mockImplementation(() => {
    queueMicrotask(() => generator.commitConfig(prepared));
  });
  try {
    const result = await generator.generate(["tone:red"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:red{color:red;}");
    expect(warning.mock.calls.length).toEqual(1);
  } finally {
    warning.mockRestore();
  }
});

test("failed warning delivery can be retried without losing the diagnostic", async () => {
  const generator = await createGenerator({ rules: [["tone:blue", { color: "blue" }]], unmatched: "warn" });
  const error = new Error("warning sink failed");
  let fail = true;
  const warning = spyOn(console, "warn").mockImplementation(() => {
    if (fail) throw error;
  });
  try {
    await expect(generator.generate(["tone:red"], { preflights: false })).rejects.toEqual(error);
    fail = false;
    await generator.generate(["tone:red"], { preflights: false });
    expect(warning.mock.calls).toEqual([
      ["[Teacss]", 'unmatched token "tone:red"'],
      ["[Teacss]", 'unmatched token "tone:red"'],
    ]);
    await generator.generate(["tone:red"], { preflights: false });
    expect(warning.mock.calls.length).toEqual(2);
  } finally {
    warning.mockRestore();
  }
});

test("a partially delivered warning batch retries only undelivered diagnostics", async () => {
  const generator = await createGenerator({ rules: [["tone:blue", { color: "blue" }]], unmatched: "warn" });
  const error = new Error("second warning failed");
  let calls = 0;
  const warning = spyOn(console, "warn").mockImplementation(() => {
    if (++calls === 2) throw error;
  });
  try {
    await expect(generator.generate(["tone:red", "tone:green"], { preflights: false })).rejects.toEqual(error);
    await generator.generate(["tone:red", "tone:green"], { preflights: false });
    expect(warning.mock.calls).toEqual([
      ["[Teacss]", 'unmatched token "tone:red"'],
      ["[Teacss]", 'unmatched token "tone:green"'],
      ["[Teacss]", 'unmatched token "tone:green"'],
    ]);
  } finally {
    warning.mockRestore();
  }
});

test("a warning sink config commit stops the obsolete warning batch", async () => {
  const generator = await createGenerator({ rules: [["tone:blue", { color: "blue" }]], unmatched: "warn" });
  const prepared = await generator.prepareConfig({
    rules: [
      ["tone:red", { color: "red" }],
      ["tone:green", { color: "green" }],
    ],
    unmatched: "warn",
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {
    generator.commitConfig(prepared);
  });
  try {
    const result = await generator.generate(["tone:red", "tone:green"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:red{color:red;}.tone\\:green{color:green;}");
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched token "tone:red"']]);
  } finally {
    warning.mockRestore();
  }
});

test("failed result materialization does not publish unmatched warnings", async () => {
  const error = new Error("layer sorting failed");
  let fail = true;
  const generator = await createGenerator({
    rules: [["tone:blue", { color: "blue" }]],
    unmatched: "warn",
    sortLayers(layers) {
      if (fail) throw error;
      return layers;
    },
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    await expect(generator.generate(["tone:red"], { minify: true, preflights: false })).rejects.toEqual(error);
    expect(warning.mock.calls).toEqual([]);
    fail = false;
    await generator.generate(["tone:red"], { minify: true, preflights: false });
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched token "tone:red"']]);
    await generator.generate(["tone:red"], { minify: true, preflights: false });
    expect(warning.mock.calls.length).toEqual(1);
  } finally {
    warning.mockRestore();
  }
});

test("generation retries when stale token materialization commits and throws", async () => {
  const generator = await createGenerator({});
  const prepared = await generator.prepareConfig({
    rules: [["changing:test", { color: "blue" }]],
  });
  const cached: StringifiedUtil = [
    0,
    ".changing\\:test",
    "color:red;",
    undefined,
    {
      get layer(): string {
        generator.commitConfig(prepared);
        throw new Error("stale layer failure");
      },
    },
    undefined,
    undefined,
  ];
  generator.cache.set("changing:test", [cached]);

  const result = await generator.generate(["changing:test"], { minify: true, preflights: false, safelist: false });

  expect(result.css).toEqual(".changing\\:test{color:blue;}");
});

test("generation retries when the config changes during synchronous materialization", async () => {
  const generator = await createGenerator({ rules: [["changing:test", { color: "red" }]] });
  const prepared = await generator.prepareConfig({ rules: [["changing:test", { color: "blue" }]] });
  let commitScheduled = false;
  let committed = false;
  const cached: StringifiedUtil = [
    0,
    ".changing\\:test",
    "color:red;",
    undefined,
    {
      get layer() {
        if (!commitScheduled) {
          commitScheduled = true;
          queueMicrotask(() => {
            committed = generator.commitConfig(prepared);
          });
        }
        return undefined;
      },
    },
    undefined,
    undefined,
  ];
  generator.cache.set("changing:test", [cached]);

  const result = await generator.generate(["changing:test"], { minify: true, preflights: false, safelist: false });

  expect(committed).toEqual(true);
  expect(Object.is(generator.config, prepared.config)).toEqual(true);
  expect(result.css).toEqual(".changing\\:test{color:blue;}");
});

test("factory rejects when capturing rule state fails", async () => {
  let fail = true;
  const failure = new Error("rule snapshot failed");
  const body = new Proxy(() => ({ color: "blue" }), {
    ownKeys(target) {
      if (fail) throw failure;
      return Reflect.ownKeys(target);
    },
  });
  const config: UserConfig = { rules: [[/^ready:test$/, body]] };
  await expect(createGenerator(config)).rejects.toThrow(failure);
  fail = false;
  const generator = await createGenerator(config);
  expect((await generator.generate("ready:test", { minify: true, preflights: false })).css).toEqual(".ready\\:test{color:blue;}");
});

test("factory rejects asynchronous configuration failures and permits a fresh creation", async () => {
  let attempts = 0;
  const failure = new Error("temporary hook failure");
  const config: UserConfig = {
    rules: [["probe:test", { color: "red" }]],
    async configResolved() {
      await Promise.resolve();
      if (++attempts === 1) throw failure;
    },
  };
  await expect(createGenerator(config)).rejects.toThrow(failure);
  const generator = await createGenerator(config);
  expect((await generator.generate("probe:test", { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:red;}");
  expect(attempts).toEqual(2);
});

test("setConfig without a replacement preserves the initialized configuration", async () => {
  let attempts = 0;
  const generator = await createGenerator({
    configResolved() {
      attempts++;
    },
  });
  const config = generator.config;
  await generator.setConfig();
  expect(generator.config).toBe(config);
  expect(attempts).toEqual(1);
});

test("factory returns an initialized public generator", async () => {
  const generator = await createGenerator({ rules: [["factory:test", { color: "red" }]] });

  expect(Object.hasOwn(generatorModule, "TeacssGenerator")).toEqual(false);
  expect(generator.config).toBeDefined();
  expect((await generator.generate("factory:test", { minify: true, preflights: false })).css).toEqual(".factory\\:test{color:red;}");
});

test("factory-created generator supports direct async parsing entrypoints", async () => {
  const generator = await createGenerator({ rules: [["x:test", { color: "red" }]] });
  const applied: VariantMatchedResult = ["x:test", "x:test", [], new Set()];
  const context = {
    constructCSS: () => "",
    currentSelector: "x:test",
    generator,
    rawSelector: "x:test",
    symbols,
    theme: {},
    variantHandlers: [],
    variantMatch: applied,
  };

  const parsed = await generator.parseUtil(applied, context);

  expect(parsed?.map((utility) => utility[2])).toEqual([[["color", "red"]]]);
});

test("raw CSS and constructCSS declaration values preserve the scope delimiter text", async () => {
  const generator = await createGenerator({
    rules: [
      [/^raw:test$/, () => '.raw\\:test::after{content:" $$ ";--money:"a $$ b";}'],
      [/^constructed:test$/, (_match, context) => context.constructCSS({ content: '" $$ "', "--money": "a $$ b" }).trim()],
    ],
  });

  const parsed = await generator.parseToken("constructed:test");
  const result = await generator.generate(["raw:test", "constructed:test"], { minify: true, preflights: false, scope: "#app" });

  expect(parsed?.map((utility) => [utility[1], utility[2]])).toEqual([[".constructed\\:test", 'content:" $$ ";--money:a $$ b;']]);
  expect(result.css).toEqual('.raw\\:test::after{content:" $$ ";--money:"a $$ b";}#app .constructed\\:test{content:" $$ ";--money:a $$ b;}');
});

test("quoted parent content is not mistaken for the internal parent separator", async () => {
  const generator = await createGenerator({
    rules: [["base:test", { color: "red" }]],
    variants: [(matcher) => (matcher === "quoted:test" ? { matcher: "base:test", parent: '@supports selector([data-x=" $$ "])' } : undefined)],
  });

  const result = await generator.generate("quoted:test", { minify: true, preflights: false });

  expect(result.css).toEqual('@supports selector([data-x=" $$ "]){.quoted\\:test{color:red;}}');
});

test("changing a parent clears its previous explicit parent order", async () => {
  const generator = await createGenerator({
    rules: [
      ["x:test", { color: "red" }],
      ["y:test", { color: "blue" }],
    ],
    variants: [(matcher) => (matcher === "ordered:test" ? { matcher: "x:test", parent: ["@media old", -100] } : undefined), (matcher) => (matcher === "plain:test" ? { matcher: "y:test", parent: "@media a" } : undefined)],
    postprocess: [
      (utility) => {
        if (utility.selector.includes("ordered")) utility.parent = "@media z";
      },
    ],
  });

  const result = await generator.generate(["ordered:test", "plain:test"], { minify: true, preflights: false });

  expect(result.css).toEqual("@media a{.plain\\:test{color:blue;}}@media z{.ordered\\:test{color:red;}}");
});

test("cached equivalent tokens compare scope and effective merge metadata", async () => {
  const generator = await createGenerator({
    rules: [
      ["scoped:test", { color: "red" }],
      ["unscoped:test", { color: "red" }, { noScope: true }],
      ["merged:test", { color: "blue" }],
      ["separate:test", { color: "blue" }, { noMerge: true }],
    ],
  });

  await generator.generate(["scoped:test", "unscoped:test", "merged:test", "separate:test"], { preflights: false });

  expect(generator.getCachedEquivalentTokens("scoped:test")).toEqual(["scoped:test"]);
  expect(generator.getCachedEquivalentTokens("merged:test")).toEqual(["merged:test"]);
});

test("recursive shortcuts use the prefix of each expanded leaf", async () => {
  const generator = await createGenerator({
    rules: [
      ["base:test", { color: "red" }, { prefix: "x-" }],
      ["base:test", { color: "blue" }, { prefix: "y-" }],
    ],
    shortcuts: [
      ["outer", "y-inner", { prefix: "x-" }],
      ["inner", "base:test", { prefix: "y-" }],
    ],
  });

  const result = await generator.generate("x-outer", { minify: true, preflights: false });

  expect(result.css).toEqual(".x-outer{color:blue;}");
});

test("constructCSS honors shortcutsNoMerge under an outer shortcut variant", async () => {
  const generator = await createGenerator({
    rules: [[/^inner:test$/, (_match, context) => context.constructCSS([[symbols.shortcutsNoMerge, true] as unknown as CSSEntries[number], ["color", "red"]])]],
    shortcuts: { combo: "inner:test" },
    variants: [(matcher) => (matcher.startsWith("hover:") ? { matcher: matcher.slice(6), selector: (selector) => `${selector}:hover` } : undefined)],
  });

  const result = await generator.generate("hover:combo", { minify: true, preflights: false });

  expect(result.css).toEqual(".hover\\:combo{color:red;}");
});

test("shortcut grouping never crosses an intervening selector", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^(low|middle|high):test$/,
        ([value]) => [
          [symbols.selector, () => (value === "middle:test" ? ".b" : ".a")],
          [value === "low:test" ? "background" : "color", value === "low:test" ? "blue" : value === "middle:test" ? "green" : "red"],
        ],
      ],
    ],
    shortcuts: [["combo", "low:test middle:test high:test", { layer: "utilities" }]],
  });

  const result = await generator.generate("combo", { minify: true, preflights: false });

  expect(result.css).toEqual(".a{background:blue;}.b{color:green;}.a{color:red;}");
});

test("authored @property registrations keep last-wins order", async () => {
  const registration = (value: string): CSSEntriesInput => [
    [symbols.selector, () => "@property --x"],
    [symbols.noMerge, true],
    [symbols.noScope, true],
    [symbols.body, `syntax:"*";inherits:false;initial-value:${value};`],
  ];
  const generator = await createGenerator({
    rules: [[/^register:test$/, () => [registration("red"), registration("blue")]]],
  });

  const result = await generator.generate("register:test", { minify: true, preflights: false });

  expect(result.css).toEqual('@property --x{syntax:"*";inherits:false;initial-value:red;}@property --x{syntax:"*";inherits:false;initial-value:blue;}');
});

test("CSS layer aliases are resolved once per result", async () => {
  let calls = 0;
  const generator = await createGenerator({
    outputToCssLayers: {
      cssLayerName(layer) {
        calls++;
        return `${layer}-${calls}`;
      },
    },
    rules: [["x:test", { color: "red" }]],
  });

  const result = await generator.generate("x:test", { minify: true, preflights: false });

  expect(result.css).toEqual("@layer utilities-1;@layer utilities-1{.x\\:test{color:red;}}");
  expect(calls).toEqual(1);
});

test("vendor-prefixed pseudo selectors never join a merged selector list", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [["a:test", { color: "red" }]],
    variants: [
      (matcher) => (matcher.endsWith("@moz") ? { matcher: matcher.slice(0, -4), selector: (s) => `${s}::-moz-color-swatch` } : undefined),
      (matcher) => (matcher.endsWith("@wk") ? { matcher: matcher.slice(0, -3), selector: (s) => `${s}::-webkit-color-swatch` } : undefined),
      (matcher) => (matcher.endsWith("@focusring") ? { matcher: matcher.slice(0, -10), selector: (s) => `${s}:-moz-focusring` } : undefined),
      (matcher) => (matcher.endsWith("@before") ? { matcher: matcher.slice(0, -7), selector: (s) => `${s}::before` } : undefined),
    ],
  });

  // A vendor pseudo merged with a plain selector would drop the whole list in
  // engines that reject the foreign pseudo — each stands as its own rule.
  const vendor = (await generator.generate(["a:test", "a:test@moz", "a:test@wk", "a:test@focusring"], { minify: true, preflights: false })).css;
  expect(vendor).toEqual(".a\\:test{color:red;}.a\\:test\\@focusring:-moz-focusring{color:red;}.a\\:test\\@moz::-moz-color-swatch{color:red;}.a\\:test\\@wk::-webkit-color-swatch{color:red;}");

  // Non-vendor pseudos keep merging, and escaped class-name text alone
  // (`\:\:-moz-…` inside the class) does not disable merging.
  const plain = (await generator.generate(["a:test", "a:test@before"], { minify: true, preflights: false })).css;
  expect(plain).toEqual(".a\\:test,.a\\:test\\@before::before{color:red;}");
});

test("vendor pseudo-classes after escaped backslashes stay separate", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [
      ["a:test", { color: "red" }],
      ["b:test", { color: "red" }],
    ],
    variants: [(matcher) => (matcher === "a:test" ? { matcher, selector: () => String.raw`.a\\:-moz-focusring` } : undefined)],
  });

  const css = (await generator.generate(["a:test", "b:test"], { minify: true, preflights: false })).css;
  expect(css).toEqual(String.raw`.a\\:-moz-focusring{color:red;}.b\:test{color:red;}`);
});

test("escaped vendor-pseudo text after a literal backslash still merges", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [
      [String.raw`a\:-moz-focusring`, { color: "red" }],
      ["b:test", { color: "red" }],
    ],
  });

  const css = (await generator.generate([String.raw`a\:-moz-focusring`, "b:test"], { minify: true, preflights: false })).css;
  expect(css).toEqual(String.raw`.a\\\:-moz-focusring,.b\:test{color:red;}`);
});

test("escaped vendor-pseudo text inside a class name alone still merges", async () => {
  const generator = await createGenerator({
    mergeSelectors: true,
    rules: [
      ["x::-moz-thing", { color: "red" }],
      ["y:test", { color: "red" }],
    ],
  });

  const css = (await generator.generate(["x::-moz-thing", "y:test"], { minify: true, preflights: false })).css;
  expect(css).toEqual(".x\\:\\:-moz-thing,.y\\:test{color:red;}");
});

test("pseudos outside the portable lists never join a merged selector list", async () => {
  // A browser that does not know one pseudo drops a whole merged list, however
  // the name is escaped or commented.
  const merges = async (selector: string) => {
    const generator = await createGenerator({
      mergeSelectors: true,
      rules: [
        ["a:test", { color: "red" }],
        ["b:test", { color: "red" }],
      ],
      variants: [(matcher) => (matcher === "b:test" ? { matcher, selector: () => selector } : undefined)],
    });
    const css = (await generator.generate(["a:test", "b:test"], { minify: true, preflights: false })).css;
    return css.split("{color:red;}").length === 2;
  };
  for (const selector of [String.raw`.a\@\:\:scroll-marker::scroll-marker`, ".a:has-slotted", ".a::picker(select)", ".a::checkmark", ".a:popover-open", String.raw`.a::\73 croll-marker`, ".a:/**/has-slotted", ".a::/* c */details-content", ".a:HAS-SLOTTED", ":where(.a):not(:open)"]) {
    expect({ selector, merges: await merges(selector) }).toEqual({ selector, merges: false });
  }
  for (const selector of [
    ".a",
    String.raw`.a\@hover:hover`,
    String.raw`.a\:b`,
    String.raw`.x\3a open`,
    ".a::before",
    ".a:BEFORE",
    String.raw`.a::\62 efore`,
    ".a:/**/hover",
    '.a[title=":popover-open"]',
    ".a/* :popover-open */",
    ":where(.a>:not(:last-child))::marker",
    ".a:has(>:is(:checked,[aria-pressed=true])):focus-visible",
    ".a:nth-child(2n+1)::file-selector-button",
    ":host(.a)::slotted(p)",
  ]) {
    expect({ selector, merges: await merges(selector) }).toEqual({ selector, merges: true });
  }
});

test("a shortcut modifier sorts after its block whatever conditions both carry", async () => {
  const generator = await createGenerator({
    rules: [
      [/^p:(\d)$/, ([, value]) => ({ padding: `${value}px` })],
      ["d:block", { display: "block" }],
    ],
    shortcuts: [
      ["card", "p:4 d:block"],
      ["card--flat", "p:2"],
    ],
    variants: [(matcher) => (matcher.endsWith("@hover") ? { matcher: matcher.slice(0, -"@hover".length), selector: (s) => `${s}:hover` } : undefined), (matcher) => (matcher.endsWith("@md") ? { matcher: matcher.slice(0, -"@md".length), parent: "@media (min-width: 1024px)" } : undefined)],
  });
  const css = async (tokens: string[]) => (await generator.generate(tokens, { minify: true, preflights: false })).css.replace(/\/\*.*?\*\//g, "");

  expect(await css(["card@md", "card--flat@md"])).toEqual(String.raw`@media (min-width: 1024px){.card\@md{padding:4px;}.card--flat\@md{padding:2px;}.card\@md{display:block;}}`);
  expect(await css(["card@hover", "card--flat@hover"])).toEqual(String.raw`.card\@hover:hover{padding:4px;}.card--flat\@hover:hover{padding:2px;}.card\@hover:hover{display:block;}`);
});

test("generated results snapshot mergeSelectors before lazy CSS rendering", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      ["a:test", { color: "red" }],
      ["b:test", { color: "red" }],
    ],
  });
  const result = await prepared.generator.generate(["a:test", "b:test"], { minify: true, preflights: false });

  prepared.config.mergeSelectors = false;

  expect(result.css).toEqual(".a\\:test,.b\\:test{color:red;}");
});

test("all-layer declarations are stable for a stateful sortLayers callback", async () => {
  let calls = 0;
  const generator = await createGenerator({
    layers: { alpha: -1, beta: 1 },
    outputToCssLayers: { allLayers: true },
    rules: [["probe:test", { color: "red" }]],
    sortLayers(layers) {
      calls++;
      return calls % 2 === 0 ? [...layers].reverse() : layers;
    },
  });
  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  const first = result.css;
  const second = result.css;

  expect(second).toEqual(first);
});

test("CSS layer aliases are snapshotted when a result is generated", async () => {
  const outputToCssLayers = {
    prefix: "old",
    cssLayerName(this: { prefix: string }, layer: string) {
      return `${this.prefix}-${layer}`;
    },
  };
  const generator = await createGenerator({
    outputToCssLayers,
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  outputToCssLayers.prefix = "new";

  expect(result.css).toEqual("@layer old-utilities;@layer old-utilities{.probe\\:test{color:red;}}");
});

test("prototype-named layers never read inherited preflight values", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }, { layer: "toString" }]],
  });

  const result = await generator.generate("probe:test", { minify: true });

  expect(result.getLayer("toString")).toEqual(".probe\\:test{color:red;}");
});

test("numeric Array prototype setters cannot drop bounded-concurrency tokens", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const generator = await createGenerator({
    rules: [
      ["a:test", { color: "red" }],
      ["b:test", { color: "blue" }],
    ],
  });
  let css = "";
  let matched = new Set<string>();

  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    const result = await generator.generate(["a:test", "b:test"], { minify: true, preflights: false, tokenConcurrency: 1 });
    css = result.css;
    matched = result.matched;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(matched).toEqual(new Set(["a:test", "b:test"]));
  expect(css).toContain("color:red;");
  expect(css).toContain("color:blue;");
});

test("Object prototype metadata cannot reroute a plain rule", async () => {
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "layer");
  let utilities = "";
  let injected = "";

  try {
    Object.defineProperty(Object.prototype, "layer", { configurable: true, value: "injected", writable: true });
    const generator = await createGenerator({ rules: [["probe:test", { color: "red" }, {}]] });
    const result = await generator.generate(["probe:test"], { minify: true, preflights: false });
    utilities = result.getLayer("utilities") ?? "";
    injected = result.getLayer("injected") ?? "";
  } finally {
    if (previous) Object.defineProperty(Object.prototype, "layer", previous);
    else delete (Object.prototype as Record<string, unknown>).layer;
  }

  expect(utilities).toEqual(".probe\\:test{color:red;}");
  expect(injected).toEqual("");
});
