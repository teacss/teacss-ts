import { expect, it } from "bun:test";
import type { SourceCodeTransformer, TeacssPluginContext } from "@teacss/core";
import { collectModuleCleanupErrors } from "../src/module-cleanup";
import { isModuleCleanupActive } from "../src/module-state";

it("cleans only own transformer entries in a sparse list", async () => {
  const calls: string[] = [];
  const transformers = new Array<SourceCodeTransformer>(3);
  transformers[1] = {
    name: "own",
    transform() {},
    onModuleRemoved: () => {
      calls.push("own");
    },
  };
  const prototype = Object.create(Array.prototype);
  prototype[0] = {
    name: "inherited",
    transform() {},
    onModuleRemoved: () => {
      calls.push("inherited");
    },
  };
  Object.setPrototypeOf(transformers, prototype);
  const context = {} as TeacssPluginContext;

  const errors = await collectModuleCleanupErrors(transformers, "app.tsx", context, context);

  expect(calls).toEqual(["own"]);
  expect(errors).toEqual([]);
});

it("collects cleanup errors in transformer order and continues after failures", async () => {
  const firstError = new Error("first cleanup failed");
  const thirdError = new Error("third cleanup failed");
  const calls: string[] = [];
  const transformers: SourceCodeTransformer[] = [
    {
      name: "first",
      transform() {},
      onModuleRemoved() {
        calls.push("first");
        throw firstError;
      },
    },
    {
      name: "second",
      transform() {},
      onModuleRemoved() {
        calls.push("second");
      },
    },
    {
      name: "third",
      transform() {},
      onModuleRemoved() {
        calls.push("third");
        throw thirdError;
      },
    },
  ];
  const transformerContext = {} as TeacssPluginContext;
  const lifecycleContext = {} as TeacssPluginContext;

  const errors = await collectModuleCleanupErrors(transformers, "app.tsx", transformerContext, lifecycleContext);

  expect(calls).toEqual(["first", "second", "third"]);
  expect(errors).toEqual([firstError, thirdError]);
});

it("runs removal hooks in the lifecycle context while passing the transformer context", async () => {
  const transformerContext = {} as TeacssPluginContext;
  const lifecycleContext = {} as TeacssPluginContext;
  const observations: boolean[] = [];
  const transformers: SourceCodeTransformer[] = [
    {
      name: "context-check",
      transform() {},
      onModuleRemoved(id, context) {
        observations.push(context === transformerContext);
        observations.push(isModuleCleanupActive(lifecycleContext, id));
        observations.push(isModuleCleanupActive(transformerContext, id));
      },
    },
  ];

  const errors = await collectModuleCleanupErrors(transformers, "app.tsx", transformerContext, lifecycleContext);

  expect(errors).toEqual([]);
  expect(observations).toEqual([true, true, false]);
});

it("keeps ancestor module cleanup active while a cross-module cleanup runs", async () => {
  const transformerContext = {} as TeacssPluginContext;
  const lifecycleContext = {} as TeacssPluginContext;
  const observations: boolean[] = [];
  const nested: SourceCodeTransformer = {
    name: "nested",
    transform() {},
    onModuleRemoved() {
      observations.push(isModuleCleanupActive(lifecycleContext, "first.tsx"));
      observations.push(isModuleCleanupActive(lifecycleContext, "second.tsx"));
    },
  };
  const outer: SourceCodeTransformer = {
    name: "outer",
    transform() {},
    async onModuleRemoved() {
      const errors = await collectModuleCleanupErrors([nested], "second.tsx", transformerContext, lifecycleContext);
      expect(errors).toEqual([]);
    },
  };

  const errors = await collectModuleCleanupErrors([outer], "first.tsx", transformerContext, lifecycleContext);

  expect(errors).toEqual([]);
  expect(observations).toEqual([true, true]);
});

it("preserves the transformer receiver and collects cleanup hook getter failures", async () => {
  const getterError = new Error("cleanup hook getter failed");
  const receivers: boolean[] = [];
  const getterContexts: boolean[] = [];
  const transformerContext = {} as TeacssPluginContext;
  const lifecycleContext = {} as TeacssPluginContext;
  const transformer: SourceCodeTransformer = {
    name: "receiver-check",
    transform() {},
    onModuleRemoved() {
      receivers.push(this === transformer);
    },
  };
  const failingTransformer = {
    name: "getter-check",
    transform() {},
    get onModuleRemoved() {
      getterContexts.push(isModuleCleanupActive(lifecycleContext, "app.tsx"));
      throw getterError;
    },
  } as SourceCodeTransformer;

  const errors = await collectModuleCleanupErrors([transformer, failingTransformer], "app.tsx", transformerContext, lifecycleContext);

  expect(receivers).toEqual([true]);
  expect(getterContexts).toEqual([true]);
  expect(errors).toEqual([getterError]);
});
