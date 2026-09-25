import { expect, it, spyOn } from "bun:test";
import { presetStandard } from "@teacss/preset-standard";
import { createContext } from "@teacss/runtime";
import { canRewriteFileEntry, createFileEntryCacheState, invalidateFileEntry, markFileEntryRewritten, prepareFileEntries, prepareFileEntry, releaseRemovedFileEntries } from "./file-entry-cache";
import type { FileEntryItem } from "./types";

it("reuses transformed input and matched tokens until the source is invalidated", async () => {
  let transformCalls = 0;
  const ctx = createContext({
    rules: [["test:plain", { color: "red" }]],
    transformers: [
      {
        name: "count-transform",
        transform(code) {
          transformCalls++;
          code.appendLeft(code.original.length, " test:plain");
        },
      },
    ],
  });
  await ctx.ready;
  const generate = spyOn(ctx.generator, "generate");
  const source: FileEntryItem = {
    id: "/repo/index.html",
    code: "source",
    rewrite: false,
  };

  const first = await prepareFileEntry(ctx, source);
  const second = await prepareFileEntry(ctx, source);

  expect(transformCalls).toEqual(1);
  expect(generate.mock.calls.length).toEqual(1);
  expect(first.input).toEqual("source test:plain");
  expect(second.input).toEqual(first.input);
  expect([...second.tokens]).toEqual(["test:plain"]);

  source.code = "changed";
  const changed = await prepareFileEntry(ctx, source);

  expect(transformCalls).toEqual(2);
  expect(generate.mock.calls.length).toEqual(2);
  expect(changed.input).toEqual("changed test:plain");

  invalidateFileEntry(source);
  await prepareFileEntry(ctx, source);

  expect(transformCalls).toEqual(3);
  expect(generate.mock.calls.length).toEqual(3);
  generate.mockRestore();
});

it("does not run utility generation for cached CSS inputs", async () => {
  let transformCalls = 0;
  const ctx = createContext({
    transformers: [
      {
        name: "count-css-transform",
        idFilter: () => true,
        transform(code) {
          transformCalls++;
          code.appendLeft(code.original.length, "\n.transformed { color: red; }");
        },
      },
    ],
  });
  await ctx.ready;
  const generate = spyOn(ctx.generator, "generate");
  const source: FileEntryItem = {
    id: "/repo/input.css",
    code: ".source { color: blue; }",
    rewrite: false,
  };

  const first = await prepareFileEntry(ctx, source);
  const second = await prepareFileEntry(ctx, source);

  expect(transformCalls).toEqual(1);
  expect(generate.mock.calls.length).toEqual(0);
  expect(second.input).toEqual(first.input);
  expect(second.tokens.size).toEqual(0);
  generate.mockRestore();
});

it("keeps empty transformer output empty and permits rewriting it once", async () => {
  const ctx = createContext({
    rules: [["test:removed", { color: "red" }]],
    transformers: [
      {
        name: "remove-source",
        transform(code) {
          code.remove(0, code.original.length);
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = { id: "/repo/index.html", code: "test:removed", rewrite: true };

  const first = await prepareFileEntry(ctx, source);
  expect(first.input).toEqual("");
  expect([...first.tokens]).toEqual([]);
  expect(first.transformedCode).toEqual("");
  expect(canRewriteFileEntry(source, first)).toEqual(true);

  const retry = await prepareFileEntry(ctx, source);
  expect(canRewriteFileEntry(source, retry)).toEqual(true);
  markFileEntryRewritten(source, retry);
  expect(source.rewrittenCode).toEqual("");
  expect((await prepareFileEntry(ctx, source)).shouldRewrite).toEqual(false);
});

it("reuses the generator matched-token set without copying it", async () => {
  const ctx = createContext({ rules: [["test:plain", { color: "red" }]] });
  await ctx.ready;
  const generate = spyOn(ctx.generator, "generate");
  const source: FileEntryItem = {
    id: "/repo/index.html",
    code: "test:plain",
    rewrite: false,
  };

  const prepared = await prepareFileEntry(ctx, source);
  const generated = await Promise.resolve(generate.mock.results[0]!.value);
  if (typeof generated !== "object" || generated === null || !("matched" in generated)) throw new Error("Expected generator result");

  expect(Object.is(prepared.tokens, generated.matched)).toEqual(true);
  generate.mockRestore();
});

it("deduplicates repeated file entries in first-seen order", async () => {
  const ctx = createContext({ rules: [["test:plain", { color: "red" }]] });
  await ctx.ready;
  const generate = spyOn(ctx.generator, "generate");
  const first: FileEntryItem = { id: "/repo/first.html", code: "test:plain", rewrite: false };
  const second: FileEntryItem = { id: "/repo/second.html", code: "test:plain", rewrite: false };

  const prepared = await prepareFileEntries(ctx, [first, first, second, first], createFileEntryCacheState());

  expect([...prepared.keys()]).toEqual([first, second]);
  expect(generate.mock.calls.length).toEqual(2);
  generate.mockRestore();
});

it("retries a rewrite until the transformed source is written successfully", async () => {
  const ctx = createContext({
    transformers: [
      {
        name: "rewrite-transform",
        transform(code) {
          code.appendLeft(code.original.length, " transformed");
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = {
    id: "/repo/index.html",
    code: "source",
    rewrite: true,
  };

  const first = await prepareFileEntry(ctx, source);
  const retry = await prepareFileEntry(ctx, source);

  expect(first.shouldRewrite).toEqual(true);
  expect(first.transformedCode).toEqual("source transformed");
  expect(retry.shouldRewrite).toEqual(true);

  markFileEntryRewritten(source, retry);
  const written = await prepareFileEntry(ctx, source);

  expect(written.shouldRewrite).toEqual(false);

  invalidateFileEntry(source);
  const refreshed = await prepareFileEntry(ctx, source);

  expect(source.rewrittenCode).toEqual("source transformed");
  expect(refreshed.shouldRewrite).toEqual(false);
});

it("does not commit or rewrite stale asynchronous transform results", async () => {
  let markStarted!: () => void;
  let releaseTransform!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    releaseTransform = resolve;
  });
  const ctx = createContext({
    transformers: [
      {
        name: "paused-transform",
        async transform(code) {
          markStarted();
          await paused;
          code.appendLeft(code.original.length, " transformed");
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = {
    id: "/repo/index.html",
    code: "old",
    rewrite: true,
  };

  const pending = prepareFileEntry(ctx, source);
  await started;
  invalidateFileEntry(source);
  source.code = "new";
  releaseTransform();
  const stale = await pending;

  expect(stale.shouldRewrite).toEqual(false);
  expect(source.processedCode).toEqual(undefined);
  expect(source.transformedCode).toEqual(undefined);
});

it("finishes every transform before matching and invalidates cross-file token misses", async () => {
  let markOwnerStarted!: () => void;
  let releaseOwner!: () => void;
  const ownerStarted = new Promise<void>((resolve) => {
    markOwnerStarted = resolve;
  });
  const ownerPaused = new Promise<void>((resolve) => {
    releaseOwner = resolve;
  });
  const ownerId = "/repo/owner.html";
  const ctx = createContext({
    presets: [presetStandard()],
    transformers: [
      {
        name: "pause-owner",
        enforce: "pre",
        async transform(_code, id) {
          if (id !== ownerId) return;
          markOwnerStarted();
          await ownerPaused;
        },
      },
    ],
  });
  await ctx.ready;
  const reference: FileEntryItem = {
    id: "/repo/reference.html",
    code: '<div class="css-card"></div>',
    rewrite: false,
  };
  const owner: FileEntryItem = {
    id: ownerId,
    code: '<div class=":css-card: d:flex"></div>',
    rewrite: false,
  };
  const state = createFileEntryCacheState();

  const pending = prepareFileEntries(ctx, [reference, owner], state);
  await ownerStarted;
  releaseOwner();
  const first = await pending;

  expect([...first.get(reference)!.tokens]).toEqual(["css-card"]);

  invalidateFileEntry(owner);
  owner.code = "<div></div>";
  const second = await prepareFileEntries(ctx, [reference, owner], state);

  expect([...second.get(reference)!.tokens]).toEqual([]);
});

it("refreshes cached transformed input after another file changes compile-class state", async () => {
  const ctx = createContext({ presets: [presetStandard()] });
  await ctx.ready;
  const dependent: FileEntryItem = {
    id: "/repo/a.html",
    code: '<div class=":css-a: css-b"></div>',
    rewrite: false,
  };
  const owner: FileEntryItem = {
    id: "/repo/b.html",
    code: '<div class=":css-b: d:flex"></div>',
    rewrite: false,
  };
  const state = createFileEntryCacheState();

  const before = await prepareFileEntries(ctx, [dependent], state);
  const after = await prepareFileEntries(ctx, [dependent, owner], state);
  const generated = await ctx.generator.generate("css-a", { preflights: false });

  expect(before.get(dependent)!.input.includes("css-b")).toEqual(true);
  expect(after.get(dependent)!.input.includes("css-a")).toEqual(true);
  expect([...generated.matched]).toEqual(["css-a"]);
});

// First-build stabilization for a direct two-file dependency is covered by the
// chained fixed-point case below, which embeds it as its first hop.
it("stabilizes chained compile-class dependencies to a fixed point", async () => {
  const ctx = createContext({ presets: [presetStandard()] });
  await ctx.ready;
  const first: FileEntryItem = {
    id: "/repo/chain-a.html",
    code: '<div class=":css-a: css-b"></div>',
    rewrite: false,
  };
  const second: FileEntryItem = {
    id: "/repo/chain-b.html",
    code: '<div class=":css-b: css-c"></div>',
    rewrite: false,
  };
  const third: FileEntryItem = {
    id: "/repo/chain-c.html",
    code: '<div class=":css-c: d:flex"></div>',
    rewrite: false,
  };

  const prepared = await prepareFileEntries(ctx, [first, second, third], createFileEntryCacheState());
  const generated = await ctx.generator.generate("css-a", { preflights: false });

  expect(prepared.get(first)!.input.includes("css-a")).toEqual(true);
  expect([...prepared.get(first)!.tokens]).toEqual(["css-a"]);
  expect([...generated.matched]).toEqual(["css-a"]);
});

it("does not cache a transformer graph that fails to stabilize", async () => {
  let ctx!: ReturnType<typeof createContext>;
  ctx = createContext({
    transformers: [
      {
        name: "never-stable",
        transform() {
          ctx.invalidate();
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = {
    id: "/repo/unstable.html",
    code: "source",
    rewrite: false,
  };
  const state = createFileEntryCacheState();

  await expect(prepareFileEntries(ctx, [source], state)).rejects.toThrow("CLI transformer state did not stabilize after 64 passes");
  expect(source.processedCode).toEqual(undefined);
  await expect(prepareFileEntries(ctx, [source], state)).rejects.toThrow("CLI transformer state did not stabilize after 64 passes");
});

it("reprocesses only the changed input when transformer state stays local", async () => {
  let transformCalls = 0;
  const ctx = createContext({
    transformers: [
      {
        name: "local-transform",
        transform() {
          transformCalls++;
        },
      },
    ],
  });
  await ctx.ready;
  const sources = Array.from(
    { length: 25 },
    (_, index): FileEntryItem => ({
      id: `/repo/local-${index}.html`,
      code: `source-${index}`,
      rewrite: false,
    }),
  );
  const state = createFileEntryCacheState();
  await prepareFileEntries(ctx, sources, state);
  transformCalls = 0;

  invalidateFileEntry(sources[12]!);
  sources[12]!.code = "changed";
  await prepareFileEntries(ctx, sources, state);

  expect(transformCalls).toEqual(1);
});

it("reprocesses cached inputs after context invalidation between builds", async () => {
  let suffix = "test:one";
  let transformCalls = 0;
  const ctx = createContext({
    rules: [
      ["test:one", { color: "red" }],
      ["test:two", { color: "blue" }],
    ],
    transformers: [
      {
        name: "external-state-transform",
        transform(code) {
          transformCalls++;
          code.appendLeft(code.original.length, ` ${suffix}`);
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = {
    id: "/repo/external.html",
    code: "base",
    rewrite: false,
  };
  const state = createFileEntryCacheState();

  const first = await prepareFileEntries(ctx, [source], state);
  expect(first.get(source)?.input).toEqual("base test:one");

  suffix = "test:two";
  ctx.invalidate();
  const second = await prepareFileEntries(ctx, [source], state);

  expect(transformCalls).toEqual(2);
  expect(second.get(source)?.input).toEqual("base test:two");
  expect([...second.get(source)!.tokens]).toEqual(["test:two"]);
});

it("rolls back a partially completed transform wave after failure", async () => {
  let sharedState = "test:before";
  let fail = true;
  let firstTransformCalls = 0;
  let ctx!: ReturnType<typeof createContext>;
  ctx = createContext({
    rules: [
      ["test:before", { color: "red" }],
      ["test:after", { color: "blue" }],
    ],
    transformers: [
      {
        name: "partial-wave-transform",
        transform(code, id) {
          if (id.endsWith("first.html")) {
            firstTransformCalls++;
            code.appendLeft(code.original.length, ` ${sharedState}`);
          }
          if (id.endsWith("owner.html") && sharedState === "test:before") {
            sharedState = "test:after";
            ctx.invalidate();
          }
          if (id.endsWith("failure.html") && fail) {
            fail = false;
            throw new Error("transient transform failure");
          }
        },
      },
    ],
  });
  await ctx.ready;
  const first: FileEntryItem = { id: "/repo/first.html", code: "first", rewrite: false };
  const owner: FileEntryItem = { id: "/repo/owner.html", code: "owner", rewrite: false };
  const failure: FileEntryItem = { id: "/repo/failure.html", code: "failure", rewrite: false };
  const state = createFileEntryCacheState();

  await expect(prepareFileEntries(ctx, [first, owner, failure], state)).rejects.toThrow("transient transform failure");
  const retried = await prepareFileEntries(ctx, [first, owner, failure], state);

  expect(firstTransformCalls).toEqual(2);
  expect(retried.get(first)?.input).toEqual("first test:after");
  expect([...retried.get(first)!.tokens]).toEqual(["test:after"]);
});

it("matches repeated first-build tokens sequentially so generator caches are shared", async () => {
  let ruleCalls = 0;
  const ctx = createContext({
    rules: [
      [
        /^test:shared$/,
        async () => {
          ruleCalls++;
          await Bun.sleep(0);
          return { color: "red" };
        },
      ],
    ],
  });
  await ctx.ready;
  const first: FileEntryItem = { id: "/repo/first.html", code: "test:shared", rewrite: false };
  const second: FileEntryItem = { id: "/repo/second.html", code: "test:shared", rewrite: false };
  const third: FileEntryItem = { id: "/repo/third.html", code: "test:shared", rewrite: false };

  await prepareFileEntries(ctx, [first, second, third], createFileEntryCacheState());

  expect(ruleCalls).toEqual(1);
});

it("rejects a prepared rewrite after its source changes", async () => {
  const ctx = createContext({
    transformers: [
      {
        name: "stale-rewrite",
        transform(code) {
          code.appendLeft(code.original.length, " transformed");
        },
      },
    ],
  });
  await ctx.ready;
  const source: FileEntryItem = {
    id: "/repo/index.html",
    code: "old",
    rewrite: true,
  };
  const prepared = await prepareFileEntry(ctx, source);

  invalidateFileEntry(source);
  source.code = "new";

  expect(canRewriteFileEntry(source, prepared)).toEqual(false);
});

it("releases transformer module state when a rescan removes the last file entry", async () => {
  const ctx = createContext({ presets: [presetStandard()] });
  await ctx.ready;
  const owner: FileEntryItem = {
    id: "/repo/owner.html",
    code: '<div class=":css-card: d:flex"></div>',
    rewrite: false,
  };

  await prepareFileEntries(ctx, [owner], createFileEntryCacheState());
  const before = await ctx.generator.generate("css-card", { preflights: false });
  await releaseRemovedFileEntries(ctx, [owner.id], []);
  const after = await ctx.generator.generate("css-card", { preflights: false });

  expect([...before.matched]).toEqual(["css-card"]);
  expect([...after.matched]).toEqual([]);
});
