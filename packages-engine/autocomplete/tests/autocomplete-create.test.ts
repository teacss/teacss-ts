import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator, type Rule, type TeacssGenerator } from "@teacss/core";

test("preserves a trailing variant while completing the declaration", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "1rem" }],
      ["p:8", { padding: "2rem" }],
    ],
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
            }
          : undefined,
    ],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:@hover")).toEqual(["p:4@hover", "p:8@hover"]);
});

test("offers nothing when a variant consumed the whole token", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "1rem" }],
      ["p:8", { padding: "2rem" }],
    ],
    variants: [(matcher) => (matcher.endsWith("@hover") ? { matcher: matcher.slice(0, -"@hover".length) } : undefined)],
  });
  const autocomplete = createAutocomplete(generator);

  // Conditions come after the utility, so `@hover` is no token's prefix. It used
  // to be pasted in front of every utility instead: `@hoverp:4`.
  expect(await autocomplete.suggest("@hover")).toEqual([]);
  expect(await autocomplete.suggest("p:")).toEqual(["p:4", "p:8"]);
});

test("completes a condition no variant resolves from the @ templates", async () => {
  const generator = await createGenerator({
    rules: [["p:4", { padding: "1rem" }]],
    variants: [(matcher) => (matcher.endsWith("@hover") ? { matcher: matcher.slice(0, -"@hover".length) } : undefined)],
    autocomplete: { templates: ["@hover", "@hover-hover", "@group-"] },
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:4@ho")).toEqual(["p:4@hover", "p:4@hover-hover"]);
  expect(await autocomplete.suggest("p:4@")).toEqual(["p:4@group-", "p:4@hover", "p:4@hover-hover"]);
  expect(await autocomplete.suggest("p:4@hover")).toEqual(["p:4@hover"]);
  expect(await autocomplete.suggest("@ho")).toEqual([]);
  expect(await autocomplete.suggest("ho")).toEqual([]);
});

test("preserves complete language suffixes while completing declarations and file replacements", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "1rem" }],
      ["p:8", { padding: "2rem" }],
    ],
    variants: [
      (matcher) => {
        const at = matcher.indexOf("@");
        return at < 0 ? undefined : { matcher: matcher.slice(0, at) };
      },
    ],
  });
  const autocomplete = createAutocomplete(generator);
  expect(await autocomplete.suggest("p:@lang-zh-Hans-CN")).toEqual(["p:4@lang-zh-Hans-CN", "p:8@lang-zh-Hans-CN"]);
  expect(await autocomplete.suggest("p:@!lang-en-U-ca-gregory@hover")).toEqual(["p:4@!lang-en-U-ca-gregory@hover", "p:8@!lang-en-U-ca-gregory@hover"]);
  const content = '<p class="p:@lang-zh-CN" lang="en">';
  const start = content.indexOf("p:@");
  const result = await autocomplete.suggestInFile(content, start + 2);
  expect(result?.suggestions).toEqual([
    ["p:4@lang-zh-CN", "p:4@lang-zh-CN"],
    ["p:8@lang-zh-CN", "p:8@lang-zh-CN"],
  ]);
  expect(result?.resolveReplacement("p:4@lang-zh-CN")).toEqual({ start, end: start + "p:@lang-zh-CN".length, replacement: "p:4@lang-zh-CN" });
});

test("completes the text before the cursor and keeps what follows its segment", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "1rem" }],
      ["p:8", { padding: "2rem" }],
    ],
    variants: [
      (matcher) => {
        for (const condition of ["@hover", "@md", "!"]) if (matcher.endsWith(condition)) return { matcher: matcher.slice(0, -condition.length) };
      },
    ],
  });
  const autocomplete = createAutocomplete(generator);

  async function accept(content: string, marker: string) {
    const cursor = content.indexOf(marker) + marker.length;
    const result = await autocomplete.suggestInFile(content, cursor);
    return result?.suggestions.map(([, label]) => {
      const { start, end, replacement } = result.resolveReplacement(label);
      return content.slice(0, start) + replacement + content.slice(end);
    });
  }

  expect(await accept('<p class="p:4@hover">', "p:")).toEqual(['<p class="p:4@hover">', '<p class="p:8@hover">']);
  expect(await accept('<p class="p:4!">', "p:")).toEqual(['<p class="p:4!">', '<p class="p:8!">']);
  expect(await accept('<p class="{p:4;p:}@md">', ";p:")).toEqual(['<p class="{p:4;p:4}@md">', '<p class="{p:4;p:8}@md">']);
  expect(await accept(".a { @apply m:2 p:; }", " p:")).toEqual([".a { @apply m:2 p:4; }", ".a { @apply m:2 p:8; }"]);
  expect(await accept('<p className={cn("m:2", ok && `x p:`)}>', "x p:")).toEqual(['<p className={cn("m:2", ok && `x p:4`)}>', '<p className={cn("m:2", ok && `x p:8`)}>']);
  expect(await accept('<p class="p:4@hover@md">', "@hover")).toEqual(['<p class="p:4@hover@md">']);
});

test("locates processed utilities with regular-expression metacharacters literally", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      rules: [["literal:.[value", { value: "matched" }]],
    }),
  );

  expect(await autocomplete.suggest("literal:.[")).toEqual(["literal:.[value"]);
});

test("completes an unquoted class attribute value", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates: ["p:(4|8)"] },
    }),
  );
  const content = "<div id=x class=p:";

  expect(await autocomplete.suggestInFile(content, content.length)).toEqual({
    suggestions: [
      ["p:4", "p:4"],
      ["p:8", "p:8"],
    ],
    resolveReplacement: expect.any(Function),
  });
});

test("filters a conditioned suggestion when the complete token is blocked", async () => {
  const generator = await createGenerator({
    blocklist: ["p:4@hover"],
    rules: [["p:4", { padding: "1rem" }]],
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
            }
          : undefined,
    ],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:@hover")).toEqual([]);
});

test("filters a conditioned suggestion when its unconditioned utility is blocked", async () => {
  const generator = await createGenerator({
    blocklist: ["p:4"],
    rules: [["p:4", { padding: "1rem" }]],
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
            }
          : undefined,
    ],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:@hover")).toEqual([]);
});

test("instance-cache suggestions do not expose internal alias cache keys", async () => {
  const generator = await createGenerator({
    rules: [[/^dynamic:(.+)$/, ([, value]) => ({ value })]],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("dynamic:one")).toEqual(["dynamic:one"]);
  expect(await autocomplete.suggest("dynamic:")).toEqual(["dynamic:one"]);
});

test("refreshes suggestions after the generator config changes", async () => {
  const generator = await createGenerator({
    rules: [["old:token", { color: "red" }]],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("old:")).toEqual(["old:token"]);

  await generator.setConfig({
    rules: [["new:token", { color: "blue" }]],
  });

  expect(await autocomplete.suggest("new:")).toEqual(["new:token"]);
  expect(await autocomplete.suggest("old:")).toEqual([]);
});

test("keeps reporting an invalid replacement config until it is fixed", async () => {
  const generator = await createGenerator({
    autocomplete: { templates: ["valid:(old|value)"] },
  });
  const autocomplete = createAutocomplete(generator);

  await generator.setConfig({
    autocomplete: { templates: ["invalid:<missing-value>"] },
  });

  await expect(autocomplete.suggest("invalid:")).rejects.toThrow("Unknown template shorthand: <missing-value>");
  await expect(autocomplete.suggest("invalid:")).rejects.toThrow("Unknown template shorthand: <missing-value>");

  await generator.setConfig({
    autocomplete: { templates: ["valid:(new|value)"] },
  });
  expect(await autocomplete.suggest("valid:n")).toEqual(["valid:new"]);
});

test("does not let an old async suggestion overwrite the current config cache", async () => {
  let markOldStarted = () => {};
  let releaseOld = () => {};
  const oldStarted = new Promise<void>((resolve) => {
    markOldStarted = resolve;
  });
  const oldRelease = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input !== "token:") return [];
          markOldStarted();
          await oldRelease;
          return ["token:old"];
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);

  const oldSuggestion = autocomplete.suggest("token:");
  await oldStarted;
  await generator.setConfig({
    autocomplete: {
      templates: [(input) => (input === "token:" ? ["token:new"] : [])],
    },
  });

  expect(await autocomplete.suggest("token:")).toEqual(["token:new"]);
  const restarted = await Promise.race([oldSuggestion, Bun.sleep(100).then(() => ["timeout"])]);
  releaseOld();
  expect(restarted).toEqual(["token:new"]);
  expect(await autocomplete.suggest("token:")).toEqual(["token:new"]);
});

test("does not let an async suggestion cross an explicit reset epoch", async () => {
  let markFirstStarted = () => {};
  let releaseFirst = () => {};
  let calls = 0;
  const firstStarted = new Promise<void>((resolve) => {
    markFirstStarted = resolve;
  });
  const firstRelease = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input !== "token:") return [];
          calls++;
          if (calls === 1) {
            markFirstStarted();
            await firstRelease;
            return ["token:old"];
          }
          return ["token:new"];
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);

  const firstSuggestion = autocomplete.suggest("token:");
  await firstStarted;
  autocomplete.reset();
  expect(await autocomplete.suggest("token:")).toEqual(["token:new"]);
  releaseFirst();

  expect(await firstSuggestion).toEqual(["token:new"]);
  expect(await autocomplete.suggest("token:")).toEqual(["token:new"]);
});

test("coalesces concurrent cache misses for the same suggestion input", async () => {
  let calls = 0;
  const templates = Array.from({ length: 64 }, (_, index) => async (input: string) => {
    calls++;
    await Promise.resolve();
    return input === "token" ? [`token:${index}`] : [];
  });
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
  );

  const results = await Promise.all(Array.from({ length: 100 }, () => autocomplete.suggest("token")));

  expect(calls).toEqual(64);
  expect(results.every((suggestions) => suggestions.length === 64)).toEqual(true);
});

test("shares one concurrency limit across function-template queries", async () => {
  let active = 0;
  let maxActive = 0;
  let markLimitReached = () => {};
  let release = () => {};
  const limitReached = new Promise<void>((resolve) => {
    markLimitReached = resolve;
  });
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const templates = Array.from({ length: 64 }, (_, index) => async (input: string) => {
    active++;
    maxActive = Math.max(maxActive, active);
    if (active === 128) markLimitReached();
    await gate;
    active--;
    return [`${input}:${index}`];
  });
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
    { matchType: "fuzzy" },
  );

  const requests = Promise.all(Array.from({ length: 8 }, (_, index) => autocomplete.suggest(`token-${index}`)));
  await limitReached;
  release();
  await requests;

  expect(maxActive).toEqual(128);
});

test("does not let saturated providers from an old config block current suggestions", async () => {
  let active = 0;
  let markSaturated = () => {};
  let releaseOld = () => {};
  const saturated = new Promise<void>((resolve) => {
    markSaturated = resolve;
  });
  const oldGate = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  const generator = await createGenerator({
    autocomplete: {
      templates: Array.from({ length: 128 }, () => async (input: string) => {
        if (!input.startsWith("old-")) return [];
        active++;
        if (active === 128) markSaturated();
        await oldGate;
        active--;
        return ["old-result"];
      }),
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });
  const oldRequests = Promise.all(Array.from({ length: 4 }, (_, index) => autocomplete.suggest(`old-${index}`)));
  await saturated;

  await generator.setConfig({
    autocomplete: {
      templates: [(input) => (input === "fresh" ? ["fresh-result"] : [])],
    },
  });
  const current = await Promise.race([autocomplete.suggest("fresh"), Bun.sleep(100).then(() => ["timeout"])]);

  releaseOld();
  await oldRequests;
  expect(current).toEqual(["fresh-result"]);
});

test("restarts file suggestions when an async extractor belongs to an old config", async () => {
  let markOldStarted = () => {};
  let releaseOld = () => {};
  let newExtractorCalls = 0;
  const oldStarted = new Promise<void>((resolve) => {
    markOldStarted = resolve;
  });
  const oldRelease = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  const generator = await createGenerator({
    rules: [["old:token", { color: "red" }]],
    autocomplete: {
      extractors: [
        {
          name: "old",
          async extract() {
            markOldStarted();
            await oldRelease;
            return {
              extracted: "new:",
              transformSuggestions: (suggestions) => suggestions.map((suggestion) => `old-format:${suggestion}`),
              resolveReplacement: (suggestion) => ({ start: 0, end: 1, replacement: `old:${suggestion}` }),
            };
          },
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);

  const oldSuggestion = autocomplete.suggestInFile("token", 5);
  await oldStarted;
  await generator.setConfig({
    rules: [["new:token", { color: "blue" }]],
    autocomplete: {
      extractors: [
        {
          name: "new",
          extract() {
            newExtractorCalls++;
            return {
              extracted: "new:",
              transformSuggestions: (suggestions) => suggestions.map((suggestion) => `new-format:${suggestion}`),
              resolveReplacement: (suggestion) => ({ start: 2, end: 4, replacement: `new:${suggestion}` }),
            };
          },
        },
      ],
    },
  });

  const result = await Promise.race([oldSuggestion, Bun.sleep(100).then(() => undefined)]);
  releaseOld();
  expect(newExtractorCalls).toEqual(1);
  expect(result?.suggestions).toEqual([["new:token", "new-format:new:token"]]);
  expect(result?.resolveReplacement("new:token")).toEqual({ start: 2, end: 4, replacement: "new:new:token" });
});

test("fills a bounded prefix list past blocked candidates", async () => {
  const keys = Array.from({ length: 1_002 }, (_, index) => `k${String(index).padStart(4, "0")}`);
  const generator = await createGenerator({
    autocomplete: { templates: [`y:(${keys.join("|")})`] },
    blocklist: ["x:k0000", /^y:k0001$/],
    rules: keys.map((key): Rule => [`x:${key}`, { order: key }]),
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("x:")).toEqual(keys.slice(1, 1_001).map((key) => `x:${key}`));
  expect(await autocomplete.suggest("y:")).toEqual(
    keys
      .filter((key) => key !== "k0001")
      .slice(0, 1_000)
      .map((key) => `y:${key}`),
  );
});

test("ranks a bounded prefix list by the text with its condition put back", async () => {
  const numbers = Array.from({ length: 1_000 }, (_, index) => `${index}`);
  const generator = await createGenerator({
    autocomplete: { templates: [`y:(auto|${numbers.join("|")})`] },
    rules: [["x:auto", { order: "auto" }], ...numbers.map((number): Rule => [`x:${number}`, { order: number }])],
    variants: [(matcher) => (matcher.endsWith("@nth-[2]") ? { matcher: matcher.slice(0, -"@nth-[2]".length) } : undefined)],
  });
  const autocomplete = createAutocomplete(generator);

  expect((await autocomplete.suggest("x:"))[0]).toEqual("x:auto");
  expect(await autocomplete.suggest("x:@nth-[2]")).toEqual(numbers.map((number) => `x:${number}@nth-[2]`));
  expect(await autocomplete.suggest("y:@nth-[2]")).toEqual(numbers.map((number) => `y:${number}@nth-[2]`));
});

test("sorts nonnumeric suggestions first and numeric suffixes numerically", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:10", { padding: "10px" }],
      ["p:2", { padding: "2px" }],
      ["p:auto", { padding: "auto" }],
    ],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:")).toEqual(["p:auto", "p:2", "p:10"]);
});

test("sorts mixed digit positions independently of rule registration order", async () => {
  const first = createAutocomplete(
    await createGenerator({
      rules: [
        ["x:2", { order: "2" }],
        ["x:10", { order: "10" }],
        ["x:1a", { order: "1a" }],
      ],
    }),
  );
  const reversed = createAutocomplete(
    await createGenerator({
      rules: [
        ["x:1a", { order: "1a" }],
        ["x:10", { order: "10" }],
        ["x:2", { order: "2" }],
      ],
    }),
  );

  expect(await first.suggest("x:")).toEqual(["x:1a", "x:2", "x:10"]);
  expect(await reversed.suggest("x:")).toEqual(["x:1a", "x:2", "x:10"]);
});

test("uses a deterministic fallback for numerically equivalent suggestions", async () => {
  const first = createAutocomplete(
    await createGenerator({
      rules: [
        ["x:2", { order: "2" }],
        ["x:02", { order: "02" }],
      ],
    }),
  );
  const reversed = createAutocomplete(
    await createGenerator({
      rules: [
        ["x:02", { order: "02" }],
        ["x:2", { order: "2" }],
      ],
    }),
  );

  expect(await first.suggest("x:")).toEqual(["x:02", "x:2"]);
  expect(await reversed.suggest("x:")).toEqual(["x:02", "x:2"]);
});

test("sorts non-ASCII suggestions with a locale-independent code-unit order", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      rules: [
        ["x:å", { order: "aring" }],
        ["x:ä", { order: "umlaut" }],
        ["x:z", { order: "zed" }],
      ],
    }),
  );

  expect(await autocomplete.suggest("x:")).toEqual(["x:z", "x:ä", "x:å"]);
});

test("keeps locale-sensitive candidates out of a code-unit-bounded prefix result", async () => {
  const asciiRules = Array.from({ length: 1_000 }, (_, index): Rule => {
    const first = String.fromCharCode(97 + Math.floor(index / 676));
    const second = String.fromCharCode(97 + Math.floor((index % 676) / 26));
    const third = String.fromCharCode(97 + (index % 26));
    const value = `a${first}${second}${third}`;
    return [`x:${value}`, { order: value }];
  });
  const autocomplete = createAutocomplete(
    await createGenerator({
      rules: [...asciiRules, ["x:ä", { order: "umlaut" }], ["x:å", { order: "aring" }]],
    }),
  );

  const suggestions = await autocomplete.suggest("x:");

  expect(suggestions.length).toEqual(1_000);
  expect(suggestions.includes("x:ä")).toEqual(false);
  expect(suggestions.includes("x:å")).toEqual(false);
});

test("keeps bounded prefix results independent of rule registration order", async () => {
  const numericRules = Array.from({ length: 1_000 }, (_, index): Rule => [`x:${index}`, { order: `${index}` }]);
  const autoRule: Rule = ["x:auto", { order: "auto" }];
  const autoLast = createAutocomplete(await createGenerator({ rules: [...numericRules, autoRule] }));
  const autoFirst = createAutocomplete(await createGenerator({ rules: [autoRule, ...numericRules] }));

  const lastSuggestions = await autoLast.suggest("x:");
  expect(lastSuggestions).toEqual(await autoFirst.suggest("x:"));
  expect(lastSuggestions.length).toEqual(1_000);
  expect(lastSuggestions[0]).toEqual("x:auto");
});

test("reuses a sorted static index for large bounded prefix lookups", async () => {
  const rules = Array.from({ length: 300_000 }, (_, index): Rule => {
    const value = (299_999 - index).toString().padStart(6, "0");
    return [`x:${value}`, { order: value }];
  });
  const autocomplete = createAutocomplete(await createGenerator({ rules }));
  const startedAt = performance.now();

  const suggestions = await autocomplete.suggest("x:");
  expect(suggestions.length).toEqual(1_000);
  expect(suggestions[0]).toEqual("x:000000");
  expect(performance.now() - startedAt < 2_000).toEqual(true);
}, 10_000);

test("ranks bounded prefix results across an entire parsed template", async () => {
  const numericValues = Array.from({ length: 1_000 }, (_, index) => index).join("|");
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates: [`x:(${numericValues}|auto)`] },
    }),
  );

  const suggestions = await autocomplete.suggest("x:");
  expect(suggestions.length).toEqual(1_000);
  expect(suggestions[0]).toEqual("x:auto");
});

test("keeps bounded prefix results independent of parsed template order", async () => {
  const numericValues = Array.from({ length: 1_000 }, (_, index) => `item-${index}`).join("|");
  const numericTemplate = `(${numericValues})`;
  const exactTemplate = "(item|z)";
  const exactLast = createAutocomplete(await createGenerator({ autocomplete: { templates: [numericTemplate, exactTemplate] } }));
  const exactFirst = createAutocomplete(await createGenerator({ autocomplete: { templates: [exactTemplate, numericTemplate] } }));

  const lastSuggestions = await exactLast.suggest("item");
  expect(lastSuggestions).toEqual(await exactFirst.suggest("item"));
  expect(lastSuggestions[0]).toEqual("item");
});

test("shares bounded prefix work fairly across function providers", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: {
        templates: [() => Array.from({ length: 300_000 }, () => "x:z"), () => ["x:auto"]],
      },
    }),
  );

  expect(await autocomplete.suggest("x:")).toEqual(["x:auto", "x:z"]);
});

test("distributes prefix work by provider rather than batch position", async () => {
  const noise = Array.from({ length: 100_001 }, () => "x:z");
  const target = [...noise];
  target[50_000] = "x:auto";
  const create = async (targetIndex: number) =>
    createAutocomplete(
      await createGenerator({
        autocomplete: {
          templates: Array.from({ length: 9 }, (_, index) => () => (index === targetIndex ? target : noise)),
        },
      }),
    );

  expect(await (await create(0)).suggest("x:")).toEqual(["x:auto", "x:z"]);
  expect(await (await create(8)).suggest("x:")).toEqual(["x:auto", "x:z"]);
});

test("reclaims unused prefix work from empty function providers", async () => {
  const values = [...Array.from({ length: 10_000 }, () => "x:z"), "x:auto"];
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: {
        templates: [() => values, ...Array.from({ length: 999 }, () => () => [])],
      },
    }),
  );

  expect(await autocomplete.suggest("x:")).toEqual(["x:auto", "x:z"]);
});

test("caps final fuzzy suggestions from public autocomplete", async () => {
  const values = Array.from({ length: 1_500 }, (_, index) => `item:${index.toString().padStart(4, "0")}`);
  const generator = await createGenerator({
    autocomplete: {
      templates: [(input) => (input === "it" ? values : [])],
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect((await autocomplete.suggest("it")).length).toEqual(1_000);
});

test("ranks every function-provided fuzzy candidate, not the first ones offered", async () => {
  const suffix = "x".repeat(64);
  const values = Array.from({ length: 250_000 }, (_, index) => `item:${(249_999 - index).toString().padStart(6, "0")}-${suffix}`);
  const generator = await createGenerator({
    autocomplete: {
      templates: [(input) => (input === "it" ? values : [])],
    },
  });

  expect(await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("it")).toEqual(values.slice(-1_000).reverse());
}, 10_000);

test("caps aggregate prefix suggestions across parsed templates", async () => {
  const values = Array.from({ length: 1_000 }, (_, index) => `value-${index}`).join("|");
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: {
        templates: Array.from({ length: 10 }, (_, index) => `x-${index}:(${values})`),
      },
    }),
  );

  expect((await autocomplete.suggest("x-")).length).toEqual(1_000);
});

test("completes a theme template in full beside many templates the query cannot match", async () => {
  const steps = Object.fromEntries(Array.from({ length: 20 }, (_, index) => [`${index * 50}`, `#${index}`]));
  const colors = Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`hue${index}`, steps]));
  const unrelated = Array.from({ length: 2_000 }, (_, index) => `other-${index}:(a|b)`);
  const generator = await createGenerator({ theme: { colors }, autocomplete: { templates: [...unrelated, "fill-color:$colors(|)"] } });
  const autocomplete = createAutocomplete(generator as TeacssGenerator);

  const suggestions = await autocomplete.suggest("fill-c");
  expect(suggestions).toHaveLength(600);
  expect(suggestions.slice(0, 2)).toEqual(["fill-color:hue0-0", "fill-color:hue0-50"]);
  expect(suggestions.at(-1)).toEqual("fill-color:hue29-950");
});

test("finishes a template that outgrows its share with the prefix work other templates left", async () => {
  const keys = Array.from({ length: 2_000 }, (_, index) => `k${String(1_999 - index).padStart(4, "0")}`);
  const small = Array.from({ length: 299 }, (_, index) => `xb-${index}:(a|b)`);
  const generator = await createGenerator({ theme: { big: Object.fromEntries(keys.map((key) => [key, key])) }, autocomplete: { templates: ["xa-$big", ...small] } });
  const autocomplete = createAutocomplete(generator as TeacssGenerator);

  expect(await autocomplete.suggest("x")).toEqual(Array.from({ length: 1_000 }, (_, index) => `xa-k${String(index).padStart(4, "0")}`));
});

test("expands a template whose digit-free completions rank before a full list of numbered ones", async () => {
  const numbered = Array.from({ length: 1_000 }, (_, index) => index).join("|");
  const autocomplete = createAutocomplete(await createGenerator({ autocomplete: { templates: [`xa-(${numbered})`, "xb-(p|q)"] } }));

  const suggestions = await autocomplete.suggest("x");
  expect(suggestions).toHaveLength(1_000);
  expect(suggestions.slice(0, 3)).toEqual(["xb-p", "xb-q", "xa-0"]);
});

test("matches a literal completion template by its written prefix, as a static utility", async () => {
  const generator = await createGenerator({ autocomplete: { templates: ["inline-size:1c", "inline-size:(0|1)"] } });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("i-")).toEqual(["inline-size:0", "inline-size:1"]);
  expect(await autocomplete.suggest("inline-size:1")).toEqual(["inline-size:1", "inline-size:1c"]);
  expect(await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("isz1c")).toContain("inline-size:1c");
});

test("caps and deduplicates prefix suggestions across variant branches", async () => {
  const rules = Array.from({ length: 1_000 }, (_, index): Rule => [`p:${index}`, { padding: `${index}px` }]);
  const autocomplete = createAutocomplete(
    await createGenerator({
      rules,
      variants: [(matcher) => (matcher.endsWith("@x") ? [{ matcher: matcher.slice(0, -"@x".length) }, { matcher: matcher.slice(0, -"@x".length) }] : undefined)],
    }),
  );

  const suggestions = await autocomplete.suggest("p:@x");
  expect(suggestions.length).toEqual(1_000);
  expect(new Set(suggestions).size).toEqual(1_000);
});

test("orders an allowed empty fuzzy query by length, then by code unit", async () => {
  const generator = await createGenerator({
    rules: [
      ["value:longer", { value: "value:longer" }],
      ["value:x", { value: "value:x" }],
      ["value:mid", { value: "value:mid" }],
      ["value:abc", { value: "value:abc" }],
    ],
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect(await autocomplete.suggest("", true)).toEqual(["value:x", "value:abc", "value:mid", "value:longer"]);
});

test("orders fuzzy matches by teacss-rs's score, then length, then code unit", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      rules: ["x:ab", "x:a-b", "x:b", "bg-color:red", "p-b:1", "p:12", "p:1", "z:ed", "Z:ed"].map((name): Rule => [name, { value: name }]),
    }),
    { matchType: "fuzzy" },
  );

  expect(await autocomplete.suggest("b")).toEqual(["bg-color:red", "x:b", "p-b:1", "x:a-b", "x:ab"]);
  expect(await autocomplete.suggest("p:1")).toEqual(["p:1", "p:12", "p-b:1"]);
  expect(await autocomplete.suggest("Z")).toEqual(["Z:ed"]);
  expect(await autocomplete.suggest("z")).toEqual(["Z:ed", "z:ed"]);
});

test("matches one fuzzy character anywhere in a parsed suggestion", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates: ["(alpha|beta)"] },
    }),
    { matchType: "fuzzy" },
  );

  expect(await autocomplete.suggest("e")).toEqual(["beta"]);
  expect(await autocomplete.suggest("al")).toEqual(["alpha"]);
});

test("ranks one fuzzy character at a word start above one inside a word", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates: ["x-(alpha|beta)"] },
    }),
    { matchType: "fuzzy" },
  );

  expect(await autocomplete.suggest("a")).toEqual(["x-alpha", "x-beta"]);
  expect(await autocomplete.suggest("al")).toEqual(["x-alpha"]);
});

test("reclaims unused fuzzy work from empty function providers", async () => {
  const values = [...Array.from({ length: 100_000 }, (_, index) => `noise:${index}`), "target-match"];
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: {
        templates: [() => values, ...Array.from({ length: 999 }, () => () => [])],
      },
    }),
    { matchType: "fuzzy" },
  );

  expect(await autocomplete.suggest("target")).toEqual(["target-match"]);
});

test("distributes fuzzy work by provider rather than batch position", async () => {
  const noise = Array.from({ length: 30_001 }, (_, index) => `noise:${index}`);
  const target = [...noise];
  target[20_000] = "target-match";
  const create = async (targetIndex: number) =>
    createAutocomplete(
      await createGenerator({
        autocomplete: {
          templates: Array.from({ length: 33 }, (_, index) => () => (index === targetIndex ? target : noise)),
        },
      }),
      { matchType: "fuzzy" },
    );

  expect(await (await create(0)).suggest("target")).toEqual(["target-match"]);
  expect(await (await create(32)).suggest("target")).toEqual(["target-match"]);
});

test("bounds aggregate fuzzy work across many parsed templates", async () => {
  const templates = Array.from({ length: 836 }, (_, index) => `token-${index}:${"(a|b)".repeat(10)}`);
  const generator = await createGenerator({
    autocomplete: { templates },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });
  const startedAt = performance.now();

  expect(await autocomplete.suggest("zz")).toEqual([]);
  expect(performance.now() - startedAt < 1_000).toEqual(true);
  expect((await autocomplete.suggest("835aaa")).some((suggestion) => suggestion.startsWith("token-835:"))).toEqual(true);
});

test("does not starve parsed templates when their count exceeds the fuzzy attempt budget", async () => {
  const templates = Array.from({ length: 15_001 }, (_, index) => `token-${index}:(a|b)`);
  const generator = await createGenerator({
    autocomplete: { templates },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect((await autocomplete.suggest("token-0:a"))[0]).toEqual("token-0:a");
  expect((await autocomplete.suggest("token-15000:a"))[0]).toEqual("token-15000:a");
}, 10_000);

test("recovers an exact candidate from an unsampled template with a shared static prefix", async () => {
  const templates = Array.from({ length: 30_001 }, (_, index) => `token:(candidate|other)-${index}`);
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
    { matchType: "fuzzy" },
  );

  expect((await autocomplete.suggest("token:candidate-15000"))[0]).toEqual("token:candidate-15000");
}, 10_000);

test("recovers a directed dynamic choice across more templates than the fuzzy attempt budget", async () => {
  const templates = Array.from({ length: 30_001 }, (_, index) => `p${index}:(common|other)`);
  templates[20_002] = "p20002:(common|needle)";
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
    { matchType: "fuzzy" },
  );

  expect(await autocomplete.suggest("needle")).toEqual(["p20002:needle"]);
}, 10_000);

test("keeps a late exact dynamic candidate ahead of many earlier prefix matches", async () => {
  const templates = Array.from({ length: 20_001 }, (_, index) => `(needle-noise-${index}|z)`);
  templates[20_000] = "(needle|z)";
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
    { matchType: "fuzzy" },
  );

  expect((await autocomplete.suggest("needle"))[0]).toEqual("needle");
}, 10_000);

test("does not let duplicate probe results consume the parsed output budget", async () => {
  const templates = Array.from({ length: 15_001 }, (_, index) => `(needle|noise-${index})`);
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: { templates },
    }),
    { matchType: "fuzzy" },
  );
  const suggestions = await autocomplete.suggest("n");

  expect(suggestions[0]).toEqual("needle");
  expect(suggestions.some((suggestion) => suggestion.startsWith("noise-"))).toEqual(true);
}, 10_000);

test("observes live theme changes after a previous fuzzy query", async () => {
  const generator = await createGenerator({
    theme: { values: { alpha: 1 } },
    autocomplete: { templates: ["x-$values"] },
  });
  const autocomplete = createAutocomplete(generator as TeacssGenerator, { matchType: "fuzzy" });

  expect(await autocomplete.suggest("alpha")).toEqual(["x-alpha"]);
  (generator.config.theme.values as Record<string, unknown>).beta = 2;

  expect(await autocomplete.suggest("et")).toEqual(["x-beta"]);
});

test("shares prefix recovery work across fuzzy templates", async () => {
  const templates = Array.from({ length: 836 }, (_, index) => `x-${"(a|aa)".repeat(20)}-${index}`);
  const generator = await createGenerator({
    autocomplete: { templates },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });
  const startedAt = performance.now();

  expect(await autocomplete.suggest(`x-${"a".repeat(20)}z`)).toEqual([]);
  expect(performance.now() - startedAt < 1_000).toEqual(true);
}, 10_000);

test("ranks parsed prefix suggestions fairly across templates", async () => {
  const weakValues = Array.from({ length: 1_000 }, (_, index) => `${index}`).join("|");
  const generator = await createGenerator({
    autocomplete: {
      templates: [`tm-prefix:(${weakValues})`, "tm"],
    },
  });
  const suggestions = await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("tm");

  expect(suggestions[0]).toEqual("tm");
  expect(suggestions.includes("tm")).toEqual(true);
});

test("matches a fuzzy subsequence across dynamic axes and skips a template past 50,000 expansions", async () => {
  const autocomplete = createAutocomplete(
    await createGenerator({
      autocomplete: {
        templates: [`yxw-${"(a|b)".repeat(16)}`, `r-(a|z)(a|y)(a|x)(a|w)${"(a|b)".repeat(11)}`],
      },
    }),
    { matchType: "fuzzy" },
  );

  const suggestions = await autocomplete.suggest("yxw");
  expect(suggestions.length).toEqual(1_000);
  expect(suggestions.every((suggestion) => suggestion.startsWith("r-"))).toEqual(true);
  expect(suggestions[0]).toEqual(`r-ayxw${"a".repeat(11)}`);
});

test("recovers late function candidates without sending the full source to fuzzy matching", async () => {
  const values = Array.from({ length: 250_000 }, (_, index) => `other:${index}`);
  values.push("target:match");
  const generator = await createGenerator({
    autocomplete: {
      templates: [() => values],
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect(await autocomplete.suggest("target:")).toEqual(["target:match"]);
  expect(await autocomplete.suggest("tm")).toEqual(["target:match"]);
}, 10_000);

test("bounds long-query work for function candidates", async () => {
  const values = Array.from({ length: 400 }, (_, index) => `x:${"a".repeat(3_994)}${index.toString().padStart(4, "0")}`);
  const generator = await createGenerator({
    autocomplete: {
      templates: [() => values],
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });
  const startedAt = performance.now();

  expect((await autocomplete.suggest("a".repeat(3_000))).length).toEqual(150);
  expect(performance.now() - startedAt < 1_000).toEqual(true);
}, 10_000);

test("reserves fuzzy indexing for parsed templates and recovers late static prefixes", async () => {
  const rules = Array.from({ length: 15_001 }, (_, index): Rule => [`other:${index}`, { value: `${index}` }]);
  const generator = await createGenerator({
    rules: [...rules, ["target:match", { value: "target" }]],
    autocomplete: {
      templates: ["parsed:(alpha|beta)"],
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect((await autocomplete.suggest("target:")).includes("target:match")).toEqual(true);
  expect((await autocomplete.suggest("pda")).some((suggestion) => suggestion.startsWith("parsed:"))).toEqual(true);
}, 10_000);

test("keeps static fuzzy semantics independent of index position", async () => {
  const noise = Array.from({ length: 15_001 }, (_, index): Rule => [`other:${index}`, { value: `${index}` }]);
  const early = createAutocomplete(
    await createGenerator({
      rules: [["a:b", { value: "early" }], ...noise],
    }),
    { matchType: "fuzzy" },
  );
  const late = createAutocomplete(
    await createGenerator({
      rules: [...noise, ["a:b", { value: "late" }]],
    }),
    { matchType: "fuzzy" },
  );

  expect(await early.suggest("a-b")).toEqual([]);
  expect(await late.suggest("a-b")).toEqual([]);
}, 10_000);

test("bounds long-query work in the stable static index", async () => {
  const rules = Array.from({ length: 150 }, (_, index): Rule => [`x:${"a".repeat(3_994)}${index.toString().padStart(4, "0")}`, { value: `${index}` }]);
  const autocomplete = createAutocomplete(await createGenerator({ rules }), { matchType: "fuzzy" });
  const startedAt = performance.now();

  expect((await autocomplete.suggest("a".repeat(3_000))).length).toEqual(150);
  expect(performance.now() - startedAt < 1_000).toEqual(true);
}, 10_000);

test("ranks fuzzy suggestions across parsed, function, and static sources", async () => {
  const parsedValues = Array.from({ length: 750 }, (_, index) => `${index}`).join("|");
  const functionValues = Array.from({ length: 1_000 }, (_, index) => `t${"x".repeat(20)}m-func-${index}`);
  const generator = await createGenerator({
    rules: [["target:match", { value: "target" }]],
    autocomplete: {
      templates: [`tm-prefix:(${parsedValues})`, () => functionValues],
    },
  });
  const suggestions = await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("tm");

  expect(suggestions.length).toEqual(1_000);
  expect(suggestions.includes("target:match")).toEqual(true);
});

test("shares aggregate character budget fairly with the last long-prefix template", async () => {
  const longPrefix = "x".repeat(80);
  const templates = Array.from({ length: 836 }, (_, index) => `${longPrefix}-token-${index}:${"(a|b)".repeat(10)}`);
  const generator = await createGenerator({
    autocomplete: { templates },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect((await autocomplete.suggest("xxx835aaa")).some((suggestion) => suggestion.startsWith(`${longPrefix}-token-835:`))).toEqual(true);
});

test("enumerates async suggestions in prefix order", async () => {
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input === "a") {
            await new Promise((resolve) => setTimeout(resolve, 20));
            return ["first"];
          }
          return input === "b" ? ["second"] : [];
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);

  expect([...(await autocomplete.enumerate())]).toEqual(["first", "second"]);
});

test("restarts enumeration when the generator config changes mid-flight", async () => {
  let markOldBatchStarted = () => {};
  let releaseOldBatch = () => {};
  const oldBatchStarted = new Promise<void>((resolve) => {
    markOldBatchStarted = resolve;
  });
  const oldBatchRelease = new Promise<void>((resolve) => {
    releaseOldBatch = resolve;
  });
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input === "a") return ["oldtoken"];
          if (input === "b") {
            markOldBatchStarted();
            await oldBatchRelease;
          }
          return [];
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("a")).toEqual(["oldtoken"]);
  const enumeration = autocomplete.enumerate();
  await oldBatchStarted;
  await generator.setConfig({
    autocomplete: {
      templates: [(input) => (input === "a" ? ["newtoken"] : [])],
    },
  });
  releaseOldBatch();

  expect([...(await enumeration)]).toEqual(["newtoken"]);
});

test("abandons a stalled enumeration batch after the config changes", async () => {
  let markOldSuggestionStarted = () => {};
  const oldSuggestionStarted = new Promise<void>((resolve) => {
    markOldSuggestionStarted = resolve;
  });
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input !== "a") return [];
          markOldSuggestionStarted();
          return new Promise<string[]>(() => {});
        },
      ],
    },
  });
  const autocomplete = createAutocomplete(generator);
  const enumeration = autocomplete.enumerate();
  await oldSuggestionStarted;

  await generator.setConfig({
    autocomplete: {
      templates: [(input) => (input === "a" ? ["newtoken"] : [])],
    },
  });

  const result = await Promise.race([enumeration.then((suggestions) => [...suggestions]), Bun.sleep(100).then(() => ["timeout"])]);
  expect(result).toEqual(["newtoken"]);
});

test("bounds concurrency while expanding enumerated bare suggestions", async () => {
  const values = Array.from({ length: 2_000 }, (_, index) => `word${index}`);
  let active = 0;
  let maxActive = 0;
  const generator = await createGenerator({
    autocomplete: {
      templates: [
        async (input) => {
          if (input === "a") return values;
          if (!input.startsWith("word") || !input.endsWith("-")) return [];
          active++;
          maxActive = Math.max(maxActive, active);
          await Promise.resolve();
          active--;
          return [];
        },
      ],
    },
  });

  await createAutocomplete(generator).enumerate();

  expect(maxActive > 1).toEqual(true);
  expect(maxActive <= 128).toEqual(true);
});
