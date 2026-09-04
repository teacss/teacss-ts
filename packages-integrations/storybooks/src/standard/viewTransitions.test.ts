import { describe, expect, it } from "bun:test";
import { startViewTransition } from "./viewTransitions";

describe("startViewTransition", () => {
  it("lets a native host schedule the state update", () => {
    let scheduledUpdate: (() => void) | undefined;
    let updates = 0;
    const host = {
      startViewTransition(update: () => void) {
        scheduledUpdate = update;
      },
    };

    expect(startViewTransition(host, () => updates++)).toEqual("native");
    expect(updates).toEqual(0);
    scheduledUpdate?.();
    expect(updates).toEqual(1);
  });

  it("updates immediately when the API is unavailable", () => {
    let updates = 0;

    expect(startViewTransition({}, () => updates++)).toEqual("fallback");
    expect(updates).toEqual(1);
  });

  it("falls back exactly once when starting the transition throws", () => {
    let updates = 0;
    const host = {
      startViewTransition() {
        throw new Error("not available for this root");
      },
    };

    expect(startViewTransition(host, () => updates++)).toEqual("fallback");
    expect(updates).toEqual(1);
  });

  it("reports native completion only after ready and finished resolve", async () => {
    let finish: (() => void) | undefined;
    let settled = "";
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const host = {
      startViewTransition(update: () => void) {
        update();
        return { ready: Promise.resolve(), finished };
      },
    };

    expect(
      startViewTransition(
        host,
        () => {},
        (mode) => (settled = mode),
      ),
    ).toEqual("native");
    expect(settled).toEqual("");
    finish?.();
    await finished;
    await Promise.resolve();
    expect(settled).toEqual("native");
  });

  it("falls back when an asynchronously requested transition rejects", async () => {
    let rejectReady: ((error: Error) => void) | undefined;
    let updates = 0;
    let settled = "";
    const ready = new Promise<void>((_, reject) => {
      rejectReady = reject;
    });
    const host = {
      startViewTransition() {
        return { ready, finished: Promise.resolve() };
      },
    };

    expect(
      startViewTransition(
        host,
        () => updates++,
        (mode) => (settled = mode),
      ),
    ).toEqual("native");
    rejectReady?.(new Error("skipped"));
    await ready.catch(() => undefined);
    await Promise.resolve();
    expect(updates).toEqual(1);
    expect(settled).toEqual("fallback");
  });
});
