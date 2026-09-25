import { expect, it } from "bun:test";
import { createGenerator, type Preset, resolvePreset, resolvePresets } from "@teacss/core";

it("normal presets", async () => {
  const uno = await createGenerator({
    presets: [
      {
        name: "foo",
        rules: [
          ["foo:test", { name: "bar1" }],
          ["foo:test", { name: "bar2" }],
        ],
      },
    ],
  });
  const { css } = await uno.generate("foo:test", { preflights: false });
  expect(css).toContain("bar2");
});

it("promise presets", async () => {
  const uno = await createGenerator({
    presets: [
      Promise.resolve({
        name: "foo",
        rules: [
          ["foo:test", { name: "bar1" }],
          ["foo:test", { name: "bar2" }],
        ],
      }),
    ],
  });
  const { css } = await uno.generate("foo:test", { preflights: false });
  expect(css).toContain("bar2");
});

it("async function presets", async () => {
  const uno = await createGenerator({
    presets: [
      async () => {
        await Promise.resolve();
        return {
          name: "foo",
          rules: [
            ["foo:test", { name: "bar1" }],
            ["foo:test", { name: "bar2" }],
          ],
        };
      },
    ],
  });
  const { css } = await uno.generate("foo:test", { preflights: false });
  expect(css).toContain("bar2");
});

it("async function presets with async nested presets", async () => {
  const uno = await createGenerator({
    presets: [
      async () => {
        await Promise.resolve();
        return {
          name: "foo",
          rules: [
            ["foo:test", { name: "bar1" }],
            ["foo:test", { name: "bar2" }],
          ],
          presets: [
            async () => {
              await Promise.resolve();
              return {
                name: "bar",
                rules: [["bar:test", { name: "bar3" }]],
              };
            },
            {
              name: "baz",
              rules: [["baz:test", { name: "bar4" }]],
            },
          ],
        };
      },
    ],
  });
  const { css } = await uno.generate("foo:test bar:test baz:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .foo\\:test{name:bar2;}
    .bar\\:test{name:bar3;}
    .baz\\:test{name:bar4;}"
  `);
});

it("resolves a grouped nested preset entry", async () => {
  const generator = await createGenerator({
    presets: [
      {
        name: "root",
        presets: [
          [
            {
              name: "child",
              rules: [["child:test", { color: "red" }]],
            },
          ],
        ],
      },
    ],
  });

  expect((await generator.generate("child:test", { minify: true, preflights: false })).css).toEqual(".child\\:test{color:red;}");
});

it("ignores holes in grouped nested presets while preserving own child order", async () => {
  const children = new Array<Preset>(3);
  children[1] = { name: "first", rules: [["child:test", { color: "red" }]] };
  children[2] = { name: "last", rules: [["child:test", { color: "blue" }]] };
  const generator = await createGenerator({ presets: [{ name: "root", presets: [children] }] });

  expect(generator.config.presets.map((preset) => preset.name)).toEqual(["root", "first", "last"]);
  expect((await generator.generate("child:test", { minify: true, preflights: false })).css).toEqual(".child\\:test{color:blue;}");
  expect(Object.hasOwn(children, 0)).toEqual(false);
});

it("does not invoke inherited factories in grouped nested presets", async () => {
  let calls = 0;
  const inherited = Object.assign([], {
    0: () => {
      calls++;
      return { name: "inherited" };
    },
  });
  const children = new Array<Preset>(2);
  children[1] = { name: "child" };
  Object.setPrototypeOf(children, inherited);
  const generator = await createGenerator({ presets: [{ name: "root", presets: [children] }] });

  expect(generator.config.presets.map((preset) => preset.name)).toEqual(["root", "child"]);
  expect(calls).toEqual(0);
});

it("reports a stable error when a preset factory resolves to a non-object", async () => {
  let message: string | undefined;
  try {
    await createGenerator({ presets: [async () => null as never] });
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual("Invalid TeaCSS preset: expected an object, received null.");
});

it("reports a stable error when a preset has no name", async () => {
  let message: string | undefined;
  try {
    await createGenerator({ presets: [{ rules: [["orphan:test", { color: "red" }]] } as never] });
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual("Invalid TeaCSS preset: expected a non-empty string name.");
});

it("rejects an inherited preset name instead of accepting and then dropping it", async () => {
  const preset = Object.assign(Object.create({ name: "inherited" }), {
    rules: [["probe:test", { color: "red" }]],
  });
  let message: string | undefined;

  try {
    await createGenerator({ presets: [preset] });
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual("Invalid TeaCSS preset: expected a non-empty string name.");
});

it("snapshots an own preset name exactly once", async () => {
  let nameReads = 0;
  const preset: Preset = {
    get name() {
      nameReads++;
      return nameReads === 1 ? "stable-name" : "";
    },
    rules: [["probe:test", { color: "red" }]],
  };

  const generator = await createGenerator({ presets: [preset] });

  expect(generator.config.presets.map((item) => item.name)).toEqual(["stable-name"]);
  expect(nameReads).toEqual(1);
});

it("reports a circular nested preset instead of recursing forever", async () => {
  const circular: any = { name: "circular" };
  circular.presets = [circular];

  let message: string | undefined;
  try {
    await createGenerator({ presets: [circular] });
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual("Circular TeaCSS preset reference detected.");
});

it("detects preset cycles hidden by freshly created promise wrappers", async () => {
  let reads = 0;
  const circular: Preset = {
    name: "circular",
    get presets() {
      if (++reads > 4) throw new Error("cycle detection was bypassed");
      return [Promise.resolve(circular)];
    },
  };

  await expect(createGenerator({ presets: [circular] })).rejects.toThrow("Circular TeaCSS preset reference detected.");
  expect(reads).toEqual(1);
});

it("detects preset cycles hidden by freshly created factories", async () => {
  let reads = 0;
  const circular: Preset = {
    name: "circular",
    get presets() {
      if (++reads > 4) throw new Error("cycle detection was bypassed");
      return [() => circular];
    },
  };

  await expect(createGenerator({ presets: [() => circular] })).rejects.toThrow("Circular TeaCSS preset reference detected.");
  expect(reads).toEqual(1);
});

it("still reports invalid factory results before checking resolved-object cycles", async () => {
  const root = (): Preset => ({ name: "root", presets: [() => root as never] });

  await expect(createGenerator({ presets: [root] })).rejects.toThrow("Invalid TeaCSS preset: expected an object, received function.");
});

it("allows sibling branches to resolve the same preset through different wrappers", async () => {
  const shared: Preset = { name: "shared" };
  const resolved = await resolvePresets({
    name: "root",
    presets: [
      { name: "left", presets: [Promise.resolve(shared)] },
      { name: "right", presets: [() => shared] },
    ],
  });

  expect(resolved.map((preset) => preset.name)).toEqual(["root", "left", "shared", "right", "shared"]);
});

it("resolvePreset still ignores nested presets when resolving a single preset", async () => {
  const circular: Preset = { name: "standalone" };
  circular.presets = [circular];

  const resolved = await resolvePreset(() => circular);

  expect(resolved.name).toEqual("standalone");
  expect(resolved.presets?.[0] === circular).toEqual(true);
});

it("does not trust inherited internal preset markers", async () => {
  const preset = Object.assign(Object.create({ _tea_resolved: true }), {
    name: "inherited-marker",
    prefix: "x-",
    rules: [["probe:test", { color: "red" }]],
  });
  const generator = await createGenerator({ presets: [preset] });

  expect((await generator.parseToken("x-probe:test"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect(await generator.parseToken("probe:test")).toEqual(undefined);
});

it("does not trust own internal preset markers", async () => {
  const generator = await createGenerator({
    presets: [
      {
        name: "own-marker",
        prefix: "x-",
        rules: [["probe:test", { color: "red" }]],
        _tea_resolved: true,
      } as any,
    ],
  });

  expect((await generator.parseToken("x-probe:test"))?.map((utility) => utility[2])).toEqual(["color:red;"]);
  expect(await generator.parseToken("probe:test")).toEqual(undefined);
});

it("generate does not mutate a Set input when safelist entries are added", async () => {
  const uno = await createGenerator({
    safelist: ["foo:test"],
    rules: [["foo:test", { color: "red" }]],
  });
  const tokens = new Set(["bar"]);

  await uno.generate(tokens, { preflights: false });

  expect([...tokens]).toEqual(["bar"]);
});
