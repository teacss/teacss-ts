import { expect, test } from "bun:test";
import { createGenerator, hasScopePlaceholder, symbols } from "./generator";
import type { CSSEntries, CSSObjectInput, Rule, StringifiedUtil, VariantMatchedResult } from "./types";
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

  await generator.applyExtractors("token", undefined, extracted);

  expect(extracted.getCount("token")).toEqual(1);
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

test("default extraction generates valid unquoted HTML class attributes", async () => {
  const generator = await createGenerator({
    rules: [["p:4", { padding: "1rem" }]],
  });

  const result = await generator.generate("<div class=p:4></div>", { preflights: false, minify: true, safelist: false });

  expect(result.css).toEqual(".p\\:4{padding:1rem;}");
  expect(result.matched).toEqual(new Set(["p:4"]));
});

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a", { color: "red" }],
      ["alias-b", { color: "red" }],
      ["other", { color: "blue" }],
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

  await generator.generate(["alias-a", "alias-b", "other", "hover:alias-a"], { preflights: false });
  await generator.parseToken("alias-a", "-");

  expect(generator.getCachedEquivalentTokens("alias-a").sort()).toEqual(["alias-a", "alias-b"]);
  expect(generator.getCachedEquivalentTokens("other")).toEqual(["other"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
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

test("generation does not mutate rule result entries", async () => {
  let bodyKey = "";
  let entries: [string, string][] = [];
  const generator = await createGenerator({
    rules: [
      [
        /^raw-body$/,
        (_match, context) => {
          bodyKey = context.symbols.body as unknown as string;
          entries = [[bodyKey, "color:red;"]];
          return entries;
        },
      ],
    ],
  });

  const result = await generator.generate("raw-body", { preflights: false, minify: true });

  expect(result.css).toEqual(".raw-body{color:red;}");
  expect(entries).toEqual([[bodyKey, "color:red;"]]);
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
        /^slow$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast$/,
        () => {
          resumeSlow();
          return { display: "block" };
        },
      ],
    ],
    shortcuts: { combined: "slow fast" },
  });

  const result = await generator.generate("combined", { extendedInfo: true, preflights: false });
  const rules = result.matched.get("combined")?.data[0][5]?.rules;

  expect(rules?.map((rule) => rule[2]?.__index)).toEqual([0, 1]);
});

test("top-level shortcut misses do not rematch an already normalized token", async () => {
  let variantCalls = 0;
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    shortcuts: { alias: "plain" },
    variants: [
      {
        match() {
          variantCalls++;
          return undefined;
        },
      },
    ],
  });

  const parsed = await generator.parseToken("plain");

  expect(parsed?.map((item) => item[2])).toEqual(["color:red;"]);
  expect(variantCalls).toEqual(1);
});

test("recursive shortcuts still match variants inside an expansion", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    shortcuts: { inner: "plain", outer: "hover:inner" },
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
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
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
      ["leaf", "plain"],
      ["outer", "leaf@branch"],
    ],
  });
  let branchExpansions = 0;
  const expandConfiguredExpansions = generator.expandConfiguredExpansions.bind(generator);
  generator.expandConfiguredExpansions = async (...args) => {
    if (args[0] === "plain@branch") branchExpansions++;
    return expandConfiguredExpansions(...args);
  };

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
      ["last-false", lastFalse],
      ["last-true", lastTrue],
      ["marked-false", markedFalse],
      ["normal", { "background-color": "black" }],
    ],
    shortcuts: {
      falseLast: "last-false",
      trueLast: "last-true",
      falsePresent: "marked-false normal",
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
  expect(falsePresent.css).toEqual(".hover\\:falsePresent:hover{background-color:black;}.hover\\:falsePresent:hover{color:green;}");
});

test("shortcut declarations keep four-bucket order and maximum sort", async () => {
  const utility = (property: string, sort: number, separate: boolean): CSSEntries => {
    const entries: CSSEntries = [[symbols.variants, [{ sort }]] as unknown as CSSEntries[number], [property, "1"]];
    if (separate) entries.push([symbols.shortcutsNoMerge, false] as unknown as CSSEntries[number]);
    return entries;
  };
  const rules: Rule[] = [
    ["merge-separate-1", utility("ms1", 1, true)],
    ["no-merge-flatten-1", utility("nf1", 2, false), { noMerge: true }],
    ["merge-flatten-1", utility("mf1", 3, false)],
    ["no-merge-separate-1", utility("ns1", 4, true), { noMerge: true }],
    ["merge-separate-2", utility("ms2", 5, true)],
    ["no-merge-flatten-2", utility("nf2", 6, false), { noMerge: true }],
    ["merge-flatten-2", utility("mf2", 7, false)],
    ["no-merge-separate-2", utility("ns2", 8, true), { noMerge: true }],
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
    rules: [["probe", entries]],
    shortcuts: { shortcut: "probe" },
  });

  await generator.generate("shortcut", { preflights: false, minify: true });

  expect(valueReads).toEqual(32);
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
        /^slow$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast$/,
        () => {
          resumeSlow();
          return { color: "blue" };
        },
      ],
    ],
  });

  const result = await generator.generate(["slow", "fast"], { extendedInfo: true });

  expect([...result.matched.keys()]).toEqual(["slow", "fast"]);
  expect(generatedBodies).toEqual(["color:red;", "color:blue;"]);
});

test("preflights group by first-seen declared layer without changing layer edge cases", async () => {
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

  expect(calls).toEqual(["b-1", "b-2", "proto", "a-1", "a-2", "empty-1", "default", "empty-2"]);
  expect(result.getLayer("b")).toEqual("b-1b-2");
  expect(result.getLayer("__proto__")).toEqual("proto");
  expect(result.getLayer("a")).toEqual("a-1a-2");
  expect(result.getLayer("preflights")).toEqual("empty-1defaultempty-2");
  expect(result.getLayer("")).toEqual("");
});

test("a lone empty preflight layer remains inactive", async () => {
  let calls = 0;
  const generator = await createGenerator({
    preflights: [
      {
        layer: "",
        getCSS() {
          calls++;
          return "unexpected";
        },
      },
    ],
  });

  const result = await generator.generate([], { minify: true });

  expect(calls).toEqual(0);
  expect(result.layers).toEqual(["", "utilities"]);
  expect(result.css).toEqual("");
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
      ["first", { color: "red" }],
      ["second", { color: "green" }],
      ["third", { color: "blue" }],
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

  const pending = generator.generate(["first", "second", "third"], {
    extendedInfo: true,
    preflights: false,
    tokenConcurrency: 2,
  });
  await secondStarted;
  const initialWave = [...started];

  releases.get("first")?.();
  if (initialWave.length === 2) await thirdStarted;
  releases.get("second")?.();
  releases.get("third")?.();

  const result = await pending;
  expect(initialWave).toEqual(["first", "second"]);
  expect([...result.matched.keys()]).toEqual(["first", "second", "third"]);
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
      ["failed", { color: "red" }],
      ["slow", { color: "green" }],
      ["after", { color: "blue" }],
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
    if (raw === "failed") throw new Error("parse failed");
    if (raw === "slow") await slow;
    return await parseToken(raw, alias);
  };

  await expect(generator.generate(["failed", "slow", "after"], { tokenConcurrency: 2 })).rejects.toThrow("parse failed");
  expect(started).toEqual(["failed", "slow"]);

  releaseSlow();
  await Bun.sleep(0);
  expect(started).toEqual(["failed", "slow"]);
});

test("scope placeholder detection is stable across repeated calls", () => {
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
});

test("global blocklist regexes match every token independently", async () => {
  const generator = await createGenerator({ blocklist: [/^blocked:/g] });

  expect(generator.isBlocked("blocked:first")).toEqual(true);
  expect(generator.isBlocked("blocked:second")).toEqual(true);
  expect(generator.getBlocked("blocked:third")?.[0]).toEqual(/^blocked:/g);
});

test("zero sort and parent order values override earlier variant handlers", async () => {
  const generator = await createGenerator({
    rules: [["value", { color: "red" }]],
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

  const parsed = await generator.parseToken("first:second:value");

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
  const firstRule: Rule = ["stable-a", { color: "red" }];
  const secondRule: Rule = ["stable-b", { color: "red" }];
  const generator = await createGenerator({ rules: [firstRule, secondRule] });
  const expected = (await generator.generate(["stable-a", "stable-b"], { preflights: false })).css;
  const delayed = await generator.generate(["stable-a", "stable-b"], { preflights: false });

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
      ["first", { color: "red" }],
      ["no-merge", noMergeBody],
      ["second", { color: "red" }],
      ["third", { color: "red" }],
    ],
  });

  const result = await generator.generate(["third", "no-merge", "first", "second"], { preflights: false });

  expect(result.css).toEqual("/* layer: utilities */\n.first,\n.second,\n.third{color:red;}\n.no-merge{color:red;}");
});

test("selector merging does not consume raw CSS with an identical body", async () => {
  const generator = await createGenerator({
    rules: [
      ["normal", { color: "red" }],
      [/^raw$/, () => "color:red;"],
    ],
  });

  const result = await generator.generate(["normal", "raw"], { preflights: false, minify: true });

  expect(result.css).toEqual(".normal{color:red;}color:red;");
});

test("duplicate rendered lines retain their last source position", async () => {
  const generator = await createGenerator({
    rules: [
      ["normal", { color: "red" }],
      ["middle", { color: "blue" }],
      [/^raw-selector$/, () => ".normal{color:red;}"],
    ],
  });

  const result = await generator.generate(["normal", "middle", "raw-selector"], { minify: true, preflights: false });

  expect(result.css).toEqual(".middle{color:blue;}.normal{color:red;}");
});

test("selector merging deduplicates lines with different selector-body boundaries", async () => {
  const generator = await createGenerator({
    rules: [
      ["first", [{ [symbols.selector]: () => ".a", [symbols.body]: "color:red}.b{color:blue;" }]],
      ["second", [{ [symbols.selector]: () => ".a{color:red}.b", [symbols.body]: "color:blue;" }]],
    ],
  });

  const result = await generator.generate(["first", "second"], { minify: true, preflights: false });

  expect(result.css).toEqual(".a{color:red}.b{color:blue;}");
});

test("selector merging omits empty selectors", async () => {
  const generator = await createGenerator();
  generator.cache.set("empty-selector", [[0, "", "color:red;", undefined, undefined, undefined, undefined]]);
  generator.cache.set("valid-selector", [[1, ".valid", "color:red;", undefined, undefined, undefined, undefined]]);

  const result = await generator.generate(["empty-selector", "valid-selector"], { minify: true, preflights: false });

  expect(result.css).toEqual(".valid{color:red;}");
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
  expect(layerReads).toEqual(6);
});

test("CSS materialization does not re-read metadata for a single active layer", async () => {
  let layerReads = 0;
  const generator = await createGenerator();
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

test("CSS materialization retries layer partitioning after a getter failure", async () => {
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
          if (layerReads === 2) throw new Error("layer failed");
          return "custom";
        },
      },
      undefined,
      undefined,
    ],
  ]);
  const result = await generator.generate(["unstable"], { minify: true, preflights: false });

  expect(() => result.css).toThrow("layer failed");
  expect(result.css).toEqual(".unstable{color:red;}");
  expect(layerReads).toEqual(3);
});

test("generated results retain their resolved parent ordering", async () => {
  const rule: Rule = ["stable", { color: "red" }];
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
  const expected = (await generator.generate(["first:stable", "second:stable"], { preflights: false })).css;
  const delayed = await generator.generate(["first:stable", "second:stable"], { preflights: false });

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
    rules: [["stable", { color: "red" }]],
    variants: [
      (matcher) => {
        const separator = matcher.indexOf(":");
        const parent = parents[matcher.slice(0, separator)];
        return parent ? { matcher: matcher.slice(separator + 1), parent } : undefined;
      },
    ],
  });

  const result = await generator.generate(["supports-b:stable", "min-rem:stable", "max-narrow:stable", "ordered-last:stable", "min-px:stable", "max-wide:stable", "supports-a:stable"], {
    preflights: false,
    minify: true,
  });
  const css = result.css;

  expect(css.indexOf("@media (max-width: 1200px)") < css.indexOf("@media (max-width: 800px)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 900px)") < css.indexOf("@media (min-width: 100rem)")).toEqual(true);
  expect(css.indexOf("@supports (display: a)") < css.indexOf("@supports (display: b)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 100rem)") < css.indexOf("@media (min-width: 1px)")).toEqual(true);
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
    rules: [["changing", { color: "red" }]],
  });

  const pending = generator.generate(["changing"]);
  await started;
  await generator.setConfig({ rules: [["changing", { color: "blue" }]] });
  resume();

  const result = await pending;

  expect(result.css.includes("color:blue;")).toEqual(true);
  expect(result.css.includes("color:red;")).toEqual(false);
});

test("generation retries when the config changes during synchronous materialization", async () => {
  const generator = await createGenerator({ rules: [["changing", { color: "red" }]] });
  const prepared = await generator.prepareConfig({ rules: [["changing", { color: "blue" }]] });
  let commitScheduled = false;
  let committed = false;
  const cached: StringifiedUtil = [
    0,
    ".changing",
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
  generator.cache.set("changing", [cached]);

  const result = await generator.generate(["changing"], { minify: true, preflights: false, safelist: false });

  expect(committed).toEqual(true);
  expect(Object.is(generator.config, prepared.config)).toEqual(true);
  expect(result.css).toEqual(".changing{color:blue;}");
});
