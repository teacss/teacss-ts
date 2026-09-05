import { expect, it, spyOn } from "bun:test";
import { createContext } from "../src/index";

it("reports rejected reload and invalidation observers without waiting for them", async () => {
  const ctx = createContext();
  await ctx.ready;
  const pending = Promise.withResolvers<void>();
  // Keep the pre-fix reproduction from creating a process-level rejection.
  void pending.promise.catch(() => {});
  const failure = new Error("async observer failed");
  const notifications: string[] = [];
  ctx.onInvalidate(() => pending.promise);
  ctx.onInvalidate(() => {
    notifications.push("invalidate");
  });
  ctx.onReload(() => pending.promise);
  ctx.onReload(() => {
    notifications.push("reload");
  });
  const report = spyOn(console, "error").mockImplementation(() => {});

  try {
    await ctx.reloadConfig();
    expect(notifications).toEqual(["invalidate", "reload"]);
    expect(report.mock.calls.length).toEqual(0);
    pending.reject(failure);
    await new Promise<void>((resolve) => setImmediate(resolve));

    expect(report.mock.calls.length).toEqual(2);
    expect(report.mock.calls[0][0]).toEqual("[@teacss/runtime] Invalidation observer failed:");
    expect(report.mock.calls[0][1].errors).toEqual([failure]);
    expect(report.mock.calls[1][0]).toEqual("[@teacss/runtime] Reload observer failed:");
    expect(report.mock.calls[1][1].errors).toEqual([failure]);
  } finally {
    pending.resolve();
    report.mockRestore();
  }
});

it("reads an observer then accessor once and preserves its receiver", async () => {
  const ctx = createContext();
  await ctx.ready;
  const failure = new Error("thenable observer failed");
  let reads = 0;
  let receiver: unknown;
  const thenable = {
    get then() {
      reads++;
      return function (this: unknown, _resolve: unknown, reject: (reason: unknown) => void) {
        receiver = this;
        reject(failure);
      };
    },
  };
  ctx.onInvalidate(() => thenable);
  const report = spyOn(console, "error").mockImplementation(() => {});

  try {
    expect(ctx.invalidate()).toEqual(undefined);
    await new Promise<void>((resolve) => setImmediate(resolve));

    expect(reads).toEqual(1);
    expect(receiver === thenable).toEqual(true);
    expect(report.mock.calls.length).toEqual(1);
    expect(report.mock.calls[0][1].errors).toEqual([failure]);
  } finally {
    report.mockRestore();
  }
});

it("observes promise failures without calling a user-provided catch method", async () => {
  const ctx = createContext();
  await ctx.ready;
  const pending = Promise.withResolvers<void>();
  void pending.promise.catch(() => {});
  const failure = new Error("promise observer failed");
  let catchReads = 0;
  Object.defineProperty(pending.promise, "catch", {
    get() {
      catchReads++;
      throw new Error("custom catch must not run");
    },
  });
  ctx.onInvalidate(() => pending.promise);
  const report = spyOn(console, "error").mockImplementation(() => {});

  try {
    ctx.invalidate();
    pending.reject(failure);
    await new Promise<void>((resolve) => setImmediate(resolve));

    expect(catchReads).toEqual(0);
    expect(report.mock.calls.length).toEqual(1);
    expect(report.mock.calls[0][1].errors).toEqual([failure]);
  } finally {
    pending.resolve();
    report.mockRestore();
  }
});
