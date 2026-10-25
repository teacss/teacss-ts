import { expect, it, spyOn } from "bun:test";
import { createGenerator, type Extractor, type UserConfig } from "@teacss/core";
import { generateSources } from "../src/generation";

it("re-extracts when a previously empty extractor slot is filled", async () => {
  const added = { name: "added", extract: () => ["tone:green"] };
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [
      [
        /^tone:red$/,
        () => {
          generator.config.extractors[0] = added;
          return { color: "red" };
        },
      ],
      ["tone:green", { color: "green" }],
    ],
  });
  const sparse = new Array<Extractor>(2);
  sparse[1] = generator.config.extractors[0];
  generator.config.extractors = sparse;

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}.tone\\:green{color:green;}");
  expect(result.matched.has("tone:green")).toEqual(true);
});

it("ignores inherited extractor slots without invoking their getters", async () => {
  let reads = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:red", { color: "red" }]],
  });
  const sparse = new Array<Extractor>(2);
  sparse[1] = generator.config.extractors[0];
  const prototype = Object.create(Array.prototype);
  Object.defineProperty(prototype, 0, {
    get() {
      reads++;
      throw new Error("inherited extractor must not be read");
    },
  });
  Object.setPrototypeOf(sparse, prototype);
  generator.config.extractors = sparse;

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}");
  expect(reads).toEqual(0);
});

it("does not retry unchanged extractor getters that return fresh bound functions", async () => {
  let reads = 0;
  let calls = 0;
  class BoundExtractor {
    name = "bound";
    run() {
      calls++;
      return ["tone:blue"];
    }
    get extract() {
      if (++reads > 20) throw new Error("extractor snapshot never stabilized");
      return this.run.bind(this);
    }
  }
  const generator = await createGenerator({
    extractorDefault: new BoundExtractor(),
    rules: [["tone:blue", { color: "blue" }]],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:blue{color:blue;}");
  expect(calls).toEqual(1);
  expect(reads).toEqual(1);
});

it("re-extracts file sources when an extractor getter is replaced", async () => {
  let reads = 0;
  const extractor = {
    name: "getter",
    get extract() {
      if (++reads > 20) throw new Error("extractor snapshot never stabilized");
      return () => ["tone:red"];
    },
  };
  const generator = await createGenerator({
    extractorDefault: extractor,
    rules: [
      [
        /^tone:red$/,
        () => {
          Object.defineProperty(extractor, "extract", { get: () => () => ["tone:green"] });
          return { color: "red" };
        },
      ],
      ["tone:green", { color: "green" }],
    ],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:green{color:green;}");
});

it("propagates extractor getter failures without retrying an unchanged definition", async () => {
  const failure = new Error("extractor getter failed");
  let reads = 0;
  const generator = await createGenerator({
    extractorDefault: {
      name: "broken-getter",
      get extract(): never {
        reads++;
        throw failure;
      },
    },
  });

  await expect(generateSources(generator, ["entry.html"], ["source"])).rejects.toEqual(failure);
  expect(reads).toEqual(1);
});

it("preserves caller input checks for file and inline sources", async () => {
  const generator = await createGenerator();
  await expect(generateSources(generator, ["entry.html"], ["source"], { isInputCurrent: () => false })).rejects.toThrow("Generation input is no longer current");
  await expect(generateSources(generator, [], ["source"], { isInputCurrent: () => false })).rejects.toThrow("Generation input is no longer current");
  const failure = new Error("caller input check failed");
  await expect(
    generateSources(generator, ["entry.html"], ["source"], {
      isInputCurrent() {
        throw failure;
      },
    }),
  ).rejects.toEqual(failure);
});

it("preserves own non-enumerable generation options without using inherited checks", async () => {
  const generator = await createGenerator({ rules: [["tone:red", { color: "red" }]] });
  const options = Object.create({ isInputCurrent: () => false });
  Object.defineProperty(options, "minify", { value: true });
  const result = await generateSources(generator, ["entry.html"], ['<div class="tone:red"></div>'], options);
  expect(result.css).toEqual(".tone\\:red{color:red;}");
});

it("does not retry a caller's false input check after it changes extraction", async () => {
  let checks = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:green", { color: "green" }]],
  });

  await expect(
    generateSources(generator, ["entry.html"], ["source"], {
      isInputCurrent() {
        checks++;
        if (checks === 1) {
          generator.config.extractors[0].extract = () => ["tone:green"];
          return false;
        }
        return true;
      },
    }),
  ).rejects.toThrow("Generation input is no longer current");
  expect(checks).toEqual(1);
});

it("preserves input-check getter errors even when the getter changes extraction", async () => {
  const failure = new Error("input-check getter failed");
  let reads = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:green", { color: "green" }]],
  });

  await expect(
    generateSources(generator, ["entry.html"], ["source"], {
      get isInputCurrent() {
        if (++reads === 1) {
          generator.config.extractors[0].extract = () => ["tone:green"];
          throw failure;
        }
        return () => true;
      },
    }),
  ).rejects.toEqual(failure);
  expect(reads).toEqual(1);
});

it("preserves invalid input-check options even when their getter changes extraction", async () => {
  let reads = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:green", { color: "green" }]],
  });

  await expect(
    generateSources(generator, ["entry.html"], ["source"], {
      get isInputCurrent() {
        if (++reads === 1) {
          generator.config.extractors[0].extract = () => ["tone:green"];
          return 42 as never;
        }
        return () => true;
      },
    }),
  ).rejects.toThrow("isInputCurrent must be a function");
  expect(reads).toEqual(1);
});

it("captures a valid input-check getter once across extraction retries", async () => {
  let reads = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:green", { color: "green" }]],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], {
    minify: true,
    get isInputCurrent() {
      reads++;
      generator.config.extractors[0].extract = () => ["tone:green"];
      return () => true;
    },
  });

  expect(result.css).toEqual(".tone\\:green{color:green;}");
  expect(reads).toEqual(1);
});

it("does not retry an invalid caller input-check result after extraction changes", async () => {
  let checks = 0;
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red"] },
    rules: [["tone:green", { color: "green" }]],
  });

  await expect(
    generateSources(generator, ["entry.html"], ["source"], {
      isInputCurrent() {
        checks++;
        if (checks === 1) {
          generator.config.extractors[0].extract = () => ["tone:green"];
          return undefined as never;
        }
        return true;
      },
    }),
  ).rejects.toThrow("isInputCurrent must return a boolean synchronously");
  expect(checks).toEqual(1);
});

it("does not publish diagnostics for file tokens made obsolete by a config reload", async () => {
  const generator = await createGenerator({
    extractorDefault: { name: "old", extract: () => ["tone:red"] },
    rules: [
      [
        /^tone:red$/,
        async () => {
          await generator.setConfig({
            extractorDefault: { name: "new", extract: () => ["tone:green"] },
            rules: [["tone:green", { color: "green" }]],
            unmatched: "warn",
          });
          return { color: "red" };
        },
      ],
    ],
    unmatched: "warn",
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:green{color:green;}");
    expect(result.diagnostics.unmatched).toEqual([]);
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

it("does not publish diagnostics for file tokens made obsolete by an extractor edit", async () => {
  const generator = await createGenerator();
  const extractNew = () => ["tone:green"];
  const prepared = await generator.prepareConfig({
    extractorDefault: { name: "old", extract: () => ["tone:red", "tone:obsolete"] },
    rules: [
      [
        /^tone:red$/,
        () => {
          prepared.config.extractors[0].extract = extractNew;
          return { color: "red" };
        },
      ],
      ["tone:green", { color: "green" }],
    ],
    unmatched: "warn",
  });
  generator.commitConfig(prepared);
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:green{color:green;}");
    expect(result.diagnostics.unmatched).toEqual([]);
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

it("does not publish obsolete file diagnostics after editing an initially resolved extractor", async () => {
  const extractNew = () => ["tone:green"];
  const generator = await createGenerator({
    extractorDefault: { name: "source", extract: () => ["tone:red", "tone:obsolete"] },
    rules: [
      [
        /^tone:red$/,
        () => {
          generator.config.extractors[0].extract = extractNew;
          return { color: "red" };
        },
      ],
      ["tone:green", { color: "green" }],
    ],
    unmatched: "warn",
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });
    expect(result.css).toEqual(".tone\\:green{color:green;}");
    expect(result.diagnostics.unmatched).toEqual([]);
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

it("does not let obsolete file warnings suppress a later genuine diagnostic", async () => {
  const generator = await createGenerator({
    extractorDefault: { name: "old", extract: () => ["tone:red"] },
    rules: [
      [
        /^tone:red$/,
        async () => {
          await generator.setConfig({
            extractorDefault: { name: "new", extract: ({ code }) => (code === "valid" ? ["tone:green"] : ["tone:red"]) },
            rules: [["tone:green", { color: "green" }]],
            unmatched: "warn",
          });
          return { color: "red" };
        },
      ],
    ],
    unmatched: "warn",
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const first = await generateSources(generator, ["first.html"], ["valid"], { minify: true, preflights: false });
    expect(first.css).toEqual(".tone\\:green{color:green;}");
    warning.mockClear();

    const second = await generateSources(generator, ["second.html"], ["invalid"], { minify: true, preflights: false });
    expect(second.diagnostics.unmatched).toEqual([{ token: "tone:red", suggestions: [] }]);
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched token "tone:red"']]);
  } finally {
    warning.mockRestore();
  }
});

it("observes pending source failures after another source throws while starting", async () => {
  const core = new URL("../../core/src/index.ts", import.meta.url).href;
  const generation = new URL("../src/generation.ts", import.meta.url).href;
  const child = Bun.spawn(
    [
      process.execPath,
      "--eval",
      `
      import { createGenerator } from ${JSON.stringify(core)};
      import { generateSources } from ${JSON.stringify(generation)};
      const unhandled = [];
      process.on("unhandledRejection", (error) => unhandled.push(error.message));
      let rejectPending;
      const pending = new Promise((_, reject) => { rejectPending = reject; });
      class Source extends Promise {}
      const failing = Source.resolve("source");
      Object.defineProperty(failing, "then", { get() { throw new Error("source startup failed"); } });
      const generator = await createGenerator();
      let message;
      try {
        await generateSources(generator, ["a.html", "b.html"], [pending, failing]);
      } catch (error) { message = error.message; }
      rejectPending(new Error("pending source failed"));
      await new Promise((resolve) => setTimeout(resolve, 10));
      console.log(JSON.stringify({ message, unhandled }));
    `,
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  const output = await new Response(child.stdout).text();
  const errors = await new Response(child.stderr).text();

  expect(await child.exited).toEqual(0);
  expect(errors).toEqual("");
  expect(JSON.parse(output)).toEqual({ message: "source startup failed", unhandled: [] });
});

it("resolves asynchronous inline sources before generation", async () => {
  const generator = await createGenerator({ rules: [["source:matched", { color: "red" }]] });
  const result = await generateSources(generator, [], [Promise.resolve('<div class="source:matched"></div>')], { preflights: false });

  expect(result.css).toEqual("/* layer: utilities */\n.source\\:matched{color:red;}");
});

it("re-extracts file sources when configuration changes during CSS generation", async () => {
  const generator = await createGenerator({
    extractorDefault: { name: "old", extract: () => ["tone:old"] },
    rules: [
      [
        /^tone:old$/,
        async () => {
          await generator.setConfig({
            extractorDefault: { name: "new", extract: () => ["tone:new"] },
            rules: [
              ["tone:old", { color: "blue" }],
              ["tone:new", { color: "green" }],
            ],
          });
          return { color: "red" };
        },
      ],
    ],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["tone:new"]);
  expect(result.css).toEqual(".tone\\:new{color:green;}");
});

it("re-extracts when a prepared extractor hook changes without replacing the config", async () => {
  const generator = await createGenerator();
  const extractNew = () => ["tone:new"];
  const prepared = await generator.prepareConfig({
    extractorDefault: { name: "source", extract: () => ["tone:old"] },
    rules: [
      [
        /^tone:old$/,
        () => {
          prepared.config.extractors[0].extract = extractNew;
          return { color: "red" };
        },
      ],
      ["tone:new", { color: "green" }],
    ],
  });
  generator.commitConfig(prepared);

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(generator.config === prepared.config).toEqual(true);
  expect([...result.matched]).toEqual(["tone:new"]);
  expect(result.css).toEqual(".tone\\:new{color:green;}");
});

it("does not combine file extractions across an in-place environment mode change", async () => {
  let firstExtracted!: () => void;
  const first = new Promise<void>((resolve) => {
    firstExtracted = resolve;
  });
  let resolveSecond!: (source: string) => void;
  const second = new Promise<string>((resolve) => {
    resolveSecond = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    envMode: "dev",
    extractorDefault: {
      name: "source",
      extract: ({ code, envMode }) => {
        firstExtracted();
        return [`${envMode}:${code}`];
      },
    },
    rules: [[/^(?:dev|build):(.+)$/, () => ({ color: "green" })]],
  });
  generator.commitConfig(prepared);

  const generating = generateSources(generator, ["a.html", "b.html"], ["a", second], { minify: true, preflights: false });
  await first;
  await Bun.sleep(0); // Finish the first extraction while the second source is pending.
  prepared.config.envMode = "build";
  resolveSecond("b");
  const result = await generating;

  expect(generator.config === prepared.config).toEqual(true);
  expect([...result.matched]).toEqual(["build:a", "build:b"]);
});

it("re-extracts when obsolete generation fails after an in-place extractor replacement", async () => {
  const generator = await createGenerator();
  const extractNew = () => ["tone:new"];
  const prepared = await generator.prepareConfig({
    extractorDefault: { name: "source", extract: () => ["tone:old"] },
    rules: [
      [
        /^tone:old$/,
        () => {
          prepared.config.extractors[0].extract = extractNew;
          throw new Error("obsolete generation failed");
        },
      ],
      ["tone:new", { color: "green" }],
    ],
  });
  generator.commitConfig(prepared);

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["tone:new"]);
  expect(result.css).toEqual(".tone\\:new{color:green;}");
});

it("does not combine file extractions from different configurations", async () => {
  let firstExtracted!: () => void;
  const first = new Promise<void>((resolve) => {
    firstExtracted = resolve;
  });
  let resolveSecond!: (source: string) => void;
  const second = new Promise<string>((resolve) => {
    resolveSecond = resolve;
  });
  const generator = await createGenerator({
    extractorDefault: {
      name: "old",
      extract: ({ code }) => {
        firstExtracted();
        return [`old:${code}`];
      },
    },
    rules: [[/^old:(.+)$/, () => ({ color: "red" })]],
  });
  const generating = generateSources(generator, ["a.html", "b.html"], ["a", second], { minify: true, preflights: false });
  await first;
  await Bun.sleep(0); // Let the first file finish while the second source is still pending.
  await generator.setConfig({
    extractorDefault: { name: "new", extract: ({ code }) => [`new:${code}`] },
    rules: [[/^(?:old|new):(.+)$/, ([, value]) => ({ color: value })]],
  });
  resolveSecond("b");
  const result = await generating;

  expect([...result.matched]).toEqual(["new:a", "new:b"]);
});

it("re-extracts after obsolete tokens fail under a replacement configuration", async () => {
  const generator = await createGenerator({
    extractorDefault: { name: "old", extract: () => ["tone:old"] },
    rules: [
      [
        /^tone:old$/,
        async () => {
          await generator.setConfig({
            extractorDefault: { name: "new", extract: () => ["tone:new"] },
            rules: [["tone:new", { color: "green" }]],
            unmatched: "error",
          });
          return { color: "red" };
        },
      ],
    ],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["tone:new"]);
  expect(result.css).toEqual(".tone\\:new{color:green;}");
});

it("preserves extraction failures when the configuration is unchanged", async () => {
  const error = new Error("extraction failed");
  const generator = await createGenerator({
    extractorDefault: {
      name: "failing",
      extract: () => {
        throw error;
      },
    },
  });

  await expect(generateSources(generator, ["entry.html"], ["source"])).rejects.toEqual(error);
});

const ENGINE_INSTANCE = Symbol.for("@teacss/engine/instance");
type NativeFiles = {
  extractFiles(paths: string[]): Array<{ path: string; tokens: string[]; error: string | null }>;
  extractFilesUnion?(paths: string[]): { tokens: string[]; failed: Array<{ path: string; error: string }> };
};
const toneRules = (): UserConfig => ({
  rules: [
    ["tone:red", { color: "red" }],
    ["tone:green", { color: "green" }],
  ],
});

async function sourceFixture(files: Record<string, string>) {
  const { mkdtemp, writeFile } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const root = await mkdtemp(join(tmpdir(), "teacss-generate-sources-"));
  for (const [name, content] of Object.entries(files)) await writeFile(join(root, name), content);
  return { root, path: (name: string) => join(root, name) };
}

it("extracts path-only sources in one native call when the Rust engine owns the default extractor", async () => {
  const generator = await createGenerator(toneRules());
  const calls: string[][] = [];
  const native: NativeFiles = {
    extractFiles: (paths) => {
      calls.push(paths);
      return paths.map((path) => ({ path, tokens: ["tone:red"], error: null }));
    },
  };
  Object.assign(generator, { [ENGINE_INSTANCE]: native });

  const result = await generateSources(generator, ["/virtual/a.html", "/virtual/b.html"], undefined, { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}");
  expect(calls).toEqual([["/virtual/a.html", "/virtual/b.html"]]);
});

it("takes the engine's token union in one call when it has one", async () => {
  const generator = await createGenerator(toneRules());
  const calls: string[][] = [];
  const native: NativeFiles = {
    extractFiles: () => {
      throw new Error("per-file extraction must not run");
    },
    extractFilesUnion: (paths) => {
      calls.push(paths);
      return { tokens: ["tone:green", "tone:red"], failed: [] };
    },
  };
  Object.assign(generator, { [ENGINE_INSTANCE]: native });

  const result = await generateSources(generator, ["/virtual/a.html", "/virtual/b.html"], undefined, { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}.tone\\:green{color:green;}");
  expect(calls).toEqual([["/virtual/a.html", "/virtual/b.html"]]);
});

it("falls back to per-file extraction when the union reports a failed file", async () => {
  const { path } = await sourceFixture({ "page.html": '<div class="tone:green"></div>' });
  const generator = await createGenerator(toneRules());
  const native: NativeFiles = {
    extractFiles: (paths) => paths.map((file) => ({ path: file, tokens: [], error: "E_IO" })),
    extractFilesUnion: (paths) => ({ tokens: ["tone:red"], failed: paths.slice(1).map((file) => ({ path: file, error: "E_IO" })) }),
  };
  Object.assign(generator, { [ENGINE_INSTANCE]: native });

  const result = await generateSources(generator, [path("missing.html"), path("page.html")], undefined, { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:green{color:green;}");
});

it("reads a file the engine could not read with readSourceFile's rules", async () => {
  const { path } = await sourceFixture({ "page.html": '<div class="tone:green"></div>' });
  const generator = await createGenerator(toneRules());
  const native: NativeFiles = { extractFiles: (paths) => paths.map((file) => ({ path: file, tokens: [], error: "E_IO" })) };
  Object.assign(generator, { [ENGINE_INSTANCE]: native });

  const readable = await generateSources(generator, [path("page.html"), path("missing.html")], undefined, { minify: true, preflights: false });
  expect(readable.css).toEqual(".tone\\:green{color:green;}");
  await expect(generateSources(generator, [path("")], undefined, { minify: true, preflights: false })).rejects.toThrow();
});

it("keeps the JavaScript extractor for path-only sources when the default extractor was replaced", async () => {
  const generator = await createGenerator({ ...toneRules(), extractorDefault: { name: "custom", extract: () => ["tone:green"] } });
  const native: NativeFiles = {
    extractFiles: () => {
      throw new Error("native extraction must not run");
    },
  };
  Object.assign(generator, { [ENGINE_INSTANCE]: native });

  const result = await generateSources(generator, ["/virtual/missing.html"], undefined, { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:green{color:green;}");
});

it("reads path-only sources from the filesystem under the TypeScript engine", async () => {
  const { path } = await sourceFixture({ "page.html": '<div class="tone:red"></div>' });
  const generator = await createGenerator(toneRules());

  const result = await generateSources(generator, [path("page.html"), path("missing.html")], undefined, { minify: true, preflights: false });
  const inline = await generateSources(generator, [path("page.html")], ['<div class="tone:red"></div>'], { minify: true, preflights: false });

  expect(result.css).toEqual(".tone\\:red{color:red;}");
  expect(inline.css).toEqual(result.css);
  expect((await generateSources(generator, [path("missing.html")], undefined, { minify: true, preflights: false })).css).toEqual("");
});
