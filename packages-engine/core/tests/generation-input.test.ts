import { expect, spyOn, test } from "bun:test";
import { createGenerator, type GenerateOptions } from "../src";

test("rejects asynchronous input checks without orphaning their failures", async () => {
  const child = Bun.spawn(
    [
      process.execPath,
      "--eval",
      `
      import { createGenerator } from ${JSON.stringify(new URL("../src/index.ts", import.meta.url).href)};
      const unhandled = [];
      process.on("unhandledRejection", (error) => unhandled.push(error.message));
      const generator = await createGenerator();
      let message;
      try {
        await generator.generate([], {
          async isInputCurrent() {
            await Promise.resolve();
            throw new Error("asynchronous input failure");
          },
        });
      } catch (error) { message = error.message; }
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
  expect(JSON.parse(output)).toEqual({ message: "[@teacss/core] isInputCurrent must return a boolean synchronously.", unhandled: [] });
});

test("validates the input checker contract", async () => {
  const generator = await createGenerator();
  await expect(generator.generate([], { isInputCurrent: true } as unknown as GenerateOptions<false>)).rejects.toThrow("isInputCurrent must be a function");
  await expect(generator.generate([], { isInputCurrent: () => "yes" } as unknown as GenerateOptions<false>)).rejects.toThrow("isInputCurrent must return a boolean synchronously");
});

test("checks input after queued layer callbacks before publishing warnings", async () => {
  let current = true;
  const generator = await createGenerator({
    unmatched: "warn",
    rules: [["tone:red", { color: "red" }]],
    sortLayers(layers) {
      queueMicrotask(() => {
        current = false;
      });
      return layers;
    },
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    await expect(generator.generate(["tone:red", "tone:obsolete"], { isInputCurrent: () => current })).rejects.toThrow("Generation input is no longer current");
    expect(warning.mock.calls).toEqual([]);
  } finally {
    warning.mockRestore();
  }
});

test("does not replace a checker exception when the error boundary checks again", async () => {
  let shouldFail = false;
  const failure = new Error("first input failure");
  const generator = await createGenerator({
    shortcuts: { "failing-input-check": "tone:red missing-failing-input-utility" },
    rules: [
      [
        /^tone:red$/,
        () => {
          shouldFail = true;
          return { color: "red" };
        },
      ],
    ],
  });
  let failures = 0;
  await expect(
    generator.generate(["failing-input-check"], {
      isInputCurrent() {
        if (shouldFail) {
          failures++;
          throw failures === 1 ? failure : new Error("second input failure");
        }
        return true;
      },
    }),
  ).rejects.toEqual(failure);
  expect(failures).toEqual(1);
});

test("rejects stale input before executing rules", async () => {
  let calls = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^tone:red$/,
        () => {
          calls++;
          return { color: "red" };
        },
      ],
    ],
  });
  await expect(generator.generate(["tone:red"], { isInputCurrent: () => false })).rejects.toThrow("Generation input is no longer current");
  expect(calls).toEqual(0);
});

test("rejects input invalidated by an async rule without publishing unmatched warnings", async () => {
  let current = true;
  const generator = await createGenerator({
    unmatched: "warn",
    rules: [
      [
        /^tone:red$/,
        async () => {
          await Promise.resolve();
          current = false;
          return { color: "red" };
        },
      ],
    ],
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    await expect(generator.generate(["tone:red", "tone:obsolete"], { isInputCurrent: () => current })).rejects.toThrow("Generation input is no longer current");
    expect(warning.mock.calls).toEqual([]);
    await generator.generate(["tone:obsolete"]);
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched token "tone:obsolete"']]);
  } finally {
    warning.mockRestore();
  }
});

test("does not publish shortcut warnings for invalidated input", async () => {
  let current = true;
  const generator = await createGenerator({
    shortcuts: { "input-guard-shortcut": "tone:red missing-input-guard-utility" },
    rules: [
      [
        /^tone:red$/,
        () => {
          current = false;
          return { color: "red" };
        },
      ],
    ],
  });
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    await expect(generator.generate(["input-guard-shortcut"], { isInputCurrent: () => current })).rejects.toThrow("Generation input is no longer current");
    expect(warning.mock.calls).toEqual([]);
    await generator.generate(["input-guard-shortcut"]);
    expect(warning.mock.calls).toEqual([["[Teacss]", 'unmatched utility "missing-input-guard-utility" in shortcut "input-guard-shortcut"']]);
  } finally {
    warning.mockRestore();
  }
});

test("checks validity after preflights and before unmatched errors", async () => {
  let current = true;
  const generator = await createGenerator({
    unmatched: "error",
    rules: [["tone:red", { color: "red" }]],
    preflights: [
      {
        getCSS() {
          current = false;
          return "body{}";
        },
      },
    ],
  });
  await expect(generator.generate(["tone:obsolete"], { isInputCurrent: () => current })).rejects.toThrow("Generation input is no longer current");
});

test("propagates checker exceptions without retrying valid configuration", async () => {
  const generator = await createGenerator();
  const failure = new Error("input check failed");
  await expect(
    generator.generate([], {
      isInputCurrent() {
        throw failure;
      },
    }),
  ).rejects.toEqual(failure);
});

test("keeps concurrent generation input checks isolated", async () => {
  let started!: () => void;
  let release!: () => void;
  let current = true;
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    rules: [
      [
        /^tone:red$/,
        async () => {
          started();
          await paused;
          return { color: "red" };
        },
      ],
      ["tone:green", { color: "green" }],
    ],
  });
  const obsolete = generator.generate(["tone:red"], { isInputCurrent: () => current });
  const settled = obsolete.then(
    () => undefined,
    (error: Error) => error.message,
  );
  await entered;
  current = false;
  try {
    const valid = await generator.generate(["tone:green"], { minify: true });
    expect(valid.css).toEqual(".tone\\:green{color:green;}");
  } finally {
    release();
  }
  expect(await settled).toEqual("[@teacss/core] Generation input is no longer current.");
});

test("ignores inherited input checks and captures an own getter once across config retries", async () => {
  const generator = await createGenerator();
  const inherited = Object.create({ isInputCurrent: () => false });
  expect((await generator.generate([], inherited)).css).toEqual("");
  let reads = 0;
  await generator.setConfig({
    rules: [
      [
        /^tone:red$/,
        async () => {
          await generator.setConfig({ rules: [["tone:red", { color: "green" }]] });
          return { color: "red" };
        },
      ],
    ],
  });
  const result = await generator.generate(["tone:red"], {
    minify: true,
    get isInputCurrent() {
      reads++;
      return () => true;
    },
  });
  expect(result.css).toEqual(".tone\\:red{color:green;}");
  expect(reads).toEqual(1);
});
