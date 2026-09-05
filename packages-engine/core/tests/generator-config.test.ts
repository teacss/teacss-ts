import { expect, it, spyOn } from "bun:test";
import { createGenerator, type UserConfig } from "@teacss/core";

it("keeps the latest configuration when setConfig calls finish out of order", async () => {
  let markStarted = () => {};
  let release = () => {};
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator();

  const slowUpdate = generator.setConfig({
    presets: [
      async () => {
        markStarted();
        await pending;
        return { name: "slow", rules: [["slow", { color: "red" }]] };
      },
    ],
  });
  await started;
  await generator.setConfig({ rules: [["fast", { color: "green" }]] });
  release();
  await slowUpdate;

  const result = await generator.generate(new Set(["fast", "slow"]), { preflights: false });
  expect(Array.from(result.matched)).toEqual(["fast"]);
});

it("preserves the active configuration when setConfig fails", async () => {
  const initial: UserConfig = { rules: [["initial", { color: "blue" }]] };
  const generator = await createGenerator(initial);

  await expect(
    generator.setConfig({
      presets: [async () => Promise.reject(new Error("broken preset"))],
    }),
  ).rejects.toThrow("broken preset");

  const result = await generator.generate(new Set(["initial"]), { preflights: false });
  expect(generator.userConfig).toEqual(initial);
  expect(Array.from(result.matched)).toEqual(["initial"]);
});

it("preserves the active configuration when an asynchronous configResolved hook rejects", async () => {
  const initial: UserConfig = { rules: [["initial", { color: "blue" }]] };
  const generator = await createGenerator(initial);
  const previousConfig = generator.config;
  const failure = new Error("broken hook");
  const rejected = Promise.reject(failure);
  void rejected.catch(() => {});
  let events = 0;
  generator.events.on("config", () => {
    events++;
  });

  const outcome = await generator
    .setConfig({
      rules: [["next", { color: "red" }]],
      configResolved: () => rejected,
    })
    .then(
      () => undefined,
      (error) => error,
    );

  expect(outcome).toEqual(failure);
  expect(generator.config === previousConfig).toEqual(true);
  expect(generator.userConfig).toEqual(initial);
  expect(events).toEqual(0);
  expect((await generator.generate(["initial", "next"], { minify: true, preflights: false })).css).toEqual(".initial{color:blue;}");
});

it("does not let a slow asynchronous configResolved hook overwrite a newer configuration", async () => {
  let enter = () => {};
  let release = () => {};
  const started = new Promise<void>((resolve) => {
    enter = resolve;
  });
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator();
  const slow = generator.setConfig({
    async configResolved(config) {
      enter();
      await gate;
      config.rules = [["slow", { color: "red" }]];
    },
  });

  await started;
  await generator.setConfig({ rules: [["fast", { color: "green" }]] });
  release();
  await slow;

  expect((await generator.generate(["slow", "fast"], { minify: true, preflights: false })).css).toEqual(".fast{color:green;}");
});

it("prepares configuration and candidate extraction without mutating the live generator", async () => {
  const initial: UserConfig = {
    extractors: [{ name: "initial", extract: () => ["initial"] }],
    rules: [["initial", { color: "blue" }]],
  };
  const generator = await createGenerator(initial);
  const previousConfig = generator.config;
  let configEvents = 0;
  generator.events.on("config", () => {
    configEvents++;
  });

  const prepared = await generator.prepareConfig({
    extractors: [{ name: "next", extract: () => ["next"] }],
    rules: [["next", { color: "green" }]],
  });
  const extracted = await prepared.generator.applyExtractors("source");

  expect(Object.is(generator.config, previousConfig)).toEqual(true);
  expect(Object.is(prepared.generator, generator)).toEqual(false);
  expect(Object.is(prepared.generator.config, prepared.config)).toEqual(true);
  expect(extracted.has("next")).toEqual(true);
  expect(extracted.has("initial")).toEqual(false);
  expect(configEvents).toEqual(0);

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect(Object.is(generator.config, previousConfig)).toEqual(false);
  expect(configEvents).toEqual(1);
  expect(Array.from((await generator.generate(["initial", "next"], { preflights: false })).matched)).toEqual(["next"]);
});

it("refreshes rule indexes when a prepared resolved config is edited before commit", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "black" }]] });
  const prepared = await generator.prepareConfig({ rules: [["before", { color: "red" }]] });
  prepared.config.rules = [
    ["after", { color: "blue" }],
    [/^after:(.+)$/, ([, color]) => ({ color })],
  ];

  expect((await prepared.generator.generate(["before", "after", "after:green"], { preflights: false })).matched).toEqual(new Set(["after", "after:green"]));
  expect(generator.commitConfig(prepared)).toEqual(true);
  expect(generator.config.rulesSize).toEqual(2);
  expect(await generator.parseToken("before")).toEqual(undefined);
  expect((await generator.parseToken("after"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect((await generator.parseToken("after:green"))?.map((utility) => utility[2])).toEqual(["color:green;"]);
});

it("refreshes rule indexes after in-place prepared rule edits", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [["before", { color: "red" }, { prefix: "old-" }]],
  });
  const rule = prepared.config.rules[0] as ["before" | "after", { color: string }, { prefix: string }];
  rule[0] = "after";
  rule[2].prefix = "new-";

  const candidate = await prepared.generator.generate(["old-before", "new-after"], { preflights: false });

  expect(candidate.matched).toEqual(new Set(["new-after"]));
});

it("ignores inherited entries when prepared rules are replaced with a sparse array", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["before", { color: "red" }]] });
  prepared.config.rules = new Array(1);
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  let css = "";

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: ["evil", { color: "red" }],
      writable: true,
    });
    css = (await prepared.generator.generate("evil", { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(css).toEqual("");
});

it("invalidates a prepared candidate cache after an in-place static rule body edit", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [["mutable", { color: "red" }]],
  });
  const body = prepared.config.rules[0][1] as { color: string };

  expect((await prepared.generator.parseToken("mutable"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  body.color = "blue";

  expect((await prepared.generator.parseToken("mutable"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("invalidates a prepared candidate cache after its theme changes", async () => {
  const generator = await createGenerator<{ color: string }>();
  const prepared = await generator.prepareConfig({
    theme: { color: "red" },
    rules: [[/^themed$/, (_match, context) => ({ color: context.theme.color })]],
  });

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  prepared.config.theme.color = "blue";

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(generator.commitConfig(prepared)).toEqual(true);
  expect((await generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("continues tracking a prepared config after it is committed", async () => {
  const generator = await createGenerator<{ color: string }>();
  const prepared = await generator.prepareConfig({
    theme: { color: "red" },
    rules: [[/^themed$/, (_match, context) => ({ color: context.theme.color })]],
  });

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect((await generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  prepared.config.theme.color = "blue";

  expect((await generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect((await generator.generate(["themed"], { minify: true, preflights: false })).css).toEqual(".themed{color:blue;}");
});

it("keeps committed prepared caches reliable for standard async rule functions", async () => {
  let calls = 0;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        /^cached$/,
        async () => {
          calls++;
          await Promise.resolve();
          return { color: "red" };
        },
      ],
    ],
  });

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect((await generator.parseToken("cached"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect((await generator.parseToken("cached"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect(calls).toEqual(1);
});

it("invalidates a committed prepared cache after a blocklist RegExp is recompiled", async () => {
  const blocklist = /^probe$/;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    blocklist: [blocklist],
    rules: [["probe", { color: "red" }]],
  });

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect(await generator.parseToken("probe")).toEqual(undefined);

  blocklist.compile("^never$");

  expect((await generator.parseToken("probe"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
});

it("invalidates a prepared cache when a proxy changes an observed body value", async () => {
  let color = "red";
  const body = new Proxy(
    { color: "target" },
    {
      get(target, key, receiver) {
        return key === "color" ? color : Reflect.get(target, key, receiver);
      },
    },
  );
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [["probe", body]],
  });

  expect((await prepared.generator.parseToken("probe"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  color = "blue";

  expect((await prepared.generator.parseToken("probe"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("does not retry forever when a prepared custom RegExp exec records calls", async () => {
  const matcher = Object.assign(/^probe$/, { calls: 0 });
  Object.defineProperty(matcher, "exec", {
    configurable: true,
    value(input: string) {
      matcher.calls++;
      if (matcher.calls > 5) throw new Error("custom exec was retried");
      return RegExp.prototype.exec.call(matcher, input);
    },
    writable: true,
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [[matcher, () => ({ color: "red" })]],
  });

  expect((await prepared.generator.parseToken("probe"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect(matcher.calls).toEqual(1);
});

it("checks a prepared config snapshot at both generation boundaries", async () => {
  let ownKeysReads = 0;
  const themeTarget = Object.assign(Object.create({ marker: true }), { marker: true });
  const theme = new Proxy(themeTarget, {
    ownKeys(target) {
      ownKeysReads++;
      return Reflect.ownKeys(target);
    },
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    theme,
    rules: [[/^indexed:(\d+)$/, ([, value]) => ({ zIndex: value })]],
  });
  ownKeysReads = 0;

  await prepared.generator.generate(["indexed:1", "indexed:2", "indexed:3"], { preflights: false });

  expect(ownKeysReads).toEqual(2);
});

it("invalidates a prepared candidate parse cache for nonplain theme state", async () => {
  class Theme {
    #color = "red";

    color() {
      return this.#color;
    }

    setColor(color: string) {
      this.#color = color;
    }
  }

  const generator = await createGenerator<Theme>();
  const prepared = await generator.prepareConfig({
    theme: new Theme(),
    rules: [[/^themed$/, (_match, context) => ({ color: context.theme.color() })]],
  });

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  prepared.config.theme.setColor("blue");

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("invalidates a prepared candidate generation cache for nonplain theme state", async () => {
  class Theme {
    #color = "red";

    color() {
      return this.#color;
    }

    setColor(color: string) {
      this.#color = color;
    }
  }

  const generator = await createGenerator<Theme>();
  const prepared = await generator.prepareConfig({
    theme: new Theme(),
    rules: [[/^themed$/, (_match, context) => ({ color: context.theme.color() })]],
  });

  expect((await prepared.generator.generate(["themed"], { minify: true, preflights: false })).css).toEqual(".themed{color:red;}");

  prepared.config.theme.setColor("blue");

  expect((await prepared.generator.generate(["themed"], { minify: true, preflights: false })).css).toEqual(".themed{color:blue;}");
});

it("invalidates a prepared candidate cache for nonplain rule body state", async () => {
  class Body {
    #color = "red";
    declare readonly color: string;

    constructor() {
      Object.defineProperty(this, "color", {
        enumerable: true,
        get: () => this.#color,
      });
    }

    setColor(color: string) {
      this.#color = color;
    }
  }

  const body = new Body();
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [["themed", body as unknown as { color: string }]],
  });

  expect((await prepared.generator.generate(["themed"], { minify: true, preflights: false })).css).toEqual(".themed{color:red;}");

  body.setColor("blue");

  expect((await prepared.generator.generate(["themed"], { minify: true, preflights: false })).css).toEqual(".themed{color:blue;}");
});

it("invalidates a prepared candidate cache for array length and non-enumerable theme state", async () => {
  type Theme = string[] & { mode: string };

  const generator = await createGenerator<Theme>();
  const prepared = await generator.prepareConfig({
    theme: ["red", "blue"] as unknown as Theme,
    rules: [[/^themed$/, (_match, context) => ({ color: `${context.theme.at(-1)}-${context.theme.mode}` })]],
  });
  Object.defineProperty(prepared.config.theme, "mode", {
    configurable: true,
    enumerable: false,
    value: "solid",
    writable: true,
  });

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue-solid;"]);

  prepared.config.theme.length = 1;

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red-solid;"]);

  prepared.config.theme.mode = "outline";

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red-outline;"]);
});

it("invalidates a prepared candidate cache for function-owned theme state", async () => {
  type Theme = (() => void) & { color: string };

  const theme = Object.assign(() => {}, { color: "red" }) as Theme;
  const generator = await createGenerator<Theme>();
  const prepared = await generator.prepareConfig({
    theme,
    rules: [[/^themed$/, (_match, context) => ({ color: context.theme.color })]],
  });

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  prepared.config.theme.color = "blue";

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("refreshes prepared rule indexes after RegExp source and own exec changes", async () => {
  const matcher = /^before$/;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [[matcher, () => ({ color: "red" })]],
  });

  expect((await prepared.generator.parseToken("before"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  matcher.compile("^after$");

  expect(await prepared.generator.parseToken("before")).toEqual(undefined);
  expect((await prepared.generator.parseToken("after"))?.map((utility) => utility[2])).toEqual(["color:red;"]);

  Object.defineProperty(matcher, "exec", {
    configurable: true,
    value: (input: string) => /^final$/.exec(input),
    writable: true,
  });

  expect(await prepared.generator.parseToken("after")).toEqual(undefined);
  expect((await prepared.generator.parseToken("final"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
});

it("does not let an old async prepared parse overwrite a replacement rules cache", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        /^mutable$/,
        async () => {
          markStarted();
          await paused;
          return { color: "red" };
        },
      ],
    ],
  });

  const staleParse = prepared.generator.parseToken("mutable");
  await started;
  prepared.config.rules = [["mutable", { color: "blue" }]];

  const current = await prepared.generator.parseToken("mutable");
  release();
  const stale = await staleParse;
  const cached = await prepared.generator.parseToken("mutable");

  expect(current?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(stale?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(cached?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("does not let an old async prepared parse poison a mutated plain theme cache", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator<{ color: string }>();
  const prepared = await generator.prepareConfig({
    theme: { color: "red" },
    rules: [
      [
        /^themed$/,
        async (_match, context) => {
          const color = context.theme.color;
          if (color === "red") {
            markStarted();
            await paused;
          }
          return { color };
        },
      ],
    ],
  });

  const staleParse = prepared.generator.parseToken("themed");
  await started;
  prepared.config.theme.color = "blue";

  const current = await prepared.generator.parseToken("themed");
  release();
  const stale = await staleParse;
  const cached = await prepared.generator.parseToken("themed");

  expect(current?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(stale?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(cached?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("checks a public prepared parse while another generation is awaiting", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  let pauseOnce = true;
  const generator = await createGenerator<{ color: string }>();
  const prepared = await generator.prepareConfig({
    theme: { color: "red" },
    rules: [
      [/^themed$/, (_match, context) => ({ color: context.theme.color })],
      [
        /^slow$/,
        () => {
          if (pauseOnce) {
            pauseOnce = false;
            markStarted();
            return paused.then(() => ({ display: "block" }));
          }
          return { display: "block" };
        },
      ],
    ],
  });

  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  const generation = prepared.generator.generate(["slow"], { minify: true, preflights: false });
  await started;
  prepared.config.theme.color = "blue";

  const concurrent = await prepared.generator.parseToken("themed");
  release();
  await generation;

  expect(concurrent?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect((await prepared.generator.parseToken("themed"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("keeps prepared-candidate parse caches when its rules are unchanged", async () => {
  let calls = 0;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        /^cached$/,
        () => {
          calls++;
          return { color: "red" };
        },
      ],
    ],
  });

  await prepared.generator.parseToken("cached");
  await prepared.generator.parseToken("cached");

  expect(calls).toEqual(1);
});

it("rejects a prepared configuration superseded by a newer update", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const stale = await generator.prepareConfig({ rules: [["stale", { color: "red" }]] });

  await generator.setConfig({ rules: [["current", { color: "green" }]] });

  expect(generator.commitConfig(stale)).toEqual(false);
  expect(Array.from((await generator.generate(["stale", "current"], { preflights: false })).matched)).toEqual(["current"]);
});

it("rejects a prepared candidate that was reconfigured before commit", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const prepared = await generator.prepareConfig({ rules: [["prepared", { color: "green" }]] });

  expect(Object.isFrozen(prepared)).toEqual(true);
  await prepared.generator.setConfig({ rules: [["misused", { color: "red" }]] });

  expect(generator.commitConfig(prepared)).toEqual(false);
  expect(Array.from((await generator.generate(["initial", "prepared", "misused"], { preflights: false })).matched)).toEqual(["initial"]);
});

it("rejects a candidate reconfigured while commit validation reads its configuration", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const original = generator.config;
  const prepared = await generator.prepareConfig({ rules: [["prepared", { color: "green" }]] });
  const replacement = await prepared.generator.prepareConfig({ rules: [["replacement", { color: "red" }]] });
  const preprocess = prepared.config.preprocess;
  let armed = true;
  let nestedCommit = false;
  let events = 0;
  generator.events.on("config", () => {
    events++;
  });
  Object.defineProperty(prepared.config, "preprocess", {
    configurable: true,
    enumerable: true,
    get() {
      if (armed) {
        armed = false;
        nestedCommit = prepared.generator.commitConfig(replacement);
      }
      return preprocess;
    },
  });

  const committed = generator.commitConfig(prepared);

  expect(nestedCommit).toEqual(true);
  expect(committed).toEqual(false);
  expect(generator.config === original).toEqual(true);
  expect(events).toEqual(0);
  expect((await generator.generate(["initial", "prepared", "replacement"], { minify: true, preflights: false })).css).toEqual(".initial{color:blue;}");
});

it("rejects unowned prepared wrappers before reading their properties", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["next", { color: "green" }]] });
  let reads = 0;
  const wrapper = new Proxy(prepared, {
    get(target, key, receiver) {
      reads++;
      return Reflect.get(target, key, receiver);
    },
  });

  expect(generator.commitConfig(wrapper)).toEqual(false);
  expect(reads).toEqual(0);
  expect(generator.commitConfig(prepared)).toEqual(true);
});

it("commits configuration while isolating observer failures", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const prepared = await generator.prepareConfig({ rules: [["next", { color: "green" }]] });
  const report = spyOn(console, "error").mockImplementation(() => {});
  let laterObserverCalls = 0;
  generator.events.on("config", () => {
    throw new Error("observer failed");
  });
  generator.events.on("config", () => {
    laterObserverCalls++;
  });

  try {
    expect(generator.commitConfig(prepared)).toEqual(true);
    expect(Array.from((await generator.generate(["initial", "next"], { preflights: false })).matched)).toEqual(["next"]);
    expect(laterObserverCalls).toEqual(1);
    expect(report.mock.calls.length).toEqual(1);
    expect(report.mock.calls[0]?.[1] instanceof AggregateError).toEqual(true);
  } finally {
    report.mockRestore();
  }
});

it("keeps successful commits successful when the observer diagnostic sink throws", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["next", { color: "green" }]] });
  const report = spyOn(console, "error").mockImplementation(() => {
    throw new Error("report failed");
  });
  let laterObserverCalls = 0;
  generator.events.on("config", () => {
    throw new Error("observer failed");
  });
  generator.events.on("config", () => {
    laterObserverCalls++;
  });

  try {
    expect(generator.commitConfig(prepared)).toEqual(true);
    expect(laterObserverCalls).toEqual(1);
    expect(report.mock.calls.length).toEqual(1);
    expect((await generator.generate(["next"], { minify: true })).css).toEqual(".next{color:green;}");
  } finally {
    report.mockRestore();
  }
});

it("does not orphan asynchronous observer failures when their diagnostic sink throws", async () => {
  const child = Bun.spawn(
    [
      process.execPath,
      "--eval",
      `
      import { createGenerator } from ${JSON.stringify(new URL("../src/index.ts", import.meta.url).href)};
      const unhandled = [];
      process.on("unhandledRejection", (error) => unhandled.push(error.message));
      const generator = await createGenerator();
      let reports = 0;
      console.error = () => { reports++; throw new Error("report failed"); };
      generator.events.on("config", async () => { throw new Error("observer failed"); });
      await generator.setConfig({ rules: [["next", { color: "green" }]] });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const { css } = await generator.generate(["next"], { minify: true });
      console.log(JSON.stringify({ css, reports, unhandled }));
    `,
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  const output = await new Response(child.stdout).text();
  const errors = await new Response(child.stderr).text();
  expect(await child.exited).toEqual(0);
  expect(errors).toEqual("");
  expect(JSON.parse(output)).toEqual({ css: ".next{color:green;}", reports: 1, unhandled: [] });
});

it("configuration dispatch ignores inherited sparse listeners", async () => {
  const generator = await createGenerator();
  const calls: string[] = [];
  const listeners = new Array<(config: unknown) => void>(1);
  Object.setPrototypeOf(listeners, Object.assign([], { 0: () => calls.push("inherited") }));
  generator.events.events.config = listeners;

  await generator.setConfig({
    rules: [["probe", { color: "red" }]],
  });

  expect(calls).toEqual([]);
});

it("configuration dispatch captures its event store once", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["probe", { color: "red" }]] });
  const calls: string[] = [];
  const first = { config: [() => calls.push("first")] };
  const second = { config: [() => calls.push("second")] };
  let reads = 0;
  Object.defineProperty(generator.events, "events", {
    get() {
      return ++reads === 1 ? first : second;
    },
  });

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect(reads).toEqual(1);
  expect(calls).toEqual(["first"]);
  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
});

it("keeps a committed configuration successful when reading its observer store throws", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["probe", { color: "red" }]] });
  const failure = new Error("observer store unavailable");
  Object.defineProperty(generator.events, "events", {
    get() {
      throw failure;
    },
  });
  const report = spyOn(console, "error").mockImplementation(() => {});

  try {
    expect(generator.commitConfig(prepared)).toEqual(true);
    expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
    expect(report.mock.calls.length).toEqual(1);
    expect((report.mock.calls[0]?.[1] as AggregateError | undefined)?.errors).toEqual([failure]);
  } finally {
    report.mockRestore();
  }
});

it("reports a failed observer snapshot without partial dispatch and allows later notifications", async () => {
  const generator = await createGenerator();
  const calls: string[] = [];
  const first = () => calls.push("first");
  const listeners = [first, () => calls.push("second")];
  const failure = new Error("observer unavailable");
  Object.defineProperty(listeners, "1", {
    get() {
      throw failure;
    },
  });
  generator.events.events.config = listeners;
  const report = spyOn(console, "error").mockImplementation(() => {});

  try {
    await generator.setConfig({ rules: [["probe", { color: "red" }]] });
    expect(calls).toEqual([]);
    expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
    expect(report.mock.calls.length).toEqual(1);
    expect((report.mock.calls[0]?.[1] as AggregateError | undefined)?.errors).toEqual([failure]);

    generator.events.events.config = [first];
    await generator.setConfig({ rules: [["probe", { color: "blue" }]] });
    expect(calls).toEqual(["first"]);
    expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:blue;}");
  } finally {
    report.mockRestore();
  }
});

it("configuration dispatch ignores inherited listeners exposed during its snapshot", async () => {
  const generator = await createGenerator();
  const calls: string[] = [];
  const first = () => calls.push("first");
  const listeners = [first, () => calls.push("removed"), () => calls.push("last")];
  Object.setPrototypeOf(listeners, Object.assign([], { 1: () => calls.push("inherited") }));
  let reads = 0;
  Object.defineProperty(listeners, "0", {
    get() {
      reads++;
      Reflect.deleteProperty(listeners, "1");
      return first;
    },
  });
  generator.events.events.config = listeners;

  await generator.setConfig({ rules: [["probe", { color: "red" }]] });

  expect(reads).toEqual(1);
  expect(calls).toEqual(["first", "last"]);
  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
});

it("reports asynchronous observer failures without rolling back the committed config", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const prepared = await generator.prepareConfig({ rules: [["next", { color: "green" }]] });
  const report = spyOn(console, "error").mockImplementation(() => {});
  let rejectObserver!: (error: Error) => void;
  const observer = new Promise<void>((_resolve, reject) => {
    rejectObserver = reject;
  });
  void observer.catch(() => {});
  generator.events.on("config", async () => {
    await observer;
  });

  try {
    expect(generator.commitConfig(prepared)).toEqual(true);
    rejectObserver(new Error("async observer failed"));
    await Bun.sleep(0);

    expect(Array.from((await generator.generate(["initial", "next"], { preflights: false })).matched)).toEqual(["next"]);
    expect(report.mock.calls.length).toEqual(1);
    expect(report.mock.calls[0]?.[1] instanceof AggregateError).toEqual(true);
  } finally {
    report.mockRestore();
  }
});

it("reads an asynchronous configuration observer's then accessor once", async () => {
  const generator = await createGenerator();
  class ObserverResult extends Promise<void> {}
  const result = new ObserverResult((resolve) => resolve());
  let reads = 0;
  Object.defineProperty(result, "then", {
    get() {
      if (++reads > 1) throw new Error("then read twice");
      return Promise.prototype.then;
    },
  });
  generator.events.on("config", () => result);
  const report = spyOn(console, "error").mockImplementation(() => {});
  try {
    await generator.setConfig({ rules: [["probe", { color: "red" }]] });
    await Bun.sleep(0);
    expect(reads).toEqual(1);
    expect(report.mock.calls.length).toEqual(0);
  } finally {
    report.mockRestore();
  }
});

it("does not execute an inherited extractor after a prepared array slot is deleted", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    extractorDefault: false,
    extractors: [{ name: "removed", extract: () => ["injected"] }],
  });
  const removed = prepared.config.extractors[0];
  Object.setPrototypeOf(prepared.config.extractors, Object.assign([], { 0: removed }));
  delete prepared.config.extractors[0];

  expect([...(await prepared.generator.applyExtractors("source"))]).toEqual([]);
});

it("does not execute inherited preprocessors, variants, or postprocessors from prepared arrays", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    preprocess: [() => "missing"],
    variants: [
      (input) => {
        if (input.startsWith("old:")) return { matcher: input.slice(4) };
      },
    ],
    postprocess: [(utility) => ({ ...utility, selector: ".inherited" })],
    rules: [["token", { color: "red" }]],
  });
  const preprocessor = prepared.config.preprocess[0];
  const variant = prepared.config.variants[0];
  const postprocessor = prepared.config.postprocess[0];
  Object.setPrototypeOf(prepared.config.preprocess, Object.assign([], { 0: preprocessor }));
  Object.setPrototypeOf(prepared.config.variants, Object.assign([], { 0: variant }));
  Object.setPrototypeOf(prepared.config.postprocess, Object.assign([], { 0: postprocessor }));
  delete prepared.config.preprocess[0];
  delete prepared.config.variants[0];
  delete prepared.config.postprocess[0];

  expect((await prepared.generator.generate(["token", "old:token"], { minify: true, preflights: false })).css).toEqual(".token{color:red;}");
});

it("does not execute an inherited preflight after a prepared array slot is deleted", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    preflights: [{ getCSS: () => "inherited{color:red;}" }],
    rules: [["token", { color: "blue" }]],
  });
  const removed = prepared.config.preflights[0];
  Object.setPrototypeOf(prepared.config.preflights, Object.assign([], { 0: removed }));
  delete prepared.config.preflights[0];

  expect((await prepared.generator.generate(["token"], { minify: true })).css).toEqual(".token{color:blue;}");
});

it("does not match inherited entries passed to expandConfiguredExpansions", async () => {
  const generator = await createGenerator({ shortcuts: [["combo", "token"]], rules: [["token", { color: "red" }]] });
  const entries = generator.config.shortcuts;
  const removed = entries[0];
  Object.setPrototypeOf(entries, Object.assign([], { 0: removed }));
  delete entries[0];
  const match = (await generator.matchVariants("combo"))[0];
  const context = generator.makeContext("combo", match);

  expect(await generator.expandConfiguredExpansions("combo", context, 5, entries, "shortcut")).toEqual(undefined);
});

it("refreshes a prepared rule array when its own slot is replaced by an inherited alias", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["token", { color: "red" }]] });
  const rules = prepared.config.rules as unknown as (typeof prepared.config.rules)[number][];
  const removed = rules[0];
  Object.setPrototypeOf(rules, Object.assign([], { 0: removed }));
  delete rules[0];

  expect(await prepared.generator.parseToken("token")).toEqual(undefined);
});

it("refreshes a prepared rule when its own metadata slot is replaced by an inherited alias", async () => {
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ rules: [["token", { color: "red" }, { prefix: "old-" }]] });
  const rule = prepared.config.rules[0];
  const metadata = rule[2];
  Object.setPrototypeOf(rule, Object.assign([], { 2: metadata }));
  delete rule[2];

  expect(await prepared.generator.parseToken("old-token")).toEqual(undefined);
  expect((await prepared.generator.parseToken("token"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
});

it("public extraction retries against the latest config without partially mutating its accumulator", async () => {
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
        name: "old",
        async extract() {
          markStarted();
          await paused;
          return ["old"];
        },
      },
    ],
  });
  const accumulator = new Set(["existing"]);
  const pending = generator.applyExtractors("source", undefined, accumulator);
  await started;
  await generator.setConfig({
    extractorDefault: false,
    extractors: [{ name: "new", extract: () => ["new"] }],
  });
  release();

  expect([...(await pending)]).toEqual(["existing", "new"]);
  expect([...accumulator]).toEqual(["existing", "new"]);
});

it("public variant matching retries against the latest config", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator({
    variants: [
      async (input) => {
        markStarted();
        await paused;
        return { matcher: `old-${input}` };
      },
    ],
  });
  const pending = generator.matchVariants("token");
  await started;
  await generator.setConfig({
    variants: [() => ({ matcher: "new-token" })],
  });
  release();

  expect((await pending).map((match) => match[1])).toEqual(["new-token"]);
});

it("does not treat extractor-owned runtime counters as prepared config changes", async () => {
  const extractor = {
    calls: 0,
    name: "counted",
    extract() {
      this.calls++;
      return ["token"];
    },
  };
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    extractorDefault: false,
    extractors: [extractor],
    rules: [["token", { color: "red" }]],
  });

  expect((await prepared.generator.generate("source", { minify: true, preflights: false })).css).toEqual(".token{color:red;}");
  expect(extractor.calls).toEqual(1);
});

it("does not treat rule-handler or sort callback counters as prepared config changes", async () => {
  const handler = Object.assign(
    () => {
      handler.calls++;
      return { color: "red" };
    },
    { calls: 0 },
  );
  const sortLayers = Object.assign(
    (layers: string[]) => {
      sortLayers.calls++;
      return layers;
    },
    { calls: 0 },
  );
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [[/^token$/, handler]],
    sortLayers,
  });

  expect((await prepared.generator.generate(["token"], { minify: true, preflights: false })).css).toEqual(".token{color:red;}");
  expect(handler.calls).toEqual(1);
  expect(sortLayers.calls).toEqual(1);
});

it("does not treat RegExp lastIndex reset as a prepared rule change", async () => {
  let calls = 0;
  const matcher = /^token$/g;
  matcher.lastIndex = 5;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        matcher,
        () => {
          calls++;
          return { color: "red" };
        },
      ],
    ],
  });

  expect((await prepared.generator.generate(["token"], { minify: true, preflights: false })).css).toEqual(".token{color:red;}");
  expect(calls).toEqual(1);
});

it("does not retry class hook accessors that return fresh bound functions", async () => {
  class BoundExtractor {
    name = "bound";
    calls = 0;
    reads = 0;

    get extract() {
      this.reads++;
      return (() => {
        this.calls++;
        return ["x"];
      }).bind(this);
    }
  }
  const extractor = new BoundExtractor();
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({ extractorDefault: false, extractors: [extractor] });

  expect([...(await prepared.generator.applyExtractors("source"))]).toEqual(["x"]);
  expect(extractor.reads).toEqual(1);
  expect(extractor.calls).toEqual(1);
});

it("does not reactivate obsolete rules after another call refreshes prepared indexes", async () => {
  let release!: () => void;
  let started!: () => void;
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        /^old$/,
        async () => {
          started();
          await paused;
          return { color: "red" };
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const pending = candidate.generate(["old"], { minify: true, preflights: false });
  await entered;
  prepared.config.rules = [["new", { color: "blue" }]];
  const current = await candidate.generate(["new"], { minify: true, preflights: false });
  release();

  const previous = await pending;

  expect(current.css).toEqual(".new{color:blue;}");
  expect(previous.css).toEqual("");
  expect([...candidate.activatedRules].map((rule) => rule[0])).toEqual(["new"]);
});

it("does not reactivate an obsolete static fallback after an asynchronous rule finishes", async () => {
  let release!: () => void;
  let started!: () => void;
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      ["old", { color: "red" }],
      [
        /^old$/,
        async () => {
          started();
          await paused;
          return undefined;
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const pending = candidate.generate(["old"], { minify: true, preflights: false });
  await entered;
  prepared.config.rules = [["new", { color: "blue" }]];
  const current = await candidate.generate(["new"], { minify: true, preflights: false });
  release();

  const previous = await pending;

  expect(current.css).toEqual(".new{color:blue;}");
  expect(previous.css).toEqual("");
  expect([...candidate.activatedRules].map((rule) => rule[0])).toEqual(["new"]);
});

it("preserves falsy parseUtil failures when the prepared config is unchanged", async () => {
  let calls = 0;
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [
      [
        /^x$/,
        () => {
          calls++;
          throw undefined;
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const matched = (await candidate.matchVariants("x"))[0];
  const context = candidate.makeContext("x", matched);
  const outcome = await candidate.parseUtil(matched, context).then(
    () => ({ status: "resolved" }),
    (error) => ({ status: "rejected", error }),
  );

  expect(outcome).toEqual({ status: "rejected", error: undefined });
  expect(calls).toEqual(1);
});

it("retries public parseUtil when an obsolete prepared rule rejects", async () => {
  let release!: () => void;
  let started!: () => void;
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    details: true,
    rules: [
      [
        /^x$/,
        async () => {
          started();
          await paused;
          throw new Error("obsolete rule");
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const matched = (await candidate.matchVariants("x"))[0];
  const context = candidate.makeContext("x", matched);
  const pending = candidate.parseUtil(matched, context);
  await entered;
  prepared.config.rules = [["x", { color: "blue" }]];
  release();

  const parsed = await pending;

  expect(parsed?.flatMap((utility) => candidate.stringifyUtil(utility, context) ?? []).map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(context.rules?.length).toEqual(1);
  expect(context.rules?.[0]?.[0]).toEqual("x");
});

it("does not append late obsolete branch details after public parseUtil retries", async () => {
  const failure = Promise.withResolvers<void>();
  const slow = Promise.withResolvers<void>();
  const entered = Promise.withResolvers<void>();
  const normalized = Promise.withResolvers<void>();
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    details: true,
    variants: [(matcher) => (matcher === "both" ? [{ matcher: "fast" }, { matcher: "slow" }] : undefined)],
    rules: [
      [
        /^fast$/,
        async () => {
          await failure.promise;
          throw new Error("obsolete branch");
        },
      ],
      [
        /^slow$/,
        async () => {
          entered.resolve();
          await slow.promise;
          return {
            get color() {
              normalized.resolve();
              return "red";
            },
          };
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const context = candidate.makeContext("both", ["both", "both", [], new Set()]);
  const retainedRules = (context.rules = []);
  const pending = candidate.parseUtil("both", context);
  await entered.promise;
  prepared.config.rules = [["both", { color: "blue" }]];
  prepared.config.variants = [];
  failure.resolve();
  const parsed = await pending;
  slow.resolve();
  // The property is read during synchronous result normalization, so the old
  // result has reached detail recording before this continuation resumes.
  await normalized.promise;

  expect(parsed?.flatMap((utility) => candidate.stringifyUtil(utility, context) ?? []).map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(context.rules === retainedRules).toEqual(true);
  expect(context.rules?.map((rule) => rule[0])).toEqual(["both"]);
});

it("still records rule details when directly parsing a retained configuration context", async () => {
  const generator = await createGenerator({ details: true, rules: [["old", { color: "red" }]] });
  const matched = (await generator.matchVariants("old"))[0];
  const context = generator.makeContext("old", matched);
  await generator.setConfig({ rules: [["new", { color: "blue" }]] });

  const parsed = await generator.parseUtil(matched, context);

  expect(parsed?.flatMap((utility) => generator.stringifyUtil(utility, context) ?? []).map((utility) => utility[2])).toEqual(["color:red;"]);
  expect(context.rules?.map((rule) => rule[0])).toEqual(["old"]);
  expect(generator.activatedRules.size).toEqual(0);
});

it("retries public parseUtil when an obsolete prepared variant rejects", async () => {
  let release!: () => void;
  let started!: () => void;
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    rules: [["x", { color: "blue" }]],
    variants: [
      async () => {
        started();
        await paused;
        throw new Error("obsolete variant");
      },
    ],
  });
  const candidate = prepared.generator;
  const context = candidate.makeContext("x", ["x", "x", [], new Set()]);
  const pending = candidate.parseUtil("x", context);
  await entered;
  prepared.config.variants = [];
  release();

  const parsed = await pending;

  expect(parsed?.flatMap((utility) => candidate.stringifyUtil(utility, context) ?? []).map((utility) => utility[2])).toEqual(["color:blue;"]);
});

it("retries public parseUtil after current prepared rules change in flight", async () => {
  let release!: () => void;
  let started!: () => void;
  const paused = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator();
  const prepared = await generator.prepareConfig({
    details: true,
    rules: [
      [
        /^x$/,
        async () => {
          started();
          await paused;
          return { color: "red" };
        },
      ],
    ],
  });
  const candidate = prepared.generator;
  const matched = (await candidate.matchVariants("x"))[0];
  const context = candidate.makeContext("x", matched);
  const pending = candidate.parseUtil(matched, context);
  await entered;
  prepared.config.rules = [["x", { color: "blue" }]];
  release();

  const parsed = await pending;
  const bodies = parsed?.flatMap((utility) => candidate.stringifyUtil(utility, context) ?? []).map((utility) => utility[2]);
  expect(bodies).toEqual(["color:blue;"]);
  expect(context.rules?.length).toEqual(1);
  expect(context.rules?.[0]?.[0]).toEqual("x");
  expect(candidate.activatedRules.size).toEqual(1);
  expect(candidate.activatedRules.values().next().value?.[0]).toEqual("x");
});
