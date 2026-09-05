import { expect, it } from "bun:test";
import type { TeacssPluginContext } from "@teacss/core";
import { acquireModuleLifecycle, beginModuleExtraction, isModuleCleanupActive, markModuleCleanupMutation, runModuleCleanup } from "../src/module-state";

it("expires ancestor cleanup identities even while a nested cleanup remains active", async () => {
  const context = {} as TeacssPluginContext;
  const gate = Promise.withResolvers<void>();
  const observations: boolean[] = [];
  let nested!: Promise<void>;

  await runModuleCleanup(context, "parent.tsx", () => {
    nested = runModuleCleanup(context, "child.tsx", async () => {
      observations.push(isModuleCleanupActive(context, "parent.tsx"));
      observations.push(isModuleCleanupActive(context, "child.tsx"));
      await gate.promise;
      observations.push(isModuleCleanupActive(context, "parent.tsx"));
      observations.push(isModuleCleanupActive(context, "child.tsx"));
    });
  });
  gate.resolve();
  await nested;

  expect(observations).toEqual([true, true, false, true]);
});

it("waits for a new parent module lock after its ancestor cleanup has finished", async () => {
  const context = {} as TeacssPluginContext;
  const gate = Promise.withResolvers<void>();
  const attempted = Promise.withResolvers<void>();
  let nested!: Promise<void>;
  let extracted = false;

  await runModuleCleanup(context, "parent.tsx", () => {
    nested = runModuleCleanup(context, "child.tsx", async () => {
      await gate.promise;
      const pending = beginModuleExtraction(context, "parent.tsx");
      attempted.resolve();
      const extraction = await pending;
      extracted = true;
      extraction.finish();
    });
  });
  const release = await acquireModuleLifecycle(context, "parent.tsx");
  try {
    gate.resolve();
    await attempted.promise;
    // Let any incorrectly unblocked extraction settle, without timing a delay.
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(extracted).toEqual(false);
  } finally {
    release();
    await nested;
  }
  expect(extracted).toEqual(true);
});

it("retains a live ancestor when a nearer cleanup for the same module finishes", async () => {
  const context = {} as TeacssPluginContext;
  const gate = Promise.withResolvers<void>();
  let active = false;
  let nested!: Promise<void>;

  await runModuleCleanup(context, "parent.tsx", async () => {
    await runModuleCleanup(context, "parent.tsx", () => {
      nested = runModuleCleanup(context, "child.tsx", async () => {
        await gate.promise;
        active = isModuleCleanupActive(context, "parent.tsx");
      });
    });
    gate.resolve();
    await nested;
  });

  expect(active).toEqual(true);
});

it("expires inherited staged lifecycle access when its owning cleanup finishes", async () => {
  const context = {} as TeacssPluginContext;
  const gate = Promise.withResolvers<void>();
  const attempted = Promise.withResolvers<void>();
  const mutations = new Set<string>();
  const notifications: string[] = [];
  let nested!: Promise<void>;
  let acquired = false;

  await runModuleCleanup(
    context,
    "parent.tsx",
    () => {
      nested = runModuleCleanup(context, "child.tsx", async () => {
        markModuleCleanupMutation(context, "staged.tsx");
        await gate.promise;
        markModuleCleanupMutation(context, "staged.tsx");
        const pending = acquireModuleLifecycle(context, "staged.tsx");
        attempted.resolve();
        const release = await pending;
        acquired = true;
        release();
      });
    },
    new Set(["staged.tsx"]),
    mutations,
    (id) => notifications.push(id),
  );
  expect([...mutations]).toEqual(["staged.tsx"]);
  mutations.clear();
  const release = await acquireModuleLifecycle(context, "staged.tsx");
  try {
    gate.resolve();
    await attempted.promise;
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(acquired).toEqual(false);
    expect([...mutations]).toEqual([]);
    expect(notifications).toEqual(["staged.tsx"]);
  } finally {
    release();
    await nested;
  }
  expect(acquired).toEqual(true);
});

it("retains staging explicitly owned by a child after its parent finishes", async () => {
  const context = {} as TeacssPluginContext;
  const gate = Promise.withResolvers<void>();
  const mutations = new Set<string>();
  let nested!: Promise<void>;

  await runModuleCleanup(context, "parent.tsx", () => {
    nested = runModuleCleanup(
      context,
      "child.tsx",
      async () => {
        await gate.promise;
        markModuleCleanupMutation(context, "staged.tsx");
      },
      new Set(["staged.tsx"]),
      mutations,
    );
  });
  gate.resolve();
  await nested;

  expect([...mutations]).toEqual(["staged.tsx"]);
});
