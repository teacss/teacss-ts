import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { generateSources } from "../src/generation";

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
    extractorDefault: { name: "old", extract: () => ["old"] },
    rules: [
      [
        /^old$/,
        async () => {
          await generator.setConfig({
            extractorDefault: { name: "new", extract: () => ["new"] },
            rules: [
              ["old", { color: "blue" }],
              ["new", { color: "green" }],
            ],
          });
          return { color: "red" };
        },
      ],
    ],
  });

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["new"]);
  expect(result.css).toEqual(".new{color:green;}");
});

it("re-extracts when a prepared extractor hook changes without replacing the config", async () => {
  const generator = await createGenerator();
  const extractNew = () => ["new"];
  const prepared = await generator.prepareConfig({
    extractorDefault: { name: "source", extract: () => ["old"] },
    rules: [
      [
        /^old$/,
        () => {
          prepared.config.extractors[0].extract = extractNew;
          return { color: "red" };
        },
      ],
      ["new", { color: "green" }],
    ],
  });
  generator.commitConfig(prepared);

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect(generator.config === prepared.config).toEqual(true);
  expect([...result.matched]).toEqual(["new"]);
  expect(result.css).toEqual(".new{color:green;}");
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
        return [`${envMode}-${code}`];
      },
    },
    rules: [[/^(?:dev|build)-(.+)$/, () => ({ color: "green" })]],
  });
  generator.commitConfig(prepared);

  const generating = generateSources(generator, ["a.html", "b.html"], ["a", second], { minify: true, preflights: false });
  await first;
  await Bun.sleep(0); // Finish the first extraction while the second source is pending.
  prepared.config.envMode = "build";
  resolveSecond("b");
  const result = await generating;

  expect(generator.config === prepared.config).toEqual(true);
  expect([...result.matched]).toEqual(["build-a", "build-b"]);
});

it("re-extracts when obsolete generation fails after an in-place extractor replacement", async () => {
  const generator = await createGenerator();
  const extractNew = () => ["new"];
  const prepared = await generator.prepareConfig({
    extractorDefault: { name: "source", extract: () => ["old"] },
    rules: [
      [
        /^old$/,
        () => {
          prepared.config.extractors[0].extract = extractNew;
          throw new Error("obsolete generation failed");
        },
      ],
      ["new", { color: "green" }],
    ],
  });
  generator.commitConfig(prepared);

  const result = await generateSources(generator, ["entry.html"], ["source"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["new"]);
  expect(result.css).toEqual(".new{color:green;}");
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
        return [`old-${code}`];
      },
    },
    rules: [[/^old-(.+)$/, () => ({ color: "red" })]],
  });
  const generating = generateSources(generator, ["a.html", "b.html"], ["a", second], { minify: true, preflights: false });
  await first;
  await Bun.sleep(0); // Let the first file finish while the second source is still pending.
  await generator.setConfig({
    extractorDefault: { name: "new", extract: ({ code }) => [`new-${code}`] },
    rules: [[/^(?:old|new)-(.+)$/, ([, value]) => ({ color: value })]],
  });
  resolveSecond("b");
  const result = await generating;

  expect([...result.matched]).toEqual(["new-a", "new-b"]);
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
