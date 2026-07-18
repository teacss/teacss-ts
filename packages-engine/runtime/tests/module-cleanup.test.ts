import { expect, it } from "bun:test";
import type { SourceCodeTransformer, TeacssPluginContext } from "@teacss/core";
import { collectModuleCleanupErrors } from "../src/module-cleanup";
import { isModuleCleanupActive } from "../src/module-state";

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
